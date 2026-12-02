import * as MO from "./store.js";
import { useToast } from "../components/Toast.jsx";
import { useCallback } from "react";

/* Un formulaire public crée une ligne dans « Messages et demandes » du
   back-office. C'est le circuit réel : rien ne part dans une boîte mail.
   Les réservations d'atelier, elles, passent par `reservations` — ce sont
   deux objets différents, avec deux écrans différents. */
export function useDemande() {
  const toast = useToast();

  return useCallback((valeurs, message) => {
    MO.create("demandes", {
      nom: valeurs.nom || "Sans nom",
      email: valeurs.email || "",
      telephone: valeurs.telephone || "",
      objet: valeurs.objet || "contact",
      cible: valeurs.cible || "",
      personnes: +valeurs.personnes || 1,
      message: valeurs.message || "",
      date: new Date().toISOString().slice(0, 16),
      statut: "recue"
    });
    toast(
      "Demande transmise",
      message || "Elle apparaît dès maintenant dans le back-office, écran « Messages et demandes »."
    );
  }, [toast]);
}

/** Récupère les valeurs d'un formulaire non contrôlé. */
export function valeursFormulaire(form) {
  const out = {};
  new FormData(form).forEach((v, k) => { out[k] = v; });
  return out;
}
