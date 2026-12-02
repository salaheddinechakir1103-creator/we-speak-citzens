import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { periode, prix } from "../lib/format.js";
import { FilAriane, TetePage, TeteSection, Vide } from "../components/ui.jsx";
import { LigneAgenda } from "../components/cartes.jsx";
import { Fleche } from "../components/Icones.jsx";

export default function Programmation() {
  const expo = MO.useStore(() => MO.expositionEnCours());
  const evenements = MO.useStore(() => MO.prochainsEvenements());
  const passees = MO.useStore(() =>
    MO.list("expositions", { publiesSeulement: true }).filter((e) => MO.statutExposition(e) === "passee"));
  const portee = useReveal([evenements.length, passees.length]);

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Programmation" }]} />
        <TetePage surtitre="Découvrir" titre="Programmation"
                  lede="Une exposition à la fois, tenue longtemps. Autour d'elle, des veillées, des rencontres, des projections et des résidences." />
      </div>

      {expo && (
        <section className="section">
          <div className="wrap">
            <div className="duo duo--reverse">
              <div className="duo__media reveal">
                <img src={img(expo.image, 1600)} alt={expo.titre} />
              </div>
              <div className="duo__body reveal d1">
                <p className="eyebrow">En ce moment</p>
                <h2>{expo.titre}</h2>
                <p className="meta" style={{ margin: ".6rem 0 1.2rem" }}>
                  {periode(expo.dateDebut, expo.dateFin)} · {expo.lieu}
                </p>
                <p className="lede">{expo.chapo}</p>
                <div style={{ marginTop: "2rem" }}>
                  <Link className="btn" to={`/exposition/${expo.id}`}>Voir la fiche complète<Fleche /></Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section section--paper2" id="agenda">
        <div className="wrap">
          <TeteSection surtitre="Agenda" titre="Tous les rendez-vous"
                       fin={<p className="results-count">Réservation indiquée pour chaque date</p>} />
          <div className="agenda">
            {evenements.map((e) => (
              <LigneAgenda
                key={e.id}
                date={e.debut}
                titre={e.titre}
                sous={e.description}
                facettes={
                  <>
                    <span className="meta">{e.type}</span>
                    <span className="meta">{e.lieu}</span>
                    {e.capacite ? <span className="meta">{e.capacite} places</span> : null}
                  </>
                }
                fin={
                  <>
                    <span className="meta">{prix(e.tarif)}</span>
                    {e.reservationRequise
                      ? <Link className="btn btn--sm btn--ghost" to="/contact#reserver">Réserver</Link>
                      : <span className="meta">Sans réservation</span>}
                  </>
                }
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="residences">
        <div className="wrap">
          <div className="duo">
            <div className="duo__body reveal">
              <p className="eyebrow">Résidences et rencontres</p>
              <h2>Travailler sur place, quelques semaines</h2>
              <div className="prose" style={{ marginTop: "1.4rem", color: "var(--ink-2)" }}>
                <p>La Maison accueille chaque année des auteurs, des chercheurs et des artistes dont le travail touche à l'oralité. La résidence comprend le logement à la Zawya n'Wawal, l'accès au centre de ressources et l'accompagnement de l'équipe de collecte.</p>
                <p>En contrepartie, chaque résidence donne lieu à une restitution publique et au dépôt d'un document dans les fonds de la Maison.</p>
              </div>
              <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <Link className="btn" to="/contact">Candidater</Link>
                <Link className="btn btn--ghost" to="/zawya">Voir la Zawya</Link>
              </div>
            </div>
            <div className="duo__media reveal d1">
              <img loading="lazy" src={img("ecriture", 1200)} alt="Écriture sur un manuscrit" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper2" id="passees">
        <div className="wrap">
          <TeteSection surtitre="Archives" titre="Expositions passées"
                       lede="Une exposition ne disparaît pas quand elle ferme : ses documents rejoignent le centre de ressources." />
          <div className="grid grid--3">
            {passees.length === 0 && <Vide>Aucune exposition archivée pour l'instant.</Vide>}
            {passees.map((e, i) => (
              <article className={`card reveal d${i}`} key={e.id}>
                <Link className="card__media card__media--wide" to={`/exposition/${e.id}`}>
                  <img loading="lazy" src={img(e.image, 720)} alt={e.titre} />
                  <span className="card__tag">Archive</span>
                </Link>
                <p className="meta">{periode(e.dateDebut, e.dateFin)}</p>
                <Link className="card__title" to={`/exposition/${e.id}`}>{e.titre}</Link>
                <p className="card__desc">{e.chapo}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
