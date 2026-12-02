import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { boutique as api } from "../api/index.js";
import { useApi } from "../api/Session.jsx";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import { FilAriane, TeteSection, Faits, Galerie } from "../components/ui.jsx";
import { CarteProduit } from "../components/cartes.jsx";
import { Fleche, Moins, Plus, Panier } from "../components/Icones.jsx";
import { useToast } from "../components/Toast.jsx";

export default function Produit() {
  const { id } = useParams();
  const fiche = useApi(() => api.produit(id), [id]);
  const catalogue = useApi(() => api.produits({ taille: 8 }), []);
  const p = fiche.donnees;
  const autres = (catalogue.donnees?.donnees || []).filter((x) => x.id !== p?.id).slice(0, 4);
  const portee = useReveal([p?.id]);
  const toast = useToast();
  const [quantite, setQuantite] = useState(1);
  const dansLePanier = MO.useStore(() =>
    p ? (MO.panier().find((l) => String(l.produitId) === String(p.id))?.quantite || 0) : 0);

  /* Changer de fiche remet le compteur à un : la quantité appartient à la
     pièce qu'on regarde, pas à l'écran. */
  useEffect(() => { setQuantite(1); }, [p?.id]);

  useEffect(() => {
    if (p) document.title = `${p.titre} — La Boutique MO`;
  }, [p]);

  if (fiche.erreur) {
    return (
      <section className="section"><div className="wrap">
        <p className="erreur-bloc" role="alert">{fiche.erreur.message}</p>
        <p style={{ marginTop: "1.5rem" }}>
          <Link className="btn btn--ghost" to="/boutique">Retour au catalogue</Link>
        </p>
      </div></section>
    );
  }
  if (!p) return null;
  const cat = { libelle: p.categorie };
  const epuise = p.stock === 0;
  const reste = Math.max(0, (+p.stock || 0) - dansLePanier);

  function ajouter() {
    /* On passe la fiche venue de l'API, pas seulement son identifiant : le
       panier garde une copie de ce que le visiteur a vu. */
    const r = MO.ajouterAuPanier(p, quantite);
    if (!r.ok) {
      toast("Pièce épuisée", "Écrivez-nous : certaines pièces sont refaites à la demande par l'atelier.");
      return;
    }
    setQuantite(1);
    toast(
      r.plafonne ? "Quantité ajustée" : "Ajouté au panier",
      r.plafonne
        ? `Il ne reste que ${r.stock} exemplaire${r.stock > 1 ? "s" : ""} de « ${p.titre} » : c'est ce que contient votre panier.`
        : `« ${p.titre} » — ${r.quantite} au panier. Le stock n'est décompté qu'à la commande.`
    );
  }

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" },
          { label: "La Boutique MO", href: "/boutique" },
          { label: p.categorie || "Produit" }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="detail">
            <div>
              <img src={img(p.image, 1600)} alt={p.titre}
                   style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", background: "var(--paper-3)" }} />
              <div style={{ marginTop: ".75rem" }}>
                <Galerie cles={[p.image, ...(p.galerie || [])]} />
              </div>
              <p className="muted" style={{ marginTop: "1rem", fontSize: ".8rem" }}>
                Photographies de calibrage — Unsplash. Les visuels réels seront déposés depuis la
                médiathèque, avec leur crédit.
              </p>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Description</h2>
              <p className="prose lede">{p.description}</p>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Caractéristiques</h2>
              <Faits lignes={[
                ["Créateur / éditeur", p.createurArtisan || "—"],
                ["Matières", p.matieres || "—"],
                ["Dimensions", p.dimensions || "—"],
                ["Variantes", p.variantes || "—"],
                ["Livraison", p.modaliteLivraison]
              ]} />
              {p.ouvrageId && (
                <p style={{ marginTop: "1.5rem" }}>
                  <Link className="link" to={`/ouvrage/${p.ouvrageId}`}>
                    Voir la fiche éditoriale AWAL<Fleche />
                  </Link>
                </p>
              )}
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">{cat?.libelle}</p>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", lineHeight: 1.15, margin: ".3rem 0 .6rem" }}>
                  {p.titre}
                </p>
                <p className="panel__price">{prixSec(p.prix)}</p>
              </div>
              <div className="panel__body">
                <div className="panel__row">
                  <span>Disponibilité</span><span>{epuise ? "Épuisé" : `${p.stock} en stock`}</span>
                </div>
                <div className="panel__row"><span>Créateur</span><span>{p.createurArtisan}</span></div>
                <div className="panel__row" style={{ borderBottom: 0 }}>
                  <span>Livraison</span><span>{p.modaliteLivraison}</span>
                </div>
                {!epuise && (
                  <div className="qte qte--panneau" role="group" aria-label="Quantité">
                    <button type="button" aria-label="Retirer un exemplaire"
                            disabled={quantite <= 1}
                            onClick={() => setQuantite((q) => Math.max(1, q - 1))}><Moins /></button>
                    <span>{quantite}</span>
                    <button type="button" aria-label="Ajouter un exemplaire"
                            disabled={quantite >= reste}
                            onClick={() => setQuantite((q) => Math.min(reste, q + 1))}><Plus /></button>
                  </div>
                )}

                <button
                  className={"btn " + (epuise || reste === 0 ? "btn--ghost" : "btn--red")}
                  type="button"
                  disabled={epuise || reste === 0}
                  onClick={ajouter}
                >
                  <Panier />
                  {epuise ? "Épuisé" : reste === 0 ? "Tout le stock est dans votre panier" : "Ajouter au panier"}
                </button>

                {dansLePanier > 0 && (
                  <Link className="btn btn--ghost" to="/panier">
                    Voir le panier ({dansLePanier} de cette pièce)
                  </Link>
                )}
                {epuise && <Link className="btn btn--ghost" to="/contact">Nous écrire</Link>}

                <p className="panel__note">
                  {epuise
                    ? "Cette pièce est épuisée. Certaines sont refaites à la demande par l'atelier : écrivez-nous pour connaître le délai."
                    : "Rien n'est réservé tant que la commande n'est pas passée : le stock se décompte à la validation. Retrait à la Maison sans frais, ou expédition."}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="À la boutique" titre="Autres pièces"
                       lien="/boutique" libelleLien="Tout le catalogue" />
          <div className="grid grid--4">
            {autres.map((x, i) => <CarteProduit key={x.id} produit={x} retard={`d${i}`} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
