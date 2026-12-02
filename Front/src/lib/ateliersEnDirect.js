import { useEffect, useState } from "react";
import { clientHoo } from "../api/client.js";
import * as MO from "./store.js";

/* ============================================================================
   Les ateliers et leurs séances, lus sur l'API HouseOfOrality.

   L'API donne ce qui fait foi : titre, tarif, séances, places restantes.
   Le magasin local garde ce que l'API ne sert pas encore : photo, public visé,
   intervenant, description longue. Les deux sont rapprochés par le titre.
   Si l'API ne répond pas, les écrans retombent sur le magasin local pour que
   le site reste consultable.
   ========================================================================== */

const norm = (s = "") => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function equivalentLocal(titre, locaux) {
  const t = norm(titre);
  return locaux.find((l) => {
    const lt = norm(l.titre);
    return lt && (t.includes(lt) || lt.includes(t));
  });
}

export function versAtelier(api, locaux) {
  const l = equivalentLocal(api.title, locaux) || {};
  const seances = (api.sessions || []).map((s) => ({
    id: s.id,
    dateHeure: s.startsAtUtc,
    placesRestantes: s.remainingSeats,
    capacite: s.capacity
  }));
  return {
    ...l,
    id: api.id,
    idLocal: l.id ?? null,
    titre: api.title,
    savoirFaire: api.summary || l.savoirFaire || "",
    tarif: Number(api.basePrice),
    duree: api.durationMinutes || l.duree,
    capacite: seances.length ? Math.max(...seances.map((s) => s.capacite)) : (l.capacite || 0),
    seances,
    image: l.image || "ksarWide",
    publicVise: l.publicVise || "Tout public",
    description: l.description || api.summary || "",
    enDirect: true
  };
}

let enCours = null;
function charger(force) {
  if (!enCours || force) enCours = clientHoo.get("/published-activities").then((r) => r.data);
  return enCours;
}

/** Les ateliers publiés, depuis l'API (repli : le magasin local). */
export function useAteliers() {
  const locaux = MO.useStore(() => MO.list("ateliers", { publiesSeulement: true }));
  const [api, setApi] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vivant = true;
    charger(version > 0)
      .then((d) => { if (vivant) { setApi(d); setErreur(null); } })
      .catch((e) => { enCours = null; if (vivant) setErreur(e); });
    return () => { vivant = false; };
  }, [version]);

  const recharger = () => setVersion((v) => v + 1);

  if (erreur) return { ateliers: locaux, charge: false, enDirect: false, recharger };
  if (!api) return { ateliers: [], charge: true, enDirect: false, recharger };
  return { ateliers: api.map((a) => versAtelier(a, locaux)), charge: false, enDirect: true, recharger };
}

/** Un atelier par son identifiant de l'API ou par son ancien identifiant local. */
export function trouverAtelier(ateliers, id) {
  if (id === null || id === undefined || id === "") return null;
  const s = String(id);
  return ateliers.find((a) => String(a.id) === s || String(a.idLocal) === s) || null;
}

/** Toutes les séances à venir, triées par date. */
export function prochainesSeances(ateliers) {
  const out = [];
  for (const a of ateliers) for (const s of a.seances || []) if (s.dateHeure) out.push({ atelier: a, seance: s });
  out.sort((x, y) => new Date(x.seance.dateHeure) - new Date(y.seance.dateHeure));
  return out;
}
