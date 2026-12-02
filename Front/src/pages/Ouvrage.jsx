import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { dateLong, prixSec } from "../lib/format.js";
import { FilAriane, TeteSection, Faits } from "../components/ui.jsx";
import { CarteOuvrage, nomsAuteurs } from "../components/cartes.jsx";

export default function Ouvrage() {
  const { id } = useParams();
  const o = MO.useStore(() =>
    MO.get("ouvrages", id) || MO.list("ouvrages", { publiesSeulement: true })[0]);
  const autres = MO.useStore(() =>
    o ? MO.list("ouvrages", { publiesSeulement: true }).filter((x) => x.id !== o.id).slice(0, 3) : []);
  const portee = useReveal([o?.id]);

  useEffect(() => {
    if (o) document.title = `${o.titre} — Éditions AWAL — Maison de l'Oralité`;
  }, [o]);

  if (!o) return null;
  const c = MO.get("collections", o.collectionId) || {};
  const cat = MO.ref("categoriesAwal", c.categorie) || {};

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Éditions AWAL", href: "/awal" }, { label: o.titre }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="detail" style={{ gridTemplateColumns: "420px 1fr" }}>
            <div>
              <img src={img(o.couverture, 1200)} alt={o.titre}
                   style={{ width: "100%", aspectRatio: "3/4", objectFit: "cover", background: "var(--paper-3)" }} />
            </div>
            <div>
              <span className={`pill pill--${cat.couleur || ""}`}>{cat.label}</span>
              <h1 style={{ fontSize: "var(--t-h1)", marginTop: "1rem" }}>{o.titre}</h1>
              <p className="lede" style={{ marginTop: ".7rem" }}>{nomsAuteurs(o.auteurs)}</p>

              <p className="prose" style={{ marginTop: "2rem", color: "var(--ink-2)" }}>{o.description}</p>

              {o.extrait && (
                <div style={{ marginTop: "2rem" }}>
                  <p className="eyebrow">Extrait</p>
                  <blockquote style={{
                    margin: 0, paddingInlineStart: "1.4rem", borderInlineStart: "2px solid var(--red)",
                    fontFamily: "var(--font-display)", fontSize: "1.3rem", lineHeight: 1.45
                  }}>
                    {o.extrait}
                  </blockquote>
                </div>
              )}

              <div style={{ margin: "2.5rem 0", display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
                {o.produitId ? (
                  <Link className="btn btn--red" to={`/produit/${o.produitId}`}>
                    Acheter — {prixSec(o.prix)}
                  </Link>
                ) : (
                  <span className="btn btn--ghost">Disponible à la boutique de la Maison</span>
                )}
                <Link className="btn btn--ghost" to="/ressources">Écouter les enregistrements liés</Link>
              </div>

              <Faits lignes={[
                ["Collection", c.titre],
                ["Langue", MO.refLabel("langues", o.langue)],
                ["Format", o.format],
                ["Pagination", `${o.pagination} pages`],
                ["Parution", dateLong(o.datePublication)],
                ["ISBN", o.isbn],
                ["Prix public", prixSec(o.prix)]
              ]} />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Aussi chez AWAL" titre="Autres titres"
                       lien="/awal" libelleLien="Tout le catalogue" />
          <div className="grid grid--3">
            {autres.map((x, i) => <CarteOuvrage key={x.id} ouvrage={x} retard={`d${i}`} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
