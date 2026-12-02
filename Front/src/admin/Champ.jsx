import { useRef, useState } from "react";
import { img, CLES } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import I from "./icones.jsx";

/* ============================================================================
   Un champ de formulaire, déduit de son schéma.
   Les types couverts : text, textarea, number, date, time, dateheure, email,
   select, multiselect, cases (cases à cocher multiples), case (interrupteur),
   image, images, seances, fichier, lignes (lecture seule).
   ============================================================================ */

export default function Champ({ schema: c, valeur, erreur, surChangement, ligne }) {
  const id = `c-${c.f}`;
  const options = typeof c.options === "function" ? c.options() : c.options;

  const etiquette = (
    <label htmlFor={id}>
      {c.label}{c.requis && <span className="req"> *</span>}
    </label>
  );
  const aide = c.aide && <span className="help">{c.aide}</span>;
  const err = erreur && <span className="err">{erreur}</span>;
  const classe = "f" + (erreur ? " is-invalid" : "");

  /* ------------------------------------------------------ interrupteur */
  if (c.type === "case") {
    return (
      <div className={classe} data-champ={c.f}>
        <label className="switch">
          <input type="checkbox" id={id} checked={!!valeur}
                 onChange={(e) => surChangement(e.target.checked)} />
          <span>{c.label}</span>
        </label>
        {aide}{err}
      </div>
    );
  }

  /* ------------------------------------------- lignes d'une commande
     Lecture seule, volontairement : le contenu d'une commande n'est pas
     rectifié à la main dans un formulaire. On en change l'état, on ne
     réécrit pas ce que le client a commandé. */
  if (c.type === "lignes") {
    const lignes = Array.isArray(valeur) ? valeur : [];
    return (
      <div className={classe} data-champ={c.f}>
        {etiquette}
        {lignes.length === 0
          ? <p className="vide2">Aucun article.</p>
          : (
            <table className="mini">
              <tbody>
                {lignes.map((l, i) => (
                  <tr key={i}>
                    <td>{l.titre}</td>
                    <td className="mini__n">× {l.quantite}</td>
                    <td className="mini__n">{prixSec(l.prixUnitaire)}</td>
                    <td className="mini__n"><b>{prixSec((+l.prixUnitaire || 0) * (+l.quantite || 0))}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        {aide}{err}
      </div>
    );
  }

  let corps;
  switch (c.type) {
    case "textarea":
      corps = <textarea id={id} rows={c.lignes || 3} value={valeur ?? ""}
                        onChange={(e) => surChangement(e.target.value)} />;
      break;

    case "select":
      corps = (
        <select id={id} value={valeur ?? ""} onChange={(e) => surChangement(e.target.value)}>
          {!c.requis && <option value="" />}
          {(options || []).map((o) => <option key={String(o.v)} value={o.v}>{o.l}</option>)}
        </select>
      );
      break;

    case "multiselect":
      corps = (
        <select id={id} multiple size={Math.min(6, (options || []).length || 3)}
                value={(valeur || []).map(String)}
                onChange={(e) => surChangement(
                  [...e.target.selectedOptions].map((o) => (/^\d+$/.test(o.value) ? +o.value : o.value)))}>
          {(options || []).map((o) => <option key={String(o.v)} value={o.v}>{o.l}</option>)}
        </select>
      );
      break;

    case "cases":
      corps = (
        <div className="checks">
          {(options || []).map((o) => {
            const coche = (valeur || []).map(String).includes(String(o.v));
            return (
              <label key={String(o.v)}>
                <input type="checkbox" checked={coche}
                       onChange={() => surChangement(
                         coche ? (valeur || []).filter((x) => String(x) !== String(o.v))
                               : [...(valeur || []), o.v])} />
                <span>{o.l}</span>
              </label>
            );
          })}
        </div>
      );
      break;

    case "image":
      corps = (
        <div className="imgpick">
          <img src={img(valeur, 720)} alt="" />
          <select id={id} value={valeur ?? ""} onChange={(e) => surChangement(e.target.value)}>
            {CLES.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
      );
      break;

    case "images":
      corps = (
        <select id={id} multiple size="5" value={valeur || []}
                onChange={(e) => surChangement([...e.target.selectedOptions].map((o) => o.value))}>
          {CLES.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      );
      break;

    case "seances":
      corps = <Seances valeur={valeur || []} surChangement={surChangement} />;
      break;

    case "fichier":
      /* Un fichier, c'est trois champs côte à côte dans l'enregistrement
         (nom, type, poids) et non une valeur unique : le composant reçoit
         donc la ligne entière. */
      corps = <Fichier ligne={ligne} surChangement={surChangement} id={id} />;
      break;

    case "number":
      corps = <input type="number" id={id} value={valeur ?? ""}
                     onChange={(e) => surChangement(e.target.value === "" ? null : +e.target.value)} />;
      break;

    case "date":
      corps = <input type="date" id={id} value={valeur ?? ""} onChange={(e) => surChangement(e.target.value)} />;
      break;

    case "time":
      corps = <input type="time" id={id} value={valeur ?? ""} onChange={(e) => surChangement(e.target.value)} />;
      break;

    case "dateheure":
      corps = <input type="datetime-local" id={id} value={(valeur || "").slice(0, 16)}
                     onChange={(e) => surChangement(e.target.value)} />;
      break;

    case "email":
      corps = <input type="email" id={id} value={valeur ?? ""} onChange={(e) => surChangement(e.target.value)} />;
      break;

    default:
      corps = <input type="text" id={id} value={valeur ?? ""} onChange={(e) => surChangement(e.target.value)} />;
  }

  return (
    <div className={classe} data-champ={c.f}>
      {etiquette}{corps}{aide}{err}
    </div>
  );
}

/* ==========================================================================
   Séances d'un atelier — éditées en ligne : elles n'ont pas de sens hors de
   leur atelier (RG-06).
   ========================================================================== */
function Seances({ valeur, surChangement }) {
  function modifier(i, champ, v) {
    const copie = valeur.map((s, j) => (j === i ? { ...s, [champ]: v } : s));
    surChangement(copie);
  }
  return (
    <div>
      {valeur.map((s, i) => (
        <div className="f3" style={{ alignItems: "end", marginBottom: ".5rem" }} key={s.id ?? i}>
          <div className="f" style={{ margin: 0 }}>
            <label>Date et heure</label>
            <input type="datetime-local" value={(s.dateHeure || "").slice(0, 16)}
                   onChange={(e) => modifier(i, "dateHeure", e.target.value)} />
          </div>
          <div className="f" style={{ margin: 0 }}>
            <label>Places restantes</label>
            <input type="number" value={s.placesRestantes ?? ""}
                   onChange={(e) => modifier(i, "placesRestantes", +e.target.value || 0)} />
          </div>
          <div className="f" style={{ margin: 0 }}>
            <button className="b b--sm b--danger" type="button"
                    onClick={() => surChangement(valeur.filter((_, j) => j !== i))}>
              <I.trash />Retirer
            </button>
          </div>
        </div>
      ))}
      <button className="b b--sm" type="button"
              onClick={() => surChangement([...valeur,
                { id: Date.now() + Math.floor(Math.random() * 1000), dateHeure: "", placesRestantes: 0 }])}>
        <I.plus />Ajouter une séance
      </button>
    </div>
  );
}

/* ==========================================================================
   Téléversement du fichier d'une ressource
   --------------------------------------------------------------------------
   La maquette n'a pas de serveur : le fichier n'est pas transféré. On retient
   son nom, son type et son poids, qui sont précisément ce que la fiche
   documentaire affiche. Le jour où l'API existe, c'est ici qu'un POST
   multipart prendra la place — le reste de l'écran ne bouge pas.
   ========================================================================== */
const MAX_MO = 500;

function Fichier({ ligne, surChangement, id }) {
  const entree = useRef(null);
  const [glisse, setGlisse] = useState(false);
  const [refus, setRefus] = useState("");
  const depose = ligne?.fichier;

  function accepter(fichiers) {
    const f = fichiers?.[0];
    if (!f) return;
    const mo = f.size / 1024 / 1024;
    if (mo > MAX_MO) {
      setRefus(`Ce fichier fait ${mo.toFixed(0)} Mo. La limite retenue est de ${MAX_MO} Mo — au-delà, le dépôt se fait par un autre canal.`);
      return;
    }
    setRefus("");
    surChangement({
      fichier: f.name,
      fichierType: f.type || "application/octet-stream",
      fichierPoids: mo < 1 ? `${Math.round(f.size / 1024)} Ko` : `${mo.toFixed(1).replace(".", ",")} Mo`
    });
  }

  return (
    <div>
      <div
        className={"depot" + (glisse ? " is-over" : "")}
        onDragOver={(e) => { e.preventDefault(); setGlisse(true); }}
        onDragLeave={() => setGlisse(false)}
        onDrop={(e) => { e.preventDefault(); setGlisse(false); accepter(e.dataTransfer.files); }}
      >
        <input
          ref={entree} id={id} type="file" className="depot__input"
          accept="audio/*,video/*,image/*,.pdf,.zip,.doc,.docx,.txt"
          onChange={(e) => accepter(e.target.files)}
        />
        {depose ? (
          <div className="depot__fait">
            <I.file />
            <div style={{ minWidth: 0 }}>
              <p className="depot__nom">{depose}</p>
              <p className="depot__meta">{ligne.fichierType || "type inconnu"} · {ligne.fichierPoids || "—"}</p>
            </div>
            <div className="depot__actions">
              <button className="b b--sm" type="button" onClick={() => entree.current?.click()}>Remplacer</button>
              <button className="b b--sm b--danger" type="button"
                      onClick={() => surChangement({ fichier: "", fichierType: "", fichierPoids: "" })}>
                Retirer
              </button>
            </div>
          </div>
        ) : (
          <button className="depot__vide" type="button" onClick={() => entree.current?.click()}>
            <I.upload />
            <span>
              <strong>Choisir un fichier</strong> ou le déposer ici
              <small>Audio, vidéo, image, PDF ou archive — {MAX_MO} Mo maximum</small>
            </span>
          </button>
        )}
      </div>
      {refus && <span className="err">{refus}</span>}
      <span className="help">
        Maquette sans serveur : le fichier n'est pas transféré. Son nom, son type et son poids sont
        conservés, et c'est ce que la fiche documentaire affiche.
      </span>
    </div>
  );
}
