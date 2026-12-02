/* ============================================================================
   MAISON DE L'ORALITÉ — Jeu de données de départ
   ----------------------------------------------------------------------------
   Tient lieu de base de données tant que l'API n'existe pas. Les noms de champs
   suivent le dictionnaire Merise du livrable « Conception de la base de
   données », pour que le branchement sur Laravel ou Java soit une substitution
   et non une réécriture.

   Les textes sont des exemples de calibrage, pas des contenus validés.
   Les photographies sont des placeholders Unsplash, servis localement depuis
   public/assets/images (voir src/lib/images.js).
   ============================================================================ */

export const SEED = {
/* ------------------------------------------------ paramètres du site */
  parametres: {
    nomSite: "Maison de l'Oralité",
    baseline: "Aït Ben Haddou",
    devise: "Rechercher — Préserver — Transmettre",
    email: "contact@maisondeloralite.ma",
    telephone: "+212 5 24 00 00 00",
    adresse: "Ksar d'Aït Ben Haddou, 45300 Ouarzazate, Maroc",
    coordonnees: "31.0472, -7.1318",
    langueDefaut: "fr",
    languesActives: ["fr", "en", "ar"],
    reseaux: {
      instagram: "https://instagram.com/",
      facebook: "https://facebook.com/",
      youtube: "https://youtube.com/"
    },
    analytics: "Matomo — instance auto-hébergée",
    tva: 20,
    delaiPaiementDefaut: 30,
    fraisLivraison: 60,
    franchiseLivraison: 800,
    conditionsAnnulationClient: "Annulation sans frais jusqu'à 7 jours avant la séance. Au-delà, l'acompte reste acquis à la Maison.",
    conditionsAnnulationPartenaire: "Annulation sans frais jusqu'à 72 h avant la séance, sauf disposition contraire au contrat.",
    prestataireePaiement: "CMI — à contractualiser au nom de la Maison de l'Oralité",
    mentionDonnees:
      "Les informations transmises par ce formulaire sont utilisées uniquement par l'équipe de la Maison de l'Oralité pour traiter votre demande. Elles ne sont ni partagées, ni vendues, ni transmises à des tiers. Vous pouvez demander leur suppression à tout moment (loi 09-08)."
  },

  /* ---------------------------------------------------------- horaires */
  horaires: [
    { id: 1, jour: "Lundi", saison: "Toute l'année", heureOuverture: "09:00", heureFermeture: "18:00", ferme: false },
    { id: 2, jour: "Mardi", saison: "Toute l'année", heureOuverture: "09:00", heureFermeture: "18:00", ferme: false },
    { id: 3, jour: "Mercredi", saison: "Toute l'année", heureOuverture: "09:00", heureFermeture: "18:00", ferme: false },
    { id: 4, jour: "Jeudi", saison: "Toute l'année", heureOuverture: "09:00", heureFermeture: "18:00", ferme: false },
    { id: 5, jour: "Vendredi", saison: "Toute l'année", heureOuverture: "09:00", heureFermeture: "18:00", ferme: false },
    { id: 6, jour: "Samedi", saison: "Toute l'année", heureOuverture: "09:00", heureFermeture: "19:00", ferme: false },
    { id: 7, jour: "Dimanche", saison: "Toute l'année", heureOuverture: "10:00", heureFermeture: "18:00", ferme: false }
  ],

  /* ------------------------------------------------------------ tarifs */
  tarifs: [
    { id: 1, libelle: "Entrée plein tarif", montant: 60, condition: "Adulte, visite libre" },
    { id: 2, libelle: "Entrée réduite", montant: 35, condition: "Étudiants, plus de 65 ans, groupes dès 10 personnes" },
    { id: 3, libelle: "Habitants de la commune", montant: 0, condition: "Sur présentation d'un justificatif" },
    { id: 4, libelle: "Moins de 12 ans", montant: 0, condition: "Accompagné d'un adulte" },
    { id: 5, libelle: "Visite guidée", montant: 120, condition: "Par groupe, sur réservation, 1 h 15" },
    { id: 6, libelle: "Groupe scolaire", montant: 15, condition: "Par élève, accompagnateurs gratuits" }
  ],

  /* ------------------------------------------------------- expositions */
  expositions: [
    {
      id: 1,
      titre: "Ce que disent les mains",
      sousTitre: "Gestes et savoir-faire de la vallée de l'Ounila",
      chapo:
        "Dix-huit mois de collecte auprès de tisserandes, potiers et maçons de la vallée. L'exposition met le geste au centre et laisse les voix raconter ce que les mains savent.",
      description:
        "L'exposition rassemble quarante-trois séquences filmées, douze enregistrements sonores et un ensemble d'objets prêtés par les familles de la vallée. Elle est organisée non pas par métier mais par geste : tendre, lier, cuire, polir, transmettre. Chaque salle associe un objet, un film court et la voix de la personne qui l'a fabriqué.",
      dateDebut: "2026-03-14",
      dateFin: "2026-11-30",
      lieu: "Salle basse et galerie haute",
      image: "mainsPoterie",
      galerie: ["mainsArgile", "tissageDetail", "mainsGravure", "mainsBroderie"],
      commissaire: "Khadija Aït Oubella",
      statutPublication: "publie"
    },
    {
      id: 2,
      titre: "Le grenier et le registre",
      sousTitre: "Archives de l'agadir collectif",
      chapo:
        "Une lecture du grenier collectif à travers ses registres, ses serrures et les récits de ceux qui en détenaient les clés.",
      description:
        "Présentée en 2025, cette exposition partait d'un fonds de registres manuscrits confiés à la Maison par trois familles. Elle a donné lieu à la numérisation de 340 feuillets, aujourd'hui consultables au centre de ressources.",
      dateDebut: "2025-04-02",
      dateFin: "2025-12-15",
      lieu: "Salle basse",
      image: "manuscrit",
      galerie: ["archives", "livresAnciens", "ecriture"],
      commissaire: "Omar Bouzid",
      statutPublication: "publie"
    },
    {
      id: 3,
      titre: "Sept manières de dire l'eau",
      sousTitre: "Toponymie et partage des seguias",
      chapo:
        "Comment une vallée nomme son eau, la mesure et la répartit. Une exposition attendue au printemps 2027.",
      description:
        "Le travail de terrain est en cours. L'exposition croisera relevés cartographiques, enregistrements de litiges arbitrés oralement et vocabulaire amazighe de l'irrigation.",
      dateDebut: "2027-03-20",
      dateFin: "2027-10-31",
      lieu: "Galerie haute",
      image: "oasis",
      galerie: ["valleeOunila", "palmeraie"],
      commissaire: "Équipe recherche MO",
      statutPublication: "brouillon"
    }
  ],

  /* -------------------------------------------------------- événements */
  evenements: [
    {
      id: 1,
      titre: "Veillée de contes — cycle des récits d'eau",
      debut: "2026-09-26T20:30",
      fin: "2026-09-26T22:00",
      lieu: "Cour intérieure",
      description:
        "Trois conteurs de la vallée se relaient autour des récits liés aux sources et aux partages d'eau. En amazighe, avec traduction en français projetée.",
      type: "Veillée",
      tarif: 40,
      capacite: 80,
      reservationRequise: true,
      intervenants: [1, 4],
      expositionId: 1,
      image: "portraitThe",
      statutPublication: "publie"
    },
    {
      id: 2,
      titre: "Rencontre — collecter sans figer, méthodes de terrain",
      debut: "2026-10-03T18:00",
      fin: "2026-10-03T20:00",
      lieu: "Salle de lecture",
      description:
        "Table ronde avec trois chercheuses sur les conditions de la collecte orale : consentement, restitution, droits de diffusion.",
      type: "Rencontre",
      tarif: 0,
      capacite: 45,
      reservationRequise: true,
      intervenants: [2, 5],
      expositionId: null,
      image: "entretien",
      statutPublication: "publie"
    },
    {
      id: 3,
      titre: "Projection — trois films de la collecte 2025",
      debut: "2026-10-11T19:00",
      fin: "2026-10-11T21:00",
      lieu: "Salle basse",
      description:
        "Trois courts-métrages issus de la collecte, suivis d'un échange avec l'équipe de tournage et les personnes filmées.",
      type: "Projection",
      tarif: 25,
      capacite: 60,
      reservationRequise: false,
      intervenants: [3],
      expositionId: 1,
      image: "galerieSombre",
      statutPublication: "publie"
    },
    {
      id: 4,
      titre: "Concert — luth et voix, répertoire des noces",
      debut: "2026-10-24T20:00",
      fin: "2026-10-24T21:30",
      lieu: "Cour intérieure",
      description:
        "Un répertoire de chants de noces recueillis entre Télouet et Aït Ben Haddou, interprété par les musiciens qui les ont transmis à la Maison.",
      type: "Concert",
      tarif: 80,
      capacite: 120,
      reservationRequise: true,
      intervenants: [6],
      expositionId: null,
      image: "oudJoueur",
      statutPublication: "publie"
    },
    {
      id: 5,
      titre: "Résidence — écriture et oralité, session d'automne",
      debut: "2026-11-05T09:00",
      fin: "2026-11-28T18:00",
      lieu: "Zawya n'Wawal",
      description:
        "Trois auteurs en résidence pendant quatre semaines. Restitution publique le dernier samedi.",
      type: "Résidence",
      tarif: 0,
      capacite: 3,
      reservationRequise: false,
      intervenants: [],
      expositionId: null,
      image: "ecriture",
      statutPublication: "publie"
    },
    {
      id: 6,
      titre: "Conférence — nommer le territoire",
      debut: "2026-12-06T17:00",
      fin: "2026-12-06T18:30",
      lieu: "Salle de lecture",
      description:
        "Toponymie amazighe de la vallée de l'Ounila : ce que les noms de lieux gardent en mémoire.",
      type: "Conférence",
      tarif: 0,
      capacite: 45,
      reservationRequise: true,
      intervenants: [2],
      expositionId: null,
      image: "calligraphie",
      statutPublication: "brouillon"
    }
  ],

  /* ---------------------------------------------------------- personnes */
  personnes: [
    { id: 1, nom: "Fatima Oukhouya", role: "Tisserande, intervenante atelier", bio: "Tisse au métier vertical depuis quarante ans. Transmet le répertoire de motifs de la vallée de l'Ounila.", photo: "portraitAssis", accordDiffusion: true, dateAccord: "2025-06-12" },
    { id: 2, nom: "Khadija Aït Oubella", role: "Chercheuse, responsable des collectes", bio: "Anthropologue, coordonne les campagnes de collecte orale de la Maison depuis 2023.", photo: "portraitSourire", accordDiffusion: true, dateAccord: "2025-01-20" },
    { id: 3, nom: "Omar Bouzid", role: "Documentaliste", bio: "Responsable du centre de ressources et des droits de diffusion.", photo: "portraitFez", accordDiffusion: true, dateAccord: "2025-01-20" },
    { id: 4, nom: "Lahcen Ouhmad", role: "Conteur", bio: "Détient un répertoire de récits liés à l'eau et aux passages de la vallée.", photo: "portraitThe", accordDiffusion: true, dateAccord: "2025-09-04" },
    { id: 5, nom: "Salma Berrada", role: "Chercheuse associée", bio: "Travaille sur les droits documentaires et la restitution aux communautés.", photo: "portraitNB", accordDiffusion: false, dateAccord: "" },
    { id: 6, nom: "Brahim Aït Lahcen", role: "Musicien, luthiste", bio: "Joue et transmet le répertoire de noces recueilli entre Télouet et Aït Ben Haddou.", photo: "portraitTurban", accordDiffusion: true, dateAccord: "2026-02-18" },
    { id: 7, nom: "Youssef Amzil", role: "Potier, intervenant atelier", bio: "Atelier de Tamdakht. Travaille la terre locale au tour et au colombin.", photo: "portraitNB", accordDiffusion: true, dateAccord: "2025-11-30" }
  ],

  /* ----------------------------------------------------------- ateliers */
  ateliers: [
    {
      id: 1,
      titre: "Tissage au métier vertical",
      savoirFaire: "Montage de chaîne, nouage, lecture d'un motif de la vallée",
      description:
        "Une demi-journée auprès de Fatima Oukhouya. On monte une chaîne courte, on apprend trois nœuds et on lit un motif : ce que sa répétition raconte du foyer qui l'a tissé. Repartez avec la bande que vous aurez tissée.",
      intervenantId: 1,
      duree: 180,
      publicVise: "À partir de 14 ans",
      capacite: 8,
      langues: ["fr", "zgh"],
      tarif: 250,
      materielInclus: true,
      image: "metierTissage",
      galerie: ["tissageFemme", "tissageFils", "metierDetail", "filsCouleur"],
      ressourcesLiees: [1, 4],
      statutPublication: "publie",
      seances: [
        { id: 11, dateHeure: "2026-09-27T14:00", placesRestantes: 3 },
        { id: 12, dateHeure: "2026-10-04T14:00", placesRestantes: 8 },
        { id: 13, dateHeure: "2026-10-18T14:00", placesRestantes: 6 }
      ]
    },
    {
      id: 2,
      titre: "Recueillir un récit",
      savoirFaire: "Conduite d'entretien, prise de son, consentement et restitution",
      description:
        "Atelier d'initiation à la collecte orale. Préparation d'une grille, prise en main d'un enregistreur, cadre du consentement, et une heure de terrain accompagnée dans le ksar.",
      intervenantId: 2,
      duree: 300,
      publicVise: "Adultes, étudiants",
      capacite: 12,
      langues: ["fr", "en"],
      tarif: 400,
      materielInclus: true,
      image: "microStudio",
      galerie: ["entretien", "micro"],
      ressourcesLiees: [2, 5],
      statutPublication: "publie",
      seances: [
        { id: 21, dateHeure: "2026-10-09T09:30", placesRestantes: 12 },
        { id: 22, dateHeure: "2026-11-13T09:30", placesRestantes: 10 }
      ]
    },
    {
      id: 3,
      titre: "Poterie de la vallée",
      savoirFaire: "Colombin, tournage, engobe et cuisson",
      description:
        "Dans l'atelier de Youssef Amzil, à Tamdakht. La terre vient du lit de l'oued voisin. Deux séances : façonnage puis décor, avec cuisson entre les deux.",
      intervenantId: 7,
      duree: 240,
      publicVise: "À partir de 10 ans",
      capacite: 10,
      langues: ["fr", "zgh"],
      tarif: 300,
      materielInclus: true,
      image: "mainsArgile",
      galerie: ["mainsPoterie", "jarre", "poteriePile", "etabli"],
      ressourcesLiees: [3],
      statutPublication: "publie",
      seances: [
        { id: 31, dateHeure: "2026-10-02T10:00", placesRestantes: 4 },
        { id: 32, dateHeure: "2026-10-16T10:00", placesRestantes: 10 }
      ]
    },
    {
      id: 4,
      titre: "Contes pour les petits",
      savoirFaire: "Écoute, reprise orale, fabrication d'un livret",
      description:
        "Une matinée pour les 6-10 ans. On écoute un conte, on le redit à sa manière, on en fabrique un petit livre cousu à emporter.",
      intervenantId: 4,
      duree: 120,
      publicVise: "6 à 10 ans",
      capacite: 15,
      langues: ["fr", "ar"],
      tarif: 80,
      materielInclus: true,
      image: "atelierEnfants",
      galerie: ["atelierPeinture", "atelierGroupe"],
      ressourcesLiees: [6],
      statutPublication: "publie",
      seances: [
        { id: 41, dateHeure: "2026-09-28T10:00", placesRestantes: 9 },
        { id: 42, dateHeure: "2026-10-12T10:00", placesRestantes: 15 }
      ]
    },
    {
      id: 5,
      titre: "Gravure sur cuivre",
      savoirFaire: "Traçage, ciselage, patine",
      description:
        "Atelier proposé à la demande, pour les groupes de six personnes minimum. Prévenance de deux semaines.",
      intervenantId: 7,
      duree: 210,
      publicVise: "À partir de 16 ans",
      capacite: 6,
      langues: ["fr"],
      tarif: 280,
      materielInclus: true,
      image: "mainsGravure",
      galerie: ["mainsBois", "etabli"],
      ressourcesLiees: [],
      statutPublication: "publie",
      seances: [{ id: 51, dateHeure: "", placesRestantes: 6 }]
    }
  ],

  /* --------------------------------------------------- Éditions AWAL */
  collections: [
    { id: 1, titre: "Récits de la vallée", categorie: "histoire", ligneEditoriale: "Récits collectés, transcrits et traduits, publiés avec la voix qui les porte en regard.", image: "livreOuvert" },
    { id: 2, titre: "Cahiers de terrain", categorie: "recherche", ligneEditoriale: "Travaux de recherche courts, issus des campagnes de collecte de la Maison.", image: "ecriture" },
    { id: 3, titre: "Les petits d'Awal", categorie: "jeunesse", ligneEditoriale: "Albums bilingues pour les enfants, illustrés par des artistes de la région.", image: "atelierPeinture" },
    { id: 4, titre: "Matières et gestes", categorie: "patrimoine", ligneEditoriale: "Monographies sur les savoir-faire, leurs outils et leurs vocabulaires.", image: "motifTissu" }
  ],

  ouvrages: [
    {
      id: 1,
      titre: "Récits de la vallée d'Ounila",
      collectionId: 1,
      auteurs: [4, 2],
      description:
        "Vingt-trois récits recueillis entre 2023 et 2025, présentés en amazighe et en français, avec les enregistrements accessibles au centre de ressources.",
      langue: "fr",
      format: "150 × 210 mm, broché",
      pagination: 232,
      datePublication: "2026-04-18",
      isbn: "978-9954-0-0001-2",
      prix: 180,
      extrait: "Celui qui raconte ne possède pas le récit. Il le garde le temps de le rendre.",
      couverture: "livreOuvert",
      produitId: 1,
      statutPublication: "publie"
    },
    {
      id: 2,
      titre: "Nommer l'eau — toponymie d'une vallée",
      collectionId: 2,
      auteurs: [2],
      description:
        "Relevé et analyse de 412 toponymes liés à l'eau, à l'irrigation et aux passages, entre Télouet et Aït Ben Haddou.",
      langue: "fr",
      format: "160 × 240 mm, broché",
      pagination: 176,
      datePublication: "2025-11-07",
      isbn: "978-9954-0-0002-9",
      prix: 160,
      extrait: "Un nom de lieu est une phrase qui a perdu son verbe.",
      couverture: "manuscrit",
      produitId: null,
      statutPublication: "publie"
    },
    {
      id: 3,
      titre: "Le jeu des sept récits",
      collectionId: 3,
      auteurs: [4],
      description:
        "Album-jeu bilingue français / amazighe : sept récits courts, sept planches à illustrer, un livret pour l'adulte qui lit.",
      langue: "fr",
      format: "210 × 210 mm, cartonné",
      pagination: 64,
      datePublication: "2026-06-02",
      isbn: "978-9954-0-0003-6",
      prix: 120,
      extrait: "",
      couverture: "atelierEnfants",
      produitId: 4,
      statutPublication: "publie"
    },
    {
      id: 4,
      titre: "Ce qu'un tapis dit du foyer",
      collectionId: 4,
      auteurs: [1, 2],
      description:
        "Monographie sur le tissage de la vallée : outils, vocabulaire, répertoire de motifs et lecture sociale des pièces.",
      langue: "fr",
      format: "200 × 260 mm, relié",
      pagination: 288,
      datePublication: "2026-09-05",
      isbn: "978-9954-0-0004-3",
      prix: 320,
      extrait: "",
      couverture: "motifTissu",
      produitId: 2,
      statutPublication: "publie"
    }
  ],

  /* ------------------------------------------------------- Boutique MO */
  categoriesProduit: [
    { id: 1, libelle: "Éditions AWAL" },
    { id: 2, libelle: "Objets et créations" },
    { id: 3, libelle: "Textiles" },
    { id: 4, libelle: "Bijoux" },
    { id: 5, libelle: "Jeux" }
  ],

  produits: [
    {
      id: 1,
      titre: "Récits de la vallée d'Ounila",
      categorieId: 1,
      ouvrageId: 1,
      description: "Ouvrage broché, 232 pages, édition bilingue français / amazighe.",
      createurArtisan: "Éditions AWAL",
      matieres: "Papier bouffant 90 g, couverture 300 g",
      dimensions: "150 × 210 mm",
      variantes: "",
      prix: 180,
      stock: 42,
      modaliteLivraison: "Retrait sur place ou expédition",
      image: "livreOuvert",
      galerie: ["livresAnciens", "bibliotheque"],
      statutPublication: "publie"
    },
    {
      id: 2,
      titre: "Ce qu'un tapis dit du foyer",
      categorieId: 1,
      ouvrageId: 4,
      description: "Monographie reliée, 288 pages, 140 illustrations.",
      createurArtisan: "Éditions AWAL",
      matieres: "Papier offset 120 g, reliure cousue",
      dimensions: "200 × 260 mm",
      variantes: "",
      prix: 320,
      stock: 18,
      modaliteLivraison: "Retrait sur place ou expédition",
      image: "motifTissu",
      galerie: ["textileMur"],
      statutPublication: "publie"
    },
    {
      id: 3,
      titre: "Coupe en terre, atelier de Tamdakht",
      categorieId: 2,
      ouvrageId: null,
      description: "Coupe tournée et engobée à la main. Chaque pièce est unique : les variations de cuisson font partie de l'objet.",
      createurArtisan: "Youssef Amzil, Tamdakht",
      matieres: "Terre locale, engobe, cuisson au bois",
      dimensions: "Ø 22 cm, h. 9 cm",
      variantes: "Engobe claire / engobe sombre",
      prix: 240,
      stock: 7,
      modaliteLivraison: "Retrait sur place ou expédition (emballage renforcé)",
      image: "jarre",
      galerie: ["poteriePile", "mainsPoterie"],
      statutPublication: "publie"
    },
    {
      id: 4,
      titre: "Le jeu des sept récits",
      categorieId: 5,
      ouvrageId: 3,
      description: "Album-jeu bilingue, sept récits et sept planches à illustrer.",
      createurArtisan: "Éditions AWAL",
      matieres: "Carton 350 g, impression végétale",
      dimensions: "210 × 210 mm",
      variantes: "",
      prix: 120,
      stock: 0,
      modaliteLivraison: "Retrait sur place ou expédition",
      image: "atelierEnfants",
      statutPublication: "publie"
    },
    {
      id: 5,
      titre: "Bande tissée, motif de la vallée",
      categorieId: 3,
      ouvrageId: null,
      description: "Bande tissée au métier vertical par les tisserandes partenaires de la Maison. Motif à sept retours.",
      createurArtisan: "Collectif de tisserandes de l'Ounila",
      matieres: "Laine filée main, teintures végétales",
      dimensions: "180 × 32 cm",
      variantes: "Garance / indigo / naturel",
      prix: 680,
      stock: 4,
      modaliteLivraison: "Retrait sur place ou expédition",
      image: "tissageDetail",
      galerie: ["filsCouleur", "textileMur", "macrame"],
      statutPublication: "publie"
    },
    {
      id: 6,
      titre: "Fibule en argent, modèle d'Ounila",
      categorieId: 4,
      ouvrageId: null,
      description: "Reprise d'un modèle relevé dans la collection de la Maison, réalisée par un atelier de Ouarzazate.",
      createurArtisan: "Atelier Bouhali, Ouarzazate",
      matieres: "Argent 925",
      dimensions: "9 cm",
      variantes: "",
      prix: 950,
      stock: 3,
      modaliteLivraison: "Retrait sur place ou expédition assurée",
      image: "mainsGravure",
      statutPublication: "publie"
    },
    {
      id: 7,
      titre: "Carnet de terrain",
      categorieId: 2,
      ouvrageId: null,
      description: "Carnet cousu, papier ivoire, gabarit de grille d'entretien imprimé en fin de volume.",
      createurArtisan: "Éditions AWAL",
      matieres: "Papier 100 g, couverture toilée",
      dimensions: "120 × 190 mm",
      variantes: "Rouge MO / écru",
      prix: 90,
      stock: 56,
      modaliteLivraison: "Retrait sur place ou expédition",
      image: "ecriture",
      statutPublication: "publie"
    },
    {
      id: 8,
      titre: "Coussin, chaîne et trame",
      categorieId: 3,
      ouvrageId: null,
      description: "Housse tissée main, fermeture par nouage, garnissage non fourni.",
      createurArtisan: "Collectif de tisserandes de l'Ounila",
      matieres: "Laine et coton",
      dimensions: "45 × 45 cm",
      variantes: "",
      prix: 380,
      stock: 11,
      modaliteLivraison: "Retrait sur place ou expédition",
      image: "macrame",
      statutPublication: "brouillon"
    }
  ],

  /* ---------------------------------------------- centre de ressources */
  /* ------------------------------------------------------------ boutique
     Commandes passées depuis le panier du site. Le panier lui-même est plus
     bas : c'est l'état du visiteur, pas une donnée de la Maison. */
  commandes: [
    {
      id: 1, reference: "BQ-2026-0007", date: "2026-09-14T11:26",
      nom: "Nadia Berrada", email: "n.berrada@example.ma", telephone: "+212 6 61 90 12 34",
      mode: "expedition", adresse: "12 rue des Consuls, Rabat",
      lignes: [
        { produitId: 3, titre: "Coupe en terre, atelier de Tamdakht", prixUnitaire: 240, quantite: 2 },
        { produitId: 7, titre: "Carnet de terrain", prixUnitaire: 90, quantite: 1 }
      ],
      articles: 3, sousTotal: 570, fraisLivraison: 60, total: 630,
      moyenPaiement: "carte", statutPaiement: "paye", statut: "a_preparer", note: ""
    },
    {
      id: 2, reference: "BQ-2026-0006", date: "2026-09-11T16:40",
      nom: "Youssef El Malki", email: "y.elmalki@example.org", telephone: "",
      mode: "retrait", adresse: "",
      lignes: [
        { produitId: 8, titre: "Coussin, chaîne et trame", prixUnitaire: 380, quantite: 1 }
      ],
      articles: 1, sousTotal: 380, fraisLivraison: 0, total: 380,
      moyenPaiement: "sur_place", statutPaiement: "attente", statut: "prete",
      note: "Passera samedi en fin de matinée."
    }
  ],

  /* Panier courant du visiteur. Vidé à la commande, remis à zéro par la
     réinitialisation des données. Aucun écran du back-office ne le liste. */
  panier: [],

  ressources: [
    {
      id: 1,
      fichier: "entretien-eau-ounila-2024.wav", fichierType: "audio/wav", fichierPoids: "412 Mo",
      titre: "Entretien sur les règles de partage de l'eau dans la vallée",
      description:
        "Entretien de 48 minutes avec un ancien arbitre des tours d'eau. Il décrit le calcul des parts, la mesure du temps à l'ombre du bâton et le règlement des litiges.",
      typeId: "entretien",
      themes: ["eau", "langue"],
      niveauAcces: "libre",
      langues: ["zgh", "fr"],
      territoireId: "ounila",
      auteur: "Khadija Aït Oubella",
      collecteur: "Khadija Aït Oubella",
      photographe: "",
      personneEnregistree: "Lahcen Ouhmad",
      dateCollecte: "2024-06-14",
      lieuCollecte: "Aït Ben Haddou, maison Ouhmad",
      motsCles: "seguia, tour d'eau, arbitrage, mesure",
      droits: "Maison de l'Oralité",
      credit: "Collecte MO 2024",
      conditionsAcces: "Écoute libre en ligne. Réutilisation soumise à autorisation.",
      duree: 2880,
      image: "micro",
      statutDiffusion: "diffusable",
      statutPublication: "publie"
    },
    {
      id: 2,
      fichier: "agadir-avant-restauration-36vues.zip", fichierType: "application/zip", fichierPoids: "1,2 Go",
      titre: "Le grenier collectif avant sa restauration",
      description:
        "Série de 36 photographies documentant l'état de l'agadir en 2019, avant les travaux. Plans d'ensemble, serrures, marquages de cases.",
      typeId: "photographie",
      themes: ["habitat", "agraire"],
      niveauAcces: "libre",
      langues: ["fr"],
      territoireId: "ounila",
      auteur: "Omar Bouzid",
      collecteur: "",
      photographe: "Omar Bouzid",
      personneEnregistree: "",
      dateCollecte: "2019-11-02",
      lieuCollecte: "Agadir n'Ounila",
      motsCles: "agadir, grenier, serrure, bâti",
      droits: "Maison de l'Oralité",
      credit: "O. Bouzid / MO",
      conditionsAcces: "Téléchargement basse définition libre.",
      duree: 0,
      image: "ksarAerial",
      statutDiffusion: "diffusable",
      statutPublication: "publie"
    },
    {
      id: 3,
      fichier: "temoignage-calendrier-agraire.mp3", fichierType: "audio/mpeg", fichierPoids: "58 Mo",
      titre: "Comment se transmettait le calendrier agricole",
      description:
        "Témoignage de 31 minutes sur les repères du calendrier agraire : étoiles, floraisons, dictons de semailles.",
      typeId: "temoignage",
      themes: ["agraire", "langue"],
      niveauAcces: "compte",
      langues: ["zgh"],
      territoireId: "telouet",
      auteur: "",
      collecteur: "Khadija Aït Oubella",
      photographe: "",
      personneEnregistree: "Témoin anonymisé",
      dateCollecte: "2025-02-21",
      lieuCollecte: "Télouet",
      motsCles: "calendrier, semailles, étoiles, dictons",
      droits: "Maison de l'Oralité",
      credit: "Collecte MO 2025",
      conditionsAcces: "Écoute réservée aux utilisateurs identifiés.",
      duree: 1860,
      image: "portraitThe",
      statutDiffusion: "restreint",
      statutPublication: "publie"
    },
    {
      id: 4,
      fichier: "chants-moulin-tamdakht.wav", fichierType: "audio/wav", fichierPoids: "196 Mo",
      titre: "Chants de travail au moulin",
      description:
        "Huit chants enregistrés lors de séances de mouture. Transcription et traduction jointes.",
      typeId: "chant",
      themes: ["musique", "alimentation"],
      niveauAcces: "libre",
      langues: ["zgh"],
      territoireId: "tamdakht",
      auteur: "",
      collecteur: "Brahim Aït Lahcen",
      photographe: "",
      personneEnregistree: "Groupe de femmes de Tamdakht",
      dateCollecte: "2024-09-30",
      lieuCollecte: "Tamdakht",
      motsCles: "moulin, mouture, chant de travail",
      droits: "Maison de l'Oralité",
      credit: "Collecte MO 2024",
      conditionsAcces: "Écoute libre. Diffusion publique sur demande.",
      duree: 1420,
      image: "oud",
      statutDiffusion: "diffusable",
      statutPublication: "publie"
    },
    {
      id: 5,
      fichier: "registre-agadir-1912-1948.pdf", fichierType: "application/pdf", fichierPoids: "340 Mo",
      titre: "Registre de l'agadir, feuillets 1912-1948",
      description:
        "340 feuillets manuscrits numérisés. Notices de dépôt, marques de propriété, mentions de litiges.",
      typeId: "archive",
      themes: ["habitat", "agraire"],
      niveauAcces: "place",
      langues: ["ar", "zgh"],
      territoireId: "ounila",
      auteur: "",
      collecteur: "Omar Bouzid",
      photographe: "",
      personneEnregistree: "",
      dateCollecte: "2025-05-10",
      lieuCollecte: "Fonds privé, trois familles",
      motsCles: "registre, agadir, dépôt, litige",
      droits: "Familles dépositaires — dépôt sous convention",
      credit: "Fonds privé / MO",
      conditionsAcces: "Notice en ligne. Document consultable en salle de lecture, sur rendez-vous.",
      duree: 0,
      image: "manuscrit",
      statutDiffusion: "restreint",
      statutPublication: "publie"
    },
    {
      id: 6,
      fichier: "lexique-vents-saisons.pdf", fichierType: "application/pdf", fichierPoids: "4,1 Mo",
      titre: "Les noms des vents et des saisons",
      description:
        "Relevé lexical commenté : 64 termes désignant les vents, les états du ciel et les découpages saisonniers.",
      typeId: "recherche",
      themes: ["langue", "agraire"],
      niveauAcces: "libre",
      langues: ["fr", "zgh"],
      territoireId: "ounila",
      auteur: "Khadija Aït Oubella",
      collecteur: "",
      photographe: "",
      personneEnregistree: "",
      dateCollecte: "2025-08-01",
      lieuCollecte: "Vallée de l'Ounila",
      motsCles: "lexique, vent, saison, toponymie",
      droits: "Maison de l'Oralité",
      credit: "MO — Cahiers de terrain",
      conditionsAcces: "PDF téléchargeable.",
      duree: 0,
      image: "livresAnciens",
      statutDiffusion: "diffusable",
      statutPublication: "publie"
    },
    {
      id: 7,
      fichier: "ce-qu-un-tapis-dit.mp4", fichierType: "video/mp4", fichierPoids: "1,8 Go",
      titre: "Ce qu'un tapis dit du foyer qui l'a tissé",
      description:
        "Film de 22 minutes. Une tisserande lit les motifs d'une pièce ancienne et explique ce qu'ils indiquent.",
      typeId: "film",
      themes: ["textile", "conte"],
      niveauAcces: "libre",
      langues: ["zgh", "fr"],
      territoireId: "ounila",
      auteur: "Équipe audiovisuelle MO",
      collecteur: "",
      photographe: "",
      personneEnregistree: "Fatima Oukhouya",
      dateCollecte: "2025-03-18",
      lieuCollecte: "Aït Ben Haddou",
      motsCles: "tapis, motif, lecture, tissage",
      droits: "Maison de l'Oralité",
      credit: "MO 2025",
      conditionsAcces: "Visionnage libre en ligne.",
      duree: 1320,
      image: "tissageFemme",
      statutDiffusion: "diffusable",
      statutPublication: "publie"
    },
    {
      id: 8,
      fichier: "gestes-poterie-12-sequences.mp4", fichierType: "video/mp4", fichierPoids: "3,4 Go",
      titre: "Gestes de la poterie — séquences filmées",
      description:
        "Douze séquences courtes montrant le façonnage au colombin, le tournage et la pose d'engobe.",
      typeId: "video",
      themes: ["terre"],
      niveauAcces: "demande",
      langues: ["zgh"],
      territoireId: "tamdakht",
      auteur: "Équipe audiovisuelle MO",
      collecteur: "",
      photographe: "",
      personneEnregistree: "Youssef Amzil",
      dateCollecte: "2026-01-22",
      lieuCollecte: "Atelier de Tamdakht",
      motsCles: "colombin, tour, engobe, cuisson",
      droits: "Maison de l'Oralité et l'artisan",
      credit: "MO 2026",
      conditionsAcces: "Notice publique, visionnage sur demande motivée.",
      duree: 2640,
      image: "mainsArgile",
      statutDiffusion: "restreint",
      statutPublication: "publie"
    },
    {
      id: 9,
      fichier: "", fichierType: "", fichierPoids: "",
      titre: "Contes du passage — corpus non numérisé",
      description:
        "Fonds de 47 cassettes analogiques déposé en 2022. Inventorié, non encore numérisé. La notice décrit le contenu déclaré.",
      typeId: "audio",
      themes: ["conte", "rituel"],
      niveauAcces: "place",
      langues: ["zgh"],
      territoireId: "skoura",
      auteur: "",
      collecteur: "Fonds Aït Brahim",
      photographe: "",
      personneEnregistree: "Divers",
      dateCollecte: "1987-01-01",
      lieuCollecte: "Skoura",
      motsCles: "cassettes, conte, fonds déposé",
      droits: "À déterminer avec les déposants",
      credit: "Fonds Aït Brahim",
      conditionsAcces: "Notice seule. Numérisation programmée.",
      duree: 0,
      image: "archives",
      statutDiffusion: "non_diffusable",
      statutPublication: "publie"
    },
    {
      id: 10,
      fichier: "poesie-separation-recitation.wav", fichierType: "audio/wav", fichierPoids: "289 Mo",
      titre: "Poésie de la séparation — récitation",
      description: "Quatorze pièces récitées, enregistrées en une seule session.",
      typeId: "poesie",
      themes: ["conte", "musique"],
      niveauAcces: "libre",
      langues: ["zgh"],
      territoireId: "telouet",
      auteur: "",
      collecteur: "Brahim Aït Lahcen",
      photographe: "",
      personneEnregistree: "Lahcen Ouhmad",
      dateCollecte: "2026-03-05",
      lieuCollecte: "Télouet",
      motsCles: "poésie, récitation, séparation",
      droits: "Maison de l'Oralité",
      credit: "Collecte MO 2026",
      conditionsAcces: "Écoute libre.",
      duree: 2100,
      image: "oudNB",
      statutDiffusion: "diffusable",
      statutPublication: "brouillon"
    }
  ],

  /* -------------------------------------------------------- actualités */
  articles: [
    {
      id: 1,
      titre: "Trois semaines de collecte à Télouet",
      chapo: "Retour de terrain : ce que nous avons enregistré, ce que nous n'avons pas pu enregistrer, et pourquoi.",
      contenu:
        "La campagne de mars s'est déroulée sur trois semaines, entre Télouet et les hameaux de la haute vallée. Vingt-deux entretiens ont été menés, dont dix-sept ont donné lieu à un accord de diffusion signé.\n\nLes cinq autres restent dans nos archives sans autorisation de publication : c'est une règle que nous nous imposons et qui explique qu'une partie du fonds n'apparaîtra jamais en ligne. Une notice existe, le document non.",
      auteurId: 2,
      categorie: "Récit de terrain",
      motsCles: "collecte, Télouet, terrain",
      datePublication: "2026-09-02",
      image: "entretien",
      statutPublication: "publie"
    },
    {
      id: 2,
      titre: "Fatima Oukhouya, quarante ans au métier",
      chapo: "Portrait de la tisserande qui transmet le répertoire de motifs de la vallée dans nos ateliers.",
      contenu:
        "Elle a appris à onze ans, sur le métier de sa mère. Elle dit qu'un motif ne s'invente pas, qu'il se retient, et qu'un tissage raté est un motif qu'on n'a pas assez écouté.\n\nDepuis 2024, elle intervient dans l'atelier de tissage de la Maison et a accepté que ses séances soient filmées pour le centre de ressources.",
      auteurId: 3,
      categorie: "Portrait",
      motsCles: "tissage, transmission, portrait",
      datePublication: "2026-08-19",
      image: "tissageFemme",
      statutPublication: "publie"
    },
    {
      id: 3,
      titre: "Les registres de l'agadir sont consultables",
      chapo: "340 feuillets numérisés rejoignent le centre de ressources. Consultation en salle de lecture.",
      contenu:
        "La numérisation du fonds déposé par trois familles de la vallée est achevée. Les notices sont en ligne ; les documents eux-mêmes se consultent sur place, conformément à la convention de dépôt.\n\nUne demande de rendez-vous suffit. Le formulaire est accessible depuis chaque notice concernée.",
      auteurId: 3,
      categorie: "Annonce",
      motsCles: "archives, agadir, numérisation",
      datePublication: "2026-07-28",
      image: "manuscrit",
      statutPublication: "publie"
    },
    {
      id: 4,
      titre: "Résidence d'automne : trois auteurs attendus",
      chapo: "La Zawya n'Wawal accueille en novembre trois auteurs travaillant sur la frontière entre écrit et oral.",
      contenu:
        "Restitution publique le samedi 28 novembre, entrée libre. Le programme détaillé sera publié début novembre.",
      auteurId: 2,
      categorie: "Résidence",
      motsCles: "résidence, écriture, Zawya",
      datePublication: "2026-07-05",
      image: "riadSalon",
      statutPublication: "publie"
    },
    {
      id: 5,
      titre: "Ce que nous collectons, une fois par mois",
      chapo: "Une lettre mensuelle, un enregistrement, une notice. Rien d'autre.",
      contenu: "Brouillon en cours de rédaction.",
      auteurId: 3,
      categorie: "Coulisses",
      motsCles: "newsletter",
      datePublication: "2026-09-12",
      image: "micro",
      statutPublication: "brouillon"
    }
  ],

  /* ------------------------------------------------------ Zawya n'Wawal */
  chambres: [
    { id: 1, nom: "Chambre Tamazirt", capacite: 2, equipements: "Lit double, salle d'eau privative, terrasse, chauffage", services: "Petit-déjeuner inclus, thé à l'arrivée", tarif: 850, image: "chambre1", galerie: ["chambre2", "riad"], statutPublication: "publie" },
    { id: 2, nom: "Chambre Assif", capacite: 2, equipements: "Lit double, salle d'eau privative, vue sur l'oued", services: "Petit-déjeuner inclus", tarif: 780, image: "chambre3", galerie: ["chambreLampe"], statutPublication: "publie" },
    { id: 3, nom: "Chambre Agadir", capacite: 3, equipements: "Un lit double et un lit simple, salle d'eau privative", services: "Petit-déjeuner inclus, lit d'appoint sur demande", tarif: 980, image: "chambre4", galerie: ["chambre5"], statutPublication: "publie" },
    { id: 4, nom: "Chambre Awal", capacite: 4, equipements: "Deux lits doubles, salle d'eau, coin bureau", services: "Petit-déjeuner inclus, adaptée aux résidences", tarif: 1200, image: "chambre6", galerie: ["interieurBerbere"], statutPublication: "publie" }
  ],

  /* --------------------------------------------------- Douirya n'Wawal */
  formules: [
    { id: 1, nom: "Table du midi", description: "Entrée, plat, dessert. Produits de la vallée, carte courte qui change chaque semaine.", prix: 160, horaire: "12h00 – 15h00", jours: "Tous les jours", reservationRequise: false, image: "tableMezze", statutPublication: "publie" },
    { id: 2, nom: "Table du soir", description: "Menu en cinq services autour d'un produit, servi dans la cour ou la salle basse.", prix: 320, horaire: "19h30 – 22h00", jours: "Du jeudi au dimanche", reservationRequise: true, image: "tagineZellige", statutPublication: "publie" },
    { id: 3, nom: "Table des ateliers", description: "Repas simple servi aux participants des ateliers de la journée.", prix: 90, horaire: "13h00", jours: "Jours d'atelier", reservationRequise: true, image: "mainsPain", statutPublication: "publie" },
    { id: 4, nom: "Grande table", description: "Table commune de douze à vingt couverts, sur réservation, autour d'un plat unique.", prix: 280, horaire: "20h00", jours: "Sur demande", reservationRequise: true, image: "tableMezze2", statutPublication: "publie" }
  ],

  /* ------------------------------------- demandes et réservations (V1) */
  demandes: [
    { id: 1, nom: "Claire Fontaine", email: "claire.fontaine@example.org", telephone: "+33 6 12 34 56 78", objet: "atelier", cible: "Tissage au métier vertical — 27/09/2026", personnes: 2, message: "Nous serons deux, débutantes complètes.", date: "2026-09-08T10:22", statut: "confirmee" },
    { id: 2, nom: "Mehdi Alaoui", email: "m.alaoui@example.ma", telephone: "+212 6 61 00 00 00", objet: "zawya", cible: "Chambre Agadir — 3 nuits", personnes: 3, message: "Arrivée tardive possible ?", date: "2026-09-09T16:40", statut: "recue" },
    { id: 3, nom: "Ingrid Hoffmann", email: "i.hoffmann@example.de", telephone: "", objet: "ressource", cible: "Gestes de la poterie — séquences filmées", personnes: 1, message: "Demande d'accès dans le cadre d'une thèse sur les céramiques du Sud marocain.", date: "2026-09-10T09:05", statut: "recue" },
    { id: 4, nom: "Lycée Ibn Battouta", email: "vie.scolaire@example.ma", telephone: "+212 5 24 88 00 00", objet: "groupe", cible: "Visite scolaire — 32 élèves", personnes: 32, message: "Classe de 1re, visite le matin puis atelier contes.", date: "2026-09-10T14:31", statut: "confirmee" },
    { id: 5, nom: "Paolo Ricci", email: "p.ricci@example.it", telephone: "", objet: "douirya", cible: "Table du soir — 12/10/2026", personnes: 4, message: "Un convive végétarien.", date: "2026-09-11T19:12", statut: "recue" },
    { id: 6, nom: "Sara Benjelloun", email: "s.benjelloun@example.ma", telephone: "+212 6 00 11 22 33", objet: "contact", cible: "", personnes: 1, message: "Proposition de dépôt d'un fonds photographique familial.", date: "2026-09-12T08:47", statut: "recue" },
    { id: 7, nom: "Tom Weller", email: "tom.weller@example.com", telephone: "", objet: "atelier", cible: "Poterie de la vallée — 02/10/2026", personnes: 1, message: "", date: "2026-09-12T11:58", statut: "refusee" },
    { id: 8, nom: "Nadia Cherkaoui", email: "n.cherkaoui@example.ma", telephone: "+212 6 55 44 33 22", objet: "presse", cible: "Demande d'interview", personnes: 1, message: "Reportage sur les éditions AWAL pour un magazine culturel.", date: "2026-09-12T15:20", statut: "close" }
  ],

  /* ------------------------------------------------------- partenaires
     Un partenaire dispose d'un contrat, d'un quota annuel de places, d'une
     remise et d'une modalité de paiement. Il réserve depuis son espace ;
     aucun paiement ne transite par le site. */
  partenaires: [
    {
      id: 1, raisonSociale: "Atlas Voyages", enseigne: "Atlas Voyages — Ouarzazate",
      type: "agence", contactNom: "Samira Lahlou", contactFonction: "Responsable groupes",
      email: "s.lahlou@example.ma", telephone: "+212 5 24 88 12 00",
      adresse: "Avenue Mohammed V, Ouarzazate", ice: "001234567000045",
      identifiant: "atlas-voyages",
      contratDebut: "2026-01-01", contratFin: "2026-12-31",
      remise: 20, quotaAnnuel: 600, quotaConsomme: 318,
      modalitePaiement: "facture_mensuelle", plafond: 80000,
      conditions: "Remise de 20 % sur les ateliers. Visite guidée offerte à partir de 20 personnes. Annulation sans frais jusqu'à 72 h.",
      statut: "actif", notes: "Amène principalement des groupes européens, mars à octobre."
    },
    {
      id: 2, raisonSociale: "Dar Tiskiwin SARL", enseigne: "Riad Dar Tiskiwin",
      type: "hotel", contactNom: "Youssef Nadir", contactFonction: "Directeur",
      email: "direction@example.ma", telephone: "+212 5 24 89 44 10",
      adresse: "Ksar d'Aït Ben Haddou", ice: "001987654000012",
      identifiant: "dar-tiskiwin",
      contratDebut: "2026-03-01", contratFin: "2027-02-28",
      remise: 15, quotaAnnuel: 250, quotaConsomme: 112,
      modalitePaiement: "facture_30", plafond: 30000,
      conditions: "Remise de 15 %. Réservation jusqu'à 24 h avant la séance.",
      statut: "actif", notes: "Oriente ses clients vers les ateliers du matin."
    },
    {
      id: 3, raisonSociale: "Lycée Ibn Battouta", enseigne: "Lycée Ibn Battouta — Ouarzazate",
      type: "scolaire", contactNom: "Hafida Zerouali", contactFonction: "Vie scolaire",
      email: "vie.scolaire@example.ma", telephone: "+212 5 24 88 00 00",
      adresse: "Quartier Al Wahda, Ouarzazate", ice: "",
      identifiant: "lycee-ibn-battouta",
      contratDebut: "2026-09-01", contratFin: "2027-06-30",
      remise: 45, quotaAnnuel: 400, quotaConsomme: 96,
      modalitePaiement: "facture_30", plafond: 20000,
      conditions: "Tarif scolaire 15 MAD par élève, accompagnateurs gratuits. Convention annuelle.",
      statut: "actif", notes: "Deux classes par trimestre."
    },
    {
      id: 4, raisonSociale: "Terres d'Argan SARL", enseigne: "Terres d'Argan",
      type: "entreprise", contactNom: "Karim Bennani", contactFonction: "Ressources humaines",
      email: "rh@example.ma", telephone: "+212 5 22 00 11 22",
      adresse: "Casablanca", ice: "002345678000033",
      identifiant: "terres-argan",
      contratDebut: "2026-06-15", contratFin: "2027-06-14",
      remise: 10, quotaAnnuel: 120, quotaConsomme: 24,
      modalitePaiement: "virement_avance", plafond: 40000,
      conditions: "Séminaires d'équipe. Ateliers privatisés sur demande, hors séances publiques.",
      statut: "actif", notes: "Journées de cohésion pour le personnel."
    },
    {
      id: 5, raisonSociale: "Association Tighri n'Wawal", enseigne: "Tighri n'Wawal",
      type: "association", contactNom: "Rachida Ait Ali", contactFonction: "Présidente",
      email: "contact@example.org", telephone: "+212 6 70 00 00 00",
      adresse: "Tamdakht", ice: "",
      identifiant: "tighri",
      contratDebut: "2026-02-01", contratFin: "2026-12-31",
      remise: 50, quotaAnnuel: 150, quotaConsomme: 150,
      modalitePaiement: "facture_30", plafond: 8000,
      conditions: "Tarif solidaire pour les jeunes de la vallée. Quota annuel strict.",
      statut: "actif", notes: "Quota épuisé — toute nouvelle demande passe en validation manuelle."
    },
    {
      id: 6, raisonSociale: "Sud Évasion", enseigne: "Sud Évasion",
      type: "agence", contactNom: "Pierre Vasseur", contactFonction: "Gérant",
      email: "p.vasseur@example.fr", telephone: "+33 4 91 00 00 00",
      adresse: "Marseille, France", ice: "",
      identifiant: "sud-evasion",
      contratDebut: "", contratFin: "",
      remise: 0, quotaAnnuel: 0, quotaConsomme: 0,
      modalitePaiement: "facture_30", plafond: 0,
      conditions: "",
      statut: "candidature", notes: "Candidature reçue le 10 septembre. Contrat à établir."
    }
  ],

  /* ------------------------------------------------------- réservations
     Le champ `typeClient` est la charnière du modèle : il décide du prix
     appliqué, du mode de paiement autorisé et de l'écran d'où vient la
     réservation. */
  reservations: [
    { id: 1, reference: "MO-2026-0141", typeClient: "client", partenaireId: null, atelierId: 1, seanceId: 11, dateSeance: "2026-09-27T14:00", date: "2026-09-08T10:22", nom: "Claire Fontaine", email: "claire.fontaine@example.org", telephone: "+33 6 12 34 56 78", participants: 2, montantBrut: 500, remise: 0, montantNet: 500, moyenPaiement: "carte", statutPaiement: "paye", statut: "confirmee", listeParticipants: "", note: "Deux débutantes complètes." },
    { id: 2, reference: "MO-2026-0142", typeClient: "partenaire", partenaireId: 1, atelierId: 3, seanceId: 31, dateSeance: "2026-10-02T10:00", date: "2026-09-09T09:10", nom: "Samira Lahlou", email: "s.lahlou@example.ma", telephone: "+212 5 24 88 12 00", participants: 6, montantBrut: 1800, remise: 20, montantNet: 1440, moyenPaiement: "facture_mensuelle", statutPaiement: "facture", statut: "confirmee", listeParticipants: "Groupe Atlas — circuit Sud, 6 voyageurs", note: "" },
    { id: 3, reference: "MO-2026-0143", typeClient: "client", partenaireId: null, atelierId: 4, seanceId: 41, dateSeance: "2026-09-28T10:00", date: "2026-09-09T18:02", nom: "Meryem Tazi", email: "m.tazi@example.ma", telephone: "+212 6 61 22 33 44", participants: 3, montantBrut: 240, remise: 0, montantNet: 240, moyenPaiement: "carte", statutPaiement: "paye", statut: "confirmee", listeParticipants: "", note: "" },
    { id: 4, reference: "MO-2026-0144", typeClient: "partenaire", partenaireId: 3, atelierId: 4, seanceId: 42, dateSeance: "2026-10-12T10:00", date: "2026-09-10T14:31", nom: "Hafida Zerouali", email: "vie.scolaire@example.ma", telephone: "+212 5 24 88 00 00", participants: 32, montantBrut: 2560, remise: 45, montantNet: 1408, moyenPaiement: "facture_30", statutPaiement: "a_facturer", statut: "confirmee", listeParticipants: "Classe de 1re B — 32 élèves, 3 accompagnateurs", note: "Visite le matin, atelier l'après-midi." },
    { id: 5, reference: "MO-2026-0145", typeClient: "client", partenaireId: null, atelierId: 2, seanceId: 21, dateSeance: "2026-10-09T09:30", date: "2026-09-11T11:40", nom: "Lucas Moreau", email: "l.moreau@example.fr", telephone: "", participants: 1, montantBrut: 400, remise: 0, montantNet: 400, moyenPaiement: "carte", statutPaiement: "paye", statut: "confirmee", listeParticipants: "", note: "" },
    { id: 6, reference: "MO-2026-0146", typeClient: "partenaire", partenaireId: 2, atelierId: 1, seanceId: 12, dateSeance: "2026-10-04T14:00", date: "2026-09-11T16:55", nom: "Youssef Nadir", email: "direction@example.ma", telephone: "+212 5 24 89 44 10", participants: 4, montantBrut: 1000, remise: 15, montantNet: 850, moyenPaiement: "facture_30", statutPaiement: "a_facturer", statut: "confirmee", listeParticipants: "Clients de la chambre 3 et 5", note: "" },
    { id: 7, reference: "MO-2026-0147", typeClient: "client", partenaireId: null, atelierId: 3, seanceId: 32, dateSeance: "2026-10-16T10:00", date: "2026-09-12T08:15", nom: "Tom Weller", email: "tom.weller@example.com", telephone: "", participants: 1, montantBrut: 300, remise: 0, montantNet: 300, moyenPaiement: "carte", statutPaiement: "rembourse", statut: "annulee", listeParticipants: "", note: "Annulation à l'initiative du client, 8 jours avant." },
    { id: 8, reference: "MO-2026-0148", typeClient: "partenaire", partenaireId: 4, atelierId: 5, seanceId: 51, dateSeance: "", date: "2026-09-12T17:20", nom: "Karim Bennani", email: "rh@example.ma", telephone: "+212 5 22 00 11 22", participants: 12, montantBrut: 3360, remise: 10, montantNet: 3024, moyenPaiement: "virement_avance", statutPaiement: "attente", statut: "en_attente", listeParticipants: "Équipe production — 12 personnes", note: "Atelier privatisé, date à caler avec l'intervenant." },
    { id: 9, reference: "MO-2026-0149", typeClient: "partenaire", partenaireId: 5, atelierId: 4, seanceId: 42, dateSeance: "2026-10-12T10:00", date: "2026-09-13T07:48", nom: "Rachida Ait Ali", email: "contact@example.org", telephone: "+212 6 70 00 00 00", participants: 10, montantBrut: 800, remise: 50, montantNet: 400, moyenPaiement: "facture_30", statutPaiement: "attente", statut: "en_attente", listeParticipants: "Jeunes de Tamdakht", note: "Quota annuel épuisé : demande à arbitrer." },
    { id: 10, reference: "MO-2026-0150", typeClient: "client", partenaireId: null, atelierId: 1, seanceId: 13, dateSeance: "2026-10-18T14:00", date: "2026-09-13T09:05", nom: "Anna Schmidt", email: "a.schmidt@example.de", telephone: "", participants: 2, montantBrut: 500, remise: 0, montantNet: 500, moyenPaiement: "carte", statutPaiement: "paye", statut: "confirmee", listeParticipants: "", note: "" }
  ],

  /* ----------------------------------------------------------- factures
     Émises aux partenaires uniquement. Un client qui paie en ligne reçoit
     un reçu, pas une facture à recouvrer. */
  factures: [
    { id: 1, numero: "FA-2026-0031", partenaireId: 1, periode: "Août 2026", reservations: [], montantHT: 12400, tva: 20, montantTTC: 14880, dateEmission: "2026-09-01", dateEcheance: "2026-09-30", statut: "payee" },
    { id: 2, numero: "FA-2026-0032", partenaireId: 2, periode: "Août 2026", reservations: [], montantHT: 3250, tva: 20, montantTTC: 3900, dateEmission: "2026-09-01", dateEcheance: "2026-10-01", statut: "emise" },
    { id: 3, numero: "FA-2026-0033", partenaireId: 1, periode: "Septembre 2026", reservations: [2], montantHT: 1440, tva: 20, montantTTC: 1728, dateEmission: "2026-09-12", dateEcheance: "2026-10-12", statut: "emise" },
    { id: 4, numero: "FA-2026-0028", partenaireId: 3, periode: "Juin 2026", reservations: [], montantHT: 1760, tva: 20, montantTTC: 2112, dateEmission: "2026-07-01", dateEcheance: "2026-07-31", statut: "retard" },
    { id: 5, numero: "FA-2026-0034", partenaireId: 3, periode: "Septembre 2026", reservations: [4], montantHT: 1408, tva: 20, montantTTC: 1689.6, dateEmission: "", dateEcheance: "", statut: "brouillon" }
  ],

  /* -------------------------------------------------------- médiathèque */
  medias: [
    { id: 1, fichier: "mains-poterie-01.jpg", typeMime: "image/jpeg", image: "mainsPoterie", credit: "O. Bouzid / MO", droits: "Maison de l'Oralité", restrictions: "", statutDiffusion: "diffusable", poids: "2,4 Mo" },
    { id: 2, fichier: "portrait-ouhmad.jpg", typeMime: "image/jpeg", image: "portraitThe", credit: "MO 2024", droits: "Maison de l'Oralité", restrictions: "Pas de recadrage du visage", statutDiffusion: "diffusable", poids: "1,8 Mo" },
    { id: 3, fichier: "registre-agadir-f012.tif", typeMime: "image/tiff", image: "manuscrit", credit: "Fonds privé / MO", droits: "Familles dépositaires", restrictions: "Consultation sur place uniquement", statutDiffusion: "restreint", poids: "48 Mo" },
    { id: 4, fichier: "chant-moulin-04.wav", typeMime: "audio/wav", image: "oud", credit: "Collecte MO 2024", droits: "Maison de l'Oralité", restrictions: "", statutDiffusion: "diffusable", poids: "62 Mo" },
    { id: 5, fichier: "cassettes-ait-brahim.jpg", typeMime: "image/jpeg", image: "archives", credit: "Fonds Aït Brahim", droits: "À déterminer", restrictions: "Droits non établis", statutDiffusion: "non_diffusable", poids: "3,1 Mo" },
    { id: 6, fichier: "tissage-metier-vertical.mp4", typeMime: "video/mp4", image: "metierTissage", credit: "MO 2025", droits: "Maison de l'Oralité", restrictions: "", statutDiffusion: "diffusable", poids: "310 Mo" }
  ],

  /* ------------------------------------------------------- utilisateurs */
  utilisateurs: [
    { id: 1, nom: "Khadija Aït Oubella", email: "k.aitoubella@maisondeloralite.ma", role: "admin", statut: "actif", derniereConnexion: "2026-09-13T08:12" },
    { id: 2, nom: "Omar Bouzid", email: "o.bouzid@maisondeloralite.ma", role: "documentaliste", statut: "actif", derniereConnexion: "2026-09-12T17:44" },
    { id: 3, nom: "Yasmine Daoudi", email: "y.daoudi@maisondeloralite.ma", role: "editeur", statut: "actif", derniereConnexion: "2026-09-13T09:30" },
    { id: 4, nom: "Rachid Ouzzine", email: "r.ouzzine@maisondeloralite.ma", role: "boutique", statut: "actif", derniereConnexion: "2026-09-11T12:02" },
    { id: 5, nom: "Accueil MO", email: "accueil@maisondeloralite.ma", role: "accueil", statut: "actif", derniereConnexion: "2026-09-13T07:55" },
    { id: 6, nom: "Stage ISGA — compte partagé", email: "stage@maisondeloralite.ma", role: "editeur", statut: "suspendu", derniereConnexion: "2026-08-30T16:20" }
  ],

  /* -------------------------------- séries pour les graphiques du tableau
     de bord (module 4 de l'atelier de lancement : le backend prépare, le
     front consomme un JSON normalisé) */
  statistiques: {
    frequentation: {
      labels: ["Mars", "Avril", "Mai", "Juin", "Juil.", "Août", "Sept."],
      series: [
        { label: "Visiteurs du site", data: [1820, 2410, 2680, 3120, 4380, 5210, 4760] },
        { label: "Demandes reçues", data: [24, 31, 38, 42, 66, 81, 58] }
      ]
    },
    origine: [
      { label: "Maroc", value: 38 },
      { label: "France", value: 24 },
      { label: "Espagne", value: 11 },
      { label: "Allemagne", value: 9 },
      { label: "Autres", value: 18 }
    ],
    appareils: [
      { label: "Mobile", value: 64 },
      { label: "Ordinateur", value: 29 },
      { label: "Tablette", value: 7 }
    ],
    /* Recettes des ateliers, séparées par public : le paiement en ligne
       (clients) et la facturation (partenaires) ne se pilotent pas de la
       même manière. Montants en MAD. */
    recettes: {
      labels: ["Mars", "Avril", "Mai", "Juin", "Juil.", "Août", "Sept."],
      series: [
        { label: "Clients — payé en ligne", data: [4200, 6100, 7400, 9200, 14800, 18600, 12400] },
        { label: "Partenaires — facturé", data: [8600, 11200, 12900, 15400, 22100, 26800, 16900] }
      ]
    },
    pages: [
      { label: "Accueil", value: 4760 },
      { label: "Visiter", value: 3180 },
      { label: "Ateliers", value: 2240 },
      { label: "Programmation", value: 1890 },
      { label: "Centre de ressources", value: 1120 },
      { label: "Boutique", value: 960 }
    ]
  },

  /* --------------------------------------------- journal des opérations */
  journal: [
    { id: 1, date: "2026-09-13T09:30", utilisateur: "Yasmine Daoudi", action: "a publié l'article", cible: "Trois semaines de collecte à Télouet" },
    { id: 2, date: "2026-09-13T08:14", utilisateur: "Khadija Aït Oubella", action: "a modifié les tarifs", cible: "Visite guidée — 120 MAD" },
    { id: 3, date: "2026-09-12T17:45", utilisateur: "Omar Bouzid", action: "a créé la ressource", cible: "Poésie de la séparation — récitation" },
    { id: 4, date: "2026-09-12T16:02", utilisateur: "Rachid Ouzzine", action: "a mis à jour le stock", cible: "Le jeu des sept récits — rupture" },
    { id: 5, date: "2026-09-12T11:20", utilisateur: "Accueil MO", action: "a confirmé la demande", cible: "Lycée Ibn Battouta — visite scolaire" },
    { id: 6, date: "2026-09-11T15:36", utilisateur: "Omar Bouzid", action: "a marqué un média non diffusable", cible: "cassettes-ait-brahim.jpg" }
  ]
};

export default SEED;
