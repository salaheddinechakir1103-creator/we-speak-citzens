import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import RES from "./schemas.jsx";
import I from "./icones.jsx";
import Tiroir from "./Tiroir.jsx";
import Modale from "./Modale.jsx";
import { nouveau } from "./libelles.js";
import { useCascade } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { dateCourt, dateHeure, prixSec } from "../lib/format.js";
import { useToast } from "../components/Toast.jsx";
import { session, HOO } from "../api/index.js";
import ReservationsEnDirect from "./ReservationsEnDirect.jsx";
import CommandesEnDirect from "./CommandesEnDirect.jsx";
import ProduitsEnDirect from "./ProduitsEnDirect.jsx";

/* ============================================================================
   Un module de back-office : liste, recherche, tri, filtre, et le tiroir de
   saisie. Rien ici ne connaît l'entité affichée — tout vient du schéma.
   ============================================================================ */

/* Réservations, commandes et produits ont quitté le magasin local : quand le
   back-office est connecté à HouseOfOrality, ils sont lus dans la base, via l'API. */
export default function Module() {
  const { entite } = useParams();
  if (session()?.source === HOO) {
    if (entite === "reservations") return <ReservationsEnDirect />;
    if (entite === "commandes") return <CommandesEnDirect />;
    if (entite === "produits") return <ProduitsEnDirect />;
  }
  return <ModuleGenerique />;
}

function ModuleGenerique() {
  const { entite } = useParams();
  const def = RES[entite];

  const [q, setQ] = useState("");
  const [tri, setTri] = useState(def?.tri || "id");
  const [sens, setSens] = useState(def?.sens || "asc");
  const [filtre, setFiltre] = useState("");
  const [edite, setEdite] = useState(undefined);   // undefined = fermé, null = création
  const [aSupprimer, setASupprimer] = useState(null);
  const toast = useToast();

  useEffect(() => {
    if (!def) return;
    setQ(""); setFiltre(""); setTri(def.tri || "id"); setSens(def.sens || "asc"); setEdite(undefined);
  }, [entite, def]);

  let rows = MO.useStore(() => (def ? MO.list(entite, { search: q, sort: tri, dir: sens }) : []));
  if (filtre === "publie") rows = rows.filter((r) => r.statutPublication === "publie");
  if (filtre === "brouillon") rows = rows.filter((r) => r.statutPublication === "brouillon");
  if (filtre === "recue") rows = rows.filter((r) => r.statut === "recue");

  const corps = useCascade([entite, rows.length, q, tri, sens, filtre], "tbody tr");

  if (!def) {
    return (
      <div className="card2">
        <div className="empty2">
          <h3>Écran introuvable</h3>
          <p>Cette adresse ne correspond à aucun module.</p>
        </div>
      </div>
    );
  }

  const aStatut = def.colonnes.some((c) => c.f === "statutPublication");
  const filtres = entite === "demandes"
    ? [{ v: "", l: "Toutes" }, { v: "recue", l: "À traiter" }]
    : aStatut
      ? [{ v: "", l: "Tous" }, { v: "publie", l: "Publiés" }, { v: "brouillon", l: "Brouillons" }]
      : [];

  function trierPar(champ) {
    if (tri === champ) setSens((s) => (s === "asc" ? "desc" : "asc"));
    else { setTri(champ); setSens("asc"); }
  }

  function enregistrer(valeurs) {
    if (edite) {
      MO.update(entite, edite.id, valeurs);
      toast("Modifications enregistrées", `${valeurs[def.titre] || def.singulier}.`);
    } else {
      const row = MO.create(entite, valeurs);
      toast("Création enregistrée", `${row[def.titre] || def.singulier}.`);
    }
    journal(edite ? "a modifié" : "a créé", def.singulier, valeurs[def.titre]);
    setEdite(undefined);
  }

  function supprimer() {
    const nom = aSupprimer[def.titre];
    MO.remove(entite, aSupprimer.id);
    journal("a supprimé", def.singulier, nom);
    setASupprimer(null);
    setEdite(undefined);
    toast("Élément supprimé", `${nom || def.singulier}.`);
  }

  return (
    <>
      <div className="card2">
        <div className="toolbar">
          <div className="search">
            <I.search />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
                   placeholder={`Rechercher dans ${def.label.toLowerCase()}`} />
          </div>
          {filtres.length > 0 && (
            <div className="seg">
              {filtres.map((f) => (
                <button key={f.v} type="button" aria-pressed={filtre === f.v}
                        onClick={() => setFiltre(f.v)}>{f.l}</button>
              ))}
            </div>
          )}
          <div className="toolbar__end">
            <span className="count">{rows.length} élément{rows.length > 1 ? "s" : ""}</span>
            <button className="b b--red" type="button" onClick={() => setEdite(null)}>
              <I.plus />{nouveau(def)}
            </button>
          </div>
        </div>

        <div className="tablewrap" ref={corps}>
          {rows.length === 0 ? (
            <div className="empty2">
              <h3>Rien à afficher</h3>
              <p>Aucun élément ne correspond à cette recherche.</p>
            </div>
          ) : (
            <table className="t">
              <thead>
                <tr>
                  {def.colonnes.map((c) => c.type === "vignette"
                    ? <th key={c.f} />
                    : (
                      <th key={c.f} className={"sortable" + (tri === c.f ? " is-sorted" : "")}
                          onClick={() => trierPar(c.f)}>
                        {c.label} <span className="arrow">{tri === c.f ? (sens === "asc" ? "↑" : "↓") : "↕"}</span>
                      </th>
                    ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    {def.colonnes.map((c) => <td key={c.f}>{cellule(c, r)}</td>)}
                    <td>
                      <div className="t__actions">
                        {def.apercu && (
                          <Link className="b b--sm b--icon b--ghost" title="Voir sur le site"
                                to={def.apercu(r)} target="_blank" rel="noopener noreferrer">
                            <I.eye />
                          </Link>
                        )}
                        <button className="b b--sm b--icon b--ghost" title="Modifier"
                                onClick={() => setEdite(r)}><I.edit /></button>
                        <button className="b b--sm b--icon b--ghost b--danger" title="Supprimer"
                                onClick={() => setASupprimer(r)}><I.trash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {def.apres === "quotas" && <PanneauQuotas />}
      {def.apres === "roles" && <PanneauRoles />}

      <Tiroir
        def={{ ...def, cleEntite: entite }}
        ligne={edite || null}
        ouvert={edite !== undefined}
        surFermer={() => setEdite(undefined)}
        surEnregistrer={enregistrer}
        surSupprimer={(r) => setASupprimer(r)}
      />

      <Modale
        ouverte={!!aSupprimer}
        titre="Supprimer cet élément ?"
        texte={aSupprimer
          ? `« ${aSupprimer[def.titre] || ""} » sera retiré de ${def.label.toLowerCase()} et disparaîtra du site public. Cette action est irréversible dans la maquette.`
          : ""}
        libelleConfirmer="Supprimer"
        surAnnuler={() => setASupprimer(null)}
        surConfirmer={supprimer}
      />
    </>
  );
}

/* ------------------------------------------------------------- une cellule */
function cellule(c, r) {
  const v = r[c.f];
  if (c.rendu) return c.rendu(v, r);
  switch (c.type) {
    case "vignette":
      return <img className="t__thumb" loading="lazy" src={img(v, 720)} alt="" />;
    case "titre":
      return (
        <>
          <span className="t__title">{v}</span>
          {c.sous && r[c.sous] && (
            <span className="t__sub">{String(r[c.sous]).slice(0, 72)}{String(r[c.sous]).length > 72 ? "…" : ""}</span>
          )}
        </>
      );
    case "date": return dateCourt(v) || "—";
    case "dateheure": return dateHeure(v) || "—";
    case "prix": return <span className="t__num">{prixSec(v)}</span>;
    case "nombre": return <span className="t__num">{v === 0 || v ? v : "—"}</span>;
    case "booleen": return v
      ? <span className="tag tag--warn">Obligatoire</span>
      : <span className="tag tag--flat">Libre</span>;
    case "tronque": return (
      <span className="t__sub">{String(v || "").slice(0, 80)}{String(v || "").length > 80 ? "…" : ""}</span>
    );
    default: return v === 0 || v ? v : "—";
  }
}

/* ------------------------------------------ panneaux annexes des modules */
function PanneauQuotas() {
  const partenaires = MO.useStore(() => MO.list("partenaires").filter((p) => p.quotaAnnuel));
  return (
    <div className="card2" style={{ marginTop: "1rem" }}>
      <div className="card2__head">
        <h2>Consommation des quotas</h2><span className="count">Suivi contractuel</span>
      </div>
      <div className="card2__body">
        <div className="hbars">
          {partenaires.map((p) => {
            const q = MO.quota(p.id);
            const couleur = q.epuise ? "var(--stop)" : q.pourcentage > 80 ? "var(--warn)" : "var(--ok)";
            return (
              <div key={p.id}>
                <div className="hbar__top">
                  <span>{p.enseigne}</span>
                  <span className="mono">{q.consomme} / {q.annuel} · {q.pourcentage}%</span>
                </div>
                <div className="hbar__track">
                  <div className="hbar__fill" style={{ width: `${q.pourcentage}%`, background: couleur }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PanneauRoles() {
  return (
    <div className="card2" style={{ marginTop: "1rem" }}>
      <div className="card2__head"><h2>Profils et droits</h2></div>
      <div className="card2__body">
        <div className="cols cols--2">
          {MO.REFERENTIELS.roles.map((r) => (
            <div key={r.id} style={{ border: "1px solid var(--a-rule)", borderRadius: "var(--radius-ui)", padding: ".85rem" }}>
              <p style={{ fontWeight: 500 }}>{r.label}</p>
              <p style={{ fontSize: ".82rem", color: "var(--a-ink-3)", marginTop: ".2rem" }}>{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Journal des opérations : qui a changé quoi. */
function journal(action, type, cible) {
  MO.create("journal", {
    date: new Date().toISOString().slice(0, 16),
    utilisateur: MO.list("utilisateurs")[0]?.nom || "Utilisateur",
    action: `${action} l'élément ${type}`,
    cible: cible || ""
  });
}
