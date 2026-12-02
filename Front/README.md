# Maison de l'Oralité — application React

Portage React de la maquette HTML (`site/maquette`). **Même design, au pixel** :
les trois feuilles de style sont reprises telles quelles. Ce qui change, c'est
l'architecture — composants, routeur, état partagé — et les animations, qui
passent de CSS à **GSAP**.

**Branché sur deux serveurs pendant la migration**, via **axios** : le serveur
de référence HouseOfOrality (`Cloned-Back`) et le serveur historique
(`site/Back`). Chaque domaine choisit le sien par configuration — connexion,
boutique, ateliers et espace partenaire peuvent tous passer par HouseOfOrality.
Les modules du back-office lisent encore le magasin local du navigateur — voir
les sections 10 et 12.

---

## 1. Démarrer

**Le serveur d'abord** (voir le §3 du README à la racine), sinon la boutique,
l'espace partenaire et la connexion du back-office resteront vides.

Pour tout le site public sur HouseOfOrality, créer
`site/Front/.env.development.local` :

```
VITE_SOURCES=auth=hoo,boutique=hoo,ateliers=hoo,espacePartenaire=hoo
```

Sans ce fichier, tout part vers le serveur historique (port 5280).

```bash
cd site/Front
npm install
npm run dev
```

| Écran | Adresse |
|---|---|
| Site public | <http://localhost:5180/> |
| Back-office | <http://localhost:5180/admin> |
| Connexion back-office | <http://localhost:5180/admin/connexion> |

Le port est **fixe** (`strictPort`). S'il est occupé, la commande s'arrête en le
disant, au lieu de glisser sur 5181 : un port qui se déplace tout seul fait
partir les appels d'une origine que l'API n'a pas déclarée, et le navigateur
les bloque avec un message qui parle d'origine et jamais de port.

L'adresse des deux serveurs vient de `.env.development` :

```
VITE_API_URL=http://localhost:5280/api/v1        # serveur historique
VITE_HOO_API_URL=http://localhost:5000/api/v1    # HouseOfOrality
```

`npm run build` produit `dist/`, `npm run preview` le sert.

---

## 2. Ce qui a changé par rapport à la maquette HTML

### Les images sont locales

Les 79 photographies ne sont plus appelées chez Unsplash. Elles sont
téléchargées dans **`public/assets/images`**, converties en **WebP**, en deux
tailles :

| Fichier | Largeur | Usage |
|---|---|---|
| `<clé>.webp` | 1600 px | héros, fiches, bandeaux |
| `<clé>-sm.webp` | 720 px | cartes, vignettes, galeries, tableaux du back-office |

158 fichiers, **17,3 Mo** au total — contre environ 26 Mo en JPEG à qualité
comparable.

Le code ne manipule que des clés lisibles :

```jsx
import { img } from "./lib/images.js";
<img src={img("mainsPoterie", 720)} />   // → /assets/images/mainsPoterie-sm.webp
```

Remplacer un placeholder par une vraie photographie de la Maison revient donc à
remplacer deux fichiers, pas à chercher une URL dans vingt composants.

### Les sept modifications demandées

1. **Images locales** — voir ci-dessus.
2. **Design identique** — `tokens.css`, `site.css` et `admin.css` sont repris
   depuis la maquette. Quatre retouches seulement, toutes documentées dans les
   fichiers : l'état initial des apparitions passe à GSAP, l'animation d'entrée
   du héros aussi, les règles que `admin.css` posait sur `body` sont
   cantonnées à `.admin` (sinon le corps de texte du site public passait à 14 px),
   et `.panels > div{display:none}` est retirée — voir ci-dessous.
3. **Animations GSAP avec courbes cubiques** — section 4.
4. **« Pages et contenus » retiré** de la section Éditorial.
5. **Dépôt de fichier** dans le formulaire du centre de ressources — section 5.
6. **Statut de publication réduit à deux valeurs** : publié et brouillon.
   Partout. « Archivé » a disparu du schéma.
7. **« Traductions » et « Paramètres » retirés** du back-office.

### Une règle CSS qui ne survit pas au portage

Dans la maquette HTML, les cinq panneaux du portail partenaire vivaient tous
dans le DOM en permanence, et le JavaScript posait `is-active` sur celui qu'on
voulait voir. D'où la règle `.panels > div{display:none}`.

React ne monte qu'un panneau à la fois — et ne lui pose jamais cette classe,
puisqu'il n'y a rien à cacher. La règle masquait donc le seul panneau affiché :
l'espace partenaire montrait sa barre et ses onglets, et rien en dessous.

Elle est remplacée par la seule entrée en fondu :

```css
.panels > div{animation:stepIn var(--dur-3) var(--ease-out);}
```

Le cas mérite d'être retenu : **une règle qui masquait par élimination devient,
dans un monde où seul le nécessaire est monté, une règle qui masque tout.** Les
autres `display:none` des deux feuilles ont été revus ; `.step` du tunnel de
réservation reçoit bien `is-active`, le reste n'est que du responsive.

> **Deux conséquences à signaler.** La suppression de « Paramètres » emportait
> le bouton de réinitialisation des données, utile sur une maquette : il est
> désormais en bas de la barre latérale, sous « Maquette ». Et les *données* de
> paramétrage (adresse, téléphone, devise, mention loi 09-08) sont conservées —
> le pied de page et la page Contact les lisent — seul l'écran d'édition
> disparaît.

---

## 3. Organisation

```
site/Front/
├── public/assets/images/        158 fichiers WebP
└── src/
    ├── main.jsx                 point d'entrée
    ├── App.jsx                  routeur ; le back-office est chargé à la demande
    ├── nav.js                   arborescence du site public — seul endroit à modifier
    ├── styles/                  tokens.css · site.css · admin.css
    ├── data/
    │   ├── seed.js              jeu de données de départ
    │   └── referentiels.js      listes fermées (types, thèmes, niveaux d'accès…)
    ├── api/
    │   ├── client.js            axios : jeton, renouvellement, erreurs
    │   ├── index.js             un appel par point d'entrée
    │   └── Session.jsx          session, gardes de route, hook useApi
    ├── lib/
    │   ├── store.js             magasin local : les modules non encore branchés
    │   ├── images.js            chemins locaux
    │   ├── format.js            dates et montants
    │   ├── anim.js              GSAP : courbes, hooks, garde-fous
    │   └── demande.js           envoi des formulaires publics
    ├── components/              Layout · Header · Footer · cartes · ui · Toast
    ├── pages/                   23 pages publiques (dont panier et commande)
    └── admin/
        ├── schemas.jsx          LES 21 MODULES, décrits et rien de plus
        ├── AdminLayout.jsx      barre latérale, thème clair/sombre
        ├── Module.jsx           liste générique : recherche, tri, filtres
        ├── Tiroir.jsx           formulaire générique
        ├── Champ.jsx            un champ par type, dont le dépôt de fichier
        ├── TableauDeBord.jsx    indicateurs, graphiques, vigilance
        └── Graphiques.jsx       SVG animés, sans bibliothèque
```

### L'état

`src/lib/store.js` expose les mêmes verbes que la maquette HTML :

```js
list(entite, options)   get(entite, id)   create(entite, objet)
update(entite, id, patch)                 remove(entite, id)
```

Côté React, un seul hook :

```jsx
const ateliers = MO.useStore(() => MO.list("ateliers", { publiesSeulement: true }));
```

Il s'appuie sur `useSyncExternalStore` : **toute écriture redessine tous les
composants qui lisent les données**. C'est ce qui fait qu'un article créé dans
le back-office apparaît sur `/actualites` sans rien de plus.

La promesse de départ — « le jour où le serveur existe, seules ces cinq
fonctions changent de corps » — a été tenue à moitié, et c'est instructif.

Les écrans branchés sur l'API ne passent pas par ce magasin : ils appellent
`src/api/index.js` directement. Le va-et-vient synchrone que `useStore` permet
n'existe pas au bout d'un réseau — il faut trois états, chargement, erreur,
résultat, que le hook `useApi` apporte. C'est un changement de forme, pas de
fond : le découpage des composants, lui, n'a pas bougé.

Le magasin reste en place pour tout ce qui n'est pas encore servi, et il n'y a
aucune urgence à l'en déloger : il fonctionne, et il permet de montrer les
vingt-et-un modules sans attendre que le serveur les couvre tous.

---

## 4. Les animations

`src/lib/anim.js` concentre tout. **Toutes les courbes sont des cubiques de
Bézier**, reprises à l'identique de `tokens.css` :

```js
export const BEZIER = {
  mo:     ".22,.61,.36,1",   // = --ease     de tokens.css
  moOut:  ".16,1,.3,1",      // = --ease-out de tokens.css
  moIn:   ".55,.06,.68,.19",
  moDoux: ".33,1,.68,1"
};
```

GSAP n'accepte pas nativement une chaîne `cubic-bezier(...)`. **CustomEase**, si —
il comprend la notation abrégée de cubic-bezier.com. C'est par là que passent
les valeurs de la charte. Résultat : une apparition pilotée par GSAP et un survol
piloté par une transition CSS ont exactement le même caractère.

| Hook / fonction | Ce qu'il anime |
|---|---|
| `useReveal()` | apparition au défilement (ScrollTrigger) |
| `useHero()` | détente de l'image de 1,06 à 1 + montée du texte + parallaxe 6 % |
| `usePageTransition()` | fondu court au changement de page |
| `useCompteur()` | les chiffres du tableau de bord se comptent |
| `useBarres()` | barres de quota et de fréquentation |
| `useCascade()` | lignes de tableau et cartes après un filtrage |
| `animerChamps()` | cascade des champs à l'ouverture d'un tiroir |
| `animerEtape()` | glissement entre les étapes du tunnel de réservation |
| `animerConfirmation()` | rebond de la coche de confirmation |
| Graphiques | barres qui poussent, courbe qui se trace, anneau qui tourne |

`prefers-reduced-motion` désactive tout, partout.

### Deux règles qu'on s'impose

**1. Un changement d'état passe par une classe CSS, jamais par GSAP.**
`requestAnimationFrame` est gelé dans un onglet d'arrière-plan, une fenêtre
réduite, ou en économie de batterie. Si l'ouverture d'un tiroir en dépendait,
elle pourrait ne jamais se produire. Les tiroirs — menu mobile, formulaire du
back-office — glissent donc par transition CSS. GSAP ne prend en charge que la
cascade des éléments *à l'intérieur*, qui est décorative.

**2. Ce que GSAP cache, un filet de sécurité le révèle.**
Les compteurs et les cascades de champs posent une opacité à zéro avant
d'animer. Si l'animation n'a pas abouti au bout de sa durée plus 600 ms, un
`setTimeout` force l'état final. Un chiffre faux ou un formulaire illisible
coûte plus cher qu'une animation manquée.

---

## 5. Le dépôt de fichier du centre de ressources

Le formulaire d'une ressource porte désormais un champ **Fichier de la
ressource** : sélection classique ou glisser-déposer, avec aperçu du nom, du
type et du poids, et des boutons Remplacer / Retirer.

**Ce qui est retenu** : le nom du fichier, son type MIME et son poids —
précisément ce que la fiche documentaire affiche côté public, et ce que la
colonne « Fichier » montre dans la liste.

**Ce qui ne l'est pas** : le fichier lui-même. La maquette n'a pas de serveur ;
rien n'est transféré, et l'écran le dit. Le téléversement fait partie de ce que
l'API ne couvre pas encore (§5.7 du dossier de conception) : c'est la fonction
`accepter()` de `src/admin/Champ.jsx` qui deviendra un `POST` multipart — le
reste de l'écran ne bougera pas.

Un plafond de 500 Mo est posé, avec un message explicite au-delà. Laisser le
champ vide reste une information en soi : c'est ainsi qu'un fonds inventorié
mais non numérisé garde sa notice tout en s'annonçant comme non numérisé.

---

## 6. Ce qui a été vérifié

*Relevé le 27 septembre 2026. Les trois premiers chiffres se recomptent en une
commande, ce qui évite qu'ils vieillissent en silence :*

```bash
sed -n '/site public/,/back-office/p' src/App.jsx | grep -c '<Route path='
ls src/pages/*.jsx | wc -l
ls public/assets/images/*.webp | wc -l
```

`App.jsx` déclare 28 routes en tout : les 24 publiques, plus la connexion du
back-office, sa mise en page, son module générique et le renvoi des adresses
inconnues.

- Les 24 routes publiques et les 21 modules du back-office s'affichent, sans erreur console.
- Cycle complet dans les modules encore locaux : création, validation, modification, suppression.
- Les règles métier bloquent bien l'enregistrement — RG-09, RG-21, durée obligatoire sur l'audio et la vidéo, ISBN-13, horaires cohérents, un partenaire jamais débité par carte, un particulier jamais facturé.
- Les champs dérivés se recalculent : montant net d'une réservation, TTC d'une facture.
- Le dépôt de fichier survit à deux échecs de validation puis s'enregistre.
- Le site public reflète le back-office : article créé → en une des actualités ; fichier déposé → visible sur la fiche documentaire.
- L'espace partenaire, **contre l'API** : connexion par mot de passe, les cinq onglets, devis calculé par le serveur (1 800 − 20 % = 1 440 MAD), quota, factures, déconnexion.
- La boutique, **contre l'API** : catalogue, fiche, panier, commande de bout en bout, stock décompté en base.
- La connexion du back-office, **contre l'API** : session reprise après rechargement, `document.cookie` vide — le jeton de rafraîchissement est hors de portée du JavaScript.
- Les courbes CustomEase correspondent aux valeurs de `tokens.css`.
- `npm run build` passe. Site public 570 Ko (184 Ko gzip), axios et la couche API compris ; le back-office est en morceaux séparés, chargés seulement si on y va.

---

## 7. Reste à faire

> **Fait depuis.** L'authentification des deux publics — agents et partenaires —
> passe maintenant par l'API : empreintes PBKDF2, jetons courts, cookie de
> rafraîchissement `HttpOnly`, verrouillage après cinq échecs. Voir la
> section 9 et le README du backend.

- **Le multilingue.** Le sélecteur de langue bascule la direction du document
  (RTL pour l'arabe) mais ne traduit rien. Une bibliothèque d'internationalisation
  reste à choisir, et les contenus traduits à saisir.
- **Les routes en production.** Le routeur est en mode historique : le serveur
  doit renvoyer `index.html` sur toutes les routes, sinon un rechargement sur
  `/ateliers` renvoie un 404.
- **Les dix-sept autres modules du back-office.** Ils lisent encore le magasin
  local. Le patron est posé — remplacer `MO.list(...)` par un appel de
  `src/api/index.js` — mais le serveur ne les sert pas encore.
- **Le paiement.** L'écran de carte est une simulation, signalée comme telle.
  La saisie devra être déportée chez le prestataire (§28 du cahier des charges).
- **Les tests.** Aucun test automatisé pour l'instant. Vitest et Testing Library
  seraient le choix naturel, en commençant par `store.js` et les règles métier —
  le panier et la commande en premier, ce sont les seules fonctions qui touchent
  à l'argent et au stock.
- **Le panier n'est pas dans le dossier du jalon 2.** Ce document range les
  commandes hors périmètre, alors qu'elles sont désormais implémentées des deux
  côtés : la table COMMANDE, ses points d'entrée et la règle de décompte du
  stock restent à y ajouter.

---

## 8. Le panier de la boutique

Ajouté après le portage : la maquette HTML n'avait qu'un catalogue. Deux écrans
nouveaux, `/panier` et `/commander`, et un vingt-et-unième module au
back-office, « Commandes ».

**Le panier vit dans le store, pas dans un état local.** Il survit au
rechargement, se retrouve d'un onglet à l'autre, et le compteur de l'en-tête se
met à jour tout seul — c'est le même mécanisme d'abonnement que le reste du
site. Il est rangé sous `panier` dans le stockage, mais ce n'est pas une entité
du back-office : aucun écran ne le liste. C'est la **commande** qui devient une
donnée de la Maison.

Quatre règles, toutes au même endroit (`src/lib/store.js`) :

| Règle | Où elle s'applique |
|---|---|
| On n'ajoute jamais plus que le stock | `ajouterAuPanier` plafonne et le dit : « il ne reste que 3 exemplaires » |
| Le stock se décompte **à la commande**, pas à l'ajout | `passerCommande` — comme les places d'une séance se décomptent à la confirmation |
| Une pièce « retrait sur place uniquement » impose le retrait à tout le panier | `totalPanier` — on ne coupe pas une commande en deux |
| Le prix est recopié dans la ligne de commande | Une commande doit rester lisible telle qu'elle a été passée, même si le catalogue change |

Deux chemins à la dernière étape : le **retrait** se règle à l'accueil — rien
n'est débité, `statutPaiement` reste à `attente` — et l'**expédition** se règle
en ligne, sur le même écran de simulation que la réservation d'atelier. Les
frais viennent des paramètres du site (60 MAD, offerts à partir de 800 MAD).

Le contenu d'une commande est en **lecture seule** dans le back-office. On en
change l'état — à préparer, prête, remise, expédiée, annulée — on ne réécrit pas
ce que le client a commandé : une erreur se corrige par une annulation et une
nouvelle commande.

---

## 9. La couche API

Trois fichiers, dans `src/api/` :

| Fichier | Rôle |
|---|---|
| `client.js` | L'instance axios, les intercepteurs, la normalisation des erreurs |
| `index.js` | Un appel par point d'entrée, nommé comme l'action et non comme la route |
| `Session.jsx` | La session React, les gardes de route, le hook `useApi` |

**Le jeton d'accès vit en mémoire**, jamais dans `localStorage` : ce qu'une
injection de script peut lire, elle l'exfiltre. Le jeton de rafraîchissement
est dans un cookie `HttpOnly` que ce code ne verra jamais — après un
rechargement, la session est toujours active et `document.cookie` est vide.

**Un 401 déclenche un renouvellement, une seule fois**, puis rejoue la requête.
Les appels simultanés partagent la même promesse : sans cela, cinq requêtes
déclencheraient cinq renouvellements, et la rotation des jetons du serveur
couperait la session en croyant à un vol.

**Un 422 devient un dictionnaire champ → message**, qui est exactement ce que
les formulaires affichent sous le champ fautif. C'est le format que produit
`ValidationProblemDetails` d'ASP.NET Core, sans adaptateur.

**Un indice de session évite un aller-retour inutile.** Sans lui, chaque
ouverture du site demandait un renouvellement — même quand personne ne s'était
jamais connecté — et la console se remplissait de `401` qui ressemblaient à une
panne. Un simple drapeau dans `localStorage`, posé à la connexion et retiré à
la déconnexion, suffit à ne tenter la reprise que si elle a une chance
d'aboutir. Ce drapeau **ne porte aucun secret** : l'autorité reste le cookie,
que ce code ne voit pas.

### Ce que le navigateur envoie, et d'où

Le cookie de rafraîchissement suppose `withCredentials`, ce qui interdit à
l'API le joker `*` dans sa politique d'origines : il faut nommer qui appelle.
En développement, elle accepte toute origine de la machine locale, quel que
soit le port — voir le §6 du README du backend. C'est la raison pour laquelle
le port du serveur de développement est désormais fixe : les deux vont ensemble.

Une chose que le fichier dit en tête et qu'il faut répéter : **cette couche ne
protège rien.** Les gardes de route évitent d'afficher un écran vide ; elles se
contournent avec la console du développeur, et cela n'ouvre aucune donnée,
puisque chaque appel derrière est vérifié par le serveur et par la base.

---

## 10. Ce qui est branché, ce qui ne l'est pas

| Écran | Source | Domaine (`VITE_SOURCES`) |
|---|---|---|
| Boutique, fiche produit | API — HouseOfOrality ou historique | `boutique` |
| Panier | navigateur — c'est un état de visiteur | — |
| Commande | API : montants, frais et stock établis par le serveur | `boutique` |
| Espace partenaire | API, entièrement, ateliers compris | `espacePartenaire` |
| Connexion du back-office | API | `auth` |
| Les modules d'administration, Commandes, Réservations, Partenaires et Facturation compris | magasin local (`src/lib/store.js`) | — |
| Programmation, ressources, éditions, actualités | magasin local | — |

Avec `auth=hoo,boutique=hoo,ateliers=hoo,espacePartenaire=hoo`, le site public
ne demande plus rien au serveur historique (vérifié le 18 octobre 2026).

Le magasin local reste en place et fonctionne : la frontière est nette, et
chaque écran branché l'a été en remplaçant `MO.list(...)` par un appel d'API,
sans toucher au reste.

---

## 11. Pour qui continuera le serveur

Le serveur existe — [site/Back](../Back/README.md) — mais il ne couvre pas
encore tout. Le contrat complet reste décrit dans
**`livrables/MO_Conception_Backend_dotNET.docx`** : modèle de données, catalogue
des points d'entrée, format des erreurs, routage, et les deux parcours de
réservation en diagrammes de séquence.

Trois points à retenir avant de brancher un module de plus :

- **Les noms de champs de cette application sont le contrat.** `montantNet`,
  `statutPublication`, `dateCollecte` : les reprendre coûte moins cher que
  d'écrire une couche de traduction qui ne répare qu'un désaccord de vocabulaire.
- **Les règles métier implémentées ici ne protègent rien.** Elles évitent un
  aller-retour, c'est tout. Chacune doit être réécrite côté serveur — et, quand
  elle tient dans une contrainte, posée aussi dans le schéma.
- **Le format d'erreur attendu est un dictionnaire champ → message**, ce que
  produit `ValidationProblemDetails` d'ASP.NET Core sans rien ajouter. C'est ce
  que `Tiroir.jsx` affiche déjà sous chaque champ fautif.

---

## 12. La migration vers HouseOfOrality

Le serveur de référence devient **HouseOfOrality** (`Cloned-Back`, ASP.NET Core
10, PostgreSQL). Il remplace l'API historique (`site/Back`) **domaine par
domaine** : le front parle aux deux pendant la transition, et chaque domaine
bascule seul, par configuration, sans toucher aux écrans.

### Le commutateur

`src/api/sources.js` dit quelle API sert quel domaine. Par défaut, tout reste
sur l'API historique. Pour basculer un domaine, sans modifier les fichiers
partagés, créer `site/Front/.env.development.local` :

```
VITE_SOURCES=auth=hoo
```

| Domaine | Ce qu'il couvre | Disponible dans « hoo » |
|---|---|---|
| `auth` | connexion du back-office | oui |
| `ateliers` | catalogue des ateliers et de leurs séances | **oui** (`published-activities`) ; la réservation d'un particulier, avec paiement en ligne, reste historique |
| `reservations` | module Réservations | oui (`bookings`) |
| `journal` | journal d'audit | oui ; la boutique, les réservations partenaires et la facturation y écrivent |
| `boutique` | catalogue, fiche produit, commande | **oui** |
| `espacePartenaire` | connexion, contrat, quota, devis, réservations, factures | **oui** — `partner-space/*` |

Pour tout le site public sur HouseOfOrality :

```
VITE_SOURCES=auth=hoo,boutique=hoo,ateliers=hoo,espacePartenaire=hoo
```

Sur HouseOfOrality, un partenaire se connecte avec l'**adresse e-mail** de son compte
(`atlas-voyages@partenaires.maisonoralite.org`, `lycee-ibn-battouta@partenaires.maisonoralite.org`),
mot de passe `Seed:PartnerPassword` du serveur. C'est le rôle `partenaire` du compte qui
en fait une session partenaire ; un compte de l'équipe est refusé par ce formulaire.

Le module « Commandes » du back-office lit encore le magasin local : une commande passée
sur « hoo » n'y apparaît pas. Les points d'entrée existent côté serveur (`GET orders`,
transitions nommées) ; le module se branche à l'étape suivante.

**Basculer `auth` seul a un prix** : le jeton d'une API n'ouvre rien sur
l'autre. Les modules du back-office encore servis par l'API historique
(commandes, réservations, journal) répondent alors 401. `auth` bascule donc
avec eux.

### Ce qui a changé dans `src/api/`

| Fichier | Rôle |
|---|---|
| `sources.js` | le commutateur, et l'adresse des deux API (`VITE_API_URL`, `VITE_HOO_API_URL`) |
| `client.js` | un client axios par API, **une seule session** qui sait de quelle API elle vient ; un jeton n'est présenté qu'à l'API qui l'a émis, et un 401 ne déclenche le renouvellement que chez elle |
| `mappers/hoo.js` | la frontière de vocabulaire : réponses anglaises en Guid → noms de champs de ce front ; codes d'erreur traduits en français |
| `index.js` | connexion, reprise et déconnexion vont à l'API qui sert `auth` ; nouvel objet `comptes` (`moi`, `roles`, `attribuerRoles`) |

Les deux API suivent le même modèle de session : jeton d'accès en mémoire,
jeton de rafraîchissement en cookie `HttpOnly` que ce code ne voit pas.
Elles diffèrent sur trois points, absorbés par la couche API :

| | Historique | HouseOfOrality |
|---|---|---|
| Statut de validation | 422 | 400 |
| Titre d'erreur | phrase française | code (`Users.InvalidCredentials`), traduit par `mappers/hoo.js` |
| Droits | un rôle | des rôles **et** leurs permissions — `useSession().peut("Bookings.Confirm")` |

Le Guid est une chaîne : les écrans le transmettent, ils ne calculent jamais
dessus. Chaque domaine branché ajoute ses traductions dans `mappers/hoo.js`,
à partir du format convenu avec l'équipe du serveur.

### Essayer en local

```bash
docker run -d --rm --name hoo-db -e POSTGRES_DB=HouseOfOrality-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5433:5432 postgres:17
```

Le port 5433 évite un PostgreSQL déjà installé sur 5432. L'API se lance alors
avec `ConnectionStrings__Database=Host=localhost;Port=5433;Database=HouseOfOrality-db;Username=postgres;Password=postgres`
(c'est la configuration `api-hoo` de `.claude/launch.json`). Le compte de
développement est dans la section `Seed` de son `appsettings.Development.json`.

*Vérifié le 9 octobre 2026, `auth=hoo`, dans le navigateur : erreur de mot de
passe affichée en français ; connexion ; préliminaire CORS accepté ;
`document.cookie` vide ; session reprise après rechargement ; déconnexion
(`204`) et retour à l'écran de connexion. Sans `VITE_SOURCES`, le front parle
de nouveau uniquement à l'API historique.*
