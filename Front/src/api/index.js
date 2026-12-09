import client, {
  clientHoo, definirSession, estPassager, ErreurApi, indiceDeSession, lireIndice, ouvrirSession, renouveler, session, surSession
} from "./client.js";
import { HISTORIQUE, HOO, sourceDe } from "./sources.js";
import * as hoo from "./mappers/hoo.js";
import * as MO from "../lib/store.js";

/* ============================================================================
   Les appels, groupés par domaine. Une fonction par point d'entrée, nommée
   comme l'action et non comme la route : les écrans parlent métier.

   Pendant la migration, un domaine peut être servi par l'une ou l'autre API
   (voir sources.js). Le choix se fait ici, jamais dans les écrans.
   ========================================================================== */

export const auth = {
  /** L'API qui reçoit la connexion du back-office. */
  source: sourceDe("auth"),

  async connexionAgent(email, motDePasse) {
    if (sourceDe("auth") === HOO) {
      const { data } = await clientHoo.post("/users/login", { email, password: motDePasse });
      return ouvrirSession(HOO, data);
    }
    const { data } = await client.post("/auth/connexion", { email, motDePasse });
    return ouvrirSession(HISTORIQUE, data);
  },

  /** L'API qui reçoit la connexion de l'espace partenaire. */
  sourcePartenaire: sourceDe("espacePartenaire"),

  /* Sur « hoo », un partenaire se connecte comme tout le monde, avec l'adresse
     e-mail de son compte ; c'est son rôle qui en fait un partenaire. Un compte
     de l'équipe n'a rien à faire ici : on referme aussitôt la session ouverte. */
  async connexionPartenaire(identifiant, motDePasse) {
    if (sourceDe("espacePartenaire") === HOO) {
      const { data } = await clientHoo.post("/users/login", { email: identifiant, password: motDePasse });
      const s = ouvrirSession(HOO, data);
      if (s.audience !== "partenaire") {
        await auth.deconnexion();
        throw new ErreurApi({ statut: 403, titre: "Ce compte n'est pas un compte partenaire." });
      }
      return s;
    }
    const { data } = await client.post("/auth/partenaires/connexion", { identifiant, motDePasse });
    return ouvrirSession(HISTORIQUE, data);
  },

  /* Au chargement de l'application : s'il reste un cookie de rafraîchissement
     valide, la session repart sans redemander le mot de passe. On ne tente
     rien si aucune session n'a jamais été ouverte sur ce navigateur, et on
     s'adresse à l'API qui l'avait ouverte. */
  async reprendre() {
    const indice = lireIndice();
    if (!indice) return null;
    try {
      return await renouveler(indice.source);
    } catch (e) {
      definirSession(null, { garder: estPassager(e) });
      return null;
    }
  },

  async deconnexion() {
    const s = session();
    try {
      if (s?.source === HOO) {
        /* Le backend présent ici ne publie pas encore de route de déconnexion :
           on ferme donc la session côté navigateur sans bloquer l'interface. */
      }
      else await client.post("/auth/deconnexion");
    } catch {
      /* Fermer la session locale reste prioritaire, même si la route distante
         n'existe pas encore ou est momentanément indisponible. */
    } finally {
      definirSession(null);
    }
  }
};

/* Les points d'entrée propres à « hoo » qui ne remplacent rien d'existant. */
export const comptes = {
  /** L'utilisateur connecté, rôles et permissions relus en base. */
  async moi() {
    const { data } = await clientHoo.get("/users/me");
    return data;
  },
  async roles() {
    const { data } = await clientHoo.get("/roles");
    return data;
  },
  async attribuerRoles(idUtilisateur, roles) {
    const { data } = await clientHoo.put(`/users/${idUtilisateur}/roles`, { roles });
    return data;
  }
};

/* Les deux versions de la boutique rendent exactement les mêmes objets : les
   écrans ne savent pas quelle API leur répond. */
const boutiqueHistorique = {
  async categories() {
    const { data } = await client.get("/categories-produit");
    return data;
  },

  async produits(params = {}) {
    const { data } = await client.get("/produits", { params });
    return data;
  },

  async produit(id) {
    const { data } = await client.get(`/produits/${id}`);
    return data;
  },

  /* Le corps ne porte que des identifiants et des quantités. Les montants sont
     établis par le serveur — les envoyer serait au mieux inutile, au pire une
     invitation à les falsifier. */
  async commander({ nom, email, telephone, mode, adresse, note, lignes }) {
    const { data } = await client.post("/commandes", {
      nom, email, telephone, mode, adresse, note,
      lignes: lignes.map((l) => ({ produitId: l.produitId, quantite: l.quantite }))
    });
    return data;
  },

  async suivre(reference, email) {
    const { data } = await client.get(`/commandes/${reference}`, { params: { email } });
    return data;
  }
};

const boutiqueHoo = {
  async categories() {
    const { data } = await clientHoo.get("/product-categories");
    return data.map(hoo.categorieDepuisHoo);
  },

  async produits(params = {}) {
    let { categorie } = params;
    if (/^\d+$/.test(categorie)) {
      const libelle = MO.get("categoriesProduit", categorie)?.libelle;
      categorie = (await boutiqueHoo.categories()).find((c) => c.libelle === libelle)?.id;
      if (!categorie) return { donnees: [], total: 0, numeroPage: params.page ?? 1, taille: params.taille ?? 20 };
    }
    const { data } = await clientHoo.get("/products", {
      params: hoo.parametresCatalogueVersHoo({ ...params, categorie })
    });
    return hoo.pageDepuisHoo(data, hoo.produitResumeDepuisHoo);
  },

  async produit(id) {
    if (/^\d+$/.test(id)) {
      const ancien = MO.get("produits", id);
      if (!ancien) throw new ErreurApi({ statut: 404, titre: "Produit introuvable." });

      const { donnees } = await boutiqueHoo.produits({ q: ancien.titre, taille: 100 });
      const produits = donnees.filter((p) => p.titre === ancien.titre);
      const produit = produits.length === 1 ? produits[0] : produits.find((p) => p.image === ancien.image);
      if (!produit) throw new ErreurApi({ statut: 404, titre: "Produit introuvable." });
      id = produit.id;
    }
    const { data } = await clientHoo.get(`/products/${id}`);
    return hoo.produitDepuisHoo(data);
  },

  async commander(demande) {
    const { data } = await clientHoo.post("/orders", hoo.commandeVersHoo(demande));
    return hoo.commandeDepuisHoo(data);
  },

  async suivre(reference, email) {
    const { data } = await clientHoo.get(`/orders/by-reference/${encodeURIComponent(reference)}`, { params: { email } });
    return hoo.commandeDepuisHoo(data);
  }
};

/* Le catalogue local de la maquette : il prend le relais quand l'API
   historique (port 5280) n'est pas démarrée, pour que la boutique reste
   consultable et que la commande aille au bout. */
const TRIS_LOCAUX = { titre: ["titre", "asc"], prix: ["prix", "asc"], prixDesc: ["prix", "desc"] };

const boutiqueLocale = {
  async categories() {
    return MO.list("categoriesProduit", { sort: "libelle" });
  },

  async produits({ categorie, q, tri, taille } = {}) {
    const [sort, dir] = TRIS_LOCAUX[tri] || TRIS_LOCAUX.titre;
    const rows = MO.list("produits", {
      publiesSeulement: true, where: { categorieId: categorie }, search: q, sort, dir
    });
    return { donnees: taille ? rows.slice(0, taille) : rows, total: rows.length, numeroPage: 1, taille: taille || rows.length };
  },

  async produit(id) {
    const p = MO.get("produits", id);
    if (!p) throw new ErreurApi({ statut: 404, titre: "Produit introuvable." });
    return p;
  },

  async commander({ nom, email, telephone, mode, adresse, note, paiement }) {
    const c = MO.passerCommande({ nom, email, telephone, mode, adresse, note, paiement: paiement || "carte" });
    if (!c) throw new ErreurApi({ statut: 409, titre: "Le panier est vide ou dépasse le stock disponible." });
    return c;
  },

  async suivre(reference, email) {
    const c = MO.list("commandes").find((x) => x.reference === reference && String(x.email).toLowerCase() === String(email).toLowerCase());
    if (!c) throw new ErreurApi({ statut: 404, titre: "Commande introuvable." });
    return c;
  }
};

/* Chaque appel essaie d'abord l'API historique ; si elle ne répond pas du
   tout (erreur réseau), le catalogue local répond à sa place. */
const avecRepli = (api) => Object.fromEntries(Object.keys(api).map((nom) => [nom, async (...args) => {
  try { return await api[nom](...args); }
  catch (e) {
    if (e?.reseau || e?.statut === 0) return boutiqueLocale[nom](...args);
    throw e;
  }
}]));

export const boutique = sourceDe("boutique") === HOO ? boutiqueHoo : avecRepli(boutiqueHistorique);

/* Les écrans transmettent les identifiants tels qu'ils les ont reçus : des
   chaînes. L'API historique attend des entiers, elle seule les convertit. */
const entier = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

const ateliersHistorique = {
  async liste() {
    const { data } = await client.get("/ateliers");
    return data;
  },
  async detail(id) {
    const { data } = await client.get(`/ateliers/${entier(id)}`);
    return data;
  },
  async seances(id) {
    const { data } = await client.get(`/ateliers/${entier(id)}/seances`);
    return data;
  },
  async reserver(demande) {
    const { data } = await client.post("/reservations", demande);
    return data;
  }
};

/* « hoo » ne publie encore que le catalogue : la réservation d'un particulier
   (paiement en ligne) n'y existe pas, elle reste sur l'API historique. */
const ateliersHoo = {
  async liste() {
    const { data } = await clientHoo.get("/published-activities");
    return data.map(hoo.atelierResumeDepuisHoo);
  },
  async detail(id) {
    const { data } = await clientHoo.get(`/published-activities/${id}`);
    return hoo.atelierDepuisHoo(data);
  },
  async seances(id) {
    return (await ateliersHoo.detail(id)).seances;
  },
  reserver: ateliersHistorique.reserver
};

/* L'espace partenaire lit son catalogue d'ateliers à la même API que lui :
   les identifiants d'atelier et de séance doivent venir du même serveur. */
export const ateliers =
  sourceDe("ateliers") === HOO || sourceDe("espacePartenaire") === HOO ? ateliersHoo : ateliersHistorique;

/* Aucune de ces fonctions ne prend d'identifiant de partenaire : le serveur le
   lit dans le jeton (historique) ou dans le compte connecté (« hoo »). Un
   paramètre ici donnerait l'illusion qu'il est possible d'en changer. */
const partenaireHistorique = {
  async contrat() {
    const { data } = await client.get("/espace-partenaire/moi");
    return data;
  },
  async quota() {
    const { data } = await client.get("/espace-partenaire/quota");
    return data;
  },
  async reservations() {
    const { data } = await client.get("/espace-partenaire/reservations");
    return data;
  },
  async factures() {
    const { data } = await client.get("/espace-partenaire/factures");
    return data;
  },
  async devis(atelierId, participants) {
    const { data } = await client.post("/espace-partenaire/devis", {
      atelierId: entier(atelierId), participants: entier(participants)
    });
    return data;
  },
  async reserver(demande) {
    const { data } = await client.post("/espace-partenaire/reservations", {
      ...demande, atelierId: entier(demande.atelierId), seanceId: entier(demande.seanceId)
    });
    return data;
  }
};

const partenaireHoo = {
  async contrat() {
    const { data } = await clientHoo.get("/partner-space/me");
    return hoo.contratDepuisHoo(data);
  },
  async quota() {
    return (await partenaireHoo.contrat()).quota;
  },
  async reservations() {
    const { data } = await clientHoo.get("/partner-space/bookings");
    return data.map(hoo.reservationPartenaireDepuisHoo);
  },
  async factures() {
    const { data } = await clientHoo.get("/partner-space/invoices");
    return data.map(hoo.factureDepuisHoo);
  },
  async devis(atelierId, participants) {
    const { data } = await clientHoo.post("/partner-space/quote", { activityId: atelierId, seats: Number(participants) });
    return hoo.devisDepuisHoo(data);
  },
  async reserver(demande) {
    const { data } = await clientHoo.post("/partner-space/bookings", hoo.reservationVersHoo(demande));
    return hoo.reservationCreeeDepuisHoo(data);
  }
};

export const partenaire = sourceDe("espacePartenaire") === HOO ? partenaireHoo : partenaireHistorique;

/* Réservation d'un particulier depuis le site public : aucun compte n'est
   demandé. Le montant est établi par le serveur, jamais par l'écran. */
export const reservationsPubliques = {
  async creer({ atelierId, seanceId, participants, nom, email, telephone, note }) {
    const { data } = await clientHoo.post("/public-bookings", {
      activityId: atelierId,
      sessionId: seanceId,
      seats: Number(participants),
      customerName: nom,
      email,
      phone: telephone || null,
      note: note || null
    });
    return data;
  }
};

/* Les réservations réelles, partenaires et particuliers, pour le back-office. */
const ETATS_RESA = { pending: "en_attente", confirmed: "confirmee", cancelled: "annulee", completed: "realisee" };
const REGLEMENTS = { paid: "paye", toInvoice: "a_facturer", invoiced: "facture", settled: "regle", pending: "attente" };

export const reservationsAdmin = {
  async liste() {
    const { data } = await clientHoo.get("/bookings/overview", { params: { take: 300 } });
    return data.map((r) => ({
      id: r.id,
      reference: r.reference,
      date: r.bookedAtUtc,
      typeClient: r.customerType === "partner" ? "partenaire" : "client",
      partenaire: r.partnerName,
      nom: r.customerName || r.partnerName || "—",
      email: r.email,
      atelier: r.activityTitle,
      dateSeance: r.sessionStartsAtUtc,
      participants: r.seats,
      montantBrut: r.grossAmount,
      remise: r.discountPercent,
      montantNet: r.totalAmount,
      statut: ETATS_RESA[r.status] ?? r.status,
      statutPaiement: REGLEMENTS[r.payment] ?? r.payment
    }));
  },
  async confirmer(id) {
    await clientHoo.put(`/bookings/${id}/confirm`);
  },
  async annuler(id) {
    await clientHoo.put(`/bookings/${id}/cancel`);
  }
};

/* Back-office de la boutique, servi par HouseOfOrality. */
const STATUTS_COMMANDE_HOO = { a_preparer: "toPrepare", prete: "ready", remise: "handedOver", expediee: "shipped", annulee: "cancelled" };

export const boutiqueAdmin = {
  async produits() {
    const { data } = await clientHoo.get("/products/manage");
    return data;
  },
  async enregistrer(produit) {
    const { id, categoryName, ...corps } = produit;
    await clientHoo.put(`/products/${id}`, corps);
  },
  async commandes() {
    const { data } = await clientHoo.get("/orders", { params: { take: 300 } });
    return data.map(hoo.commandeDepuisHoo);
  },
  async changerStatut(id, statut) {
    const { data } = await clientHoo.put(`/orders/${id}/status`, { status: STATUTS_COMMANDE_HOO[statut] ?? statut });
    return hoo.commandeDepuisHoo(data);
  }
};

/* Module 4 : le serveur prépare les séries ({ type, labels, datasets }) ;
   les graphiques du back-office lisent { labels, series }. */
export const graphiques = {
  async lire(nom, params = {}) {
    const { data } = await clientHoo.get(`/charts/${nom}`, { params });
    return { titre: data.title, type: data.type, labels: data.labels, series: data.datasets.map((d) => ({ label: d.label, data: d.data })) };
  }
};

export const administration = {
  async commandes(params = {}) {
    const { data } = await client.get("/admin/commandes", { params });
    return data;
  },
  async changerStatutCommande(id, statut) {
    const { data } = await client.post(`/admin/commandes/${id}/statut`, { statut });
    return data;
  },
  async reservations(params = {}) {
    const { data } = await client.get("/admin/reservations", { params });
    return data;
  },
  async journal(limite = 50) {
    const { data } = await client.get("/admin/journal", { params: { limite } });
    return data;
  }
};

export const referentiels = {
  async charger() {
    const { data } = await client.get("/referentiels");
    return data;
  }
};

export { client, clientHoo, session, definirSession, surSession, indiceDeSession };
export { SOURCES, HISTORIQUE, HOO } from "./sources.js";
export { ErreurApi } from "./client.js";
