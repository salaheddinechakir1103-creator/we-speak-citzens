/* ============================================================================
   Quel serveur sert quel domaine — le temps de la migration.

   Deux API coexistent :
   - « historique » : site/Back (ASP.NET Core 9, SQL Server), celle que tout
     le front appelle aujourd'hui ;
   - « hoo »        : HouseOfOrality (ASP.NET Core 10, PostgreSQL), qui la
     remplacera domaine par domaine.

   Chaque domaine bascule seul, par configuration, sans toucher aux écrans :

       VITE_SOURCES=auth=hoo,ateliers=hoo

   Un domaine absent de la liste reste sur l'API historique. Quand tous les
   domaines seront sur « hoo », ce fichier et l'API historique disparaîtront.

   Attention à « auth » : le jeton d'une API n'ouvre rien sur l'autre. Tant que
   la connexion du back-office est sur « hoo », les modules d'administration
   encore servis par l'API historique (commandes, réservations, journal)
   répondent 401. On bascule donc « auth » en même temps que ces modules.
   ========================================================================== */

export const HISTORIQUE = "historique";
export const HOO = "hoo";

/** Les domaines qu'on peut basculer, et leur source par défaut. */
const PAR_DEFAUT = Object.freeze({
  auth: HISTORIQUE,              // connexion du back-office (agents)
  ateliers: HISTORIQUE,          // catalogue des ateliers (la réservation d'un particulier reste historique)
  reservations: HISTORIQUE,      // module Réservations du back-office
  journal: HISTORIQUE,           // journal d'audit
  boutique: HISTORIQUE,          // catalogue, fiche produit, commande
  espacePartenaire: HISTORIQUE   // connexion, contrat, quota, devis, réservations, factures
});

export const URLS = Object.freeze({
  [HISTORIQUE]: import.meta.env.VITE_API_URL || "http://localhost:5280/api/v1",
  [HOO]: import.meta.env.VITE_HOO_API_URL || "http://localhost:5000/api/v1"
});

function lire(chaine) {
  const sources = { ...PAR_DEFAUT };
  for (const paire of (chaine || "").split(",")) {
    const [domaine, source] = paire.split("=").map((s) => s?.trim());
    if (!domaine) continue;
    if (!(domaine in PAR_DEFAUT)) {
      console.warn(`[sources] domaine inconnu « ${domaine} » ignoré`);
      continue;
    }
    if (source !== HISTORIQUE && source !== HOO) {
      console.warn(`[sources] source inconnue « ${source} » pour « ${domaine} » ignorée`);
      continue;
    }
    sources[domaine] = source;
  }
  return Object.freeze(sources);
}

export const SOURCES = lire(import.meta.env.VITE_SOURCES);

export const sourceDe = (domaine) => SOURCES[domaine] ?? HISTORIQUE;
