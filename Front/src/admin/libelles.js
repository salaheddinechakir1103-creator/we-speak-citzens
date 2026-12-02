/* « Nouvel atelier », « Nouvelle demande », « Nouveau produit » : l'accord se
   déduit du genre déclaré dans le schéma et de l'initiale du mot. */
export function nouveau(def) {
  if (def.genre === "f") return `Nouvelle ${def.singulier}`;
  return (/^[aeiouyéèêâîôû]/i.test(def.singulier) ? "Nouvel " : "Nouveau ") + def.singulier;
}
