import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { dateLong } from "../lib/format.js";
import { FilAriane, TeteSection, Ecoute } from "../components/ui.jsx";
import { CarteArticle } from "../components/cartes.jsx";

export default function Article() {
  const { id } = useParams();
  const a = MO.useStore(() =>
    MO.get("articles", id) ||
    MO.list("articles", { publiesSeulement: true, sort: "datePublication", dir: "desc" })[0]);
  const autres = MO.useStore(() =>
    a ? MO.list("articles", { publiesSeulement: true, sort: "datePublication", dir: "desc" })
      .filter((x) => x.id !== a.id).slice(0, 3) : []);
  const portee = useReveal([a?.id]);

  useEffect(() => {
    if (a) document.title = `${a.titre} — Actualités — Maison de l'Oralité`;
  }, [a]);

  if (!a) return null;
  const auteur = MO.get("personnes", a.auteurId);

  return (
    <div ref={portee}>
      <div className="wrap-narrow">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Actualités", href: "/actualites" }, { label: a.categorie }
        ]} />
        <header className="reveal" style={{ paddingBottom: "2rem" }}>
          <p className="eyebrow">{a.categorie}</p>
          <h1 style={{ fontSize: "var(--t-h1)" }}>{a.titre}</h1>
          <p className="lede" style={{ marginTop: "1rem" }}>{a.chapo}</p>
          <p className="meta" style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--rule)" }}>
            Par {auteur?.nom || "Équipe MO"} · {dateLong(a.datePublication)}
          </p>
        </header>
      </div>

      <div className="wrap" style={{ marginBottom: "3rem" }}>
        <img src={img(a.image, 1600)} alt={a.titre}
             style={{ width: "100%", aspectRatio: "21/9", objectFit: "cover", background: "var(--paper-3)" }} />
      </div>

      <div className="wrap-narrow">
        <div className="prose" style={{ fontSize: "1.08rem", color: "var(--ink-2)" }}>
          {String(a.contenu || "").split("\n\n").map((par, i) => <p key={i}>{par}</p>)}
        </div>

        <div style={{ marginTop: "3rem" }}>
          <Ecoute titre="Extrait sonore lié à cet article"
                  note={<>2 min 04<br />Centre de ressources</>} />
        </div>

        <p style={{ marginTop: "2.5rem" }}>
          <Link className="link" to="/actualites">Retour aux actualités</Link>
        </p>
      </div>

      <section className="section section--paper2" style={{ marginTop: "4rem" }}>
        <div className="wrap">
          <TeteSection surtitre="À lire aussi" titre="Autres articles" />
          <div className="grid grid--3">
            {autres.map((x, i) => <CarteArticle key={x.id} article={x} retard={`d${i}`} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
