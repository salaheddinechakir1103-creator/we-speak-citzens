import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { periode } from "../lib/format.js";
import { Hero, FilAriane, Galerie, Vide } from "../components/ui.jsx";
import { CarteEvenement } from "../components/cartes.jsx";

export default function Exposition() {
  const { id } = useParams();
  const expo = MO.useStore(() => (id && MO.get("expositions", id)) || MO.expositionEnCours());
  const lies = MO.useStore(() =>
    expo ? MO.list("evenements", { publiesSeulement: true, where: { expositionId: expo.id } }) : []);
  const portee = useReveal([expo?.id]);

  useEffect(() => {
    if (expo) document.title = `${expo.titre} — Maison de l'Oralité`;
  }, [expo]);

  if (!expo) return null;

  return (
    <div ref={portee}>
      <Hero compact image={expo.image} alt={expo.titre}
            surtitre={`${MO.statutExpositionLabel(expo)} · ${periode(expo.dateDebut, expo.dateFin)}`}
            titre={expo.titre} lede={expo.sousTitre} />

      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" },
          { label: "Programmation", href: "/programmation" },
          { label: expo.titre }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="detail">
            <div>
              <p className="lede">{expo.chapo}</p>
              <div className="prose" style={{ marginTop: "2rem", color: "var(--ink-2)" }}>
                <p>{expo.description}</p>
              </div>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Autour de l'exposition</h2>
              <div className="grid grid--2">
                {lies.length === 0 && <Vide>Aucun événement rattaché.</Vide>}
                {lies.map((e, i) => <CarteEvenement key={e.id} evenement={e} retard={`d${i}`} />)}
              </div>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Vues de l'accrochage</h2>
              <Galerie cles={expo.galerie} />
              <p className="muted" style={{ marginTop: "1rem", fontSize: ".8rem" }}>
                Photographies de calibrage — Unsplash. Les vues réelles seront déposées depuis la
                médiathèque du back-office, avec leur crédit et leur statut de diffusion.
              </p>
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">Informations pratiques</p>
                <p className="panel__price" style={{ fontSize: "1.3rem", marginTop: ".3rem" }}>
                  Incluse dans l'entrée
                </p>
              </div>
              <div className="panel__body">
                <div>
                  <Ligne k="Dates" v={periode(expo.dateDebut, expo.dateFin)} />
                  <Ligne k="Lieu" v={expo.lieu} />
                  <Ligne k="Commissariat" v={expo.commissaire} />
                  <Ligne k="Durée de visite" v="1 h environ" dernier />
                </div>
                <Link className="btn btn--red" to="/visiter">Horaires et tarifs</Link>
                <Link className="btn btn--ghost" to="/contact#reserver">Réserver une visite guidée</Link>
                <p className="panel__note">
                  Visite libre sans réservation. Les visites guidées et les groupes se réservent
                  au moins 48 h à l'avance.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

function Ligne({ k, v, dernier }) {
  return (
    <div className="panel__row" style={dernier ? { borderBottom: 0 } : undefined}>
      <span>{k}</span><span>{v}</span>
    </div>
  );
}
