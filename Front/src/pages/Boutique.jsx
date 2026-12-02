import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { boutique as api } from "../api/index.js";
import { useApi } from "../api/Session.jsx";
import { useCascade, useReveal } from "../lib/anim.js";
import { FilAriane, TetePage } from "../components/ui.jsx";
import { CarteProduit } from "../components/cartes.jsx";

export default function Boutique() {
  const [params] = useSearchParams();
  const [cat, setCat] = useState(params.get("cat") || "");
  const [q, setQ] = useState("");
  const [tri, setTri] = useState("titre");

  /* Recherche, filtre et tri sont faits par le serveur : c'est lui qui a le
     catalogue, et lui seul sait ce qui est publié. */
  const categories = useApi(() => api.categories(), []);
  const page = useApi(
    () => api.produits({ categorie: cat || undefined, q: q || undefined, tri, taille: 100 }),
    [cat, q, tri]);

  const rows = page.donnees?.donnees || [];

  const portee = useReveal([]);
  const grille = useCascade([rows.length, cat, q, tri], ":scope > article");

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "La Boutique MO" }]} />
        <TetePage surtitre="Acheter" titre="La Boutique MO"
                  lede="Le prolongement numérique de la boutique de la Maison. Chaque pièce nomme l'artisan, l'atelier ou l'éditeur qui l'a faite." />
      </div>

      <section className="section section--tight">
        <div className="wrap">
          <div className="filters">
            <div className="field field--grow">
              <label htmlFor="f-q">Rechercher</label>
              <input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)}
                     placeholder="Titre, artisan, matière…" />
            </div>
            <div className="field">
              <label htmlFor="f-tri">Trier par</label>
              <select id="f-tri" value={tri} onChange={(e) => setTri(e.target.value)}>
                <option value="titre">Titre</option>
                <option value="prix">Prix croissant</option>
                <option value="prixDesc">Prix décroissant</option>
              </select>
            </div>
          </div>

          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            gap: "1rem", flexWrap: "wrap", paddingBlock: "1.2rem"
          }}>
            <div className="chips">
              <button className="chip" type="button" aria-pressed={!cat} onClick={() => setCat("")}>Tout</button>
              {(categories.donnees || []).map((c) => (
                <button className="chip" key={c.id} type="button"
                        aria-pressed={String(cat) === String(c.id)}
                        onClick={() => setCat(String(c.id))}>{c.libelle}</button>
              ))}
            </div>
            <p className="results-count">
              {page.donnees?.total ?? rows.length} produit{(page.donnees?.total ?? 0) > 1 ? "s" : ""}
            </p>
          </div>

          <div className="grid grid--4" ref={grille}>
            {page.erreur
              ? <p className="erreur-bloc" role="alert">{page.erreur.message}</p>
              : page.charge && rows.length === 0
                ? <p className="empty">Chargement du catalogue…</p>
                : rows.length === 0
                  ? <p className="empty">Aucun produit dans cette catégorie.</p>
                  : rows.map((p) => <CarteProduit key={p.id} produit={p} />)}
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <div className="grid grid--3">
            <Bloc surtitre="Commander" titre="Retrait sur place ou expédition"
                  texte="Ajoutez les pièces à votre panier depuis leur fiche. Le retrait à la Maison est sans frais et se règle à l'accueil ; l'expédition se règle en ligne. Le stock n'est décompté qu'à la commande." />
            <Bloc surtitre="Artisans" titre="Les pièces ne sont pas anonymes" retard="d1"
                  texte="Chaque objet porte le nom de son atelier et ses matières. Les variations de cuisson ou de teinture font partie de l'objet, pas de ses défauts." />
            <Bloc surtitre="Livraison" titre="Chaque pièce a son emballage" retard="d2"
                  texte="Les céramiques partent en emballage renforcé, les bijoux en envoi assuré. Une pièce marquée « retrait sur place uniquement » impose le retrait à toute la commande : on ne coupe pas un panier en deux." />
          </div>
        </div>
      </section>
    </div>
  );
}

function Bloc({ surtitre, titre, texte, retard = "" }) {
  return (
    <div className={`reveal ${retard}`}>
      <p className="eyebrow">{surtitre}</p>
      <h3 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>{titre}</h3>
      <p className="muted" style={{ fontSize: ".94rem" }}>{texte}</p>
    </div>
  );
}
