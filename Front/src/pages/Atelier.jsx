import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useAteliers, trouverAtelier } from "../lib/ateliersEnDirect.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { dateHeure, duree, prixSec } from "../lib/format.js";
import { FilAriane, Galerie, Faits, Vide } from "../components/ui.jsx";
import { LigneRessource } from "../components/cartes.jsx";

export default function Atelier() {
  const { id } = useParams();
  const { ateliers } = useAteliers();
  const a = trouverAtelier(ateliers, id) || ateliers[0];
  const portee = useReveal([a?.id]);

  useEffect(() => {
    if (a) document.title = `${a.titre} — Ateliers — Maison de l'Oralité`;
  }, [a]);

  if (!a) return null;
  const p = MO.get("personnes", a.intervenantId) || {};
  const liees = (a.ressourcesLiees || []).map((r) => MO.get("ressources", r)).filter(Boolean);

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Ateliers", href: "/ateliers" }, { label: a.titre }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="detail">
            <div>
              <p className="eyebrow">Atelier de transmission</p>
              <h1 style={{ fontSize: "var(--t-h1)" }}>{a.titre}</h1>
              <p className="lede" style={{ marginTop: "1rem" }}>{a.savoirFaire}</p>

              <div style={{ margin: "2.5rem 0", overflow: "hidden" }}>
                <img src={img(a.image, 1600)} alt={a.titre}
                     style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover" }} />
              </div>

              <h2 style={{ fontSize: "var(--t-h3)", marginBottom: ".8rem" }}>Ce que vous apprendrez</h2>
              <p className="prose" style={{ color: "var(--ink-2)" }}>{a.description}</p>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Qui transmet</h2>
              <div style={{
                display: "flex", gap: "1.5rem", alignItems: "flex-start",
                border: "1px solid var(--rule)", padding: "1.5rem"
              }}>
                {p.photo && (
                  <img src={img(p.photo, 720)} alt={p.nom}
                       style={{ width: 104, height: 104, objectFit: "cover", flex: "none", background: "var(--paper-3)" }} />
                )}
                <div>
                  <p style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>{p.nom || "À confirmer"}</p>
                  <p className="meta">{p.role}</p>
                  <p style={{ marginTop: ".7rem", color: "var(--ink-2)", fontSize: ".95rem" }}>{p.bio}</p>
                </div>
              </div>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>À savoir avant de venir</h2>
              <Faits lignes={[
                ["Durée", duree(a.duree)],
                ["Public", a.publicVise],
                ["Capacité", `${a.capacite} personnes`],
                ["Langues", (a.langues || []).map((l) => MO.refLabel("langues", l)).join(", ")],
                ["Matériel", a.materielInclus ? "Inclus dans le tarif" : "Non inclus"],
                ["Lieu", "Salle d'atelier de la Maison, sauf mention contraire"],
                ["Repas", "La Table des ateliers est proposée à 90 MAD, à réserver en même temps"]
              ]} />

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Images de l'atelier</h2>
              <Galerie cles={a.galerie} />

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Dans le centre de ressources</h2>
              <p className="muted" style={{ marginBottom: "1rem", fontSize: ".92rem" }}>
                Les gestes enseignés ici sont documentés dans les fonds de la Maison.
              </p>
              {liees.length === 0
                ? <Vide>Aucune ressource rattachée pour l'instant.</Vide>
                : liees.map((r) => <LigneRessource key={r.id} ressource={r} />)}
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">Tarif par personne</p>
                <p className="panel__price">{prixSec(a.tarif)}</p>
                <p className="meta">Matériel compris</p>
              </div>
              <div className="panel__body">
                <div>
                  <p className="meta" style={{ marginBottom: ".6rem" }}>Séances</p>
                  {(a.seances || []).map((s) => (
                    <div className="panel__row" key={s.id}>
                      <span>{s.dateHeure ? dateHeure(s.dateHeure) : "Sur demande"}</span>
                      <span>{s.placesRestantes ? `${s.placesRestantes} places` : "Complet"}</span>
                    </div>
                  ))}
                </div>

                <Link className="btn btn--red" to={`/reserver?atelier=${a.id}`}>
                  Réserver et payer en ligne
                </Link>
                <p className="panel__note">
                  Paiement par carte, place bloquée immédiatement.
                  Annulation sans frais jusqu'à 7 jours avant la séance.
                </p>

                <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1rem" }}>
                  <p className="meta" style={{ marginBottom: ".5rem" }}>Vous réservez pour un groupe ?</p>
                  <p style={{ fontSize: ".85rem", color: "var(--ink-3)", lineHeight: 1.55, marginBottom: ".8rem" }}>
                    Agences, hôtels, écoles, entreprises : réservez depuis votre espace, au tarif de votre
                    contrat. Aucun paiement sur le site — vous êtes facturé.
                  </p>
                  <Link className="btn btn--ghost btn--sm" to="/espace-partenaire">Espace partenaires</Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
