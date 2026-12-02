import { Link } from "react-router-dom";
import { useAteliers, prochainesSeances } from "../lib/ateliersEnDirect.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { duree } from "../lib/format.js";
import { FilAriane, TetePage, TeteSection, Vide } from "../components/ui.jsx";
import { CarteAtelier, LigneAgenda } from "../components/cartes.jsx";

export default function Ateliers() {
  const { ateliers } = useAteliers();
  const seances = prochainesSeances(ateliers);
  const surDemande = ateliers.filter((a) => !(a.seances || []).some((s) => s.dateHeure));
  const portee = useReveal([ateliers.length, seances.length]);

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Ateliers" }]} />
        <TetePage surtitre="Expérimenter" titre="Ateliers de transmission"
                  lede="Ils ne sont pas animés par des médiateurs formés à un contenu, mais par les tisserandes, les potiers et les conteurs eux-mêmes. On repart avec ce qu'on a fabriqué." />
      </div>

      <section className="section">
        <div className="wrap">
          <div className="grid grid--3">
            {ateliers.map((a, i) => <CarteAtelier key={a.id} atelier={a} retard={`d${i % 4}`} />)}
          </div>
        </div>
      </section>

      <section className="section section--paper2" id="calendrier">
        <div className="wrap">
          <TeteSection surtitre="Calendrier" titre="Les prochaines séances"
                       lede="Le nombre de places restantes est affiché avant le clic. Il diminue à chaque demande confirmée par la Maison." />
          <div className="agenda">
            {seances.map(({ atelier, seance }) => {
              const complet = seance.placesRestantes === 0;
              return (
                <LigneAgenda
                  key={seance.id}
                  date={seance.dateHeure}
                  titre={atelier.titre}
                  sous={`${atelier.savoirFaire} · ${duree(atelier.duree)}`}
                  fin={
                    <>
                      <span className="meta">
                        {complet ? "Complet" : `${seance.placesRestantes} places sur ${atelier.capacite}`}
                      </span>
                      <Link
                        className={"btn btn--sm" + (complet ? " btn--ghost" : "")}
                        to={complet ? "/contact#reserver" : `/reserver?atelier=${atelier.id}&seance=${seance.id}`}
                      >
                        {complet ? "Liste d'attente" : "Réserver"}
                      </Link>
                    </>
                  }
                />
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="demande">
        <div className="wrap">
          <TeteSection surtitre="Sur demande" titre="Ateliers à organiser ensemble"
                       lede="Certains ateliers n'ont pas de date fixe : ils s'ouvrent à partir d'un nombre minimum de participants, avec un délai de prévenance." />
          <div className="grid grid--3">
            {surDemande.length === 0 && <Vide>Tous les ateliers ont actuellement des séances programmées.</Vide>}
            {surDemande.map((a, i) => <CarteAtelier key={a.id} atelier={a} retard={`d${i}`} />)}
          </div>
          <div style={{ marginTop: "2.5rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link className="btn btn--red" to="/contact#reserver">Proposer une date</Link>
            <Link className="btn btn--ghost" to="/partenaires">Vous réservez pour un groupe ?</Link>
          </div>
        </div>
      </section>

      <section className="section section--ink">
        <div className="wrap">
          <div className="duo">
            <div className="duo__body">
              <p className="eyebrow">Ce que l'atelier laisse</p>
              <h2 style={{ color: "#fff", fontSize: "var(--t-h2)" }}>Chaque atelier alimente les fonds</h2>
              <p className="lede" style={{ marginTop: "1.2rem", color: "#C8BEBA" }}>
                Les séances sont filmées lorsque l'intervenant l'accepte. Ces enregistrements rejoignent
                le centre de ressources : c'est ainsi qu'un geste appris une fois reste consultable ensuite.
              </p>
              <div style={{ marginTop: "2rem" }}>
                <Link className="btn btn--light" to="/ressources">Voir les ressources issues des ateliers</Link>
              </div>
            </div>
            <div className="duo__media duo__media--wide">
              <img loading="lazy" src={img("tissageDetail", 1200)} alt="Mains au travail sur un métier à tisser" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
