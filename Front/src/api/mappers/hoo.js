import { HOO } from "../sources.js";

/* ============================================================================
   Traduction HouseOfOrality → vocabulaire de ce front.

   L'API « hoo » parle anglais, en Guid ; les écrans parlent français, avec les
   noms de champs de la maquette. Plutôt que de renommer partout, la frontière
   est ici : chaque domaine branché sur « hoo » ajoute ses fonctions de
   traduction dans ce fichier, et les écrans ne voient jamais la différence.

   Les identifiants restent des chaînes (Guid) : les écrans les transmettent
   tels quels, ils ne calculent jamais dessus.
   ========================================================================== */

/** Le profil affiché quand un compte en cumule plusieurs : le plus large. */
const ORDRE_ROLES = ["admin", "editeur", "documentaliste", "boutique", "accueil"];

function rolePrincipal(roles = []) {
  return ORDRE_ROLES.find((r) => roles.includes(r)) ?? roles[0] ?? null;
}

function decodageBase64Url(chaine = "") {
  const base64 = chaine.replace(/-/g, "+").replace(/_/g, "/");
  const rembourrage = "=".repeat((4 - (base64.length % 4 || 4)) % 4);
  try {
    return decodeURIComponent(
      atob(base64 + rembourrage)
        .split("")
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join("")
    );
  } catch {
    return null;
  }
}

function jwtPayload(jeton) {
  if (!jeton || !jeton.includes(".")) return null;
  const [, charge] = jeton.split(".");
  const texte = decodageBase64Url(charge);
  if (!texte) return null;
  try {
    return JSON.parse(texte);
  } catch {
    return null;
  }
}

/**
 * Réponse de users/login et users/refresh-token :
 *   { accessToken, expiresAtUtc, user: { id, email, firstName, lastName, roles, permissions } }
 * → la session que le reste du front connaît (voir SessionDto de l'API historique) :
 *   { jeton, expiration, audience, nom, role, ... }
 */
export function sessionDepuisHoo({ accessToken, expiresAtUtc, user }) {
  if (!user) {
    const charge = jwtPayload(accessToken) || {};
    const email = charge.email || charge.unique_name || charge.sub || null;
    const permissions = Array.isArray(charge.Permission)
      ? charge.Permission
      : charge.Permission
        ? [charge.Permission]
        : [];
    const estSuperAdmin = String(email || "").toLowerCase() === "superadmin@maisonoralite.org";
    return {
      source: HOO,
      jeton: accessToken,
      expiration: expiresAtUtc || (charge.exp ? new Date(charge.exp * 1000).toISOString() : null),
      audience: "agent",
      id: charge.sub || null,
      email,
      nom: estSuperAdmin ? "Super Admin" : (email || "Agent"),
      role: estSuperAdmin ? "admin" : null,
      roles: estSuperAdmin ? ["admin"] : [],
      permissions
    };
  }

  /* Un compte rattaché à un partenaire porte le rôle « partenaire » et lui seul :
     il ouvre l'espace partenaire, pas le back-office. Le serveur le vérifie de
     toute façon à chaque appel. */
  const partenaire = user.roles.includes("partenaire") && !user.roles.some((r) => ORDRE_ROLES.includes(r));
  return {
    source: HOO,
    jeton: accessToken,
    expiration: expiresAtUtc,
    audience: partenaire ? "partenaire" : "agent",
    id: user.id,
    email: user.email,
    nom: `${user.firstName} ${user.lastName}`.trim(),
    role: rolePrincipal(user.roles),
    roles: user.roles,
    permissions: user.permissions
  };
}

/* Les codes d'erreur de « hoo » sont techniques (« Users.InvalidCredentials ») et
   ses messages en anglais. Ceux qu'un écran peut afficher sont traduits ici ; les
   autres retombent sur le message générique du statut HTTP. */
const MESSAGES = {
  "Users.InvalidCredentials": "Adresse e-mail ou mot de passe incorrect.",
  "Users.InvalidRefreshToken": "Session expirée. Reconnectez-vous.",
  "Users.EmailNotUnique": "Un compte existe déjà avec cette adresse.",
  "Users.UnknownRoles": "Profil inconnu.",
  "Validation.General": "Certains champs sont à corriger.",
  "Shop.ProductNotFound": "Ce produit n'est plus au catalogue.",
  "Shop.InsufficientStock": "Un article du panier n'est plus disponible en quantité suffisante. Ajustez les quantités.",
  "Shop.SoldOut": "Un article vient d'être épuisé. Votre commande n'a pas été enregistrée.",
  "Shop.OrderNotFound": "Aucune commande ne correspond à cette référence et à cette adresse.",
  "Shop.ShippingNotAvailable": "Un article du panier se retire uniquement à la Maison : choisissez le retrait sur place.",
  "Shop.InvalidStatusChange": "Cette commande ne peut pas passer à cet état.",
  "Shop.CategoryNotFound": "Cette catégorie n'existe plus.",
  "Bookings.NotEnoughPlaces": "Il ne reste plus assez de places sur cette séance.",
  "Bookings.SessionNotBookable": "Cette séance est passée, annulée, ou commence trop tôt pour être réservée.",
  "Bookings.NotModifiable": "Une réservation annulée ou réalisée ne peut plus être modifiée.",
  "PartnerSpace.NotAPartner": "Cet espace est réservé aux comptes partenaires.",
  "PartnerSpace.PartnerCannotBook": "Votre compte n'a pas de contrat en vigueur : il ne peut pas réserver pour l'instant.",
  "PartnerSpace.ActivityNotFound": "Cet atelier n'est plus proposé.",
  "PartnerSpace.SessionRequired": "Choisissez une séance pour ce groupe.",
  "PartnerSpace.SessionNotFound": "Cette séance n'existe pas pour cet atelier.",
  "PartnerSpace.SessionNotBookable": "Cette séance a déjà eu lieu ou a été annulée.",
  "PartnerSpace.GroupTooLarge": "Le groupe dépasse la capacité de la séance.",
  "PartnerSpace.NotEnoughPlaces": "Il ne reste plus assez de places sur cette séance.",
  "PublicBooking.SessionNotFound": "Cette séance n'existe plus. Choisissez-en une autre.",
  "PublicBooking.SessionNotBookable": "Cette séance a déjà eu lieu ou a été annulée.",
  "PublicBooking.NotEnoughPlaces": "Il ne reste plus assez de places sur cette séance."
};

export function messageDepuisHoo(code) {
  return MESSAGES[code] ?? null;
}

/* ------------------------------------------------------------------ boutique
   Les valeurs fermées de la boutique : celles de « hoo » à gauche, celles que
   les écrans et le magasin local connaissent à droite (voir data/referentiels.js). */
const MODES = { pickup: "retrait", shipping: "expedition" };
const STATUTS = {
  toPrepare: "a_preparer", ready: "prete", handedOver: "remise", shipped: "expediee", cancelled: "annulee"
};
const MOYENS = { atPickup: "sur_place", card: "carte" };
const STATUTS_PAIEMENT = { pending: "attente", paid: "paye" };

const inverse = (table) => Object.fromEntries(Object.entries(table).map(([k, v]) => [v, k]));
const VERS_HOO_MODE = inverse(MODES);

/** Tri du catalogue : le vocabulaire de l'écran → celui de « hoo ». */
const TRIS = { titre: "title", prix: "price", prixDesc: "priceDesc" };

/* Le panier décide « expédition possible ? » en lisant la mention de livraison
   (store.js, totalPanier). « hoo » porte un vrai drapeau pickupOnly : on le
   rend visible dans la mention, pour que la règle du panier et celle du
   serveur ne puissent pas diverger. */
function mentionLivraison(p) {
  const texte = p.deliveryTerms || "";
  return p.pickupOnly && !/uniquement/i.test(texte)
    ? `${texte} — retrait sur place uniquement`.trim()
    : texte;
}

export function parametresCatalogueVersHoo({ categorie, q, tri, page, taille } = {}) {
  return {
    categoryId: categorie || undefined,
    search: q || undefined,
    sort: TRIS[tri] ?? "title",
    page: page || undefined,
    pageSize: taille || undefined
  };
}

export const categorieDepuisHoo = (c) => ({ id: c.id, libelle: c.name });

export function produitResumeDepuisHoo(p) {
  return {
    id: p.id,
    titre: p.title,
    createurArtisan: p.maker,
    prix: p.price,
    stock: p.stock,
    image: p.imageKey,
    categorieId: p.categoryId,
    categorie: p.categoryName,
    modaliteLivraison: mentionLivraison(p),
    retraitSeulement: p.pickupOnly
  };
}

export function produitDepuisHoo(p) {
  return {
    ...produitResumeDepuisHoo(p),
    description: p.description,
    matieres: p.materials,
    dimensions: p.dimensions,
    variantes: p.variants
  };
}

/** PagedList de « hoo » → la page que les écrans connaissent ({ donnees, total, numeroPage, taille }). */
export function pageDepuisHoo(page, traduire) {
  return {
    donnees: page.items.map(traduire),
    total: page.totalCount,
    numeroPage: page.page,
    taille: page.pageSize
  };
}

/* Le corps ne porte que des identifiants et des quantités : les montants sont
   établis par le serveur. */
export function commandeVersHoo({ nom, email, telephone, mode, adresse, note, lignes }) {
  return {
    customerName: nom,
    email,
    phone: telephone || null,
    fulfilment: VERS_HOO_MODE[mode] ?? mode,
    shippingAddress: adresse || null,
    note: note || null,
    lines: lignes.map((l) => ({ productId: l.produitId, quantity: l.quantite }))
  };
}

export function commandeDepuisHoo(o) {
  return {
    id: o.id,
    reference: o.reference,
    date: o.placedAtUtc,
    nom: o.customerName,
    email: o.email,
    telephone: o.phone,
    mode: MODES[o.fulfilment] ?? o.fulfilment,
    adresse: o.shippingAddress,
    note: o.customerNote,
    articles: o.itemCount,
    sousTotal: o.subtotal,
    fraisLivraison: o.shippingCost,
    total: o.total,
    moyenPaiement: MOYENS[o.paymentMethod] ?? o.paymentMethod,
    statutPaiement: STATUTS_PAIEMENT[o.paymentStatus] ?? o.paymentStatus,
    statut: STATUTS[o.status] ?? o.status,
    lignes: (o.lines || []).map((l) => ({
      produitId: l.productId, titre: l.title, prixUnitaire: l.unitPrice, quantite: l.quantity
    }))
  };
}

/* ---------------------------------------------------- ateliers et partenaires */
const MODALITES = {
  invoice30Days: "facture_30", monthlyInvoice: "facture_mensuelle", advanceTransfer: "virement_avance"
};
const STATUTS_RESERVATION = {
  pending: "en_attente", confirmed: "confirmee", cancelled: "annulee", completed: "realisee"
};
const FACTURATION = { toInvoice: "a_facturer", invoiced: "facture", settled: "regle" };
const STATUTS_FACTURE = { issued: "emise", paid: "payee", overdue: "retard" };

const jour = (dateHeure) => (dateHeure ? String(dateHeure).slice(0, 10) : null);

function seanceDepuisHoo(s) {
  return { id: s.id, dateHeure: s.startsAtUtc, placesRestantes: s.remainingSeats, statut: "ouverte" };
}

export function atelierResumeDepuisHoo(a) {
  return {
    id: a.id,
    titre: a.title,
    savoirFaire: a.summary,
    dureeMinutes: a.durationMinutes,
    tarif: a.basePrice,
    placesTotales: (a.sessions || []).reduce((n, s) => n + s.capacity, 0)
  };
}

export function atelierDepuisHoo(a) {
  return {
    ...atelierResumeDepuisHoo(a),
    description: a.summary,
    seances: (a.sessions || []).map(seanceDepuisHoo)
  };
}

export function quotaDepuisHoo(q) {
  return { annuel: q.total, consomme: q.used, restant: q.remaining, pourcentage: q.percentage, epuise: q.exhausted };
}

/* Le profil du partenaire connecté. Les notes internes de l'équipe n'y figurent
   pas : le serveur ne les envoie jamais. */
export function contratDepuisHoo(p) {
  const c = p.contract;
  return {
    id: p.id,
    enseigne: p.tradeName,
    raisonSociale: p.legalName,
    type: p.kind,
    contactNom: p.contactName,
    contactFonction: p.contactRole,
    email: p.email,
    telephone: p.phone,
    ice: p.taxId,
    modalitePaiement: c ? MODALITES[c.paymentTerms] ?? c.paymentTerms : null,
    contratDebut: c ? jour(c.effectiveFromUtc) : null,
    contratFin: c ? jour(c.effectiveToUtc) : null,
    remise: c?.discountPercent ?? 0,
    plafond: c?.creditLimit ?? null,
    conditions: c?.conditions ?? null,
    peutReserver: p.canBook,
    quota: quotaDepuisHoo(p.quota)
  };
}

export function reservationPartenaireDepuisHoo(r) {
  return {
    id: r.id,
    reference: r.reference,
    date: r.bookedAtUtc,
    typeClient: "partenaire",
    atelierId: r.activityId,
    atelier: r.activityTitle,
    seanceId: r.sessionId,
    dateSeance: r.sessionStartsAtUtc,
    participants: r.seats,
    montantBrut: r.grossAmount,
    remise: r.discountPercent,
    montantNet: r.totalAmount,
    statutPaiement: FACTURATION[r.billingStatus] ?? r.billingStatus,
    statut: STATUTS_RESERVATION[r.status] ?? r.status,
    nom: r.contactName,
    email: r.contactEmail
  };
}

export function factureDepuisHoo(f) {
  return {
    id: f.id,
    numero: f.number,
    periode: f.period,
    montantHT: f.amountExclTax,
    tva: f.vatRate,
    montantTTC: f.amountInclTax,
    dateEmission: f.issuedOn,
    dateEcheance: f.dueOn,
    statut: STATUTS_FACTURE[f.status] ?? f.status
  };
}

export function devisDepuisHoo(d) {
  return {
    atelierId: d.activityId,
    atelier: d.activityTitle,
    participants: d.seats,
    tarifUnitaire: d.unitPrice,
    montantBrut: d.grossAmount,
    remise: d.discountPercent,
    economie: d.saving,
    montantNet: d.netAmount,
    moyenPaiement: d.paymentTerms ? MODALITES[d.paymentTerms] ?? d.paymentTerms : "facture_30",
    paiementEnLigne: d.onlinePayment
  };
}

export function reservationVersHoo({ atelierId, seanceId, participants, listeParticipants, note }) {
  return {
    activityId: atelierId,
    sessionId: seanceId || null,
    seats: participants,
    participantList: listeParticipants || null,
    note: note || null
  };
}

/** Réponse d'une réservation partenaire → ce que l'écran lit (statut, référence, montant). */
export function reservationCreeeDepuisHoo(r) {
  return {
    id: r.id,
    reference: r.reference,
    statut: STATUTS_RESERVATION[r.status] ?? r.status,
    participants: r.seats,
    montantBrut: r.grossAmount,
    remise: r.discountPercent,
    montantNet: r.totalAmount,
    quotaDepasse: r.quotaExceeded
  };
}
