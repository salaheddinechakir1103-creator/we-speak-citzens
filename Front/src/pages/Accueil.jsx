import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { boutique } from "../api/index.js";
import { useApi } from "../api/Session.jsx";
import { useAteliers } from "../lib/ateliersEnDirect.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { periode, prix, heure } from "../lib/format.js";
import { Hero, BandeauPratique, Ecoute, TeteSection } from "../components/ui.jsx";
import {
  CarteAtelier, CarteProduit, CarteArticle, CarteOuvrage, LigneRessource, LigneAgenda
} from "../components/cartes.jsx";
import { Fleche } from "../components/Icones.jsx";

export default function Accueil() {
  const expo = MO.useStore(() => MO.expositionEnCours());
  const evenements = MO.useStore(() => MO.prochainsEvenements(4));
  const { ateliers: ateliersPublies } = useAteliers();
  const ateliers = ateliersPublies.slice(0, 3);
  const ressources = MO.useStore(() => MO.list("ressources", { publiesSeulement: true, limit: 3 }));
  const ouvrages = MO.useStore(() => MO.list("ouvrages", { publiesSeulement: true, limit: 4 }));
  const catalogue = useApi(() => boutique.produits({ taille: 4 }), []);
  const produits = catalogue.donnees?.donnees || [];
  const articles = MO.useStore(() =>
    MO.list("articles", { publiesSeulement: true, sort: "datePublication", dir: "desc", limit: 3 }));

  const portee = useReveal([expo?.id, evenements.length, ateliers.length, produits.length, articles.length]);

  return (
    <div ref={portee}>
      <Hero
        image="ksarWide"
        alt="Le ksar d'Aït Ben Haddou en fin de journée"
        surtitre="Rechercher — Préserver — Transmettre"
        titre="La Maison de l'Oralité"
        lede="Un lieu où l'on collecte, garde et remet en circulation les récits, les chants et les savoir-faire de la vallée de l'Ounila. Vous entrez dans une maison habitée, pas dans un musée."
        credit="Photographie de calibrage — Unsplash"
        actions={
          <>
            <Link className="btn btn--red" to="/visiter">Préparer votre visite</Link>
            <Link className="btn btn--light" to="/exposition">L'exposition en cours</Link>
          </>
        }
      />

      <BandeauPratique />

      {/* ------------------------------------------------------------ écoute */}
      <section className="section section--tight">
        <div className="wrap">
          <Ecoute titre="Chant de moisson — vallée de l'Ounila"
                  note={<>1 min 12<br />Collecté en 2024</>} />
          <p className="muted" style={{ marginTop: ".9rem", fontSize: ".86rem" }}>
            Le son est la matière première de la Maison. Il est proposé dès la première page — et ne démarre jamais seul.
          </p>
        </div>
      </section>

      {/* -------------------------------------------------------- exposition */}
      {expo && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="duo">
              <div className="duo__media reveal">
                <img src={img(expo.image, 1600)} alt={expo.titre} />
              </div>
              <div className="duo__body reveal d1">
                <p className="eyebrow">Exposition {MO.statutExpositionLabel(expo).toLowerCase()}</p>
                <h2>{expo.titre}</h2>
                <p className="meta" style={{ margin: ".6rem 0 1.2rem" }}>
                  {periode(expo.dateDebut, expo.dateFin)} · {expo.lieu}
                </p>
                <p className="lede">{expo.chapo}</p>
                <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <Link className="btn" to={`/exposition/${expo.id}`}>Découvrir l'exposition<Fleche /></Link>
                  <Link className="btn btn--ghost" to="/programmation">Toute la programmation</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ agenda */}
      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Agenda" titre="Les prochains rendez-vous"
                       lien="/programmation" libelleLien="Toute la programmation" />
          <div className="agenda">
            {evenements.map((e) => (
              <LigneAgenda
                key={e.id}
                lien="/programmation#agenda"
                date={e.debut}
                titre={e.titre}
                sous={`${e.type} · ${e.lieu}${e.reservationRequise ? " · réservation nécessaire" : ""}`}
                fin={<><span className="meta">{prix(e.tarif)}</span><span className="link">Détail</span></>}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- ateliers */}
      <section className="section">
        <div className="wrap">
          <TeteSection
            surtitre="Expérimenter" titre="Ateliers de transmission"
            lede="Des savoir-faire transmis par celles et ceux qui les pratiquent. Prix, durée et places restantes sont annoncés avant le clic."
            lien="/ateliers" libelleLien="Tous les ateliers" />
          <div className="grid grid--3">
            {ateliers.map((a, i) => <CarteAtelier key={a.id} atelier={a} retard={`d${i}`} />)}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ centre de ressources */}
      <section className="section section--ink">
        <div className="wrap">
          <TeteSection
            surtitre="Rechercher" titre="Du centre de ressources"
            lede="Les fonds s'ouvrent progressivement. Le niveau d'accès de chaque document est indiqué avant la consultation — y compris lorsqu'il n'est pas encore numérisé."
            lien="/ressources" libelleLien="Explorer les fonds" />
          <div style={{
            "--rule": "rgba(255,255,255,.14)", "--paper-2": "rgba(255,255,255,.04)",
            "--ink-2": "#C8BEBA", "--ink-3": "#9A908C", color: "#F2ECEA"
          }}>
            {ressources.map((r) => <LigneRessource key={r.id} ressource={r} />)}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- AWAL */}
      <section className="section">
        <div className="wrap">
          <TeteSection
            surtitre="Éditions AWAL" titre="Ce que la Maison publie"
            lede="Quatre collections, repérées par couleur : Histoires, Recherche, Jeunesse, Patrimoine."
            lien="/awal" libelleLien="Le catalogue AWAL" />
          <div className="grid grid--4">
            {ouvrages.map((o, i) => <CarteOuvrage key={o.id} ouvrage={o} retard={`d${i}`} />)}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- Zawya et Douirya */}
      <section className="section section--paper2">
        <div className="wrap">
          <div className="reveal" style={{ maxWidth: "60ch", marginBottom: "3rem" }}>
            <p className="eyebrow">Séjourner · Partager la table</p>
            <h2 style={{ fontSize: "var(--t-h2)" }}>La Maison ne ferme pas à 18 h</h2>
            <p className="lede" style={{ marginTop: ".9rem" }}>
              La Zawya et la Douirya ne sont pas des établissements indépendants. Ce sont deux manières de
              prolonger le même projet : rester, et manger ensemble.
            </p>
          </div>
          <div className="grid grid--2">
            <article className="card reveal">
              <Link className="card__media card__media--wide" to="/zawya">
                <img loading="lazy" src={img("chambre3", 1200)} alt="Une chambre de la Zawya n'Wawal" />
              </Link>
              <p className="meta">Hospitalité</p>
              <Link className="card__title" to="/zawya">Zawya n'Wawal</Link>
              <p className="card__desc">
                Quatre chambres dans une maison de terre restaurée, au-dessus de la cour.
                Pour les visiteurs, les chercheurs et les auteurs en résidence.
              </p>
              <div className="card__foot">
                <span>4 chambres · 2 à 4 personnes</span><span className="card__price">dès 780 MAD</span>
              </div>
            </article>
            <article className="card reveal d1">
              <Link className="card__media card__media--wide" to="/douirya">
                <img loading="lazy" src={img("tableMezze", 1200)} alt="La table de la Douirya n'Wawal" />
              </Link>
              <p className="meta">La table</p>
              <Link className="card__title" to="/douirya">Douirya n'Wawal</Link>
              <p className="card__desc">
                Une cuisine de la vallée, cuisinée par des femmes de la vallée.
                Carte courte, qui change avec ce que les jardins donnent.
              </p>
              <div className="card__foot">
                <span>Midi et soir · sur réservation le soir</span><span className="card__price">dès 90 MAD</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- boutique */}
      <section className="section">
        <div className="wrap">
          <TeteSection
            surtitre="Acheter" titre="Repartir avec quelque chose"
            lede="Les publications AWAL, et les objets d'artisans avec qui la Maison travaille. Chaque pièce nomme celle ou celui qui l'a faite."
            lien="/boutique" libelleLien="La Boutique MO" />
          <div className="grid grid--4">
            {produits.map((p, i) => <CarteProduit key={p.id} produit={p} retard={`d${i}`} />)}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- actualités */}
      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Actualités" titre="Ce que nous collectons, une fois par mois"
                       lien="/actualites" libelleLien="Toutes les actualités" />
          <div className="grid grid--3">
            {articles.map((a, i) => <CarteArticle key={a.id} article={a} retard={`d${i}`} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
