import { useCallback, useEffect, useState } from "react";
import { boutiqueAdmin } from "../api/index.js";
import I from "./icones.jsx";
import { img } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import { useToast } from "../components/Toast.jsx";

/* ============================================================================
   Produits de la boutique — lus et modifiés sur l'API.

   Le prix, le stock et la publication se changent directement dans la ligne :
   ce que l'équipe enregistre ici est ce que le site public affiche.
   ========================================================================== */
export default function ProduitsEnDirect() {
  const toast = useToast();
  const [lignes, setLignes] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [q, setQ] = useState("");
  const [edition, setEdition] = useState({});   // id → { price, stock }

  const charger = useCallback(() => {
    boutiqueAdmin.produits()
      .then((d) => { setLignes(d); setErreur(null); setEdition({}); })
      .catch((e) => setErreur(e.message));
  }, []);

  useEffect(() => { charger(); }, [charger]);

  async function enregistrer(p, changement) {
    try {
      await boutiqueAdmin.enregistrer({ ...p, ...changement });
      toast("Produit enregistré", p.title);
      charger();
    } catch (e) {
      toast("Enregistrement impossible", e.message);
    }
  }

  function saisir(p, champ, valeur) {
    setEdition((e) => ({ ...e, [p.id]: { price: p.price, stock: p.stock, ...e[p.id], [champ]: valeur } }));
  }

  let rows = lignes || [];
  const t = q.trim().toLowerCase();
  if (t) rows = rows.filter((p) => [p.title, p.maker, p.categoryName].some((v) => String(v || "").toLowerCase().includes(t)));

  return (
    <div className="card2">
      <div className="toolbar">
        <div className="search">
          <I.search />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit, un artisan" />
        </div>
        <div className="toolbar__end">
          <span className="count">{rows.length} produit{rows.length > 1 ? "s" : ""} · base de données</span>
          <button className="b" type="button" onClick={charger}>Actualiser</button>
        </div>
      </div>

      <div className="tablewrap">
        {erreur ? (
          <div className="empty2"><h3>Impossible de charger les produits</h3><p>{erreur}</p></div>
        ) : !lignes ? (
          <div className="empty2"><h3>Chargement…</h3></div>
        ) : (
          <table className="t">
            <thead>
              <tr><th /><th>Produit</th><th>Catégorie</th><th>Prix (MAD)</th><th>Stock</th><th>Publication</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const e = edition[p.id];
                const modifie = e && (Number(e.price) !== p.price || Number(e.stock) !== p.stock);
                return (
                  <tr key={p.id}>
                    <td><img className="t__thumb" loading="lazy" src={img(p.imageKey, 720)} alt="" /></td>
                    <td><span className="t__title">{p.title}</span><span className="t__sub">{p.maker}</span></td>
                    <td>{p.categoryName}</td>
                    <td>
                      <input type="number" min="1" step="1" style={{ width: "6rem" }} aria-label={`Prix de ${p.title}`}
                             value={e?.price ?? p.price} onChange={(ev) => saisir(p, "price", ev.target.value)} />
                    </td>
                    <td>
                      <input type="number" min="0" step="1" style={{ width: "5rem" }} aria-label={`Stock de ${p.title}`}
                             value={e?.stock ?? p.stock} onChange={(ev) => saisir(p, "stock", ev.target.value)} />
                      {p.stock === 0 && <span className="t__sub">Épuisé</span>}
                    </td>
                    <td>
                      {p.isPublished
                        ? <span className="tag tag--ok">Publié</span>
                        : <span className="tag tag--flat">Brouillon</span>}
                    </td>
                    <td>
                      <div className="t__actions">
                        {modifie && (
                          <button className="b b--sm" type="button"
                                  onClick={() => enregistrer(p, { price: Number(e.price), stock: Number(e.stock) })}>
                            Enregistrer
                          </button>
                        )}
                        <button className="b b--sm b--ghost" type="button"
                                onClick={() => enregistrer(p, { isPublished: !p.isPublished })}>
                          {p.isPublished ? "Dépublier" : "Publier"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {lignes && <p className="t__sub" style={{ padding: ".8rem 1rem" }}>Valeur du stock : {prixSec(rows.reduce((a, p) => a + p.price * p.stock, 0))}</p>}
    </div>
  );
}
