import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { dateLong } from "../lib/format.js";
import { FilAriane, TetePage, TeteSection } from "../components/ui.jsx";
import { CarteArticle } from "../components/cartes.jsx";
import { Fleche } from "../components/Icones.jsx";

export default function Actualites() {
  const rows = MO.useStore(() =>
    MO.list("articles", { publiesSeulement: true, sort: "datePublication", dir: "desc" }));
  const portee = useReveal([rows.length]);
  const une = rows[0];

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Actualités" }]} />
        <TetePage surtitre="Le journal de la Maison" titre="Actualités"
                  lede="Récits de terrain, portraits, annonces, coulisses. Ce que nous collectons, et ce que nous n'avons pas pu collecter." />
      </div>

      {une && (
        <section className="section">
          <div className="wrap">
            <Link className="duo duo--reverse" to={`/article/${une.id}`}>
              <div className="duo__media duo__media--wide reveal">
                <img src={img(une.image, 1600)} alt={une.titre} />
              </div>
              <div className="duo__body reveal d1">
                <p className="eyebrow">{une.categorie}</p>
                <h2>{une.titre}</h2>
                <p className="meta" style={{ margin: ".6rem 0 1rem" }}>{dateLong(une.datePublication)}</p>
                <p className="lede">{une.chapo}</p>
                <p style={{ marginTop: "1.6rem" }}>
                  <span className="link">Lire l'article<Fleche /></span>
                </p>
              </div>
            </Link>
          </div>
        </section>
      )}

      <section className="section section--paper2" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ paddingTop: "clamp(3.5rem,8vw,7rem)" }}>
          <TeteSection surtitre="Plus récent" titre="Tous les articles" />
          <div className="grid grid--3">
            {rows.slice(1).map((a, i) => <CarteArticle key={a.id} article={a} retard={`d${i % 4}`} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
