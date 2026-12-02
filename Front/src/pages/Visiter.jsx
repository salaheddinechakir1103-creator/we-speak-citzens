import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import { FilAriane, TetePage, TeteSection, BandeauPratique, Faits } from "../components/ui.jsx";

export default function Visiter() {
  const horaires = MO.useStore(() => MO.list("horaires"));
  const tarifs = MO.useStore(() => MO.list("tarifs"));
  const portee = useReveal([horaires.length, tarifs.length]);

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Visiter" }]} />
        <TetePage surtitre="Préparer votre venue" titre="Visiter la Maison"
                  lede="Tout ce qu'il faut savoir avant de venir, en haut de page et sans détour : quand, combien, comment arriver." />
      </div>

      <BandeauPratique style={{ marginTop: "2rem" }} />

      <section className="section" id="horaires">
        <div className="wrap">
          <div className="grid grid--2" style={{ gap: "clamp(2rem,5vw,4rem)" }}>
            <div className="reveal">
              <p className="eyebrow">Horaires</p>
              <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "1.5rem" }}>Jours et heures d'ouverture</h2>
              <Faits lignes={horaires.map((h) => [
                h.jour,
                h.ferme ? "Fermé" : `${h.heureOuverture.replace(":", "h")} – ${h.heureFermeture.replace(":", "h")}`
              ])} />
              <p className="muted" style={{ marginTop: "1.2rem", fontSize: ".88rem" }}>
                Dernière entrée 45 minutes avant la fermeture. Fermetures exceptionnelles annoncées en page d'accueil.
              </p>
            </div>
            <div className="reveal d1">
              <p className="eyebrow">Tarifs</p>
              <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "1.5rem" }}>Entrée et visites</h2>
              <Faits lignes={tarifs.map((t) => [
                t.libelle,
                <>
                  <strong>{prixSec(t.montant)}</strong>
                  {t.condition && <><br /><span className="muted" style={{ fontSize: ".86rem" }}>{t.condition}</span></>}
                </>
              ])} />
              <p className="muted" style={{ marginTop: "1.2rem", fontSize: ".88rem" }}>
                Paiement sur place, en espèces ou par carte. Les tarifs sont administrés depuis le back-office
                et n'exigent aucune intervention technique.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper2" id="acces">
        <div className="wrap">
          <div className="duo">
            <div className="duo__body reveal">
              <p className="eyebrow">Accès</p>
              <h2>Trouver la Maison</h2>
              <div style={{ marginTop: "1.5rem" }}>
                <Faits lignes={[
                  ["Adresse", "Ksar d'Aït Ben Haddou, 45300 Ouarzazate, Maroc"],
                  ["Depuis Ouarzazate", "32 km par la N9 puis la P1506 — environ 40 minutes en voiture"],
                  ["Depuis Marrakech", "180 km par le col du Tichka — environ 3 h 30"],
                  ["Stationnement", "Parking bas du ksar, puis 7 minutes à pied par la passerelle"],
                  ["Accessibilité", "Le ksar est pavé et en pente. Un accompagnement est proposé sur demande — écrivez-nous 48 h à l'avance."],
                  ["Langues de médiation", "Français, amazighe, arabe, anglais"]
                ]} />
              </div>
              <div style={{ marginTop: "2rem" }}>
                <a className="btn" target="_blank" rel="noopener noreferrer"
                   href="https://www.openstreetmap.org/?mlat=31.0472&mlon=-7.1318#map=15/31.0472/-7.1318">
                  Ouvrir dans une carte
                </a>
              </div>
            </div>
            <div className="duo__media reveal d1">
              <img loading="lazy" src={img("ruelle", 1200)} alt="Ruelle du ksar menant à la Maison" />
            </div>
          </div>

          <div className="reveal" style={{
            marginTop: "3rem", border: "1px solid var(--rule)", background: "var(--paper)",
            aspectRatio: "21/7", display: "grid", placeItems: "center", textAlign: "center", padding: "2rem"
          }}>
            <div>
              <p className="eyebrow eyebrow--plain" style={{ justifyContent: "center" }}>Emplacement de la carte</p>
              <p className="muted" style={{ maxWidth: "52ch", margin: "0 auto" }}>
                Une carte interactive prendra place ici. La solution retenue (OpenStreetMap / Leaflet,
                sans traceur publicitaire) reste à valider avec la Maison.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="groupes">
        <div className="wrap">
          <TeteSection surtitre="Groupes et scolaires" titre="Venir à plusieurs" />
          <div className="grid grid--3">
            <CarteGroupe image="atelierGroupe" alt="Groupe en atelier" titre="Groupes constitués"
              desc="Dès 10 personnes, tarif réduit. Visite guidée de 1 h 15 sur réservation, en quatre langues."
              pied="Réservation 48 h avant" prix="120 MAD / groupe" />
            <CarteGroupe image="atelierEnfants" alt="Atelier avec des enfants" titre="Scolaires" retard="d1"
              desc="Parcours adaptés du primaire au lycée, avec un atelier de transmission au choix. Accompagnateurs gratuits."
              pied="Dossier pédagogique fourni" prix="15 MAD / élève" />
            <CarteGroupe image="tableMezze" alt="Table dressée à la Douirya" titre="Journée complète" retard="d2"
              desc="Visite le matin, repas à la Douirya n'Wawal, atelier l'après-midi. Formule construite avec vous."
              pied="Sur devis" prix="Nous consulter" />
          </div>
          <div style={{ marginTop: "2.5rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link className="btn btn--red" to="/contact#reserver">Demander un devis ou une date</Link>
            <Link className="btn btn--ghost" to="/partenaires">Vous êtes un professionnel ?</Link>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <div className="reveal" style={{ maxWidth: "58ch", marginBottom: "2.5rem" }}>
            <p className="eyebrow">Rester plus longtemps</p>
            <h2 style={{ fontSize: "var(--t-h2)" }}>Dormir et manger à la Maison</h2>
            <p className="lede" style={{ marginTop: ".9rem" }}>
              La Zawya et la Douirya ne sont pas des établissements séparés : ce sont les deux manières
              dont la Maison prolonge son accueil.
            </p>
          </div>
          <div className="grid grid--2">
            <article className="card reveal">
              <Link className="card__media card__media--wide" to="/zawya">
                <img loading="lazy" src={img("chambre1", 1200)} alt="Chambre de la Zawya" />
              </Link>
              <Link className="card__title" to="/zawya">Zawya n'Wawal</Link>
              <p className="card__desc">Quatre chambres, petit-déjeuner inclus.</p>
              <div className="card__foot"><span>Séjourner</span><span className="card__price">dès 780 MAD / nuit</span></div>
            </article>
            <article className="card reveal d1">
              <Link className="card__media card__media--wide" to="/douirya">
                <img loading="lazy" src={img("tagineZellige", 1200)} alt="Plat servi à la Douirya" />
              </Link>
              <Link className="card__title" to="/douirya">Douirya n'Wawal</Link>
              <p className="card__desc">Midi et soir, carte courte, produits de la vallée.</p>
              <div className="card__foot"><span>Partager la table</span><span className="card__price">dès 90 MAD</span></div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}

function CarteGroupe({ image, alt, titre, desc, pied, prix, retard = "" }) {
  return (
    <article className={`card reveal ${retard}`}>
      <div className="card__media card__media--wide">
        <img loading="lazy" src={img(image, 720)} alt={alt} />
      </div>
      <h3 className="card__title">{titre}</h3>
      <p className="card__desc">{desc}</p>
      <div className="card__foot"><span>{pied}</span><span className="card__price">{prix}</span></div>
    </article>
  );
}
