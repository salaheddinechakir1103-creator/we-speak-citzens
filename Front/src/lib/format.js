/* ============================================================================
   MAISON DE L'ORALITÉ — Mise en forme
   ----------------------------------------------------------------------------
   Dates en français, montants en dirhams. Séparateur de milliers en espace
   (1 000 MAD) et non en point : fr-MA écrit « 1.000 MAD », qui se lit mal à
   côté des décimales.
   ============================================================================ */

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc."];

function lire(v) {
  if (!v) return null;
  const d = new Date(String(v).length <= 10 ? `${v}T00:00` : v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function dateLong(v) {
  const d = lire(v);
  return d ? `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}` : "";
}
export function dateCourt(v) {
  const d = lire(v);
  return d ? `${d.getDate()} ${MOIS_COURT[d.getMonth()]} ${d.getFullYear()}` : "";
}
export function jourNombre(v) {
  const d = lire(v);
  return d ? String(d.getDate()).padStart(2, "0") : "--";
}
export function moisCourt(v) {
  const d = lire(v);
  return d ? MOIS_COURT[d.getMonth()] : "";
}
export function heure(v) {
  const d = lire(v);
  return d ? `${String(d.getHours()).padStart(2, "0")}h${String(d.getMinutes()).padStart(2, "0")}` : "";
}
export function dateHeure(v) {
  const d = lire(v);
  return d ? `${dateCourt(v)} · ${heure(v)}` : "";
}
export function periode(debut, fin) {
  const a = lire(debut), b = lire(fin);
  if (!a) return "";
  if (!b) return dateLong(debut);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()} – ${dateLong(fin)}`;
  }
  return `${dateCourt(debut)} – ${dateCourt(fin)}`;
}

export function duree(minutes) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return (h ? `${h} h` : "") + (m ? `${h ? " " : ""}${m} min` : "");
}
export function dureeSec(sec) {
  if (!sec) return "";
  const m = Math.round(sec / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

const NOMBRE = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

/** Tarif public : 0 se dit « Entrée libre ». */
export function prix(v) {
  if (v === 0 || v === "0") return "Entrée libre";
  if (!v) return "";
  return `${NOMBRE.format(v)} MAD`;
}
/** Montant sec : 0 se dit « Gratuit », vide se dit « — ». */
export function prixSec(v) {
  if (v === 0 || v === "0") return "Gratuit";
  if (v === null || v === undefined || v === "") return "—";
  return `${NOMBRE.format(v)} MAD`;
}
export function nombre(v) {
  return NOMBRE.format(+v || 0);
}
