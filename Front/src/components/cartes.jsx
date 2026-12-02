import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { img } from "../lib/images.js";
import {
  dateCourt, dateHeure, duree, dureeSec, heure, jourNombre, moisCourt, prix, prixSec
} from "../lib/format.js";

/* Fragments réutilisés d'une page à l'autre. Ils lisent le store directement :
   c'est ce qui permet qu'une modification faite dans le back-office se voie
   immédiatement sur le site. */

export function CarteAtelier({ atelier: a, retard = "" }) {
  const prochaine = (a.seances || []).find((s) => s.dateHeure);
  return (
    <article className={`card reveal ${retard}`}>
      <Link className="card__media" to={`/atelier/${a.id}`}>
        <img loading="lazy" src={img(a.image, 720)} alt={a.titre} />
      </Link>
      <p className="meta">{duree(a.duree)} · {a.publicVise}</p>
      <Link className="card__title" to={`/atelier/${a.id}`}>{a.titre}</Link>
      <p className="card__desc">{a.savoirFaire}</p>
      <div className="card__foot">
        <span>{prochaine ? `${dateCourt(prochaine.dateHeure)} · ${prochaine.placesRestantes} places` : "Sur demande"}</span>
        <span className="card__price">{prixSec(a.tarif)}</span>
      </div>
    </article>
  );
}

export function CarteProduit({ produit: p, retard = "" }) {
  const cat = p.categorie ? { libelle: p.categorie } : MO.get("categoriesProduit", p.categorieId);
  return (
    <article className={`card reveal ${retard}`}>
      <Link className="card__media" to={`/produit/${p.id}`}>
        <img loading="lazy" src={img(p.image, 720)} alt={p.titre} />
        {p.stock === 0 && <span className="card__tag card__tag--red">Épuisé</span>}
      </Link>
      <p className="meta">{cat ? cat.libelle : ""}</p>
      <Link className="card__title" to={`/produit/${p.id}`}>{p.titre}</Link>
      <div className="card__foot">
        <span>{p.createurArtisan}</span>
        <span className="card__price">{prixSec(p.prix)}</span>
      </div>
    </article>
  );
}

export function CarteArticle({ article: a, retard = "" }) {
  return (
    <article className={`card reveal ${retard}`}>
      <Link className="card__media card__media--wide" to={`/article/${a.id}`}>
        <img loading="lazy" src={img(a.image, 720)} alt={a.titre} />
      </Link>
      <p className="meta">{a.categorie} · {dateCourt(a.datePublication)}</p>
      <Link className="card__title" to={`/article/${a.id}`}>{a.titre}</Link>
      <p className="card__desc">{a.chapo}</p>
    </article>
  );
}

export function CarteOuvrage({ ouvrage: o, retard = "" }) {
  const c = MO.get("collections", o.collectionId) || {};
  const cat = MO.ref("categoriesAwal", c.categorie) || {};
  return (
    <article className={`card reveal ${retard}`}>
      <Link className="card__media card__media--tall" to={`/ouvrage/${o.id}`}>
        <img loading="lazy" src={img(o.couverture, 720)} alt={o.titre} />
      </Link>
      <span className={`pill pill--${cat.couleur || ""}`}>{cat.label}</span>
      <Link className="card__title" to={`/ouvrage/${o.id}`}>{o.titre}</Link>
      <p className="card__desc">{nomsAuteurs(o.auteurs)}</p>
      <div className="card__foot">
        <span>{c.titre || ""}</span>
        <span className="card__price">{prixSec(o.prix)}</span>
      </div>
    </article>
  );
}

export function CarteEvenement({ evenement: e, retard = "" }) {
  return (
    <article className={`card reveal ${retard}`}>
      <div className="card__media card__media--wide">
        <img loading="lazy" src={img(e.image, 720)} alt={e.titre} />
        <span className="card__tag">{e.type}</span>
      </div>
      <p className="meta">{dateCourt(e.debut)} · {heure(e.debut)}</p>
      <h3 className="card__title">{e.titre}</h3>
      <p className="card__desc">{e.description}</p>
      <div className="card__foot">
        <span>{e.lieu}</span>
        <span className="card__price">{prix(e.tarif)}</span>
      </div>
    </article>
  );
}

/* Ligne du centre de ressources : le niveau d'accès est visible avant le clic. */
export function LigneRessource({ ressource: r }) {
  const niveau = MO.ref("niveauxAcces", r.niveauAcces) || {};
  return (
    <article className="res reveal">
      <img className="res__thumb" loading="lazy" src={img(r.image, 720)} alt="" />
      <div>
        <p className="res__type">
          {MO.refLabel("typesRessource", r.typeId)}{r.duree ? ` · ${dureeSec(r.duree)}` : ""}
        </p>
        <Link className="res__title" to={`/ressource/${r.id}`}>{r.titre}</Link>
        <p className="res__desc">{r.description}</p>
        <div className="res__facets">
          {(r.themes || []).map((t) => <span className="meta" key={t}>{MO.refLabel("themes", t)}</span>)}
          {(r.langues || []).map((l) => <span className="meta" key={l}>{MO.refLabel("langues", l)}</span>)}
        </div>
      </div>
      <span className={`access access--${r.niveauAcces}`}>{niveau.label}</span>
    </article>
  );
}

/* Ligne d'agenda. `lien` la rend cliquable, sinon elle reste informative. */
export function LigneAgenda({ date, titre, sous, facettes, fin, lien }) {
  const Contenu = (
    <>
      <div className="agenda__date">
        {moisCourt(date)}<b>{jourNombre(date)}</b>{heure(date)}
      </div>
      <div>
        <div className="agenda__title">{titre}</div>
        {sous && <div className="agenda__sub">{sous}</div>}
        {facettes && <div className="res__facets">{facettes}</div>}
      </div>
      <div className="agenda__end">{fin}</div>
    </>
  );
  return lien
    ? <Link className="agenda__row reveal" to={lien}>{Contenu}</Link>
    : <div className="agenda__row reveal">{Contenu}</div>;
}

export function nomsAuteurs(ids) {
  return (ids || [])
    .map((i) => MO.get("personnes", i)?.nom)
    .filter(Boolean)
    .join(", ");
}

/* Date et heure d'une séance, forme courte. */
export { dateHeure };
