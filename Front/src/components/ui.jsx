import { Fragment, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Lecture, Pause, Fleche } from "./Icones.jsx";
import { useToast } from "./Toast.jsx";
import * as MO from "../lib/store.js";
import { prixSec } from "../lib/format.js";
import { img } from "../lib/images.js";
import { useHero } from "../lib/anim.js";

/* ---------------------------------------------------------------- écoute
   §7 du cahier des charges : aucun son ne démarre automatiquement. */
export function Ecoute({ titre, note, sombre = false }) {
  const [joue, setJoue] = useState(false);
  const toast = useToast();

  /* Barres de la forme d'onde, calculées une fois. */
  const barres = useRef(
    Array.from({ length: 46 }, (_, i) =>
      5 + Math.round(Math.abs(Math.sin(i * 0.7) * 0.6 + Math.sin(i * 0.23) * 0.4) * 20))
  ).current;

  return (
    <div className={"listen" + (sombre ? " listen--dark" : "") + (joue ? " is-playing" : "")}>
      <button
        className="listen__btn"
        type="button"
        aria-label={joue ? "Interrompre l'écoute" : "Écouter"}
        onClick={() => {
          const suivant = !joue;
          setJoue(suivant);
          if (suivant) {
            toast("Écoute",
              "Le fichier audio réel sera rattaché à la ressource depuis le back-office. Aucun son ne démarre seul (CDC §7).");
          }
        }}
      >
        {joue ? <Pause /> : <Lecture />}
      </button>
      <div className="listen__body">
        <p className="listen__title" style={sombre ? { color: "#fff" } : undefined}>{titre}</p>
        <div className="wave" aria-hidden="true">
          {barres.map((h, i) => (
            <i key={i} style={{ height: `${h}px`, animationDelay: `${i * 34}ms` }} />
          ))}
        </div>
      </div>
      {note && <p className="listen__note">{note}</p>}
    </div>
  );
}

/* ------------------------------------------------ bandeau pratique rouge
   §5 : horaires, tarifs, accès et réservation accessibles rapidement.
   Alimenté par les horaires et tarifs administrés dans le back-office. */
export function BandeauPratique({ style }) {
  const p = MO.settings();
  const tarifs = MO.list("tarifs");
  return (
    <div className="practical" style={style}>
      <div className="practical__in">
        <Cellule k="Horaires" v={`Tous les jours · ${MO.horairesResume()}`} />
        <Cellule k="Entrée" v={`${prixSec(tarifs[0]?.montant)} · réduit ${prixSec(tarifs[1]?.montant)}`} />
        <Cellule k="Accès" v={<Link to="/visiter#acces">{p.adresse.split(",")[0]}</Link>} />
        <Cellule k="Réserver" v={<Link to="/reserver">Ateliers, groupes, table et séjour</Link>} />
      </div>
    </div>
  );
}
function Cellule({ k, v }) {
  return (
    <div className="practical__cell">
      <span className="practical__k">{k}</span>
      <span className="practical__v">{v}</span>
    </div>
  );
}

/* ------------------------------------------------------------ fil d'Ariane */
export function FilAriane({ items }) {
  return (
    <nav className="breadcrumb" aria-label="Fil d'Ariane">
      {items.map((it, i) => (
        <Fragment key={i}>
          {i > 0 && <span>/</span>}
          {it.href ? <Link to={it.href}>{it.label}</Link> : <span style={{ opacity: 1 }}>{it.label}</span>}
        </Fragment>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------- tête de page */
export function TetePage({ surtitre, titre, lede }) {
  return (
    <header className="pagehead reveal">
      {surtitre && <p className="eyebrow">{surtitre}</p>}
      <h1>{titre}</h1>
      {lede && <p className="lede">{lede}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------- héros */
export function Hero({ image, alt, surtitre, titre, lede, actions, compact = false, credit }) {
  const portee = useHero();
  return (
    <section className={"hero" + (compact ? " hero--compact" : "")} ref={portee}>
      <div className="hero__media"><img src={img(image, 1600)} alt={alt || ""} /></div>
      <div className="hero__in">
        {surtitre && <p className="hero__devise">{surtitre}</p>}
        <h1>{titre}</h1>
        {lede && <p className="hero__lede">{lede}</p>}
        {actions && <div className="hero__actions">{actions}</div>}
      </div>
      {credit && <p className="hero__credit">{credit}</p>}
    </section>
  );
}

/* --------------------------------------------------------- tête de section */
export function TeteSection({ surtitre, titre, lede, lien, libelleLien, fin }) {
  return (
    <div className="section-head reveal">
      <div>
        {surtitre && <p className="eyebrow">{surtitre}</p>}
        <h2>{titre}</h2>
        {lede && <p className="lede" style={{ marginTop: ".8rem" }}>{lede}</p>}
      </div>
      {lien && <Link className="link" to={lien}>{libelleLien}<Fleche /></Link>}
      {fin}
    </div>
  );
}

/* ------------------------------------------------- mention loi 09-08 */
export function MentionDonnees({ children }) {
  const p = MO.settings();
  return <div className="legal">{children || p.mentionDonnees}</div>;
}

/* --------------------------------------------------------------- galerie */
export function Galerie({ cles }) {
  return (
    <div className="gallery">
      {(cles || []).map((c, i) => <img key={c + i} loading="lazy" src={img(c, 720)} alt="" />)}
    </div>
  );
}

/* --------------------------------------------------------- liste de faits */
export function Faits({ lignes }) {
  return (
    <dl className="factsheet">
      {lignes.map(([k, v], i) => (
        <div key={k + i}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

export function Vide({ children }) {
  return <p className="empty">{children}</p>;
}
