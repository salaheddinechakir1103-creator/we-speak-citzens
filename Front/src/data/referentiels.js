/* ============================================================================
   MAISON DE L'ORALITÉ — Référentiels
   ----------------------------------------------------------------------------
   Listes fermées. Le §15 du cahier des charges exige un filtre par type et par
   thème dès la V1 ; un filtre ne fonctionne que sur un vocabulaire arrêté.
   ============================================================================ */

export const REFERENTIELS = {
typesRessource: [
    { id: "audio", label: "Audio" },
    { id: "temoignage", label: "Témoignage" },
    { id: "chant", label: "Chant" },
    { id: "poesie", label: "Poésie" },
    { id: "musique", label: "Musique" },
    { id: "entretien", label: "Entretien" },
    { id: "photographie", label: "Photographie" },
    { id: "film", label: "Film" },
    { id: "video", label: "Vidéo" },
    { id: "pdf", label: "Document PDF" },
    { id: "article", label: "Article" },
    { id: "ouvrage", label: "Ouvrage" },
    { id: "recherche", label: "Travail de recherche" },
    { id: "archive", label: "Archive numérisée" }
  ],
  themes: [
    { id: "eau", label: "Eau et irrigation" },
    { id: "agraire", label: "Calendrier agraire" },
    { id: "habitat", label: "Habitat et bâti" },
    { id: "textile", label: "Textile et tissage" },
    { id: "terre", label: "Terre et poterie" },
    { id: "musique", label: "Musique et chant" },
    { id: "conte", label: "Contes et récits" },
    { id: "rituel", label: "Rites et fêtes" },
    { id: "langue", label: "Langue et toponymie" },
    { id: "alimentation", label: "Alimentation" }
  ],
  niveauxAcces: [
    { id: "libre", label: "Libre accès", note: "Consultable par tous, en ligne." },
    { id: "compte", label: "Utilisateur identifié", note: "Nécessite un compte." },
    { id: "demande", label: "Accès sur demande", note: "Notice visible, consultation soumise à autorisation." },
    { id: "place", label: "Consultation sur place", note: "Notice en ligne, document consultable à la Maison." }
  ],
  langues: [
    { id: "fr", label: "Français", iso: "fr", interface: true },
    { id: "en", label: "Anglais", iso: "en", interface: true },
    { id: "ar", label: "Arabe", iso: "ar", interface: true, rtl: true },
    { id: "es", label: "Espagnol", iso: "es", interface: true },
    { id: "de", label: "Allemand", iso: "de", interface: true },
    { id: "zgh", label: "Amazighe", iso: "zgh", interface: false, note: "Langue de ressource, pas langue d'interface (CDC §8)." }
  ],
  categoriesAwal: [
    { id: "histoire", label: "Histoires", couleur: "histoire", tifinagh: "ⵀ" },
    { id: "recherche", label: "Recherche", couleur: "recherche", tifinagh: "ⵔ" },
    { id: "jeunesse", label: "Jeunesse", couleur: "jeunesse", tifinagh: "ⵊ" },
    { id: "patrimoine", label: "Patrimoine", couleur: "patrimoine", tifinagh: "ⵜ" }
  ],
  territoires: [
    { id: "ounila", label: "Vallée de l'Ounila", commune: "Aït Ben Haddou" },
    { id: "tamdakht", label: "Tamdakht", commune: "Ouarzazate" },
    { id: "telouet", label: "Télouet", commune: "Télouet" },
    { id: "skoura", label: "Skoura", commune: "Skoura" }
  ],
  /* ---- Publics qui réservent ------------------------------------------
     Deux parcours distincts, et c'est une distinction de modèle, pas
     d'affichage :
     · le CLIENT réserve pour lui-même et paie en ligne, tout de suite ;
     · le PARTENAIRE réserve depuis son espace, pour son personnel ou pour
       des groupes qu'il nous amène. Il ne paie jamais sur le site : il est
       facturé selon son contrat. */
  typesPartenaire: [
    { id: "agence", label: "Agence de voyage" },
    { id: "hotel", label: "Hôtel et maison d'hôtes" },
    { id: "scolaire", label: "Établissement scolaire" },
    { id: "entreprise", label: "Entreprise" },
    { id: "institution", label: "Institution et collectivité" },
    { id: "association", label: "Association" }
  ],
  modalitesPaiement: [
    { id: "carte", label: "Carte bancaire en ligne", public: "client" },
    { id: "facture_30", label: "Facture à 30 jours", public: "partenaire" },
    { id: "facture_mensuelle", label: "Facture mensuelle groupée", public: "partenaire" },
    { id: "virement_avance", label: "Virement à l'avance", public: "partenaire" },
    { id: "sur_place", label: "Règlement sur place", public: "client" }
  ],
  statutsPaiement: [
    { id: "paye", label: "Payé en ligne", ton: "ok" },
    { id: "a_facturer", label: "À facturer", ton: "warn" },
    { id: "facture", label: "Facturé", ton: "info" },
    { id: "regle", label: "Réglé", ton: "ok" },
    { id: "attente", label: "En attente", ton: "warn" },
    { id: "rembourse", label: "Remboursé", ton: "stop" }
  ],
  roles: [
    { id: "admin", label: "Administrateur", desc: "Accès complet, y compris utilisateurs et paramètres." },
    { id: "editeur", label: "Éditeur", desc: "Crée et publie tous les contenus. Pas d'accès aux réglages." },
    { id: "documentaliste", label: "Documentaliste", desc: "Centre de ressources, médias et droits uniquement." },
    { id: "boutique", label: "Boutique", desc: "Produits, stocks et commandes." },
    { id: "accueil", label: "Accueil", desc: "Consulte et traite les demandes de réservation." }
  ]
};

export default REFERENTIELS;
