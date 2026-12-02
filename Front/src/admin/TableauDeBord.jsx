import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { graphiques, session, HOO } from "../api/index.js";
import * as MO from "../lib/store.js";
import I from "./icones.jsx";
import { BarresGroupees, Courbe, Anneau } from "./Graphiques.jsx";
import { useBarres, useCascade, useCompteur } from "../lib/anim.js";
import { dateHeure, nombre, prixSec } from "../lib/format.js";

export default function TableauDeBord() {
  const stats = MO.useStore(() => MO.raw().statistiques);

  /* Module 4 : connecté à HouseOfOrality, le graphique des recettes est
     calculé par le serveur à partir des réservations réelles. */
  const [recettes, setRecettes] = useState(null);
  useEffect(() => {
    if (session()?.source !== HOO) return;
    graphiques.lire("revenue", { months: 7 }).then(setRecettes).catch(() => setRecettes(null));
  }, []);
  const resas = MO.useStore(() => MO.list("reservations"));
  const factures = MO.useStore(() => MO.list("factures"));
  const demandes = MO.useStore(() => MO.list("demandes"));
  const partenaires = MO.useStore(() => MO.list("partenaires"));
  const journal = MO.useStore(() => MO.list("journal", { sort: "date", dir: "desc", limit: 8 }));

  const aValider = resas.filter((r) => r.statut === "en_attente");
  const enRetard = factures.filter((f) => f.statut === "retard");
  const aFacturer = resas.filter((r) => r.statutPaiement === "a_facturer");
  const aTraiter = demandes.filter((d) => d.statut === "recue");

  const recClient = resas
    .filter((r) => r.typeClient === "client" && r.statutPaiement === "paye")
    .reduce((a, r) => a + (+r.montantNet || 0), 0);
  const recPart = resas
    .filter((r) => r.typeClient === "partenaire" && r.statut !== "annulee")
    .reduce((a, r) => a + (+r.montantNet || 0), 0);

  const actifs = partenaires.filter((p) => p.statut === "actif");
  const tendus = actifs.filter((p) => {
    const q = MO.quota(p.id);
    return q && q.annuel && q.pourcentage >= 80;
  });

  const stockBas = MO.list("produits").filter((p) => p.stock <= 5);
  const aPreparer = MO.list("commandes").filter((c) => c.statut === "a_preparer");
  const sansDroits = MO.list("medias").filter((m) => m.statutDiffusion !== "diffusable");
  const brouillons = ["expositions", "evenements", "ateliers", "ressources", "articles", "produits"]
    .reduce((a, k) => a + MO.list(k).filter((r) => r.statutPublication === "brouillon").length, 0);

  const portee = useBarres([stats?.pages?.length, actifs.length]);
  const seances = MO.prochainesSeances(5);

  return (
    <div ref={portee}>
      <div className="kpis">
        <Kpi ton="ok" cle="Encaissé en ligne" valeur={recClient} format={prixSec}
             detail="Particuliers, payé par carte" />
        <Kpi ton="info" cle="À facturer aux partenaires" valeur={recPart} format={prixSec}
             detail={`${aFacturer.length} réservation${aFacturer.length > 1 ? "s" : ""} en attente de facture`} />
        <Kpi cle="Réservations à valider" valeur={aValider.length}
             detail={aValider.length ? "quota dépassé ou date à convenir" : "Rien à arbitrer"} />
        <Kpi ton="warn" cle="Factures en retard" valeur={enRetard.length}
             detail={enRetard.length
               ? `${prixSec(enRetard.reduce((a, f) => a + f.montantTTC, 0))} à recouvrer`
               : "Aucun impayé"} />
      </div>

      <div className="cols cols--2-1" style={{ marginBottom: "1rem" }}>
        <div className="card2">
          <div className="card2__head">
            <h2>Recettes des ateliers par public</h2>
            <span className="count">7 derniers mois · MAD{recettes ? " · base de données" : ""}</span>
          </div>
          <div className="card2__body"><BarresGroupees donnees={recettes || stats?.recettes} /></div>
        </div>

        <div className="card2">
          <div className="card2__head">
            <h2>Quotas partenaires</h2>
            <Link className="b b--sm" to="/admin/partenaires">Gérer</Link>
          </div>
          <div className="card2__body">
            <div className="hbars">
              {actifs.filter((p) => p.quotaAnnuel).map((p) => {
                const q = MO.quota(p.id);
                const couleur = q.epuise ? "var(--stop)" : q.pourcentage > 80 ? "var(--warn)" : "var(--ok)";
                return (
                  <div key={p.id}>
                    <div className="hbar__top">
                      <span>{p.enseigne.split(" — ")[0]}</span>
                      <span className="mono">{q.pourcentage}%</span>
                    </div>
                    <div className="hbar__track">
                      <div className="hbar__fill" data-barre
                           style={{ width: `${q.pourcentage}%`, background: couleur, animation: "none" }} />
                    </div>
                  </div>
                );
              })}
            </div>
            {tendus.length > 0 && (
              <p style={{ marginTop: "1rem", fontSize: ".8rem", color: "var(--warn)" }}>
                {tendus.length} partenaire(s) au-delà de 80 % de leur quota.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="cols cols--2-1" style={{ marginBottom: "1rem" }}>
        <div className="card2">
          <div className="card2__head">
            <h2>Réservations récentes</h2>
            <Link className="b b--sm" to="/admin/reservations">Tout voir</Link>
          </div>
          <div className="tablewrap"><MiniResas rows={resas.slice(0, 7)} /></div>
        </div>
        <div className="card2">
          <div className="card2__head"><h2>Provenance</h2></div>
          <div className="card2__body"><Anneau items={stats?.origine} /></div>
        </div>
      </div>

      <div className="cols cols--2-1" style={{ marginBottom: "1rem" }}>
        <div className="card2">
          <div className="card2__head">
            <h2>Fréquentation et demandes</h2><span className="count">7 derniers mois</span>
          </div>
          <div className="card2__body"><Courbe donnees={stats?.frequentation} /></div>
        </div>
        <div className="card2">
          <div className="card2__head"><h2>Pages les plus consultées</h2></div>
          <div className="card2__body">
            <div className="hbars">
              {(stats?.pages || []).map((p) => {
                const max = stats.pages[0].value;
                return (
                  <div key={p.label}>
                    <div className="hbar__top">
                      <span>{p.label}</span><span className="mono">{nombre(p.value)}</span>
                    </div>
                    <div className="hbar__track">
                      <div className="hbar__fill" data-barre
                           style={{ width: `${Math.round((p.value / max) * 100)}%`, animation: "none" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="cols cols--2-1">
        <div className="card2">
          <div className="card2__head">
            <h2>Prochaines séances d'atelier</h2>
            <Link className="b b--sm" to="/admin/ateliers">Gérer les ateliers</Link>
          </div>
          <div className="tablewrap">
            {seances.length === 0
              ? <div className="empty2"><p>Aucune séance programmée.</p></div>
              : (
                <table className="t"><tbody>
                  {seances.map(({ atelier, seance }) => {
                    const plein = seance.placesRestantes === 0;
                    return (
                      <tr key={seance.id}>
                        <td>
                          <span className="t__title">{atelier.titre}</span>
                          <span className="t__sub">{atelier.savoirFaire}</span>
                        </td>
                        <td className="t__num">{dateHeure(seance.dateHeure)}</td>
                        <td>
                          <span className={`tag tag--${plein ? "stop" : "ok"}`}>
                            {plein ? "Complet" : `${seance.placesRestantes} / ${atelier.capacite}`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody></table>
              )}
          </div>
        </div>

        <div>
          <div className="card2" style={{ marginBottom: "1rem" }}>
            <div className="card2__head"><h2>Actions rapides</h2></div>
            <div className="card2__body">
              <div className="quick">
                <Raccourci to="/admin/reservations" icone={<I.ticket />} l="Saisir une réservation" />
                <Raccourci to="/admin/partenaires" icone={<I.handshake />} l="Ajouter un partenaire" />
                <Raccourci to="/admin/factures" icone={<I.invoice />} l="Émettre une facture" />
                <Raccourci to="/admin/articles" icone={<I.news />} l="Publier une actualité" />
                <Raccourci to="/admin/evenements" icone={<I.event />} l="Ajouter un événement" />
                <Raccourci to="/admin/ressources" icone={<I.res />} l="Ajouter une ressource" />
              </div>
            </div>
          </div>

          <div className="card2">
            <div className="card2__head"><h2>Points de vigilance</h2></div>
            <div className="card2__body">
              <ul className="feed">
                <Vigilance n={aValider.length} texte="réservation(s) à valider" to="/admin/reservations" />
                <Vigilance n={enRetard.length} texte="facture(s) en retard de règlement" to="/admin/factures" />
                <Vigilance n={partenaires.filter((p) => p.statut === "candidature").length}
                           texte="candidature(s) de partenaire à instruire" to="/admin/partenaires" />
                <Vigilance n={tendus.length} texte="partenaire(s) proche(s) de leur quota" to="/admin/partenaires" />
                <Vigilance n={aTraiter.length} texte="message(s) non traité(s)" to="/admin/demandes" />
                <Vigilance n={aPreparer.length} texte="commande(s) boutique à préparer" to="/admin/commandes" />
                <Vigilance n={stockBas.length} texte="produit(s) en stock faible ou épuisé" to="/admin/produits" />
                <Vigilance n={sansDroits.length} texte="média(s) dont la diffusion est restreinte" to="/admin/medias" />
                <Vigilance n={MO.list("personnes").filter((p) => !p.accordDiffusion).length}
                           texte="personne(s) sans accord de diffusion signé" to="/admin/personnes" />
                <Vigilance n={brouillons} texte="contenu(s) en brouillon" to="/admin/articles" />
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="card2" style={{ marginTop: "1rem" }}>
        <div className="card2__head">
          <h2>Journal des opérations</h2><span className="count">Qui a changé quoi</span>
        </div>
        <div className="card2__body">
          <ul className="feed">
            {journal.map((j) => (
              <li key={j.id}>
                <span className="feed__dot" />
                <span><strong>{j.utilisateur}</strong> {j.action} <em>{j.cible}</em></span>
                <span className="feed__t">{dateHeure(j.date)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* Un indicateur dont le chiffre se compte à l'affichage. */
function Kpi({ ton, cle, valeur, detail, format }) {
  const ref = useCompteur(valeur, format ? { format } : undefined);
  return (
    <div className={"kpi" + (ton ? ` kpi--${ton}` : "")}>
      <p className="kpi__k">{cle}</p>
      <p className="kpi__v" ref={ref}>0</p>
      <p className="kpi__d">{detail}</p>
    </div>
  );
}

function Raccourci({ to, icone, l }) {
  return <Link to={to}>{icone}{l}</Link>;
}

function Vigilance({ n, texte, to }) {
  if (!n) return null;
  return (
    <li>
      <span className="feed__dot" style={{ background: "var(--warn)" }} />
      <Link to={to}>{n} {texte}</Link>
    </li>
  );
}

function MiniResas({ rows }) {
  const portee = useCascade([rows.length], "tbody tr");
  if (!rows.length) return <div className="empty2"><p>Aucune réservation.</p></div>;
  return (
    <table className="t" ref={portee}>
      <tbody>
        {rows.map((r) => {
          const a = MO.get("ateliers", r.atelierId) || {};
          const sp = MO.ref("statutsPaiement", r.statutPaiement) || {};
          const qui = r.typeClient === "partenaire"
            ? (MO.get("partenaires", r.partenaireId)?.enseigne || r.nom)
            : r.nom;
          return (
            <tr key={r.id}>
              <td>
                <span className="t__title">{a.titre || "—"}</span>
                <span className="t__sub">{qui} · {r.participants} pers.</span>
              </td>
              <td>
                {r.typeClient === "partenaire"
                  ? <span className="tag tag--info">Partenaire</span>
                  : <span className="tag tag--flat">Particulier</span>}
              </td>
              <td className="t__num">{prixSec(r.montantNet)}</td>
              <td><span className={`tag tag--${sp.ton || ""}`}>{sp.label || "—"}</span></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
