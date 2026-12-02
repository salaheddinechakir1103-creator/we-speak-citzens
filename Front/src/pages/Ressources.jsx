import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useCascade, useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { FilAriane, TetePage } from "../components/ui.jsx";
import { LigneRessource } from "../components/cartes.jsx";

export default function Ressources() {
  const [params] = useSearchParams();
  const [q, setQ] = useState("");
  const [type, setType] = useState(params.get("type") || "");
  const [theme, setTheme] = useState(params.get("theme") || "");
  const [acces, setAcces] = useState("");
  const [langue, setLangue] = useState("");

  const toutes = MO.useStore(() => MO.list("ressources", { publiesSeulement: true }));

  /* Les filtres s'empilent : on part de la liste complète, puis on retire.
     Tout se passe en mémoire — voir le README sur les limites de ce choix
     et sur ce qui passera au serveur. */
  let rows = toutes;
  if (q) {
    const n = MO.normalise(q);
    rows = rows.filter((r) =>
      MO.normalise(`${r.titre} ${r.description} ${r.motsCles} ${r.lieuCollecte}`).includes(n));
  }
  if (type) rows = rows.filter((r) => r.typeId === type);
  if (theme) rows = rows.filter((r) => (r.themes || []).includes(theme));
  if (acces) rows = rows.filter((r) => r.niveauAcces === acces);
  if (langue) rows = rows.filter((r) => (r.langues || []).includes(langue));

  const portee = useReveal([]);
  const liste = useCascade([rows.length, q, type, theme, acces, langue], ":scope > article");

  function reinitialiser() {
    setQ(""); setType(""); setTheme(""); setAcces(""); setLangue("");
  }

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Centre de ressources" }]} />
        <TetePage surtitre="Rechercher" titre="Centre de ressources"
                  lede="Les fonds s'ouvrent progressivement. Une notice existe même quand le document n'est pas encore numérisé, ou n'est pas diffusable : savoir qu'une chose existe fait partie du travail." />
      </div>

      <section className="section section--tight">
        <div className="wrap">
          <div className="filters">
            <div className="field field--grow">
              <label htmlFor="f-q">Rechercher</label>
              <input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)}
                     placeholder="Titre, mot-clé, lieu de collecte…" />
            </div>
            <Filtre id="f-type" label="Type" vide="Tous les types" valeur={type}
                    surChangement={setType} items={MO.REFERENTIELS.typesRessource} />
            <Filtre id="f-theme" label="Thème" vide="Tous les thèmes" valeur={theme}
                    surChangement={setTheme} items={MO.REFERENTIELS.themes} />
            <Filtre id="f-acces" label="Niveau d'accès" vide="Tous les niveaux" valeur={acces}
                    surChangement={setAcces} items={MO.REFERENTIELS.niveauxAcces} />
            <Filtre id="f-langue" label="Langue" vide="Toutes les langues" valeur={langue}
                    surChangement={setLangue} items={MO.REFERENTIELS.langues} />
            <button className="btn btn--ghost btn--sm" type="button" onClick={reinitialiser}>
              Réinitialiser
            </button>
          </div>

          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            gap: "1rem", flexWrap: "wrap", paddingBlock: "1.2rem"
          }}>
            <p className="results-count">{rows.length} ressource{rows.length > 1 ? "s" : ""}</p>
            <div className="chips" aria-label="Légende des niveaux d'accès">
              <span className="access access--libre">Libre accès</span>
              <span className="access access--compte">Compte requis</span>
              <span className="access access--demande">Sur demande</span>
              <span className="access access--place">Sur place</span>
            </div>
          </div>

          <div ref={liste}>
            {rows.length === 0 ? (
              <p className="empty">
                Aucune ressource ne correspond à ces critères.<br />
                Élargissez la recherche ou <Link className="link" to="/contact#acces">écrivez-nous</Link>.
              </p>
            ) : rows.map((r) => <LigneRessource key={r.id} ressource={r} />)}
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <div className="grid grid--3">
            <Bloc titre="Une recherche simple, mais juste" surtitre="V1"
                  texte="Mot-clé, type et thème sont exigés par le cahier des charges dès la V1. Les niveaux d'accès et les langues sont ajoutés parce qu'ils changent la décision du visiteur avant le clic." />
            <Bloc titre="Des listes fermées, pas des mots libres" surtitre="Vocabulaire" retard="d1"
                  texte="Types, thèmes, niveaux d'accès et langues sont des référentiels administrés. Un filtre ne fonctionne que sur un vocabulaire arrêté ; les mots-clés libres restent possibles, mais ne filtrent pas." />
            <Bloc titre="Une recherche avancée reste possible" surtitre="Ensuite" retard="d2"
                  texte="Le modèle de données prévoit personnes, rôles, territoires et collections. Une recherche multicritère pourra s'y appuyer sans reprendre la structure." />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="duo">
            <div className="duo__body reveal">
              <p className="eyebrow">Demander un accès</p>
              <h2>Certains documents ne s'ouvrent pas d'un clic</h2>
              <p className="lede" style={{ marginTop: "1rem" }}>
                Une ressource peut être consultable sur autorisation, ou uniquement en salle de lecture.
                Dans les deux cas, sa notice est publique et une demande motivée suffit à engager la discussion.
              </p>
              <div style={{ marginTop: "2rem" }}>
                <Link className="btn btn--red" to="/contact#acces">Formuler une demande d'accès</Link>
              </div>
            </div>
            <div className="duo__media duo__media--wide reveal d1">
              <img loading="lazy" src={img("bibliotheque", 1200)} alt="Rayonnages de la salle de lecture" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Filtre({ id, label, vide, valeur, surChangement, items }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={valeur} onChange={(e) => surChangement(e.target.value)}>
        <option value="">{vide}</option>
        {items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
      </select>
    </div>
  );
}

function Bloc({ surtitre, titre, texte, retard = "" }) {
  return (
    <div className={`reveal ${retard}`}>
      <p className="eyebrow">{surtitre}</p>
      <h3 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>{titre}</h3>
      <p className="muted" style={{ fontSize: ".94rem" }}>{texte}</p>
    </div>
  );
}
