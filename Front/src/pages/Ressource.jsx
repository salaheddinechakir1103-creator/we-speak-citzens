import { useEffect } from "react";
import { useParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { dateLong, dureeSec } from "../lib/format.js";
import { FilAriane, Ecoute, Faits, MentionDonnees, Vide } from "../components/ui.jsx";
import { LigneRessource } from "../components/cartes.jsx";
import { Fichier } from "../components/Icones.jsx";
import { useDemande, valeursFormulaire } from "../lib/demande.js";

const SONORES = ["audio", "chant", "entretien", "temoignage", "poesie", "musique"];

export default function Ressource() {
  const { id } = useParams();
  const r = MO.useStore(() =>
    MO.get("ressources", id) || MO.list("ressources", { publiesSeulement: true })[0]);
  const proches = MO.useStore(() =>
    r ? MO.list("ressources", { publiesSeulement: true })
      .filter((x) => x.id !== r.id && (x.themes || []).some((t) => (r.themes || []).includes(t)))
      .slice(0, 3) : []);
  const portee = useReveal([r?.id]);
  const envoyer = useDemande();

  useEffect(() => {
    if (r) document.title = `${r.titre} — Centre de ressources — Maison de l'Oralité`;
  }, [r]);

  if (!r) return null;
  const niveau = MO.ref("niveauxAcces", r.niveauAcces) || {};
  const sonore = SONORES.includes(r.typeId);

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" },
          { label: "Centre de ressources", href: "/ressources" },
          { label: MO.refLabel("typesRessource", r.typeId) }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="detail">
            <div>
              <p className="eyebrow">{MO.refLabel("typesRessource", r.typeId)}</p>
              <h1 style={{ fontSize: "var(--t-h1)" }}>{r.titre}</h1>

              <div style={{ margin: "2rem 0", overflow: "hidden" }}>
                <img src={img(r.image, 1600)} alt=""
                     style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover" }} />
              </div>

              {sonore && (
                <Ecoute titre="Écouter l'enregistrement" note={dureeSec(r.duree)} />
              )}

              <h2 style={{ fontSize: "var(--t-h3)", margin: "2.5rem 0 .8rem" }}>Description</h2>
              <p className="prose lede">{r.description}</p>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Fiche documentaire</h2>
              <Faits lignes={[
                ["Type", MO.refLabel("typesRessource", r.typeId)],
                ["Durée", r.duree ? dureeSec(r.duree) : "—"],
                ["Fichier", r.fichier
                  ? <span style={{ display: "inline-flex", alignItems: "center", gap: ".45rem" }}>
                      <Fichier style={{ width: 14, height: 14, color: "var(--red)" }} />
                      <span className="mono" style={{ fontSize: ".85rem" }}>{r.fichier}</span>
                      {r.fichierPoids && <span className="muted" style={{ fontSize: ".82rem" }}>· {r.fichierPoids}</span>}
                    </span>
                  : "Non numérisé"],
                ["Auteur", r.auteur || "—"],
                ["Collecteur", r.collecteur || "—"],
                ["Photographe", r.photographe || "—"],
                ["Personne enregistrée", r.personneEnregistree || "—"],
                ["Date de collecte", dateLong(r.dateCollecte) || "—"],
                ["Lieu de collecte", r.lieuCollecte || "—"],
                ["Territoire", MO.ref("territoires", r.territoireId)?.label || "—"],
                ["Langues", (r.langues || []).map((l) => MO.refLabel("langues", l)).join(", ")],
                ["Thèmes", (r.themes || []).map((t) => MO.refLabel("themes", t)).join(" · ")],
                ["Mots-clés", r.motsCles || "—"],
                ["Droits", r.droits],
                ["Crédit", r.credit],
                ["Conditions d'accès", r.conditionsAcces]
              ]} />
              <p className="muted" style={{ marginTop: "1rem", fontSize: ".82rem" }}>
                Les champs vides restent affichés : une fiche documentaire doit montrer ce qui n'est pas
                renseigné autant que ce qui l'est.
              </p>

              <h2 style={{ fontSize: "var(--t-h3)", margin: "3rem 0 1rem" }}>Dans les mêmes thèmes</h2>
              {proches.length === 0
                ? <Vide>Aucune ressource proche.</Vide>
                : proches.map((x) => <LigneRessource key={x.id} ressource={x} />)}
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">Niveau d'accès</p>
                <p className="panel__price" style={{ fontSize: "1.35rem", marginTop: ".3rem" }}>
                  {niveau.label}
                </p>
              </div>
              <div className="panel__body">
                <span className={`access access--${r.niveauAcces}`} style={{ alignSelf: "flex-start" }}>
                  {niveau.label}
                </span>
                <p className="panel__note">{niveau.note}</p>

                <form className="form" onSubmit={(e) => {
                  e.preventDefault();
                  envoyer({ ...valeursFormulaire(e.currentTarget), objet: "ressource", cible: r.titre });
                  e.currentTarget.reset();
                }}>
                  <div className="field"><label htmlFor="r-nom">Nom</label><input id="r-nom" name="nom" required /></div>
                  <div className="field"><label htmlFor="r-mail">E-mail</label><input id="r-mail" name="email" type="email" required /></div>
                  <div className="field">
                    <label htmlFor="r-msg">Motif de la demande</label>
                    <textarea id="r-msg" name="message" rows="4" placeholder="Cadre du travail, usage envisagé" />
                  </div>
                  <button className="btn btn--red" type="submit">Demander l'accès</button>
                  <MentionDonnees>
                    Vos données servent uniquement à instruire cette demande. Elles ne sont
                    ni partagées ni vendues (loi 09-08).
                  </MentionDonnees>
                </form>

                <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1rem" }}>
                  <p className="meta" style={{ marginBottom: ".4rem" }}>Citer cette ressource</p>
                  <p style={{ fontSize: ".82rem", color: "var(--ink-3)" }}>
                    Maison de l'Oralité, {r.titre}, {r.credit}.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
