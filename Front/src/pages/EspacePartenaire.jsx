import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ateliers as apiAteliers, auth, HOO, partenaire as api } from "../api/index.js";
import { ProtegePartenaire, useApi, useSession } from "../api/Session.jsx";
import { useBarres, useCascade, useCompteur } from "../lib/anim.js";
import { dateCourt, dateHeure, prixSec } from "../lib/format.js";
import { FilAriane, MentionDonnees } from "../components/ui.jsx";
import { useToast } from "../components/Toast.jsx";
import REFERENTIELS from "../data/referentiels.js";

/* Les valeurs fermées arrivent en code ; l'écran affiche leur libellé. */
const ETATS_RESERVATION = {
  en_attente: "En validation", confirmee: "Confirmée", annulee: "Annulée", realisee: "Réalisée"
};
const ETATS_FACTURE = { emise: "Émise", payee: "Payée", retard: "En retard" };
const libelle = (liste, id) => REFERENTIELS[liste].find((x) => x.id === id)?.label ?? id ?? "—";

/* ============================================================================
   Espace partenaire — branché sur l'API.

   Aucun appel de cet écran ne transmet d'identifiant de partenaire : le serveur
   le lit dans le jeton. C'est la règle qui évite la faille la plus banale de ce
   genre d'application, et elle tient parce qu'on ne lui laisse pas le choix —
   les fonctions de `api/index.js` ne prennent pas ce paramètre.
   ============================================================================ */

const ONGLETS = ["Tableau de bord", "Réserver", "Mes réservations", "Factures", "Mon contrat"];

export default function EspacePartenaire() {
  return <ProtegePartenaire connexion={<Connexion />}><Portail /></ProtegePartenaire>;
}

/* -------------------------------------------------------------- connexion */
function Connexion() {
  const { connexionPartenaire } = useSession();
  /* Sur HouseOfOrality, le partenaire se connecte avec l'adresse e-mail de son compte. */
  const surHoo = auth.sourcePartenaire === HOO;
  const [identifiant, setIdentifiant] = useState(
    surHoo ? "atlas-voyages@partenaires.maisonoralite.org" : "atlas-voyages");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(e) {
    e.preventDefault();
    setErreur(null);
    setEnvoi(true);
    try {
      await connexionPartenaire(identifiant, motDePasse);
    } catch (ex) {
      setErreur(ex.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <section className="section">
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Espace partenaires" }]} />
        <div className="detail">
          <div>
            <p className="eyebrow">Espace partenaires</p>
            <h1 style={{ fontSize: "var(--t-h1)" }}>Connexion</h1>
            <p className="lede" style={{ marginTop: "1rem" }}>
              Réservé aux agences, hôtels, établissements scolaires, entreprises, institutions et
              associations sous contrat avec la Maison.
            </p>

            <form className="form" style={{ marginTop: "2.5rem", maxWidth: 460 }} onSubmit={soumettre}>
              <div className="field">
                <label htmlFor="p-id">{surHoo ? "Adresse e-mail" : "Identifiant du contrat"}</label>
                <input id="p-id" type={surHoo ? "email" : "text"} value={identifiant} autoComplete="username"
                       onChange={(e) => setIdentifiant(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="p-pass">Mot de passe</label>
                <input id="p-pass" type="password" value={motDePasse} autoComplete="current-password"
                       onChange={(e) => setMotDePasse(e.target.value)} required />
              </div>

              {erreur && <p className="erreur-bloc" role="alert">{erreur}</p>}

              <div>
                <button className="btn btn--red" type="submit" disabled={envoi}>
                  {envoi ? "Vérification…" : "Se connecter"}
                </button>
              </div>

              {import.meta.env.DEV && (surHoo ? (
                <MentionDonnees>
                  <strong>Comptes de démonstration :</strong>{" "}
                  <code>atlas-voyages@partenaires.maisonoralite.org</code> ou{" "}
                  <code>lycee-ibn-battouta@partenaires.maisonoralite.org</code>. Le mot de passe est
                  celui de la section <code>Seed</code> (<code>PartnerPassword</code>) du fichier{" "}
                  <code>appsettings.Development.json</code> du serveur.
                </MentionDonnees>
              ) : (
                <MentionDonnees>
                  <strong>Comptes de démonstration :</strong> <code>atlas-voyages</code> ou{" "}
                  <code>lycee-ibn-battouta</code>, mot de passe <code>Oralite2026!</code>. Le mot de
                  passe est comparé à une empreinte PBKDF2 par l'API ; il ne circule jamais en clair
                  ailleurs que dans ce formulaire, et n'est stocké nulle part.
                </MentionDonnees>
              ))}
            </form>

            <p style={{ marginTop: "2rem" }}>
              <Link className="link" to="/partenaires">Pas encore partenaire ? Déposer une candidature</Link>
            </p>
          </div>

          <aside className="panel">
            <div className="panel__head"><p className="meta">Vous êtes un particulier ?</p></div>
            <div className="panel__body">
              <p style={{ fontSize: ".92rem", color: "var(--ink-2)" }}>
                Vous n'avez besoin d'aucun compte. Choisissez votre séance et réglez par carte :
                votre place est bloquée immédiatement.
              </p>
              <Link className="btn btn--ghost" to="/reserver">Réserver un atelier</Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- portail */
function Portail() {
  const { deconnexion } = useSession();
  const [onglet, setOnglet] = useState(0);
  const [version, setVersion] = useState(0);

  const contrat = useApi(() => api.contrat(), [version]);
  const resas = useApi(() => api.reservations(), [version]);
  const factures = useApi(() => api.factures(), [version]);

  if (contrat.charge && !contrat.donnees) return <Message texte="Chargement de votre espace…" />;
  if (contrat.erreur) return <Message texte={contrat.erreur.message} erreur />;
  if (!contrat.donnees) return null;

  const p = contrat.donnees;
  const lignes = resas.donnees || [];
  const impayees = (factures.donnees || []).filter((f) => f.statut === "emise" || f.statut === "retard");
  const aVenir = lignes.filter((r) => r.statut !== "annulee");
  const initiales = p.enseigne.split(" ").slice(0, 2).map((m) => m[0]).join("").toUpperCase();

  const recap = (
    <div className="recap">
      <L k="Type" v={p.type} />
      <L k="Contrat" v={p.contratDebut ? `${dateCourt(p.contratDebut)} → ${dateCourt(p.contratFin)}` : "À établir"} />
      <L k="Remise" v={`${p.remise} %`} />
      <L k="Quota annuel" v={`${p.quota.annuel} places`} />
      <L k="Paiement" v={libelle("modalitesPaiement", p.modalitePaiement)} />
      <L k="Plafond d'encours" v={prixSec(p.plafond)} />
      <L k="Facturation" v={`ICE ${p.ice || "non renseigné"}`} />
    </div>
  );

  return (
    <>
      <div className="portal__bar">
        <div className="wrap">
          <div className="portal__who">
            <span className="portal__logo" aria-hidden="true">{initiales}</span>
            <span>
              <span className="portal__nom">{p.enseigne}</span>
              <span className="portal__type">
                {p.type} · {p.contactNom}{p.contactFonction ? ` · ${p.contactFonction}` : ""}
              </span>
            </span>
          </div>
          <div className="portal__end">
            <Link className="btn btn--light btn--sm" to="/">Retour au site</Link>
            <button className="btn btn--light btn--sm" type="button" onClick={deconnexion}>
              Se déconnecter
            </button>
          </div>
        </div>
      </div>

      <div className="portal">
        <div className="wrap" style={{ paddingInline: 0 }}>
          <div className="tabs" role="tablist">
            {ONGLETS.map((l, i) => (
              <button key={l} type="button" role="tab" aria-selected={onglet === i}
                      onClick={() => setOnglet(i)}>{l}</button>
            ))}
          </div>
        </div>

        <div className="wrap panels" style={{ paddingBlock: "2.5rem 4rem" }}>
          {onglet === 0 && <Bord p={p} aVenir={aVenir} impayees={impayees} recap={recap} />}
          {onglet === 1 && <Reserver quota={p.quota} surFait={() => { setVersion((v) => v + 1); setOnglet(2); }} />}
          {onglet === 2 && <Reservations lignes={lignes} charge={resas.charge} />}
          {onglet === 3 && <Factures lignes={factures.donnees || []} charge={factures.charge} />}
          {onglet === 4 && <Contrat p={p} recap={recap} />}
        </div>
      </div>
    </>
  );
}

/* ----------------------------------------------------- onglet 1 : le bord */
function Bord({ p, aVenir, impayees, recap }) {
  const portee = useBarres([p.quota.pourcentage]);
  const refRemise = useCompteur(p.remise, { format: (v) => `${Math.round(v)} %` });
  const refResas = useCompteur(aVenir.length);
  const refFact = useCompteur(impayees.length);
  const ton = p.quota.epuise ? "" : p.quota.pourcentage > 80 ? "warn" : "ok";
  const du = impayees.reduce((a, f) => a + f.montantTTC, 0);

  return (
    <div ref={portee}>
      {p.quota.epuise && (
        <p className="notice" style={{ marginBottom: "1.5rem" }}>
          <b>Votre quota annuel est atteint.</b> Vous pouvez continuer à réserver : vos demandes
          passent alors en validation manuelle par l'équipe de la Maison.
        </p>
      )}

      <div className="tiles">
        <Tuile k="Remise contractuelle" ref_={refRemise} defaut="0 %"
               d="Appliquée par le serveur, jamais saisie" />
        <div className="tile">
          <p className="tile__k">Quota annuel</p>
          <p className="tile__v">{p.quota.restant} / {p.quota.annuel}</p>
          <div className="bar"><i data-barre style={{ width: `${p.quota.pourcentage}%` }} className={ton} /></div>
          <div className="tile__d">places restantes</div>
        </div>
        <Tuile k="Réservations" ref_={refResas} defaut="0" d="sur la période contractuelle" />
        <Tuile k="Factures en attente" ref_={refFact} defaut="0" d={`${prixSec(du)} à régler`} />
      </div>

      <div className="duo" style={{ marginTop: "3rem" }}>
        <div>
          <h2 style={{ fontSize: "var(--t-h3)", marginBottom: "1rem" }}>Ce que vous pouvez faire ici</h2>
          <div className="grid" style={{ gap: "1.4rem" }}>
            <Point t="Réserver plusieurs places d'un coup"
                   d="Pour vos voyageurs, vos élèves ou vos salariés, avec une liste nominative si vous en avez une." />
            <Point t="Suivre votre quota"
                   d="Il se décompte à chaque réservation confirmée. Une fois atteint, vos demandes passent en validation manuelle." />
            <Point t="Retrouver vos factures"
                   d="Émises par la Maison selon la modalité de votre contrat. Aucun paiement ne se fait sur le site." />
          </div>
        </div>
        <aside className="panel">
          <div className="panel__head"><p className="meta">Votre contrat en bref</p></div>
          <div className="panel__body">{recap}</div>
        </aside>
      </div>
    </div>
  );
}

/* -------------------------------------------------- onglet 2 : réservation */
function Reserver({ quota, surFait }) {
  const toast = useToast();
  const liste = useApi(() => apiAteliers.liste(), []);
  const [atelierId, setAtelierId] = useState(null);
  const [seanceId, setSeanceId] = useState("");
  const [participants, setParticipants] = useState(4);
  const [groupe, setGroupe] = useState("");
  const [note, setNote] = useState("");
  const [devis, setDevis] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const detail = useApi(
    () => (atelierId ? apiAteliers.detail(atelierId) : Promise.resolve(null)), [atelierId]);

  useEffect(() => {
    if (!liste.donnees?.length || atelierId) return;
    setAtelierId(liste.donnees[0].id);
  }, [liste.donnees, atelierId]);

  /* Sur HouseOfOrality, une réservation porte toujours sur une séance : on
     présélectionne la première qui a encore assez de places. */
  const seanceObligatoire = auth.sourcePartenaire === HOO;
  useEffect(() => {
    if (!seanceObligatoire || seanceId) return;
    const premiere = detail.donnees?.seances?.find((s) => s.dateHeure && s.placesRestantes > 0);
    if (premiere) setSeanceId(premiere.id);
  }, [detail.donnees, seanceId, seanceObligatoire]);

  /* Le devis est calculé par le serveur, à partir du contrat. Le recopier ici
     donnerait un chiffre qui finirait par diverger de celui qui sera facturé. */
  useEffect(() => {
    if (!atelierId) return;
    let vivant = true;
    api.devis(atelierId, participants)
      .then((d) => { if (vivant) setDevis(d); })
      .catch(() => { if (vivant) setDevis(null); });
    return () => { vivant = false; };
  }, [atelierId, participants]);

  async function confirmer(e) {
    e.preventDefault();
    setEnvoi(true);
    try {
      const r = await api.reserver({
        atelierId,
        seanceId: seanceId || null,
        participants: +participants,
        listeParticipants: groupe,
        note
      });
      toast(
        r.statut === "confirmee" ? "Réservation confirmée" : "Demande enregistrée",
        r.statut === "confirmee"
          ? `${r.reference} — ${prixSec(r.montantNet)} porté à votre facture.`
          : `${r.reference} — votre quota est atteint : l'équipe validera la demande.`
      );
      surFait();
    } catch (ex) {
      toast("Réservation impossible", ex.message);
    } finally {
      setEnvoi(false);
    }
  }

  if (liste.charge) return <Message texte="Chargement des ateliers…" />;
  const seances = detail.donnees?.seances?.filter((s) => s.dateHeure) || [];

  return (
    <div className="detail">
      <form className="form" onSubmit={confirmer}>
        <h2 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>Réserver pour un groupe</h2>
        <p className="muted" style={{ fontSize: ".92rem", marginBottom: "1.6rem" }}>
          Le tarif affiché tient déjà compte de la remise de votre contrat. Vous ne réglez rien
          ici : la réservation rejoint votre facture.
        </p>

        <div className="field">
          <label htmlFor="pa-atelier">Atelier</label>
          <select id="pa-atelier" value={atelierId || ""}
                  onChange={(e) => { setAtelierId(e.target.value); setSeanceId(""); }}>
            {(liste.donnees || []).map((a) => (
              <option key={a.id} value={a.id}>{a.titre} — {prixSec(a.tarif)} / pers.</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="pa-seance">Séance</label>
          <select id="pa-seance" value={seanceId} onChange={(e) => setSeanceId(e.target.value)}
                  required={seanceObligatoire}>
            {seanceObligatoire
              ? !seances.length && <option value="">Aucune séance à venir</option>
              : <option value="">À convenir avec l'équipe</option>}
            {seances.map((s) => (
              <option key={s.id} value={s.id}>
                {dateHeure(s.dateHeure)} — {s.placesRestantes} places
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="pa-nb">Nombre de participants</label>
          <input id="pa-nb" type="number" min="1" value={participants}
                 onChange={(e) => setParticipants(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="pa-groupe">Groupe ou liste nominative (facultatif)</label>
          <textarea id="pa-groupe" rows="3" value={groupe} onChange={(e) => setGroupe(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="pa-note">Précisions à transmettre à l'équipe</label>
          <textarea id="pa-note" rows="2" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <MentionDonnees>
          Aucune donnée bancaire n'est demandée. Cette réservation sera portée à votre facture
          selon la modalité prévue au contrat.
        </MentionDonnees>

        <div>
          <button className="btn btn--red" type="submit"
                  disabled={envoi || !atelierId || (seanceObligatoire && !seanceId)}>
            {envoi ? "Enregistrement…" : "Confirmer la réservation"}
          </button>
        </div>
      </form>

      <aside className="panel">
        <div className="panel__head"><p className="meta">Devis en direct</p></div>
        <div className="panel__body">
          {devis ? (
            <div className="recap">
              <L k="Tarif public" v={`${prixSec(devis.tarifUnitaire)} × ${devis.participants}`} />
              <L k="Sous-total" v={prixSec(devis.montantBrut)} />
              <L k={`Remise partenaire (${devis.remise} %)`} v={`− ${prixSec(devis.economie)}`} />
              <L k="Règlement" v={libelle("modalitesPaiement", devis.moyenPaiement)} />
              <div className="recap__t"><span>Montant facturé</span><b>{prixSec(devis.montantNet)}</b></div>
            </div>
          ) : <p className="muted" style={{ fontSize: ".9rem" }}>Choisissez un atelier.</p>}

          <p className="panel__note">
            {quota.epuise
              ? "Votre quota est atteint : la demande passera en validation manuelle."
              : `Il vous reste ${quota.restant} places sur votre quota annuel.`}
          </p>
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------- onglet 3 : réservations */
function Reservations({ lignes, charge }) {
  const portee = useCascade([lignes.length], "tbody tr");
  if (charge) return <Message texte="Chargement…" />;

  return (
    <div>
      <h2 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>Mes réservations</h2>
      <p className="muted" style={{ fontSize: ".92rem", marginBottom: "1.6rem" }}>
        Tout l'historique de votre contrat, avec l'état de facturation de chaque ligne.
      </p>

      {lignes.length === 0 ? <p className="empty">Aucune réservation pour l'instant.</p> : (
        <div style={{ overflowX: "auto" }}>
          <table className="tbl" ref={portee}>
            <thead>
              <tr>
                <th>Référence</th><th>Atelier</th><th>Séance</th>
                <th>Pers.</th><th>Montant</th><th>Facturation</th><th>État</th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.reference}</b><span className="t__sub">{dateCourt(r.date)}</span></td>
                  <td>{r.atelier}</td>
                  <td>{r.dateSeance ? dateHeure(r.dateSeance) : "À convenir"}</td>
                  <td>{r.participants}</td>
                  <td>{prixSec(r.montantNet)}</td>
                  <td><span className="tag tag--flat">{libelle("statutsPaiement", r.statutPaiement)}</span></td>
                  <td>
                    <span className={"tag tag--" + (r.statut === "confirmee" ? "ok" : r.statut === "annulee" ? "stop" : r.statut === "realisee" ? "info" : "warn")}>
                      {ETATS_RESERVATION[r.statut] ?? r.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------- onglet 4 : factures */
function Factures({ lignes, charge }) {
  if (charge) return <Message texte="Chargement…" />;

  return (
    <div>
      <h2 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>Factures</h2>
      <p className="muted" style={{ fontSize: ".92rem", marginBottom: "1.6rem" }}>
        Émises par la Maison de l'Oralité. Le règlement se fait par virement, hors du site.
      </p>

      {lignes.length === 0 ? <p className="empty">Aucune facture.</p> : (
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr><th>Numéro</th><th>Émission</th><th>Échéance</th><th>HT</th><th>TTC</th><th>État</th></tr>
            </thead>
            <tbody>
              {lignes.map((f) => (
                <tr key={f.id}>
                  <td><b>{f.numero}</b><span className="t__sub">{f.periode}</span></td>
                  <td>{f.dateEmission ? dateCourt(f.dateEmission) : "—"}</td>
                  <td>{f.dateEcheance ? dateCourt(f.dateEcheance) : "—"}</td>
                  <td>{prixSec(f.montantHT)}</td>
                  <td>{prixSec(f.montantTTC)}</td>
                  <td>
                    <span className={"tag tag--" + (f.statut === "payee" ? "ok" : f.statut === "retard" ? "stop" : "info")}>
                      {ETATS_FACTURE[f.statut] ?? f.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted" style={{ marginTop: "1.5rem", fontSize: ".86rem" }}>
        TVA à 20 %. Coordonnées bancaires de la Maison rappelées sur chaque facture.
      </p>
    </div>
  );
}

/* ------------------------------------------------------ onglet 5 : contrat */
function Contrat({ p, recap }) {
  return (
    <div className="detail">
      <div>
        <h2 style={{ fontSize: "var(--t-h3)", marginBottom: "1.4rem" }}>Mon contrat</h2>
        {recap}
        {p.conditions && (
          <>
            <h3 style={{ fontSize: "var(--t-h3)", margin: "2.5rem 0 .8rem" }}>Conditions particulières</h3>
            <p className="prose">{p.conditions}</p>
          </>
        )}
        <p className="muted" style={{ marginTop: "2rem", fontSize: ".9rem" }}>
          Une modification à demander ? Remise, quota, plafond et modalité de règlement se
          modifient par avenant, saisi par l'équipe de la Maison dans le back-office.{" "}
          <Link className="link" to="/contact">Nous écrire</Link>.
        </p>
      </div>
      <aside className="panel">
        <div className="panel__head"><p className="meta">Votre interlocutrice</p></div>
        <div className="panel__body">
          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem" }}>Accueil et groupes</p>
          <div className="panel__row"><span>E-mail</span><span>groupes@maisondeloralite.ma</span></div>
          <div className="panel__row"><span>Téléphone</span><span>+212 5 24 00 00 00</span></div>
          <div className="panel__row" style={{ borderBottom: 0 }}><span>Délai de réponse</span><span>48 h ouvrées</span></div>
          <Link className="btn btn--ghost" to="/contact">Poser une question</Link>
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------- utilitaires */
function Point({ t, d }) {
  return (
    <div>
      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.02rem", marginBottom: ".3rem" }}>{t}</p>
      <p className="muted" style={{ fontSize: ".92rem" }}>{d}</p>
    </div>
  );
}

function L({ k, v }) {
  return <div className="recap__l"><span>{k}</span><span>{v}</span></div>;
}

function Tuile({ k, ref_, defaut, d }) {
  return (
    <div className="tile">
      <p className="tile__k">{k}</p>
      <p className="tile__v" ref={ref_}>{defaut}</p>
      <div className="tile__d">{d}</div>
    </div>
  );
}

function Message({ texte, erreur }) {
  return (
    <section className="section">
      <div className="wrap">
        <p className={erreur ? "erreur-bloc" : "muted"} role={erreur ? "alert" : undefined}>{texte}</p>
      </div>
    </section>
  );
}
