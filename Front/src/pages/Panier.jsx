import { Link, useNavigate } from "react-router-dom";
import * as MO from "../lib/store.js";
import { img } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import { useCascade, useReveal } from "../lib/anim.js";
import { FilAriane, TetePage } from "../components/ui.jsx";
import { Croix, Moins, Plus, Fleche } from "../components/Icones.jsx";
import { useToast } from "../components/Toast.jsx";

/* ============================================================================
   Panier
   ----------------------------------------------------------------------------
   Le panier vit dans le store, pas dans un état local : il survit au
   rechargement et se retrouve d'un onglet à l'autre. Les quantités sont
   bornées par le stock à l'écriture, dans `store.js` — cet écran ne fait que
   l'afficher, il ne rejoue pas la règle.
   ============================================================================ */

export default function Panier() {
  const t = MO.useStore(() => MO.totalPanier("retrait"));
  const portee = useReveal([t.lignes.length]);
  const liste = useCascade([t.lignes.length], ":scope > div");
  const toast = useToast();
  const navigue = useNavigate();

  if (!t.lignes.length) return <Vide />;

  function retirer(l) {
    MO.retirerDuPanier(l.produit.id);
    toast("Article retiré", `« ${l.produit.titre} » ne fait plus partie de votre panier.`);
  }

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" },
          { label: "La Boutique MO", href: "/boutique" },
          { label: "Panier" }
        ]} />
        <TetePage surtitre="Boutique" titre="Votre panier"
                  lede="Les pièces sont réservées au moment de la commande, pas avant : tant que vous n'avez pas validé, elles restent disponibles pour les autres." />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="detail">
            <div className="panier" ref={liste}>
              {t.lignes.map((l) => (
                <div className="panier__l" key={l.produit.id}>
                  <Link className="panier__media" to={`/produit/${l.produit.id}`}>
                    <img loading="lazy" src={img(l.produit.image, 720)} alt="" />
                  </Link>

                  <div className="panier__corps">
                    <Link className="panier__titre" to={`/produit/${l.produit.id}`}>
                      {l.produit.titre}
                    </Link>
                    <p className="panier__meta">
                      {l.produit.createurArtisan} · {prixSec(l.produit.prix)} l'unité
                    </p>
                    <p className="panier__meta">{l.produit.modaliteLivraison}</p>
                    {l.excedent && (
                      <p className="panier__alerte">
                        Il ne reste que {l.stock === 0 ? "aucun exemplaire" : `${l.stock} exemplaire${l.stock > 1 ? "s" : ""}`}.
                        Ajustez la quantité pour continuer.
                      </p>
                    )}
                  </div>

                  <div className="panier__fin">
                    <div className="qte" role="group" aria-label={`Quantité pour ${l.produit.titre}`}>
                      <button type="button" aria-label="Retirer un exemplaire"
                              onClick={() => MO.changerQuantite(l.produit.id, l.quantite - 1)}>
                        <Moins />
                      </button>
                      <span>{l.quantite}</span>
                      <button type="button" aria-label="Ajouter un exemplaire"
                              disabled={l.quantite >= l.stock}
                              onClick={() => MO.changerQuantite(l.produit.id, l.quantite + 1)}>
                        <Plus />
                      </button>
                    </div>
                    <p className="panier__total">{prixSec(l.total)}</p>
                    <button className="panier__retirer" type="button" onClick={() => retirer(l)}>
                      <Croix />Retirer
                    </button>
                  </div>
                </div>
              ))}

              <div className="panier__pied">
                <Link className="link" to="/boutique">Continuer les achats</Link>
                <button className="panier__vider" type="button"
                        onClick={() => { MO.viderPanier(); toast("Panier vidé", "Votre panier ne contient plus aucun article."); }}>
                  Vider le panier
                </button>
              </div>
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">Récapitulatif</p>
                <p className="panel__price">{prixSec(t.sousTotal)}</p>
              </div>
              <div className="panel__body">
                <div className="panel__row">
                  <span>Articles</span><span>{t.articles}</span>
                </div>
                <div className="panel__row">
                  <span>Sous-total</span><span>{prixSec(t.sousTotal)}</span>
                </div>
                <div className="panel__row" style={{ borderBottom: 0 }}>
                  <span>Remise</span>
                  <span>{t.expeditionPossible ? "Retrait ou expédition" : "Retrait sur place"}</span>
                </div>

                <button className="btn btn--red" type="button" disabled={t.excedent}
                        onClick={() => t.excedent
                          ? toast("Quantité indisponible", "Un article dépasse le stock restant.")
                          : navigue("/commander")}>
                  Passer la commande<Fleche />
                </button>

                <p className="panel__note">
                  Les frais d'expédition sont calculés à l'étape suivante, une fois le mode de
                  remise choisi. Le retrait à la Maison reste sans frais, aux horaires d'ouverture.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

function Vide() {
  return (
    <div>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" },
          { label: "La Boutique MO", href: "/boutique" },
          { label: "Panier" }
        ]} />
        <TetePage surtitre="Boutique" titre="Votre panier est vide"
                  lede="Les pièces de la boutique sont faites par des artisans de la vallée et par les Éditions AWAL. Chacune porte le nom de son atelier." />
      </div>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div style={{ display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
            <Link className="btn btn--red" to="/boutique">Voir le catalogue<Fleche /></Link>
            <Link className="btn btn--ghost" to="/awal">Les Éditions AWAL</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
