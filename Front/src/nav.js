/* ============================================================================
   MAISON DE L'ORALITÉ — Arborescence du site public
   ----------------------------------------------------------------------------
   Le §3 du cahier des charges énumère huit verbes d'entrée : découvrir,
   visiter, expérimenter, écouter/regarder/lire, rechercher, séjourner,
   partager la table, acheter. Huit entrées de menu ne tiennent pas sur un
   téléphone. Elles sont regroupées en SIX, sans qu'aucun verbe ne perde son
   accès direct : chacun reste atteignable en un clic.

   Une seule description, deux rendus : le menu déroulant du bureau et le
   tiroir du téléphone. C'est le seul endroit à modifier pour changer le menu.
   ============================================================================ */

export const NAV = [
  {
    id: "maison", label: "La Maison", href: "/la-maison",
    sous: [
      { label: "Présentation", href: "/la-maison", note: "Ce qu'est la Maison, et ce qu'elle n'est pas" },
      { label: "Histoire du lieu", href: "/la-maison#histoire" },
      { label: "L'oralité", href: "/la-maison#oralite" },
      { label: "Missions et méthode", href: "/la-maison#missions" },
      { label: "L'équipe", href: "/la-maison#equipe" },
      { label: "Partenaires", href: "/la-maison#partenaires" }
    ]
  },
  {
    id: "programmation", label: "Programmation", href: "/programmation",
    sous: [
      { label: "L'exposition en cours", href: "/exposition", note: "Ce que disent les mains" },
      { label: "Agenda", href: "/programmation#agenda" },
      { label: "Expositions passées", href: "/programmation#passees" },
      { label: "Résidences et rencontres", href: "/programmation#residences" }
    ]
  },
  {
    id: "visiter", label: "Visiter", href: "/visiter",
    sous: [
      { label: "Horaires et tarifs", href: "/visiter#horaires" },
      { label: "Accès et carte", href: "/visiter#acces" },
      { label: "Groupes et scolaires", href: "/visiter#groupes" },
      { sep: true },
      { label: "Zawya n'Wawal", href: "/zawya", note: "Séjourner à la Maison" },
      { label: "Douirya n'Wawal", href: "/douirya", note: "La table de la Maison" }
    ]
  },
  {
    id: "ateliers", label: "Ateliers", href: "/ateliers",
    sous: [
      { label: "Tous les ateliers", href: "/ateliers" },
      { label: "Calendrier des séances", href: "/ateliers#calendrier" },
      { label: "Ateliers sur demande", href: "/ateliers#demande" },
      { sep: true },
      { label: "Réserver et payer", href: "/reserver", note: "Pour les particuliers" },
      { label: "Espace partenaires", href: "/espace-partenaire", note: "Agences, hôtels, écoles, entreprises" },
      { label: "Groupes et scolaires", href: "/visiter#groupes" }
    ]
  },
  {
    id: "ressources", label: "Ressources", href: "/ressources",
    sous: [
      { label: "Centre de ressources", href: "/ressources", note: "Rechercher dans les fonds" },
      { label: "Écouter", href: "/ressources?type=audio" },
      { label: "Regarder", href: "/ressources?type=film" },
      { label: "Lire", href: "/ressources?type=recherche" },
      { sep: true },
      { label: "Éditions AWAL", href: "/awal", note: "Les publications de la Maison" },
      { label: "Demande d'accès", href: "/contact#acces" }
    ]
  },
  {
    id: "boutique", label: "Boutique", href: "/boutique",
    sous: [
      { label: "Tout le catalogue", href: "/boutique" },
      { label: "Livres AWAL", href: "/boutique?cat=1" },
      { label: "Objets et créations", href: "/boutique?cat=2" },
      { label: "Textiles", href: "/boutique?cat=3" },
      { label: "Bijoux", href: "/boutique?cat=4" },
      { sep: true },
      { label: "Votre panier", href: "/panier", note: "Retrait à la Maison ou expédition" }
    ]
  }
];

export default NAV;
