import axios from "axios";
import { HISTORIQUE, HOO, URLS } from "./sources.js";
import { messageDepuisHoo, sessionDepuisHoo } from "./mappers/hoo.js";

/* ============================================================================
   Client HTTP — troisième des trois niveaux de sécurité.

   Ce que cette couche fait, et surtout ce qu'elle ne fait pas.

   Elle NE protège RIEN. Le jeton qu'elle attache, les gardes de route qu'elle
   alimente, les champs qu'elle cache : tout cela est du confort d'usage. Un
   navigateur est entre les mains de l'utilisateur, et ses vérifications se
   contournent avec la console du développeur. La sécurité réelle est au
   serveur, qui rejoue chaque règle, et dans la base, qui refuse ce que le
   serveur laisserait passer.

   Ce qu'elle fait : présenter le jeton, renouveler la session sans que
   l'utilisateur s'en aperçoive, et traduire les erreurs du serveur en quelque
   chose que les écrans savent afficher.

   Pendant la migration, deux API (voir sources.js) : un client axios par API,
   une seule session. La session sait de quelle API elle vient ; un jeton n'est
   présenté qu'à l'API qui l'a émis.
   ========================================================================== */

/* Ce qui distingue les deux API pour cette couche : où renouveler la session,
   quelles routes ne doivent pas déclencher de renouvellement, et comment lire
   la session qu'elles renvoient. */
const PROFILS = {
  [HISTORIQUE]: {
    rafraichir: "/auth/rafraichir",
    estRouteSession: (url = "") => url.includes("/auth/"),
    versSession: (data) => ({ ...data, source: HISTORIQUE })
  },
  [HOO]: {
    rafraichir: "/users/refresh-token",
    estRouteSession: (url = "") => /\/users\/(login|refresh-token|logout)/.test(url),
    versSession: sessionDepuisHoo
  }
};

/* Le jeton d'accès vit en mémoire, jamais dans localStorage : ce qu'une
   injection de script peut lire, elle l'exfiltre. Le jeton de rafraîchissement,
   lui, est dans un cookie HttpOnly que ce fichier ne verra jamais — c'est le
   serveur qui le pose et qui le relit. Les deux API utilisent ce mécanisme. */
let sessionCourante = null;
const abonnes = new Set();
const CLE_REFRESH = "mo.refreshToken";

export function session() { return sessionCourante; }

function lireRefreshToken() {
  try {
    return window.localStorage.getItem(CLE_REFRESH);
  } catch {
    return null;
  }
}

function ecrireRefreshToken(jeton) {
  try {
    if (jeton) window.localStorage.setItem(CLE_REFRESH, jeton);
    else window.localStorage.removeItem(CLE_REFRESH);
  } catch {
    /* stockage indisponible : la session ne survivra simplement pas au rechargement */
  }
}

/* Indice de session : un simple drapeau, sans aucun secret. Il évite de
   demander un renouvellement à chaque ouverture du site quand personne n'est
   connecté — un aller-retour inutile, et un 401 dans la console qui ressemble
   à une panne alors qu'il n'en est pas une. L'autorité reste le cookie, que
   ce code ne voit pas. Il retient aussi l'API qui a ouvert la session, pour
   savoir à laquelle demander la reprise. */
const CLE_INDICE = "mo.session";

/** { audience, source } de la dernière session ouverte, ou null. */
export function lireIndice() {
  try {
    const brut = window.localStorage.getItem(CLE_INDICE);
    if (brut === null) return null;
    /* Ancien format : l'audience seule, toujours de l'API historique. */
    if (!brut.startsWith("{")) return { audience: brut, source: HISTORIQUE };
    const { audience, source } = JSON.parse(brut);
    return { audience, source: source === HOO ? HOO : HISTORIQUE };
  } catch {
    return null;
  }
}

export function indiceDeSession() { return lireIndice() !== null; }

/** Une panne passagère (serveur injoignable, trop sollicité) ne prouve pas
    que la session est finie : on garde de quoi la reprendre plus tard. */
export function estPassager(e) {
  const statut = e?.statut ?? e?.response?.status ?? 0;
  return !!e?.reseau || statut === 0 || statut === 429 || statut >= 500;
}

/** Ouvre ou ferme la session. `garder` ferme seulement en mémoire, sans
    effacer le jeton ni l'indice : la reprise sera retentée au prochain chargement. */
export function definirSession(s, { garder = false } = {}) {
  sessionCourante = s;
  if (!s && !garder) ecrireRefreshToken(null);

  try {
    if (s) window.localStorage.setItem(CLE_INDICE, JSON.stringify({ audience: s.audience, source: s.source }));
    else if (!garder) window.localStorage.removeItem(CLE_INDICE);
  } catch { /* navigation privée, stockage bloqué : sans conséquence */ }

  abonnes.forEach((f) => f(sessionCourante));
}

/** Lit la réponse de connexion ou de renouvellement d'une API et ouvre la session. */
export function ouvrirSession(source, data) {
  if (source === HOO) {
    ecrireRefreshToken(data?.refreshToken ?? null);
  }
  const s = PROFILS[source].versSession(data);
  definirSession(s);
  return s;
}

export function surSession(f) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

/* --------------------------------------------------------- renouvellement
   Un 401 déclenche une tentative de renouvellement, une seule, puis rejoue la
   requête. Les requêtes qui arrivent pendant ce temps attendent la même
   promesse : sans cela, cinq appels simultanés déclencheraient cinq
   renouvellements, et la rotation des jetons du serveur invaliderait la
   session en croyant à un vol — l'API « hoo » coupe alors TOUTES les sessions
   du compte. */
const renouvellements = {};

export function renouveler(source) {
  if (source === HOO) {
    const refreshToken = lireRefreshToken();
    if (!refreshToken) {
      definirSession(null);
      return Promise.reject(new Error("Aucune session à reprendre."));
    }
  }

  renouvellements[source] ??= clients[source]
    .post(
      PROFILS[source].rafraichir,
      source === HOO ? { refreshToken: lireRefreshToken() } : undefined
    )
    .then((r) => ouvrirSession(source, r.data))
    .catch((e) => {
      /* Serveur injoignable ou trop sollicité : la session n'est pas perdue,
         on garde le jeton pour réessayer. Seul un jeton refusé la ferme. */
      definirSession(null, { garder: estPassager(e) });
      throw e;
    })
    .finally(() => { renouvellements[source] = null; });

  return renouvellements[source];
}

function creerClient(source) {
  const instance = axios.create({
    baseURL: URLS[source],
    timeout: 15000,
    /* Indispensable : le cookie de rafraîchissement ne part qu'à cette condition.
       Côté serveur, la politique CORS nomme l'origine — le joker est interdit dès
       lors que l'on accepte les identifiants. */
    withCredentials: true,
    headers: { Accept: "application/json" }
  });

  instance.interceptors.request.use((config) => {
    if (sessionCourante?.source === source && sessionCourante.jeton) {
      config.headers.Authorization = `Bearer ${sessionCourante.jeton}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (reponse) => reponse,
    async (erreur) => {
      const requete = erreur.config;
      const statut = erreur.response?.status;

      /* On ne renouvelle qu'une session ouverte par CETTE API : un 401 de l'autre
         ne se répare pas en renouvelant celle-ci. */
      const renouvelable =
        statut === 401 &&
        requete &&
        !requete._rejouee &&
        sessionCourante?.source === source &&
        !PROFILS[source].estRouteSession(requete.url);

      if (renouvelable) {
        try {
          await renouveler(source);
          requete._rejouee = true;
          return instance(requete);
        } catch {
          /* Session définitivement close : on laisse l'erreur remonter, les
             gardes de route s'occuperont de renvoyer vers la connexion. */
        }
      }

      return Promise.reject(normaliser(erreur, source));
    }
  );

  return instance;
}

const clients = {
  [HISTORIQUE]: creerClient(HISTORIQUE),
  [HOO]: creerClient(HOO)
};

export const client = clients[HISTORIQUE];
export const clientHoo = clients[HOO];
export const clientPour = (source) => clients[source];

/* ------------------------------------------------------- erreurs lisibles
   Les deux API répondent en ProblemDetails (RFC 7807), avec un dictionnaire
   champ → messages pour la validation : exactement ce que les formulaires
   affichent sous chaque champ. Elles diffèrent sur deux points :
   - le statut de validation : 422 pour l'historique, 400 pour « hoo » ;
   - le titre : une phrase française pour l'historique, un code technique
     (« Users.InvalidCredentials ») pour « hoo », traduit par mappers/hoo.js. */
export class ErreurApi extends Error {
  constructor({ statut, titre, champs, reseau }) {
    super(titre);
    this.name = "ErreurApi";
    this.statut = statut;
    this.champs = champs || null;
    this.reseau = !!reseau;
  }

  get estValidation() { return (this.statut === 422 || this.statut === 400) && !!this.champs; }
  get estConflit() { return this.statut === 409; }
  get estAuthentification() { return this.statut === 401 || this.statut === 403; }
}

const TITRES = {
  400: "La demande est incomplète ou invalide.",
  401: "Session expirée. Reconnectez-vous.",
  403: "Vous n'avez pas les droits nécessaires.",
  404: "Élément introuvable.",
  429: "Trop de tentatives. Patientez quelques minutes.",
  500: "Une erreur est survenue côté serveur."
};

function normaliser(erreur, source) {
  if (erreur instanceof ErreurApi) return erreur;

  if (!erreur.response) {
    return new ErreurApi({
      statut: 0,
      reseau: true,
      titre: source === HOO
        ? "Le serveur HouseOfOrality est injoignable. Vérifiez qu'il est démarré (port 5000)."
        : "Le serveur est injoignable. Vérifiez que l'API est démarrée."
    });
  }

  const { status, data } = erreur.response;

  /* Un dictionnaire de tableaux devient un dictionnaire de messages : le
     formulaire n'affiche qu'une ligne sous un champ. La clé vide de « hoo »
     porte les erreurs qui concernent la demande entière : elle devient le titre. */
  let general = null;
  const entrees = Object.entries(data?.errors ?? {})
    .map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)])
    .filter(([k, v]) => {
      if (k !== "") return true;
      general = v;
      return false;
    });
  const champs = entrees.length ? Object.fromEntries(entrees) : null;

  const titre = source === HOO
    ? messageDepuisHoo(data?.title) ?? general ?? TITRES[status] ?? data?.detail
    : data?.title || TITRES[status];

  return new ErreurApi({
    statut: status,
    champs,
    titre: titre || "La demande n'a pas abouti."
  });
}

export default client;
