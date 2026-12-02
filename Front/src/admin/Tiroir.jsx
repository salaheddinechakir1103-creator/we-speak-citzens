import { useEffect, useRef, useState } from "react";
import Champ from "./Champ.jsx";
import I from "./icones.jsx";
import { animerChamps } from "../lib/anim.js";
import { nouveau } from "./libelles.js";

/* ============================================================================
   Tiroir de saisie
   ----------------------------------------------------------------------------
   Une seule implémentation pour les dix-huit modules : les champs, leurs
   colonnes et leurs règles viennent du schéma.
   ============================================================================ */

export default function Tiroir({ def, ligne, ouvert, surFermer, surEnregistrer, surSupprimer }) {
  const [valeurs, setValeurs] = useState({});
  const [erreurs, setErreurs] = useState({});
  const panneau = useRef(null);
  const corps = useRef(null);

  useEffect(() => {
    if (!ouvert) return;
    setValeurs(ligne ? { ...ligne } : valeursParDefaut(def));
    setErreurs({});
  }, [ouvert, ligne, def]);

  useEffect(() => {
    if (!ouvert) return;
    const t = setTimeout(() => animerChamps(corps.current), 60);
    const auClavier = (e) => {
      if (e.key === "Escape") surFermer();
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) enregistrer();
    };
    document.addEventListener("keydown", auClavier);
    return () => { clearTimeout(t); document.removeEventListener("keydown", auClavier); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert, valeurs]);

  function poser(champ, v) {
    /* Le dépôt de fichier renseigne trois champs d'un coup. */
    if (v && typeof v === "object" && !Array.isArray(v) && "fichier" in v) {
      setValeurs((a) => ({ ...a, ...v }));
      return;
    }
    setValeurs((a) => ({ ...a, [champ]: v }));
  }

  function enregistrer() {
    let v = { ...valeurs };
    if (def.normaliser) v = def.normaliser(v);

    const err = {};
    for (const c of def.champs) {
      if (!c.requis || c.type === "case") continue;
      const val = v[c.f];
      const vide = val === null || val === undefined || val === "" ||
        (Array.isArray(val) && !val.length);
      if (vide) err[c.f] = "Ce champ est obligatoire.";
    }
    const metier = Object.keys(err).length === 0 && def.valider ? def.valider(v) : null;
    const tous = metier || err;

    if (Object.keys(tous).length) {
      setErreurs(tous);
      const premier = corps.current?.querySelector(".f.is-invalid");
      premier?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    surEnregistrer(v);
  }

  /* Les champs marqués col:2 / col:3 se regroupent par paires ou par trois. */
  const groupes = grouper(def.champs);

  return (
    <>
      <div className={"scrim" + (ouvert ? " is-open" : "")} onClick={surFermer} />
      <aside className={"drawer2" + (ouvert ? " is-open" : "")} ref={panneau}
             role="dialog" aria-modal="true" aria-hidden={!ouvert}>
        <div className="drawer2__head">
          <div style={{ minWidth: 0 }}>
            <h2>{ligne ? `Modifier : ${ligne[def.titre] || def.singulier}` : nouveau(def)}</h2>
            <p>{ligne ? `Identifiant ${ligne.id}` : "Création"} · entité {def.cleEntite}</p>
          </div>
          <button className="b b--icon b--ghost" type="button" aria-label="Fermer"
                  style={{ marginInlineStart: "auto" }} onClick={surFermer}>
            <I.close />
          </button>
        </div>

        <div className="drawer2__body" ref={corps}>
          {groupes.map((g, i) =>
            g.length === 1 ? (
              <Champ key={g[0].f} schema={g[0]} valeur={valeurs[g[0].f]} ligne={valeurs}
                     erreur={erreurs[g[0].f]} surChangement={(v) => poser(g[0].f, v)} />
            ) : (
              <div className={g.length === 3 ? "f3" : "f2"} key={`g${i}`}>
                {g.map((c) => (
                  <Champ key={c.f} schema={c} valeur={valeurs[c.f]} ligne={valeurs}
                         erreur={erreurs[c.f]} surChangement={(v) => poser(c.f, v)} />
                ))}
              </div>
            )
          )}
        </div>

        <div className="drawer2__foot">
          {ligne && (
            <button className="b b--danger" type="button" onClick={() => surSupprimer(ligne)}>
              Supprimer
            </button>
          )}
          <button className="b" type="button" onClick={surFermer}>Annuler</button>
          <button className="b b--red" type="button" onClick={enregistrer}>Enregistrer</button>
        </div>
      </aside>
    </>
  );
}

function valeursParDefaut(def) {
  const v = {};
  for (const c of def.champs) {
    if (c.type === "case") v[c.f] = false;
    else if (["multiselect", "images", "cases", "seances"].includes(c.type)) v[c.f] = [];
    else if (c.f === "statutPublication") v[c.f] = "publie";
    else v[c.f] = "";
  }
  return v;
}

function grouper(champs) {
  const out = [];
  let i = 0;
  while (i < champs.length) {
    const col = champs[i].col || 1;
    if (col > 1) {
      const groupe = [champs[i]];
      let j = i + 1;
      while (j < champs.length && (champs[j].col || 1) === col && groupe.length < col) {
        groupe.push(champs[j]); j++;
      }
      out.push(groupe);
      i = j;
    } else {
      out.push([champs[i]]); i++;
    }
  }
  return out;
}
