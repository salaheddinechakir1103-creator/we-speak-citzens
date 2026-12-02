/* ============================================================================
   MAISON DE L'ORALITÉ — Schémas du back-office
   ----------------------------------------------------------------------------
   Un module = une entrée de cet objet. Les écrans (liste, tiroir de saisie,
   validation) en sont déduits : il n'y a pas d'écran écrit à la main.
   Ajouter un module revient à décrire ses colonnes et ses champs.
   ============================================================================ */

import * as MO from "../lib/store.js";
import { CLES } from "../lib/images.js";
import { dateCourt, dateHeure, duree, prixSec } from "../lib/format.js";
import I from "./icones.jsx";

const R = MO.REFERENTIELS;

/* --------------------------------------------------------------- options */
const opts = (liste) => (R[liste] || []).map((x) => ({ v: x.id, l: x.label }));
const optsDe = (entite, champ) => MO.list(entite).map((x) => ({ v: x.id, l: x[champ] }));
const optsImages = () => CLES.map((k) => ({ v: k, l: k }));

/* Statut de publication : deux valeurs, partout.
   Publié = visible sur le site. Brouillon = invisible. Rien d'autre. */
export const STATUTS_PUBLICATION = [
  { v: "publie", l: "Publié" },
  { v: "brouillon", l: "Brouillon" }
];

const STATUTS_DIFFUSION = [
  { v: "diffusable", l: "Diffusable" },
  { v: "restreint", l: "Restreint" },
  { v: "non_diffusable", l: "Non diffusable" }
];

const COL_STATUT = {
  f: "statutPublication", label: "Statut",
  rendu: (v) => {
    const m = { publie: ["ok", "Publié"], brouillon: ["warn", "Brouillon"] };
    const [ton, l] = m[v] || ["warn", "Brouillon"];
    return <span className={`tag tag--${ton}`}>{l}</span>;
  }
};

const CHAMP_STATUT = {
  f: "statutPublication", label: "Statut de publication", type: "select",
  options: STATUTS_PUBLICATION, requis: true,
  aide: "Un contenu en brouillon reste invisible sur le site public."
};

/* ============================================================== les modules */
export const RES = {

  /* ------------------------------------------------------- programmation */
  expositions: {
    label: "Expositions", singulier: "exposition", genre: "f", groupe: "Programmation", icon: I.expo,
    titre: "titre", tri: "dateDebut", sens: "desc",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "titre", label: "Titre", type: "titre", sous: "sousTitre" },
      { f: "dateDebut", label: "Début", type: "date" },
      { f: "dateFin", label: "Fin", type: "date" },
      { f: "lieu", label: "Lieu" },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "sousTitre", label: "Sous-titre", type: "text" },
      { f: "chapo", label: "Chapô", type: "textarea", requis: true, aide: "Résumé affiché en page d'accueil. 400 caractères maximum." },
      { f: "description", label: "Description", type: "textarea", lignes: 7 },
      { f: "dateDebut", label: "Date de début", type: "date", requis: true, col: 2 },
      { f: "dateFin", label: "Date de fin", type: "date", requis: true, col: 2 },
      { f: "lieu", label: "Lieu", type: "text", requis: true, col: 2 },
      { f: "commissaire", label: "Commissariat", type: "text", col: 2 },
      { f: "image", label: "Image principale", type: "image", requis: true },
      { f: "galerie", label: "Galerie", type: "images" },
      CHAMP_STATUT
    ],
    apercu: (r) => `/exposition/${r.id}`
  },

  evenements: {
    label: "Agenda", singulier: "événement", groupe: "Programmation", icon: I.event,
    titre: "titre", tri: "debut",
    colonnes: [
      { f: "debut", label: "Date", type: "dateheure" },
      { f: "titre", label: "Événement", type: "titre", sous: "type" },
      { f: "lieu", label: "Lieu" },
      { f: "tarif", label: "Tarif", type: "prix" },
      { f: "capacite", label: "Places", type: "nombre" },
      { f: "reservationRequise", label: "Réservation", type: "booleen" },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "type", label: "Type", type: "select", requis: true, col: 2,
        options: ["Veillée", "Rencontre", "Projection", "Concert", "Conférence", "Résidence", "Visite", "Lecture"].map((x) => ({ v: x, l: x })) },
      { f: "lieu", label: "Lieu", type: "text", requis: true, col: 2 },
      { f: "debut", label: "Début", type: "dateheure", requis: true, col: 2 },
      { f: "fin", label: "Fin", type: "dateheure", col: 2 },
      { f: "description", label: "Description", type: "textarea", lignes: 4 },
      { f: "tarif", label: "Tarif (MAD)", type: "number", col: 3, aide: "0 = entrée libre" },
      { f: "capacite", label: "Capacité", type: "number", col: 3 },
      { f: "reservationRequise", label: "Réservation obligatoire", type: "case", col: 3 },
      { f: "intervenants", label: "Intervenants", type: "multiselect", options: () => optsDe("personnes", "nom") },
      { f: "expositionId", label: "Rattaché à une exposition", type: "select",
        options: () => [{ v: "", l: "Aucune" }, ...optsDe("expositions", "titre")] },
      { f: "image", label: "Image", type: "image" },
      CHAMP_STATUT
    ],
    apercu: () => "/programmation#agenda"
  },

  ateliers: {
    label: "Ateliers", singulier: "atelier", groupe: "Programmation", icon: I.atelier,
    titre: "titre", tri: "titre",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "titre", label: "Atelier", type: "titre", sous: "savoirFaire" },
      { f: "intervenantId", label: "Intervenant", rendu: (v) => MO.get("personnes", v)?.nom || "—" },
      { f: "duree", label: "Durée", rendu: (v) => duree(v) },
      { f: "tarif", label: "Tarif", type: "prix" },
      { f: "seances", label: "Séances", rendu: (v) => {
          const n = (v || []).length;
          const libres = (v || []).reduce((a, s) => a + (+s.placesRestantes || 0), 0);
          return <span className="tag tag--flat">{n} séance{n > 1 ? "s" : ""} · {libres} places</span>;
        } },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "savoirFaire", label: "Savoir-faire transmis", type: "text", requis: true },
      { f: "description", label: "Description", type: "textarea", lignes: 6, requis: true },
      { f: "intervenantId", label: "Intervenant", type: "select", requis: true, col: 2, options: () => optsDe("personnes", "nom") },
      { f: "publicVise", label: "Public visé", type: "text", col: 2 },
      { f: "duree", label: "Durée (minutes)", type: "number", requis: true, col: 3 },
      { f: "capacite", label: "Capacité", type: "number", requis: true, col: 3 },
      { f: "tarif", label: "Tarif (MAD)", type: "number", requis: true, col: 3 },
      { f: "langues", label: "Langues", type: "cases", options: () => opts("langues") },
      { f: "materielInclus", label: "Matériel inclus dans le tarif", type: "case" },
      { f: "seances", label: "Séances", type: "seances",
        aide: "Une séance sans date correspond à un atelier proposé uniquement sur demande." },
      { f: "image", label: "Image principale", type: "image", requis: true },
      { f: "galerie", label: "Galerie", type: "images" },
      { f: "ressourcesLiees", label: "Ressources liées", type: "multiselect", options: () => optsDe("ressources", "titre") },
      CHAMP_STATUT
    ],
    apercu: (r) => `/atelier/${r.id}`
  },

  demandes: {
    label: "Messages et demandes", singulier: "demande", genre: "f", groupe: "Programmation", icon: I.demande,
    titre: "nom", tri: "date", sens: "desc",
    pastille: () => MO.list("demandes").filter((d) => d.statut === "recue").length,
    colonnes: [
      { f: "date", label: "Reçue le", type: "dateheure" },
      { f: "nom", label: "Demandeur", type: "titre", sous: "email" },
      { f: "objet", label: "Objet", rendu: (v) => {
          const m = {
            atelier: "Atelier", zawya: "Zawya", douirya: "Douirya", groupe: "Groupe",
            ressource: "Ressource", contact: "Contact", presse: "Presse", depot: "Dépôt",
            editorial: "Éditorial", partenariat: "Partenariat"
          };
          return <span className="tag tag--flat">{m[v] || v}</span>;
        } },
      { f: "cible", label: "Concerne" },
      { f: "personnes", label: "Pers.", type: "nombre" },
      { f: "statut", label: "Statut", rendu: (v) => {
          const m = { recue: ["warn", "Reçue"], confirmee: ["ok", "Confirmée"], refusee: ["stop", "Refusée"], close: ["", "Close"] };
          const [ton, l] = m[v] || ["", v];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } }
    ],
    champs: [
      { f: "nom", label: "Nom", type: "text", requis: true, col: 2 },
      { f: "email", label: "E-mail", type: "email", requis: true, col: 2 },
      { f: "telephone", label: "Téléphone", type: "text", col: 2 },
      { f: "personnes", label: "Nombre de personnes", type: "number", col: 2 },
      { f: "objet", label: "Objet", type: "select", requis: true, col: 2,
        options: [
          { v: "contact", l: "Question générale" }, { v: "atelier", l: "Atelier" },
          { v: "groupe", l: "Groupe / scolaire" }, { v: "zawya", l: "Zawya n'Wawal" },
          { v: "douirya", l: "Douirya n'Wawal" }, { v: "ressource", l: "Accès ressource" },
          { v: "partenariat", l: "Candidature partenaire" }, { v: "depot", l: "Dépôt de fonds" },
          { v: "presse", l: "Presse" }, { v: "editorial", l: "Proposition éditoriale" }
        ] },
      { f: "statut", label: "Statut", type: "select", requis: true, col: 2,
        options: [{ v: "recue", l: "Reçue" }, { v: "confirmee", l: "Confirmée" }, { v: "refusee", l: "Refusée" }, { v: "close", l: "Close" }] },
      { f: "cible", label: "Élément concerné", type: "text" },
      { f: "date", label: "Date de réception", type: "dateheure" },
      { f: "message", label: "Message", type: "textarea", lignes: 5 }
    ]
  },

  personnes: {
    label: "Personnes", singulier: "personne", genre: "f", groupe: "Programmation", icon: I.person,
    titre: "nom", tri: "nom",
    colonnes: [
      { f: "photo", label: "", type: "vignette" },
      { f: "nom", label: "Nom", type: "titre", sous: "role" },
      { f: "bio", label: "Notice", type: "tronque" },
      { f: "accordDiffusion", label: "Accord de diffusion", rendu: (v, r) =>
          v ? <span className="tag tag--ok">Signé le {dateCourt(r.dateAccord)}</span>
            : <span className="tag tag--stop">Manquant</span> }
    ],
    champs: [
      { f: "nom", label: "Nom", type: "text", requis: true, col: 2 },
      { f: "role", label: "Rôle ou fonction", type: "text", requis: true, col: 2 },
      { f: "bio", label: "Notice", type: "textarea", lignes: 4 },
      { f: "photo", label: "Portrait", type: "image" },
      { f: "accordDiffusion", label: "Accord de diffusion du nom et du portrait", type: "case",
        aide: "Règle RG-09 : sans accord daté, la fiche existe mais n'est pas publiable." },
      { f: "dateAccord", label: "Date de recueil de l'accord", type: "date" }
    ],
    valider: (v) => v.accordDiffusion && !v.dateAccord
      ? { dateAccord: "Une date est obligatoire dès que l'accord est coché (RG-09)." } : null
  },

  /* --------------------------------------- réservations et partenaires */
  reservations: {
    label: "Réservations", singulier: "réservation", genre: "f",
    groupe: "Réservations et partenaires", icon: I.ticket,
    titre: "reference", tri: "date", sens: "desc",
    pastille: () => MO.list("reservations").filter((r) => r.statut === "en_attente").length,
    colonnes: [
      { f: "reference", label: "Référence", type: "titre", sous: "nom" },
      { f: "typeClient", label: "Public", rendu: (v, r) => v === "partenaire"
          ? <>
              <span className="tag tag--info">Partenaire</span>
              <span className="t__sub">{MO.get("partenaires", r.partenaireId)?.enseigne || "—"}</span>
            </>
          : <span className="tag tag--flat">Particulier</span> },
      { f: "atelierId", label: "Atelier", rendu: (v, r) => (
          <>
            <span className="t__title">{MO.get("ateliers", v)?.titre || "—"}</span>
            <span className="t__sub">{r.dateSeance ? dateHeure(r.dateSeance) : "Date à convenir"}</span>
          </>
        ) },
      { f: "participants", label: "Pers.", type: "nombre" },
      { f: "montantNet", label: "Montant", type: "prix" },
      { f: "statutPaiement", label: "Règlement", rendu: (v) => {
          const s = MO.ref("statutsPaiement", v) || {};
          return <span className={`tag tag--${s.ton || ""}`}>{s.label || "—"}</span>;
        } },
      { f: "statut", label: "État", rendu: (v) => {
          const m = { confirmee: ["ok", "Confirmée"], en_attente: ["warn", "À valider"], annulee: ["stop", "Annulée"] };
          const [ton, l] = m[v] || ["", v];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } }
    ],
    champs: [
      { f: "reference", label: "Référence", type: "text", col: 2, aide: "Générée automatiquement à la création depuis le site." },
      { f: "date", label: "Reçue le", type: "dateheure", col: 2 },
      { f: "typeClient", label: "Public", type: "select", requis: true, col: 2,
        options: [{ v: "client", l: "Particulier — paie en ligne" }, { v: "partenaire", l: "Partenaire — facturé" }] },
      { f: "partenaireId", label: "Partenaire", type: "select", col: 2,
        options: () => [{ v: "", l: "Aucun (particulier)" }, ...optsDe("partenaires", "enseigne")] },
      { f: "atelierId", label: "Atelier", type: "select", requis: true, col: 2, options: () => optsDe("ateliers", "titre") },
      { f: "dateSeance", label: "Date de la séance", type: "dateheure", col: 2, aide: "Laisser vide pour un atelier à la demande." },
      { f: "participants", label: "Participants", type: "number", requis: true, col: 3 },
      { f: "montantBrut", label: "Montant brut (MAD)", type: "number", col: 3 },
      { f: "remise", label: "Remise (%)", type: "number", col: 3 },
      { f: "montantNet", label: "Montant net (MAD)", type: "number", requis: true,
        aide: "Recalculé automatiquement à partir du brut et de la remise à l'enregistrement." },
      { f: "moyenPaiement", label: "Moyen de règlement", type: "select", requis: true, col: 2, options: () => opts("modalitesPaiement") },
      { f: "statutPaiement", label: "Statut du règlement", type: "select", requis: true, col: 2, options: () => opts("statutsPaiement") },
      { f: "statut", label: "État de la réservation", type: "select", requis: true,
        options: [{ v: "confirmee", l: "Confirmée" }, { v: "en_attente", l: "À valider" }, { v: "annulee", l: "Annulée" }] },
      { f: "nom", label: "Nom du demandeur", type: "text", requis: true, col: 2 },
      { f: "email", label: "E-mail", type: "email", requis: true, col: 2 },
      { f: "telephone", label: "Téléphone", type: "text" },
      { f: "listeParticipants", label: "Groupe ou liste nominative", type: "textarea", lignes: 3 },
      { f: "note", label: "Note interne", type: "textarea", lignes: 2 }
    ],
    /* Le montant net n'est jamais saisi à la main : il découle du brut et de la
       remise, sinon les deux divergent au premier oubli. */
    normaliser: (v) => {
      const brut = +v.montantBrut || 0, rem = +v.remise || 0;
      if (brut) v.montantNet = Math.round(brut * (100 - rem)) / 100;
      if (v.typeClient === "client") { v.partenaireId = null; v.remise = 0; }
      return v;
    },
    valider: (v) => {
      if (v.typeClient === "partenaire" && !v.partenaireId)
        return { partenaireId: "Une réservation partenaire doit être rattachée à un partenaire." };
      if (v.typeClient === "partenaire" && v.moyenPaiement === "carte")
        return { moyenPaiement: "Un partenaire n'est jamais débité sur le site : il est facturé selon son contrat." };
      if (v.typeClient === "client" && String(v.moyenPaiement).startsWith("facture"))
        return { moyenPaiement: "La facturation est réservée aux partenaires sous contrat." };
      return null;
    }
  },

  partenaires: {
    label: "Partenaires", singulier: "partenaire", groupe: "Réservations et partenaires", icon: I.handshake,
    titre: "enseigne", tri: "enseigne",
    pastille: () => MO.list("partenaires").filter((p) => p.statut === "candidature").length,
    colonnes: [
      { f: "enseigne", label: "Partenaire", type: "titre", sous: "contactNom" },
      { f: "type", label: "Type", rendu: (v) => <span className="tag tag--flat">{MO.refLabel("typesPartenaire", v)}</span> },
      { f: "remise", label: "Remise", rendu: (v) => <span className="t__num">{+v || 0} %</span> },
      { f: "quotaAnnuel", label: "Quota consommé", rendu: (v, r) => {
          const q = MO.quota(r.id) || {};
          if (!q.annuel) return <span className="t__sub">Sans quota</span>;
          const ton = q.epuise ? "stop" : q.pourcentage > 80 ? "warn" : "ok";
          return (
            <>
              <span className={`tag tag--${ton}`}>{q.consomme} / {q.annuel}</span>
              <span className="t__sub">{q.restant} places restantes</span>
            </>
          );
        } },
      { f: "modalitePaiement", label: "Règlement", rendu: (v) => <span className="t__sub">{MO.refLabel("modalitesPaiement", v)}</span> },
      { f: "contratFin", label: "Contrat", rendu: (v, r) => {
          if (!r.contratDebut) return <span className="tag tag--warn">À établir</span>;
          const fini = new Date(v) < new Date();
          return <span className={`tag tag--${fini ? "stop" : "ok"}`}>{dateCourt(r.contratDebut)} → {dateCourt(v)}</span>;
        } },
      { f: "statut", label: "État", rendu: (v) => {
          const m = { actif: ["ok", "Actif"], candidature: ["warn", "Candidature"], suspendu: ["stop", "Suspendu"] };
          const [ton, l] = m[v] || ["", v];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } }
    ],
    champs: [
      { f: "enseigne", label: "Enseigne affichée", type: "text", requis: true, col: 2 },
      { f: "raisonSociale", label: "Raison sociale", type: "text", requis: true, col: 2 },
      { f: "type", label: "Type de structure", type: "select", requis: true, col: 2, options: () => opts("typesPartenaire") },
      { f: "statut", label: "État du compte", type: "select", requis: true, col: 2,
        options: [{ v: "actif", l: "Actif" }, { v: "candidature", l: "Candidature à instruire" }, { v: "suspendu", l: "Suspendu" }] },
      { f: "contactNom", label: "Personne à contacter", type: "text", requis: true, col: 2 },
      { f: "contactFonction", label: "Fonction", type: "text", col: 2 },
      { f: "email", label: "E-mail", type: "email", requis: true, col: 2 },
      { f: "telephone", label: "Téléphone", type: "text", col: 2 },
      { f: "adresse", label: "Adresse", type: "text", col: 2 },
      { f: "ice", label: "ICE", type: "text", col: 2, aide: "Identifiant commun de l'entreprise, pour la facturation." },
      { f: "identifiant", label: "Identifiant du portail", type: "text", col: 2, aide: "Sert à la connexion à l'espace partenaire." },
      { f: "modalitePaiement", label: "Modalité de règlement", type: "select", requis: true, col: 2,
        options: () => R.modalitesPaiement.filter((m) => m.public === "partenaire").map((m) => ({ v: m.id, l: m.label })),
        aide: "Un partenaire ne paie jamais sur le site : il est facturé." },
      { f: "contratDebut", label: "Début du contrat", type: "date", col: 2 },
      { f: "contratFin", label: "Fin du contrat", type: "date", col: 2 },
      { f: "remise", label: "Remise contractuelle (%)", type: "number", col: 3 },
      { f: "quotaAnnuel", label: "Quota annuel (places)", type: "number", col: 3 },
      { f: "quotaConsomme", label: "Quota consommé", type: "number", col: 3 },
      { f: "plafond", label: "Plafond d'encours (MAD)", type: "number" },
      { f: "conditions", label: "Conditions particulières", type: "textarea", lignes: 3,
        aide: "Affichées telles quelles dans l'espace du partenaire." },
      { f: "notes", label: "Notes internes", type: "textarea", lignes: 2, aide: "Non visibles par le partenaire." }
    ],
    valider: (v) => {
      if (+v.remise < 0 || +v.remise > 100) return { remise: "La remise doit être comprise entre 0 et 100 %." };
      if (v.contratDebut && v.contratFin && v.contratFin <= v.contratDebut)
        return { contratFin: "La fin du contrat doit être postérieure à son début." };
      if (v.statut === "actif" && !v.contratDebut)
        return { contratDebut: "Un partenaire actif doit avoir un contrat daté." };
      return null;
    },
    apres: "quotas"
  },

  factures: {
    label: "Facturation", singulier: "facture", genre: "f",
    groupe: "Réservations et partenaires", icon: I.invoice,
    titre: "numero", tri: "dateEmission", sens: "desc",
    pastille: () => MO.list("factures").filter((f) => f.statut === "retard").length,
    colonnes: [
      { f: "numero", label: "Numéro", type: "titre", sous: "periode" },
      { f: "partenaireId", label: "Partenaire", rendu: (v) => MO.get("partenaires", v)?.enseigne || "—" },
      { f: "dateEmission", label: "Émission", type: "date" },
      { f: "dateEcheance", label: "Échéance", rendu: (v, r) => {
          if (!v) return "—";
          const retard = r.statut !== "payee" && new Date(v) < new Date();
          return <>{dateCourt(v)}{retard && <span className="t__sub" style={{ color: "var(--stop)" }}>dépassée</span>}</>;
        } },
      { f: "montantHT", label: "HT", type: "prix" },
      { f: "montantTTC", label: "TTC", type: "prix" },
      { f: "statut", label: "État", rendu: (v) => {
          const m = { payee: ["ok", "Payée"], emise: ["info", "Émise"], retard: ["stop", "En retard"], brouillon: ["warn", "Brouillon"] };
          const [ton, l] = m[v] || ["", v];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } }
    ],
    champs: [
      { f: "numero", label: "Numéro de facture", type: "text", requis: true, col: 2 },
      { f: "partenaireId", label: "Partenaire", type: "select", requis: true, col: 2, options: () => optsDe("partenaires", "enseigne") },
      { f: "periode", label: "Période facturée", type: "text", col: 2, aide: "Par exemple « Septembre 2026 »." },
      { f: "statut", label: "État", type: "select", requis: true, col: 2,
        options: [{ v: "brouillon", l: "Brouillon" }, { v: "emise", l: "Émise" }, { v: "payee", l: "Payée" }, { v: "retard", l: "En retard" }] },
      { f: "montantHT", label: "Montant HT (MAD)", type: "number", requis: true, col: 3 },
      { f: "tva", label: "TVA (%)", type: "number", col: 3 },
      { f: "montantTTC", label: "Montant TTC (MAD)", type: "number", col: 3, aide: "Calculé automatiquement à l'enregistrement." },
      { f: "dateEmission", label: "Date d'émission", type: "date", col: 2 },
      { f: "dateEcheance", label: "Date d'échéance", type: "date", col: 2 },
      { f: "reservations", label: "Réservations rattachées", type: "multiselect",
        options: () => MO.list("reservations", { where: { typeClient: "partenaire" } })
          .map((r) => ({ v: r.id, l: `${r.reference} — ${prixSec(r.montantNet)}` })) }
    ],
    normaliser: (v) => {
      const ht = +v.montantHT || 0;
      const tva = v.tva == null ? 20 : +v.tva;
      v.tva = tva;
      v.montantTTC = Math.round(ht * (100 + tva)) / 100;
      return v;
    },
    valider: (v) => v.statut !== "brouillon" && !v.dateEmission
      ? { dateEmission: "Une facture émise doit porter une date d'émission." } : null
  },

  /* -------------------------------------------------- éditions et vente */
  collections: {
    label: "Collections AWAL", singulier: "collection", genre: "f", groupe: "Éditions et vente", icon: I.collection,
    titre: "titre", tri: "titre",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "titre", label: "Collection", type: "titre" },
      { f: "categorie", label: "Catégorie", rendu: (v) => {
          const c = MO.ref("categoriesAwal", v) || {};
          return <span className="tag tag--flat" style={{ color: `var(--awal-${v}-t)` }}>{c.tifinagh} {c.label}</span>;
        } },
      { f: "ligneEditoriale", label: "Ligne éditoriale", type: "tronque" },
      { f: "id", label: "Titres", rendu: (v) => MO.list("ouvrages", { where: { collectionId: v } }).length }
    ],
    champs: [
      { f: "titre", label: "Titre de la collection", type: "text", requis: true, col: 2 },
      { f: "categorie", label: "Catégorie éditoriale", type: "select", requis: true, col: 2,
        options: () => opts("categoriesAwal"), aide: "Détermine la couleur de repérage et le pictogramme tifinagh." },
      { f: "ligneEditoriale", label: "Ligne éditoriale", type: "textarea", lignes: 3 },
      { f: "image", label: "Image", type: "image" }
    ]
  },

  ouvrages: {
    label: "Ouvrages", singulier: "ouvrage", groupe: "Éditions et vente", icon: I.book,
    titre: "titre", tri: "datePublication", sens: "desc",
    colonnes: [
      { f: "couverture", label: "", type: "vignette" },
      { f: "titre", label: "Ouvrage", type: "titre" },
      { f: "auteurs", label: "Auteurs", rendu: (v) => (v || []).map((i) => MO.get("personnes", i)?.nom).filter(Boolean).join(", ") },
      { f: "collectionId", label: "Collection", rendu: (v) => MO.get("collections", v)?.titre || "—" },
      { f: "datePublication", label: "Parution", type: "date" },
      { f: "prix", label: "Prix", type: "prix" },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "collectionId", label: "Collection", type: "select", requis: true, col: 2, options: () => optsDe("collections", "titre") },
      { f: "langue", label: "Langue principale", type: "select", col: 2, options: () => opts("langues") },
      { f: "auteurs", label: "Auteurs et contributeurs", type: "multiselect", options: () => optsDe("personnes", "nom"),
        aide: "Le rôle exact (auteur, illustrateur, chercheur, traducteur) se précise dans la description tant que la relation n'est pas qualifiée." },
      { f: "description", label: "Description", type: "textarea", lignes: 4, requis: true },
      { f: "extrait", label: "Extrait", type: "textarea", lignes: 3 },
      { f: "format", label: "Format", type: "text", col: 2 },
      { f: "pagination", label: "Pagination", type: "number", col: 2 },
      { f: "datePublication", label: "Date de parution", type: "date", col: 3 },
      { f: "isbn", label: "ISBN", type: "text", col: 3, aide: "Format ISBN-13" },
      { f: "prix", label: "Prix (MAD)", type: "number", col: 3 },
      { f: "couverture", label: "Couverture", type: "image", requis: true },
      { f: "produitId", label: "Décliné en produit boutique", type: "select",
        options: () => [{ v: "", l: "Aucun" }, ...optsDe("produits", "titre")],
        aide: "Relation DÉCLINER EN : facultative des deux côtés." },
      CHAMP_STATUT
    ],
    apercu: (r) => `/ouvrage/${r.id}`,
    valider: (v) => v.isbn && !/^97[89][- 0-9]{10,15}$/.test(String(v.isbn).trim())
      ? { isbn: "Format attendu : ISBN-13, commençant par 978 ou 979." } : null
  },

  produits: {
    label: "Produits", singulier: "produit", groupe: "Éditions et vente", icon: I.shop,
    titre: "titre", tri: "titre",
    pastille: () => MO.list("produits").filter((p) => p.stock === 0).length,
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "titre", label: "Produit", type: "titre", sous: "createurArtisan" },
      { f: "categorieId", label: "Catégorie", rendu: (v) => MO.get("categoriesProduit", v)?.libelle || "—" },
      { f: "prix", label: "Prix", type: "prix" },
      { f: "stock", label: "Stock", rendu: (v) => {
          if (v === 0) return <span className="tag tag--stop">Épuisé</span>;
          if (v <= 5) return <span className="tag tag--warn">{v} restants</span>;
          return <span className="tag tag--ok">{v}</span>;
        } },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "categorieId", label: "Catégorie", type: "select", requis: true, col: 2, options: () => optsDe("categoriesProduit", "libelle") },
      { f: "ouvrageId", label: "Correspond à un ouvrage AWAL", type: "select", col: 2,
        options: () => [{ v: "", l: "Aucun" }, ...optsDe("ouvrages", "titre")] },
      { f: "description", label: "Description", type: "textarea", lignes: 4, requis: true },
      { f: "createurArtisan", label: "Créateur, artisan ou éditeur", type: "text", col: 2 },
      { f: "matieres", label: "Matières", type: "text", col: 2 },
      { f: "dimensions", label: "Dimensions", type: "text", col: 2 },
      { f: "variantes", label: "Variantes", type: "text", col: 2 },
      { f: "prix", label: "Prix (MAD)", type: "number", requis: true, col: 2 },
      { f: "stock", label: "Stock", type: "number", requis: true, col: 2 },
      { f: "modaliteLivraison", label: "Modalité de livraison", type: "select",
        options: [
          { v: "Retrait sur place ou expédition", l: "Retrait sur place ou expédition" },
          { v: "Retrait sur place uniquement", l: "Retrait sur place uniquement" },
          { v: "Retrait sur place ou expédition (emballage renforcé)", l: "Expédition en emballage renforcé" },
          { v: "Retrait sur place ou expédition assurée", l: "Expédition assurée" }
        ] },
      { f: "image", label: "Image principale", type: "image", requis: true },
      { f: "galerie", label: "Galerie", type: "images" },
      CHAMP_STATUT
    ],
    apercu: (r) => `/produit/${r.id}`
  },

  commandes: {
    label: "Commandes", singulier: "commande", genre: "f", groupe: "Éditions et vente", icon: I.cart,
    titre: "reference", tri: "date", sens: "desc",
    pastille: () => MO.list("commandes").filter((c) => c.statut === "a_preparer").length,
    colonnes: [
      { f: "reference", label: "Référence", type: "titre", sous: "nom" },
      { f: "date", label: "Passée le", type: "dateheure" },
      { f: "articles", label: "Art.", type: "nombre" },
      { f: "mode", label: "Remise", rendu: (v) => (
          <span className="tag tag--flat">{v === "expedition" ? "Expédition" : "Retrait sur place"}</span>
        ) },
      { f: "total", label: "Total", type: "prix" },
      { f: "statutPaiement", label: "Règlement", rendu: (v) => {
          const r = MO.ref("statutsPaiement", v) || {};
          return <span className={`tag tag--${r.ton || ""}`}>{r.label || "—"}</span>;
        } },
      { f: "statut", label: "État", rendu: (v) => {
          const m = {
            a_preparer: ["warn", "À préparer"], prete: ["info", "Prête"],
            expediee: ["ok", "Expédiée"], remise: ["ok", "Remise"], annulee: ["stop", "Annulée"]
          };
          const [ton, l] = m[v] || ["", v];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } }
    ],
    champs: [
      { f: "reference", label: "Référence", type: "text", col: 2, aide: "Générée à la commande depuis le site." },
      { f: "date", label: "Passée le", type: "dateheure", col: 2 },
      /* Le contenu de la commande ne se rectifie pas à la main : on en change
         l'état, on ne réécrit pas ce que le client a commandé. */
      { f: "lignes", label: "Articles commandés", type: "lignes",
        aide: "Lecture seule. Une erreur de contenu se corrige par une annulation et une nouvelle commande." },
      { f: "nom", label: "Nom du client", type: "text", requis: true, col: 2 },
      { f: "email", label: "E-mail", type: "email", requis: true, col: 2 },
      { f: "telephone", label: "Téléphone", type: "text", col: 2 },
      { f: "mode", label: "Mode de remise", type: "select", requis: true, col: 2,
        options: [{ v: "retrait", l: "Retrait à la Maison" }, { v: "expedition", l: "Expédition" }] },
      { f: "adresse", label: "Adresse de livraison", type: "textarea", lignes: 2,
        aide: "Obligatoire pour une expédition, vide pour un retrait." },
      { f: "articles", label: "Articles", type: "number", col: 3 },
      { f: "sousTotal", label: "Sous-total (MAD)", type: "number", col: 3 },
      { f: "fraisLivraison", label: "Frais de livraison (MAD)", type: "number", col: 3 },
      { f: "total", label: "Total (MAD)", type: "number", requis: true,
        aide: "Recalculé à l'enregistrement : sous-total + frais de livraison." },
      { f: "moyenPaiement", label: "Moyen de règlement", type: "select", requis: true, col: 2,
        options: [{ v: "carte", l: "Carte en ligne" }, { v: "sur_place", l: "Sur place, au retrait" }] },
      { f: "statutPaiement", label: "Statut du règlement", type: "select", requis: true, col: 2,
        options: () => opts("statutsPaiement") },
      { f: "statut", label: "État de la commande", type: "select", requis: true,
        options: [
          { v: "a_preparer", l: "À préparer" }, { v: "prete", l: "Prête pour le retrait" },
          { v: "remise", l: "Remise au client" }, { v: "expediee", l: "Expédiée" },
          { v: "annulee", l: "Annulée" }
        ] },
      { f: "note", label: "Note", type: "textarea", lignes: 2 }
    ],
    normaliser: (v) => {
      v.total = Math.round(((+v.sousTotal || 0) + (+v.fraisLivraison || 0)) * 100) / 100;
      if (v.mode === "retrait") { v.adresse = ""; v.fraisLivraison = 0; }
      return v;
    },
    valider: (v) => {
      if (v.mode === "expedition" && !String(v.adresse || "").trim())
        return { adresse: "Une expédition suppose une adresse de livraison." };
      if (v.mode === "retrait" && v.moyenPaiement === "carte" && v.statut !== "annulee")
        return { moyenPaiement: "Un retrait se règle sur place : la carte en ligne suppose une expédition." };
      if (v.statut === "expediee" && v.mode !== "expedition")
        return { statut: "Une commande à retirer ne peut pas être expédiée." };
      if (v.statut === "remise" && v.mode !== "retrait")
        return { statut: "Une commande expédiée ne se remet pas au comptoir." };
      return null;
    }
  },

  categoriesProduit: {
    label: "Catégories boutique", singulier: "catégorie", genre: "f", groupe: "Éditions et vente", icon: I.tag,
    titre: "libelle", tri: "libelle",
    colonnes: [
      { f: "libelle", label: "Catégorie", type: "titre" },
      { f: "id", label: "Produits", rendu: (v) => MO.list("produits", { where: { categorieId: v } }).length }
    ],
    champs: [{ f: "libelle", label: "Libellé", type: "text", requis: true }]
  },

  /* ---------------------------------------------- centre de ressources */
  ressources: {
    label: "Centre de ressources", singulier: "ressource", genre: "f", groupe: "Ressources", icon: I.res,
    titre: "titre", tri: "dateCollecte", sens: "desc",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "titre", label: "Ressource", type: "titre", sous: "lieuCollecte" },
      { f: "typeId", label: "Type", rendu: (v) => <span className="tag tag--flat">{MO.refLabel("typesRessource", v)}</span> },
      { f: "fichier", label: "Fichier", rendu: (v, r) => v
          ? <><span className="t__title mono" style={{ fontSize: ".78rem" }}>{v}</span>
              <span className="t__sub">{r.fichierPoids}</span></>
          : <span className="tag tag--warn">Non numérisé</span> },
      { f: "niveauAcces", label: "Accès", rendu: (v) => {
          const m = { libre: "ok", compte: "info", demande: "warn", place: "stop" };
          return <span className={`tag tag--${m[v] || ""}`}>{MO.refLabel("niveauxAcces", v)}</span>;
        } },
      { f: "statutDiffusion", label: "Diffusion", rendu: (v) => {
          const m = { diffusable: ["ok", "Diffusable"], restreint: ["warn", "Restreint"], non_diffusable: ["stop", "Non diffusable"] };
          const [ton, l] = m[v] || ["", "Non déterminé"];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "description", label: "Description documentaire", type: "textarea", lignes: 5, requis: true },
      /* Le fichier de la ressource : c'est lui qu'on consultera. Son absence
         est une information en soi — un fonds inventorié mais pas encore
         numérisé garde sa notice. */
      { f: "fichier", label: "Fichier de la ressource", type: "fichier",
        aide: "Audio, vidéo, PDF ou archive. Laisser vide pour un fonds inventorié mais non numérisé." },
      { f: "typeId", label: "Type", type: "select", requis: true, col: 2, options: () => opts("typesRessource") },
      { f: "duree", label: "Durée (secondes)", type: "number", col: 2, aide: "Obligatoire pour l'audio et la vidéo." },
      { f: "themes", label: "Thèmes", type: "cases", requis: true, options: () => opts("themes") },
      { f: "langues", label: "Langues de la ressource", type: "cases", requis: true, options: () => opts("langues"),
        aide: "L'amazighe est une langue de ressource valide, même s'il n'est pas langue d'interface." },
      { f: "niveauAcces", label: "Niveau d'accès", type: "select", requis: true, col: 2, options: () => opts("niveauxAcces") },
      { f: "territoireId", label: "Territoire", type: "select", col: 2,
        options: () => [{ v: "", l: "Non rattaché" }, ...opts("territoires")] },
      { f: "auteur", label: "Auteur", type: "text", col: 2 },
      { f: "collecteur", label: "Collecteur", type: "text", col: 2 },
      { f: "photographe", label: "Photographe", type: "text", col: 2 },
      { f: "personneEnregistree", label: "Personne enregistrée", type: "text", col: 2 },
      { f: "dateCollecte", label: "Date de collecte", type: "date", col: 2 },
      { f: "lieuCollecte", label: "Lieu de collecte", type: "text", col: 2 },
      { f: "motsCles", label: "Mots-clés libres", type: "text", aide: "Non filtrants : les filtres s'appuient sur les listes fermées." },
      { f: "droits", label: "Titulaire des droits", type: "text", requis: true, col: 2 },
      { f: "credit", label: "Mention de crédit", type: "text", requis: true, col: 2 },
      { f: "conditionsAcces", label: "Conditions de consultation", type: "textarea", lignes: 2 },
      { f: "statutDiffusion", label: "Statut de diffusion", type: "select", requis: true, options: STATUTS_DIFFUSION,
        aide: "Règle RG-21 : aucune ressource ne peut être publiée tant que ce statut n'est pas déterminé." },
      { f: "image", label: "Vignette", type: "image" },
      CHAMP_STATUT
    ],
    apercu: (r) => `/ressource/${r.id}`,
    valider: (v) => {
      if (v.statutPublication === "publie" && v.statutDiffusion === "non_diffusable")
        return { statutPublication: "Une ressource non diffusable ne peut pas être publiée (RG-21)." };
      if (["audio", "video", "film", "chant", "entretien", "temoignage", "musique", "poesie"].includes(v.typeId) && !+v.duree)
        return { duree: "La durée est obligatoire pour une ressource sonore ou filmée." };
      return null;
    }
  },

  medias: {
    label: "Médiathèque", singulier: "média", groupe: "Ressources", icon: I.media,
    titre: "fichier", tri: "fichier",
    pastille: () => MO.list("medias").filter((m) => m.statutDiffusion === "non_diffusable").length,
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "fichier", label: "Fichier", type: "titre", sous: "typeMime" },
      { f: "credit", label: "Crédit" },
      { f: "droits", label: "Droits" },
      { f: "poids", label: "Poids", type: "nombre" },
      { f: "statutDiffusion", label: "Diffusion", rendu: (v) => {
          const m = { diffusable: ["ok", "Diffusable"], restreint: ["warn", "Restreint"], non_diffusable: ["stop", "Non diffusable"] };
          const [ton, l] = m[v] || ["", "Non déterminé"];
          return <span className={`tag tag--${ton}`}>{l}</span>;
        } }
    ],
    champs: [
      { f: "fichier", label: "Nom du fichier", type: "text", requis: true, col: 2 },
      { f: "typeMime", label: "Type MIME", type: "text", requis: true, col: 2 },
      { f: "image", label: "Aperçu", type: "image" },
      { f: "credit", label: "Mention de crédit", type: "text", requis: true, col: 2 },
      { f: "droits", label: "Titulaire des droits", type: "text", requis: true, col: 2 },
      { f: "restrictions", label: "Restrictions de réutilisation", type: "textarea", lignes: 2 },
      { f: "poids", label: "Poids", type: "text", col: 2 },
      { f: "statutDiffusion", label: "Statut de diffusion", type: "select", requis: true, col: 2, options: STATUTS_DIFFUSION }
    ]
  },

  /* ---------------------------------------------------------- éditorial */
  articles: {
    label: "Actualités", singulier: "article", groupe: "Éditorial", icon: I.news,
    titre: "titre", tri: "datePublication", sens: "desc",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "titre", label: "Article", type: "titre", sous: "chapo" },
      { f: "categorie", label: "Catégorie", rendu: (v) => <span className="tag tag--flat">{v}</span> },
      { f: "auteurId", label: "Auteur", rendu: (v) => MO.get("personnes", v)?.nom || "—" },
      { f: "datePublication", label: "Publication", type: "date" },
      COL_STATUT
    ],
    champs: [
      { f: "titre", label: "Titre", type: "text", requis: true },
      { f: "chapo", label: "Chapô", type: "textarea", lignes: 2, requis: true },
      { f: "contenu", label: "Contenu", type: "textarea", lignes: 10, requis: true,
        aide: "Une ligne vide sépare deux paragraphes. L'éditeur riche sera apporté par le CMS définitif." },
      { f: "categorie", label: "Catégorie", type: "select", requis: true, col: 2,
        options: ["Actualité", "Article", "Portrait", "Recherche", "Récit de terrain", "Coulisses", "Annonce", "Résidence"].map((x) => ({ v: x, l: x })) },
      { f: "auteurId", label: "Auteur", type: "select", col: 2, options: () => optsDe("personnes", "nom") },
      { f: "datePublication", label: "Date de publication", type: "date", requis: true, col: 2 },
      { f: "motsCles", label: "Mots-clés", type: "text", col: 2 },
      { f: "image", label: "Image", type: "image", requis: true },
      CHAMP_STATUT
    ],
    apercu: (r) => `/article/${r.id}`
  },

  /* -------------------------------------------------------- hospitalité */
  chambres: {
    label: "Zawya — chambres", singulier: "chambre", genre: "f", groupe: "Hospitalité", icon: I.bed,
    titre: "nom", tri: "nom",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "nom", label: "Chambre", type: "titre", sous: "equipements" },
      { f: "capacite", label: "Capacité", type: "nombre" },
      { f: "tarif", label: "Tarif / nuit", type: "prix" },
      COL_STATUT
    ],
    champs: [
      { f: "nom", label: "Nom de la chambre", type: "text", requis: true, col: 2 },
      { f: "capacite", label: "Capacité (personnes)", type: "number", requis: true, col: 2 },
      { f: "equipements", label: "Équipements", type: "textarea", lignes: 2 },
      { f: "services", label: "Services compris", type: "textarea", lignes: 2 },
      { f: "tarif", label: "Tarif par nuit (MAD)", type: "number", requis: true },
      { f: "image", label: "Image principale", type: "image", requis: true },
      { f: "galerie", label: "Galerie", type: "images" },
      CHAMP_STATUT
    ],
    apercu: () => "/zawya"
  },

  formules: {
    label: "Douirya — formules", singulier: "formule", genre: "f", groupe: "Hospitalité", icon: I.table,
    titre: "nom", tri: "nom",
    colonnes: [
      { f: "image", label: "", type: "vignette" },
      { f: "nom", label: "Formule", type: "titre", sous: "description" },
      { f: "horaire", label: "Horaire" },
      { f: "jours", label: "Jours" },
      { f: "prix", label: "Prix", type: "prix" },
      { f: "reservationRequise", label: "Réservation", type: "booleen" },
      COL_STATUT
    ],
    champs: [
      { f: "nom", label: "Nom de la formule", type: "text", requis: true, col: 2 },
      { f: "prix", label: "Prix (MAD)", type: "number", requis: true, col: 2 },
      { f: "description", label: "Description", type: "textarea", lignes: 3, requis: true },
      { f: "horaire", label: "Horaire de service", type: "text", col: 2 },
      { f: "jours", label: "Jours de service", type: "text", col: 2 },
      { f: "reservationRequise", label: "Réservation obligatoire", type: "case" },
      { f: "image", label: "Image", type: "image", requis: true },
      CHAMP_STATUT
    ],
    apercu: () => "/douirya"
  },

  /* ---------------------------------------------- informations pratiques */
  horaires: {
    label: "Horaires", singulier: "plage horaire", genre: "f", groupe: "Informations pratiques", icon: I.clock,
    titre: "jour", tri: "id",
    colonnes: [
      { f: "jour", label: "Jour", type: "titre", sous: "saison" },
      { f: "heureOuverture", label: "Ouverture" },
      { f: "heureFermeture", label: "Fermeture" },
      { f: "ferme", label: "État", rendu: (v) => v
          ? <span className="tag tag--stop">Fermé</span>
          : <span className="tag tag--ok">Ouvert</span> }
    ],
    champs: [
      { f: "jour", label: "Jour", type: "select", requis: true, col: 2,
        options: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].map((x) => ({ v: x, l: x })) },
      { f: "saison", label: "Période de validité", type: "text", col: 2, aide: "Permet une variation saisonnière." },
      { f: "heureOuverture", label: "Heure d'ouverture", type: "time", col: 2 },
      { f: "heureFermeture", label: "Heure de fermeture", type: "time", col: 2 },
      { f: "ferme", label: "Fermé ce jour", type: "case" }
    ],
    apercu: () => "/visiter#horaires",
    valider: (v) => !v.ferme && v.heureOuverture && v.heureFermeture && v.heureFermeture <= v.heureOuverture
      ? { heureFermeture: "La fermeture doit être postérieure à l'ouverture." } : null
  },

  tarifs: {
    label: "Tarifs", singulier: "tarif", groupe: "Informations pratiques", icon: I.price,
    titre: "libelle", tri: "id",
    colonnes: [
      { f: "libelle", label: "Libellé", type: "titre", sous: "condition" },
      { f: "montant", label: "Montant", type: "prix" }
    ],
    champs: [
      { f: "libelle", label: "Intitulé", type: "text", requis: true, col: 2 },
      { f: "montant", label: "Montant (MAD)", type: "number", requis: true, col: 2, aide: "0 correspond à la gratuité." },
      { f: "condition", label: "Condition d'application", type: "text" }
    ],
    apercu: () => "/visiter#horaires"
  },

  /* ------------------------------------------------------------- système */
  utilisateurs: {
    label: "Utilisateurs", singulier: "utilisateur", groupe: "Système", icon: I.user,
    titre: "nom", tri: "nom",
    colonnes: [
      { f: "nom", label: "Utilisateur", type: "titre", sous: "email" },
      { f: "role", label: "Profil", rendu: (v) => <span className="tag tag--info">{MO.refLabel("roles", v)}</span> },
      { f: "statut", label: "État", rendu: (v) => v === "actif"
          ? <span className="tag tag--ok">Actif</span>
          : <span className="tag tag--warn">Suspendu</span> },
      { f: "derniereConnexion", label: "Dernière connexion", type: "dateheure" }
    ],
    champs: [
      { f: "nom", label: "Nom", type: "text", requis: true, col: 2 },
      { f: "email", label: "E-mail", type: "email", requis: true, col: 2 },
      { f: "role", label: "Profil et droits", type: "select", requis: true, col: 2, options: () => opts("roles") },
      { f: "statut", label: "État du compte", type: "select", requis: true, col: 2,
        options: [{ v: "actif", l: "Actif" }, { v: "suspendu", l: "Suspendu" }] },
      { f: "derniereConnexion", label: "Dernière connexion", type: "dateheure" }
    ],
    apres: "roles"
  }
};

/* Ordre des groupes dans la barre latérale. */
export const GROUPES = [
  "Programmation",
  "Réservations et partenaires",
  "Éditions et vente",
  "Ressources",
  "Éditorial",
  "Hospitalité",
  "Informations pratiques",
  "Système"
];

export { optsImages };
export default RES;
