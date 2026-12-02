/* ============================================================================
   MAISON DE L'ORALITÉ — Couche de données
   ----------------------------------------------------------------------------
   Remplace l'API. Mêmes verbes que ceux qu'exposera le backend :

       list(entite, options)      → GET    /api/<entite>
       get(entite, id)            → GET    /api/<entite>/{id}
       create(entite, objet)      → POST   /api/<entite>
       update(entite, id, objet)  → PUT    /api/<entite>/{id}
       remove(entite, id)         → DELETE /api/<entite>/{id}

   Persistance : localStorage, clé « mo.front.v1 ». Le jour où Laravel ou Java
   existe, seules ces cinq fonctions changent de corps ; aucun composant n'a
   besoin d'être réécrit.
   ============================================================================ */

import { useSyncExternalStore, useCallback } from "react";
import SEED from "../data/seed.js";
import REFERENTIELS from "../data/referentiels.js";

const CLE = "mo.front.v1";
let db = null;
const abonnes = new Set();

/* ------------------------------------------------------------- persistance */
const copie = (o) => JSON.parse(JSON.stringify(o));

function charger() {
  if (db) return db;
  try {
    const brut = window.localStorage.getItem(CLE);
    if (brut) {
      db = JSON.parse(brut);
      /* Une donnée ajoutée au jeu de départ après coup ne doit pas manquer à
         un navigateur qui avait déjà enregistré une version antérieure. Les
         entités absentes sont copiées ; pour les objets (paramètres,
         statistiques), les clés absentes sont complétées sans toucher à ce que
         l'utilisateur a déjà modifié. */
      let complete = false;
      for (const k of Object.keys(SEED)) {
        const s = SEED[k];
        if (!(k in db)) { db[k] = copie(s); complete = true; continue; }
        if (s && typeof s === "object" && !Array.isArray(s) &&
            db[k] && typeof db[k] === "object" && !Array.isArray(db[k])) {
          for (const sk of Object.keys(s)) {
            if (!(sk in db[k])) { db[k][sk] = copie(s[sk]); complete = true; }
          }
        }
      }
      if (complete) enregistrer();
      return db;
    }
  } catch (e) {
    /* navigation privée, quota, stockage bloqué : on repart du jeu de départ */
  }
  db = copie(SEED);
  enregistrer();
  return db;
}

/* Version incrémentée à chaque écriture : c'est elle que React observe. */
let version = 0;

function enregistrer() {
  try { window.localStorage.setItem(CLE, JSON.stringify(db)); }
  catch (e) { /* on continue en mémoire */ }
  version += 1;
  abonnes.forEach((fn) => fn());
}

export function reset() {
  db = copie(SEED);
  enregistrer();
  return db;
}

export function raw() { return charger(); }

/* ----------------------------------------------------------------- lecture */
function collection(entite) {
  const d = charger();
  if (!Array.isArray(d[entite])) d[entite] = [];
  return d[entite];
}

/**
 * @param {string} entite
 * @param {{where?:object, search?:string, sort?:string, dir?:"asc"|"desc",
 *          publiesSeulement?:boolean, limit?:number}} options
 */
export function list(entite, options = {}) {
  let rows = collection(entite).slice();
  const { where, search, sort, dir, publiesSeulement, limit } = options;

  if (publiesSeulement) {
    rows = rows.filter((r) => !("statutPublication" in r) || r.statutPublication === "publie");
  }
  if (where) {
    for (const k of Object.keys(where)) {
      const v = where[k];
      if (v === "" || v === null || v === undefined) continue;
      rows = rows.filter((r) =>
        Array.isArray(r[k]) ? r[k].includes(v) : String(r[k]) === String(v));
    }
  }
  if (search) {
    const q = normalise(search);
    rows = rows.filter((r) => normalise(JSON.stringify(r)).includes(q));
  }
  if (sort) {
    const sens = dir === "desc" ? -1 : 1;
    rows.sort((a, b) => {
      const x = a[sort], y = b[sort];
      if (typeof x === "number" && typeof y === "number") return (x - y) * sens;
      return String(x ?? "").localeCompare(String(y ?? ""), "fr") * sens;
    });
  }
  return limit ? rows.slice(0, limit) : rows;
}

export function get(entite, id) {
  return collection(entite).find((r) => String(r.id) === String(id)) || null;
}

/* ---------------------------------------------------------------- écriture */
function prochainId(entite) {
  return collection(entite).reduce((max, r) => (+r.id > max ? +r.id : max), 0) + 1;
}

export function create(entite, objet) {
  const rows = collection(entite);
  const row = { ...copie(objet || {}), id: prochainId(entite) };
  rows.unshift(row);
  enregistrer();
  return row;
}

export function update(entite, id, patch) {
  const row = get(entite, id);
  if (!row) return null;
  Object.assign(row, patch);
  enregistrer();
  return row;
}

export function remove(entite, id) {
  const rows = collection(entite);
  const i = rows.findIndex((r) => String(r.id) === String(id));
  if (i === -1) return false;
  rows.splice(i, 1);
  enregistrer();
  return true;
}

/* Singleton : paramètres du site. Il n'a plus d'écran dédié dans le
   back-office, mais le site public s'en sert (pied de page, coordonnées). */
export function settings(patch) {
  const d = charger();
  if (patch) { Object.assign(d.parametres, patch); enregistrer(); }
  return d.parametres;
}

/* ================================================================= React ===
   Un seul point d'abonnement : tout composant qui lit les données se
   réabonne à la version du store et se redessine à chaque écriture.
   ========================================================================= */
function souscrire(fn) {
  abonnes.add(fn);
  return () => abonnes.delete(fn);
}
const lireVersion = () => version;

/** Redessine le composant à chaque écriture, et renvoie le résultat de `selecteur`. */
export function useStore(selecteur) {
  useSyncExternalStore(souscrire, lireVersion, lireVersion);
  const calculer = useCallback(selecteur, [selecteur]);
  return calculer();
}

/** Variante sans sélecteur : renvoie simplement la version courante. */
export function useVersion() {
  return useSyncExternalStore(souscrire, lireVersion, lireVersion);
}

/* ------------------------------------------------------------- utilitaires */
export function normalise(s) {
  return String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function ref(liste, id) {
  return (REFERENTIELS[liste] || []).find((x) => x.id === id) || null;
}
export function refLabel(liste, id) {
  const r = ref(liste, id);
  return r ? r.label : (id || "");
}

/* ------------------------------------------------------------------ métier */
export function statutExposition(expo) {
  const maintenant = new Date();
  const a = expo.dateDebut ? new Date(expo.dateDebut) : null;
  const b = expo.dateFin ? new Date(expo.dateFin) : null;
  if (a && maintenant < a) return "a-venir";
  if (b && maintenant > b) return "passee";
  return "en-cours";
}
export function statutExpositionLabel(expo) {
  return { "a-venir": "À venir", "en-cours": "En cours", passee: "Passée" }[statutExposition(expo)];
}

export function prochainesSeances(limite) {
  const out = [];
  for (const a of list("ateliers", { publiesSeulement: true })) {
    for (const s of a.seances || []) {
      if (s.dateHeure) out.push({ atelier: a, seance: s });
    }
  }
  out.sort((x, y) => new Date(x.seance.dateHeure) - new Date(y.seance.dateHeure));
  return limite ? out.slice(0, limite) : out;
}

export function prochainsEvenements(limite) {
  const now = new Date();
  const borne = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const rows = list("evenements", { publiesSeulement: true })
    .filter((e) => e.debut && new Date(e.debut) >= borne)
    .sort((a, b) => new Date(a.debut) - new Date(b.debut));
  return limite ? rows.slice(0, limite) : rows;
}

export function expositionEnCours() {
  const rows = list("expositions", { publiesSeulement: true });
  return rows.find((e) => statutExposition(e) === "en-cours") || rows[0] || null;
}

export function horairesResume() {
  const ouverts = list("horaires").filter((h) => !h.ferme);
  if (!ouverts.length) return "Fermé";
  const o = ouverts[0];
  return `${o.heureOuverture.replace(":", "h")} – ${o.heureFermeture.replace(":", "h")}`;
}

export function ouvertAujourdhui() {
  const jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const nom = jours[new Date().getDay()];
  const h = list("horaires").find((x) => x.jour === nom);
  if (!h || h.ferme) return { ouvert: false, texte: "Fermé aujourd'hui" };
  return {
    ouvert: true,
    texte: `Ouvert aujourd'hui · ${h.heureOuverture.replace(":", "h")} – ${h.heureFermeture.replace(":", "h")}`
  };
}

/* ------------------------------------------------- clients et partenaires
   Deux publics réservent, et la différence n'est pas cosmétique : le client
   paie en ligne au tarif public ; le partenaire réserve depuis son espace, au
   tarif de son contrat, et n'est jamais débité sur le site. Les fonctions
   ci-dessous concentrent cette règle ; ailleurs, on se contente de les
   appeler.
   ------------------------------------------------------------------------ */
export function partenaire(id) { return get("partenaires", id); }

/** Devis d'une réservation. `partenaireId` nul = particulier. */
export function devis(atelierId, participants, partenaireId) {
  const a = get("ateliers", atelierId) || {};
  const p = partenaireId ? partenaire(partenaireId) : null;
  const n = Math.max(1, +participants || 1);
  const brut = (+a.tarif || 0) * n;
  const remise = p && p.statut === "actif" ? (+p.remise || 0) : 0;
  const net = Math.round(brut * (100 - remise)) / 100;
  return {
    atelier: a, partenaire: p, participants: n,
    tarifUnitaire: +a.tarif || 0,
    montantBrut: brut, remise,
    economie: brut - net, montantNet: net,
    moyenPaiement: p ? (p.modalitePaiement || "facture_30") : "carte",
    paiementEnLigne: !p
  };
}

/** Quota annuel. Épuisé, il ne ferme pas la porte : il bascule en validation. */
export function quota(partenaireId) {
  const p = partenaire(partenaireId);
  if (!p) return null;
  const annuel = +p.quotaAnnuel || 0;
  const consomme = +p.quotaConsomme || 0;
  return {
    annuel, consomme,
    restant: Math.max(0, annuel - consomme),
    pourcentage: annuel ? Math.min(100, Math.round((consomme / annuel) * 100)) : 0,
    epuise: annuel > 0 && consomme >= annuel
  };
}

/* ------------------------------------------------------------------ panier
   Le panier est l'état du visiteur, pas une donnée de la Maison : il vit dans
   le même stockage pour survivre au rechargement, mais aucun écran du
   back-office ne le liste. C'est la COMMANDE, une fois passée, qui devient
   une donnée — et qui décompte le stock.
   ------------------------------------------------------------------------ */
export function panier() {
  const d = charger();
  if (!Array.isArray(d.panier)) d.panier = [];
  return d.panier;
}

/** Lignes du panier. Chaque ligne porte une copie du produit prise au moment
    de l'ajout — titre, prix, stock connu. Le panier est un état de navigateur :
    il n'a pas à interroger le catalogue pour s'afficher, et ce qu'il affiche
    n'engage personne. C'est le serveur qui, à la commande, relit le catalogue
    et tranche. */
export function lignesPanier() {
  return panier()
    .map((l) => {
      const produit = l.produit || get("produits", l.produitId);
      if (!produit) return null;
      const quantite = Math.max(1, +l.quantite || 1);
      const stock = +produit.stock || 0;
      return {
        produit, quantite, stock,
        excedent: quantite > stock,
        total: quantite * (+produit.prix || 0)
      };
    })
    .filter(Boolean);
}

export function articlesPanier() {
  return lignesPanier().reduce((a, l) => a + l.quantite, 0);
}

/** Ajoute, sans jamais dépasser le stock. Renvoie ce qui a réellement été
    retenu, pour que l'écran puisse le dire plutôt que de mentir. */
export function ajouterAuPanier(produitOuId, quantite = 1) {
  /* On accepte l'objet produit venu de l'API, ou un identifiant seul — le
     second cas ne sert plus qu'aux tests. */
  const produit = typeof produitOuId === "object" ? produitOuId : get("produits", produitOuId);
  if (!produit) return { ok: false, raison: "introuvable" };
  const produitId = produit.id;
  const stock = +produit.stock || 0;
  if (stock <= 0) return { ok: false, raison: "epuise", produit };

  const lignes = panier();
  const existante = lignes.find((l) => String(l.produitId) === String(produitId));
  const voulue = (existante ? +existante.quantite || 0 : 0) + Math.max(1, +quantite || 1);
  const retenue = Math.min(voulue, stock);

  /* La copie conservée est volontairement maigre : de quoi afficher la ligne,
     rien de plus. */
  const copieProduit = {
    id: produit.id, titre: produit.titre, prix: +produit.prix || 0,
    image: produit.image, stock, createurArtisan: produit.createurArtisan,
    modaliteLivraison: produit.modaliteLivraison || ""
  };

  if (existante) { existante.quantite = retenue; existante.produit = copieProduit; }
  else lignes.push({ produitId: produit.id, quantite: retenue, produit: copieProduit });
  enregistrer();
  return { ok: true, produit, quantite: retenue, plafonne: retenue < voulue, stock };
}

export function changerQuantite(produitId, quantite) {
  const lignes = panier();
  const ligne = lignes.find((l) => String(l.produitId) === String(produitId));
  if (!ligne) return null;
  const stock = +(ligne.produit?.stock ?? get("produits", produitId)?.stock) || 0;
  const q = Math.max(0, Math.min(+quantite || 0, stock));
  if (q === 0) return retirerDuPanier(produitId);
  ligne.quantite = q;
  enregistrer();
  return ligne;
}

export function retirerDuPanier(produitId) {
  const lignes = panier();
  const i = lignes.findIndex((l) => String(l.produitId) === String(produitId));
  if (i === -1) return false;
  lignes.splice(i, 1);
  enregistrer();
  return true;
}

export function viderPanier() {
  const d = charger();
  d.panier = [];
  enregistrer();
}

/** Totaux du panier pour un mode de remise donné : « retrait » ou
    « expedition ». Les frais sont ceux des paramètres du site, offerts
    au-delà de la franchise. */
export function totalPanier(mode = "retrait") {
  const lignes = lignesPanier();
  const p = settings();
  const sousTotal = lignes.reduce((a, l) => a + l.total, 0);
  /* Un produit marqué « retrait sur place uniquement » interdit l'expédition
     de tout le panier : on ne coupe pas une commande en deux. */
  const expeditionPossible = lignes.length > 0 &&
    lignes.every((l) => !/uniquement/i.test(l.produit.modaliteLivraison || ""));
  const franchise = +p.franchiseLivraison || 0;
  const frais = mode === "expedition" && expeditionPossible && sousTotal < franchise
    ? (+p.fraisLivraison || 0) : 0;
  return {
    lignes,
    articles: lignes.reduce((a, l) => a + l.quantite, 0),
    sousTotal, frais, total: sousTotal + frais,
    expeditionPossible, franchise,
    excedent: lignes.some((l) => l.excedent)
  };
}

export function referenceCommande() {
  const an = new Date().getFullYear();
  const n = list("commandes").length + 6;
  return `BQ-${an}-${String(n).padStart(4, "0")}`;
}

/** Passe la commande : enregistre la ligne, décompte le stock, vide le panier.
    Le prix est recopié dans chaque ligne — une commande doit rester lisible
    telle qu'elle a été passée, même si le catalogue change ensuite. */
export function passerCommande(infos) {
  const mode = infos.mode === "expedition" ? "expedition" : "retrait";
  const t = totalPanier(mode);
  if (!t.lignes.length || t.excedent) return null;

  const commande = create("commandes", {
    reference: referenceCommande(),
    date: new Date().toISOString().slice(0, 16),
    nom: infos.nom || "", email: infos.email || "", telephone: infos.telephone || "",
    mode, adresse: mode === "expedition" ? (infos.adresse || "") : "",
    lignes: t.lignes.map((l) => ({
      produitId: l.produit.id,
      titre: l.produit.titre,
      prixUnitaire: +l.produit.prix || 0,
      quantite: l.quantite
    })),
    articles: t.articles, sousTotal: t.sousTotal, fraisLivraison: t.frais, total: t.total,
    moyenPaiement: infos.paiement === "carte" ? "carte" : "sur_place",
    statutPaiement: infos.paiement === "carte" ? "paye" : "attente",
    statut: "a_preparer",
    note: infos.note || ""
  });

  /* Le stock se décompte à la commande, comme les places d'une séance se
     décomptent à la confirmation. */
  for (const l of t.lignes) {
    const p = get("produits", l.produit.id);
    if (p) update("produits", p.id, { stock: Math.max(0, (+p.stock || 0) - l.quantite) });
  }
  viderPanier();
  return commande;
}

export function referenceReservation() {
  const an = new Date().getFullYear();
  const n = list("reservations").length + 142;
  return `MO-${an}-${String(n).padStart(4, "0")}`;
}

/* Session du portail partenaire — sessionStorage : c'est une maquette,
   la vraie authentification viendra du backend. */
const CLE_SESSION = "mo.partenaire.session";
export function sessionPartenaire(id) {
  try {
    if (id === null) { window.sessionStorage.removeItem(CLE_SESSION); version += 1; abonnes.forEach((f) => f()); return null; }
    if (id !== undefined) { window.sessionStorage.setItem(CLE_SESSION, String(id)); version += 1; abonnes.forEach((f) => f()); return partenaire(id); }
    const v = window.sessionStorage.getItem(CLE_SESSION);
    return v ? partenaire(v) : null;
  } catch (e) { return null; }
}

export function reservationsPartenaire(id) {
  return list("reservations", { where: { partenaireId: +id }, sort: "date", dir: "desc" });
}
export function facturesPartenaire(id) {
  return list("factures", { where: { partenaireId: +id }, sort: "dateEmission", dir: "desc" });
}

export { REFERENTIELS };
