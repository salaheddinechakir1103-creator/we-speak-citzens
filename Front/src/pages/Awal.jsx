import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { FilAriane, TetePage, TeteSection, Faits } from "../components/ui.jsx";
import { CarteOuvrage } from "../components/cartes.jsx";

export default function Awal() {
  const collections = MO.useStore(() => MO.list("collections"));
  const ouvrages = MO.useStore(() => MO.list("ouvrages", { publiesSeulement: true }));
  const portee = useReveal([collections.length, ouvrages.length]);

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Ressources", href: "/ressources" }, { label: "Éditions AWAL" }
        ]} />
        <TetePage surtitre="Publier ce qui se dit" titre="Éditions AWAL"
                  lede="La maison d'édition de la Maison de l'Oralité. Un principe : ne jamais publier un récit sans donner accès à la voix qui le porte. Chaque ouvrage renvoie aux enregistrements du centre de ressources." />
      </div>

      <section className="section">
        <div className="wrap">
          <TeteSection surtitre="Les collections" titre="Quatre repères, quatre couleurs"
                       lede="Les pictogrammes sont dérivés de la première lettre en tifinagh de chaque catégorie. Les couleurs servent de repérage éditorial — elles ne colorent jamais les pages." />
          <div className="grid grid--4">
            {collections.map((c, i) => {
              const cat = MO.ref("categoriesAwal", c.categorie) || {};
              const n = MO.list("ouvrages", { publiesSeulement: true, where: { collectionId: c.id } }).length;
              return (
                <article className={`card reveal d${i % 4}`} key={c.id}>
                  <div className="card__media card__media--wide">
                    <img loading="lazy" src={img(c.image, 720)} alt={c.titre} />
                  </div>
                  <span className={`pill pill--${cat.couleur || ""}`}>
                    {cat.label}{" "}
                    <span aria-hidden="true" style={{ fontFamily: "var(--font-display)" }}>{cat.tifinagh}</span>
                  </span>
                  <h3 className="card__title">{c.titre}</h3>
                  <p className="card__desc">{c.ligneEditoriale}</p>
                  <div className="card__foot"><span>{n} titre{n > 1 ? "s" : ""}</span></div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Catalogue" titre="Les ouvrages"
                       lien="/boutique?cat=1" libelleLien="Acheter les livres" />
          <div className="grid grid--4">
            {ouvrages.map((o, i) => <CarteOuvrage key={o.id} ouvrage={o} retard={`d${i % 4}`} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="duo">
            <div className="duo__body reveal">
              <p className="eyebrow">Ligne éditoriale</p>
              <h2>Ce que nous publions, et comment</h2>
              <div className="prose" style={{ marginTop: "1.4rem", color: "var(--ink-2)" }}>
                <p>AWAL publie des récits collectés, des travaux de recherche, des albums pour la jeunesse et des monographies de savoir-faire. Les textes en amazighe sont publiés dans leur langue, accompagnés d'une traduction, jamais remplacés par elle.</p>
                <p>Chaque titre crédite la personne qui a transmis, celle qui a collecté, celle qui a traduit et celle qui a illustré. Le rôle appartient à l'ouvrage, pas à la personne : une même autrice peut être illustratrice ailleurs.</p>
              </div>
              <div style={{ marginTop: "2rem" }}>
                <Faits lignes={[
                  ["Rythme", "Trois à quatre titres par an"],
                  ["Langues", "Français, amazighe, arabe — selon les titres"],
                  ["Diffusion", "La Boutique MO, librairies partenaires, envoi postal"],
                  ["Manuscrits", "Les propositions sont examinées deux fois par an"]
                ]} />
              </div>
              <div style={{ marginTop: "2rem" }}>
                <Link className="btn btn--ghost" to="/contact">Proposer un projet éditorial</Link>
              </div>
            </div>
            <div className="duo__media reveal d1">
              <img loading="lazy" src={img("livresAnciens", 1200)} alt="Pile d'ouvrages anciens" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
