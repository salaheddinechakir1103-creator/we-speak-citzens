/* ============================================================================
   MAISON DE L'ORALITÉ — Photographies
   ----------------------------------------------------------------------------
   Les images ne sont plus appelées chez Unsplash : elles sont téléchargées dans
   public/assets/images, en deux tailles.

     <cle>.webp      1600 px — héros, fiches, bandeaux
     <cle>-sm.webp    720 px — cartes, vignettes, galeries, tableaux

   Le reste du code ne connaît que des clés lisibles (« mainsPoterie »,
   « ksarDawn »). Remplacer un placeholder par une photographie de la Maison
   revient donc à remplacer un fichier, pas à chercher une URL dans vingt
   composants.
   ============================================================================ */

/* Clés disponibles — une par fichier présent dans public/assets/images. */
export const CLES = [
  "ksarDawn",
  "ksarAerial",
  "ksarPalm",
  "ksarWide",
  "ksarVillage",
  "valleeOunila",
  "ksarDusk",
  "oasis",
  "palmeraie",
  "ruelle",
  "porteBleue",
  "desert",
  "portraitThe",
  "portraitNB",
  "portraitSourire",
  "portraitTurban",
  "portraitFez",
  "portraitAssis",
  "mainsPoterie",
  "mainsArgile",
  "mainsGravure",
  "mainsBroderie",
  "mainsBois",
  "mainsPain",
  "mainsPain2",
  "metierTissage",
  "tissageFemme",
  "tissageFils",
  "tissageDetail",
  "metierDetail",
  "metierBois",
  "filsCouleur",
  "macrame",
  "textileMur",
  "motifTissu",
  "oud",
  "oudMains",
  "oudJoueur",
  "oudNB",
  "oudExterieur",
  "mandoline",
  "micro",
  "microStudio",
  "entretien",
  "manuscrit",
  "livresAnciens",
  "bibliotheque",
  "livreOuvert",
  "calligraphie",
  "calligraphieMotif",
  "calligraphieBois",
  "ecriture",
  "archives",
  "etabli",
  "jarre",
  "poteriePile",
  "atelierEnfants",
  "atelierGroupe",
  "atelierPeinture",
  "atelierTable",
  "galerie",
  "galerieTableaux",
  "galerieSombre",
  "chambre1",
  "chambre2",
  "chambre3",
  "chambre4",
  "chambre5",
  "chambre6",
  "chambreLampe",
  "riad",
  "riadSalon",
  "interieurBerbere",
  "tableMezze",
  "tableMezze2",
  "tagine",
  "tagineZellige",
  "tagines",
  "plat"
];

const DISPONIBLES = new Set(CLES);
const REPLI = "ksarDawn";

/**
 * Chemin local d'une image.
 * @param {string} cle    clé du dictionnaire ci-dessus
 * @param {number} largeur largeur d'affichage voulue, en pixels
 */
export function img(cle, largeur = 1200) {
  const nom = DISPONIBLES.has(cle) ? cle : REPLI;
  const taille = largeur <= 720 ? "-sm" : "";
  return `/assets/images/${nom}${taille}.webp`;
}

/* Petite taille explicite, pour les vignettes et les galeries. */
export function imgSm(cle) {
  return img(cle, 720);
}

export default img;
