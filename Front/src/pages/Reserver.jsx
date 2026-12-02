import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useAteliers, trouverAtelier } from "../lib/ateliersEnDirect.js";
import { reservationsPubliques } from "../api/index.js";
import { img } from "../lib/images.js";
import { dateHeure, duree, prixSec } from "../lib/format.js";
import { animerEtape, animerConfirmation, useReveal } from "../lib/anim.js";
import { FilAriane, TetePage, MentionDonnees } from "../components/ui.jsx";
import { Coche, Cadenas } from "../components/Icones.jsx";
import { useToast } from "../components/Toast.jsx";

/* ============================================================================
   Tunnel de réservation — particuliers
   ----------------------------------------------------------------------------
   Quatre étapes puis la confirmation. Le partenaire ne passe jamais par ici :
   il réserve depuis son espace, au tarif de son contrat, et n'est pas débité
   sur le site.
   ============================================================================ */

const ETAPES = ["L'atelier", "La séance", "Vos coordonnées", "Paiement"];

export default function Reserver() {
  const [params] = useSearchParams();
  const { ateliers, enDirect, recharger } = useAteliers();
  const toast = useToast();

  const [etape, setEtape] = useState(params.get("atelier") ? 1 : 0);
  const [atelierId, setAtelierId] = useState(params.get("atelier") || null);
  const [seanceId, setSeanceId] = useState(params.get("seance") || null);
  const [participants, setParticipants] = useState(1);
  const [client, setClient] = useState({ nom: "", email: "", telephone: "", note: "" });
  const [reference, setReference] = useState("");
  const [totalRegle, setTotalRegle] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const boite = useRef(null);
  const marque = useRef(null);
  const sens = useRef(1);
  const portee = useReveal([etape, ateliers.length]);

  const atelier = trouverAtelier(ateliers, atelierId);
  const seance = (atelier?.seances || []).find((s) => String(s.id) === String(seanceId));
  /* Affichage seulement : le serveur recalcule le montant et c'est le sien qui est réglé. */
  const n = Math.max(1, +participants || 1);
  const d = { participants: n, tarifUnitaire: +atelier?.tarif || 0, montantBrut: (+atelier?.tarif || 0) * n, montantNet: (+atelier?.tarif || 0) * n };
  const aDesSeances = (atelier?.seances || []).some((s) => s.dateHeure);

  useEffect(() => {
    animerEtape(boite.current, sens.current);
    if (etape === 4) animerConfirmation(marque.current);
  }, [etape]);

  function aller(n) {
    sens.current = n > etape ? 1 : -1;
    setEtape(n);
    document.getElementById("steps")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function versCoordonnees() {
    if (!atelierId) { toast("Choisissez un atelier", "Sélectionnez d'abord l'atelier qui vous intéresse."); return; }
    if (enDirect && aDesSeances && !seance) { toast("Choisissez une séance", "Sélectionnez la date qui vous convient."); return; }
    if (seance && n > seance.placesRestantes) { toast("Pas assez de places", `Il reste ${seance.placesRestantes} places sur cette séance.`); return; }
    aller(2);
  }

  function versPaiement() {
    if (!client.nom.trim() || !client.email.trim()) {
      toast("Coordonnées incomplètes", "Votre nom et votre adresse e-mail sont nécessaires pour la confirmation.");
      return;
    }
    aller(3);
  }

  async function payer(e) {
    e.preventDefault();
    if (enDirect) {
      if (!seance) { toast("Séance manquante", "Revenez à l'étape 2 pour choisir une date."); return; }
      setEnvoi(true);
      try {
        const r = await reservationsPubliques.creer({
          atelierId: atelier.id, seanceId: seance.id, participants: n,
          nom: client.nom, email: client.email, telephone: client.telephone, note: client.note
        });
        setReference(r.reference);
        setTotalRegle(r.totalAmount);
        recharger();
        aller(4);
      } catch (ex) {
        toast("Réservation impossible", ex.message);
      } finally {
        setEnvoi(false);
      }
      return;
    }
    /* Repli hors ligne : l'API ne répond pas, la réservation reste dans le navigateur. */
    const ref = MO.referenceReservation();
    MO.create("reservations", {
      reference: ref, typeClient: "client", partenaireId: null,
      atelierId, seanceId,
      dateSeance: seance ? seance.dateHeure : "",
      date: new Date().toISOString().slice(0, 16),
      nom: client.nom, email: client.email, telephone: client.telephone,
      participants: d.participants,
      montantBrut: d.montantBrut, remise: 0, montantNet: d.montantNet,
      moyenPaiement: "carte", statutPaiement: "paye", statut: "confirmee",
      listeParticipants: "", note: client.note
    });
    setReference(ref);
    setTotalRegle(d.montantNet);
    aller(4);
  }

  const recap = (
    <div className="recap" style={{ border: 0, padding: 0, background: "none" }}>
      <LigneRecap k="Atelier" v={atelier?.titre || "—"} />
      <LigneRecap k="Séance" v={seance ? dateHeure(seance.dateHeure) : "À convenir"} />
      <LigneRecap k="Participants" v={d.participants} />
      <LigneRecap k="Tarif unitaire" v={prixSec(d.tarifUnitaire)} />
      <div className="recap__t"><span>Total à régler</span><b>{prixSec(d.montantNet)}</b></div>
    </div>
  );

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Ateliers", href: "/ateliers" }, { label: "Réserver" }
        ]} />
        <TetePage surtitre="Réservation" titre="Réserver un atelier"
                  lede="Quatre étapes, paiement par carte à la fin. Votre place est bloquée dès le règlement, et vous recevez votre confirmation par e-mail." />
      </div>

      <div className="wrap">
        <ol className="steps" id="steps">
          {ETAPES.map((l, i) => (
            <li key={l} data-state={i < etape ? "done" : i === etape ? "current" : "todo"}>
              <span>Étape {i + 1}</span><b>{l}</b>
            </li>
          ))}
        </ol>

        <section className="step is-active" ref={boite} key={etape}>
          {/* ------------------------------------------------------ étape 1 */}
          {etape === 0 && (
            <>
              <div className="section-head">
                <div>
                  <p className="eyebrow">Étape 1</p>
                  <h2 style={{ fontSize: "var(--t-h2)" }}>Quel atelier ?</h2>
                  <p className="lede" style={{ marginTop: ".8rem" }}>
                    Tous nos ateliers sont animés par celles et ceux qui pratiquent le savoir-faire.
                    Le matériel est compris dans le tarif.
                  </p>
                </div>
              </div>
              <div className="grid grid--3">
                {ateliers.map((a) => {
                  const places = (a.seances || []).reduce((n, s) => n + (+s.placesRestantes || 0), 0);
                  return (
                    <article className="card" key={a.id} style={{ cursor: "pointer" }}
                             onClick={() => { setAtelierId(a.id); setSeanceId(null); aller(1); }}>
                      <div className="card__media"><img loading="lazy" src={img(a.image, 720)} alt="" /></div>
                      <p className="meta">{duree(a.duree)} · {a.publicVise}</p>
                      <h3 className="card__title">{a.titre}</h3>
                      <p className="card__desc">{a.savoirFaire}</p>
                      <div className="card__foot">
                        <span>{places ? `${places} places` : "Sur demande"}</span>
                        <span className="card__price">{prixSec(a.tarif)} / pers.</span>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="notice" style={{ marginTop: "3rem" }}>
                <b>Vous réservez pour une agence, un hôtel, un établissement scolaire ou une entreprise ?</b>{" "}
                Ce tunnel est réservé aux particuliers. Les partenaires réservent depuis{" "}
                <Link className="link" to="/espace-partenaire" style={enLigne}>leur espace dédié</Link>,
                au tarif de leur contrat et sans paiement en ligne.{" "}
                <Link className="link" to="/partenaires" style={enLigne}>Devenir partenaire</Link>.
              </div>
              <div style={{ paddingBlock: "2.5rem 4rem" }}>
                <Link className="btn btn--ghost" to="/ateliers">Revoir le détail des ateliers</Link>
              </div>
            </>
          )}

          {/* ------------------------------------------------------ étape 2 */}
          {etape === 1 && atelier && (
            <div className="detail">
              <div>
                <p className="eyebrow">Étape 2</p>
                <h2 style={{ fontSize: "var(--t-h2)", marginBottom: ".4rem" }}>Quelle séance ?</h2>
                <p className="muted" style={{ marginBottom: "2rem" }}>
                  Atelier choisi : <strong style={{ color: "var(--ink)" }}>{atelier.titre}</strong>
                </p>

                {(atelier.seances || []).filter((s) => s.dateHeure).length === 0 ? (
                  <p className="notice">
                    Cet atelier est proposé <b>sur demande</b>. Indiquez vos dates souhaitées à l'étape
                    suivante : l'équipe vous répond sous 48 h et le paiement se fait à la confirmation.
                  </p>
                ) : (
                  (atelier.seances || []).filter((s) => s.dateHeure).map((s) => {
                    const plein = !s.placesRestantes;
                    return (
                      <label className={"seance" + (plein ? " is-full" : "")} key={s.id}>
                        <input type="radio" name="seance" disabled={plein}
                               checked={seanceId === s.id}
                               onChange={() => setSeanceId(s.id)} />
                        <span>
                          <span className="seance__d">{dateHeure(s.dateHeure)}</span>
                          <span className="seance__m">{duree(atelier.duree)} · {atelier.publicVise}</span>
                        </span>
                        <span className="meta">
                          {plein ? "Complet" : `${s.placesRestantes} places sur ${atelier.capacite}`}
                        </span>
                      </label>
                    );
                  })
                )}

                <div className="field" style={{ marginTop: "2rem", maxWidth: 280 }}>
                  <label htmlFor="pers">Nombre de participants</label>
                  <select id="pers" value={participants}
                          onChange={(e) => setParticipants(+e.target.value)}>
                    {Array.from({ length: Math.min(atelier.capacite, 10) }, (_, i) => (
                      <option key={i} value={i + 1}>{i + 1} participant{i ? "s" : ""}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginTop: "3rem", display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
                  <button className="btn btn--ghost" type="button" onClick={() => aller(0)}>Changer d'atelier</button>
                  <button className="btn btn--red" type="button" onClick={versCoordonnees}>Continuer</button>
                </div>
              </div>

              <aside className="panel">
                <div className="panel__head"><p className="meta">Votre réservation</p></div>
                <div className="panel__body">
                  {recap}
                  <p className="panel__note">
                    Le tarif comprend le matériel. Annulation sans frais jusqu'à 7 jours avant la séance.
                  </p>
                </div>
              </aside>
            </div>
          )}

          {/* ------------------------------------------------------ étape 3 */}
          {etape === 2 && (
            <div className="detail">
              <div>
                <p className="eyebrow">Étape 3</p>
                <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "2rem" }}>Vos coordonnées</h2>
                <div className="form">
                  <div className="form__row">
                    <Champ id="cl-nom" label="Nom et prénom" valeur={client.nom}
                           surChangement={(v) => setClient({ ...client, nom: v })} />
                    <Champ id="cl-mail" label="E-mail" type="email" valeur={client.email}
                           surChangement={(v) => setClient({ ...client, email: v })} />
                  </div>
                  <Champ id="cl-tel" label="Téléphone (facultatif)" type="tel" valeur={client.telephone}
                         surChangement={(v) => setClient({ ...client, telephone: v })} />
                  <div className="field">
                    <label htmlFor="cl-note">Précisions (facultatif)</label>
                    <textarea id="cl-note" rows="3" value={client.note}
                              placeholder="Niveau, langue souhaitée, contraintes d'accès, dates si l'atelier est sur demande"
                              onChange={(e) => setClient({ ...client, note: e.target.value })} />
                  </div>
                  <MentionDonnees>
                    Ces informations servent uniquement à traiter votre réservation et à vous adresser
                    votre confirmation. Elles ne sont ni partagées, ni vendues, ni transmises à des tiers,
                    et sont conservées douze mois. Vous pouvez demander leur suppression à tout moment (loi 09-08).
                  </MentionDonnees>
                </div>
                <div style={{ marginTop: "2.5rem", display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
                  <button className="btn btn--ghost" type="button" onClick={() => aller(1)}>Retour</button>
                  <button className="btn btn--red" type="button" onClick={versPaiement}>Aller au paiement</button>
                </div>
              </div>
              <aside className="panel">
                <div className="panel__head"><p className="meta">Votre réservation</p></div>
                <div className="panel__body">{recap}</div>
              </aside>
            </div>
          )}

          {/* ------------------------------------------------------ étape 4 */}
          {etape === 3 && (
            <div className="detail">
              <div>
                <p className="eyebrow">Étape 4</p>
                <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "2rem" }}>Paiement</h2>

                <form className="pay" onSubmit={payer}>
                  <div className="pay__head">
                    <div>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>Carte bancaire</p>
                      <p className="muted" style={{ fontSize: ".84rem" }}>Paiement immédiat, en dirhams</p>
                    </div>
                    <div className="pay__cards"><span>CMI</span><span>VISA</span><span>MASTERCARD</span></div>
                  </div>

                  <p className="pay__sim">
                    <strong>Paiement simulé.</strong> La réservation est bien enregistrée par le serveur,
                    mais aucun paiement n'est traité : les champs ci-dessous sont inertes et aucune donnée
                    de carte n'est envoyée. N'y saisissez pas de véritables coordonnées bancaires. En production,
                    la saisie sera déportée chez le prestataire de paiement (page hébergée ou champs
                    isolés), de sorte qu'aucune donnée de carte ne transite par le site — conformément
                    au §28 du cahier des charges.
                  </p>

                  <div className="form">
                    <div className="field">
                      <label htmlFor="pay-num">Numéro de carte</label>
                      <input id="pay-num" inputMode="numeric" autoComplete="off"
                             placeholder="•••• •••• •••• ••••" disabled />
                    </div>
                    <div className="form__row">
                      <div className="field"><label htmlFor="pay-exp">Expiration</label>
                        <input id="pay-exp" placeholder="MM / AA" disabled /></div>
                      <div className="field"><label htmlFor="pay-cvc">Cryptogramme</label>
                        <input id="pay-cvc" placeholder="•••" disabled /></div>
                    </div>
                    <div className="field"><label htmlFor="pay-nom">Titulaire de la carte</label>
                      <input id="pay-nom" placeholder="Tel qu'inscrit sur la carte" disabled /></div>
                  </div>

                  <p className="pay__lock">
                    <Cadenas />Connexion chiffrée · aucune donnée bancaire stockée par le site
                  </p>

                  <div style={{ marginTop: "2rem", display: "flex", gap: ".8rem", flexWrap: "wrap", alignItems: "center" }}>
                    <button className="btn btn--ghost" type="button" onClick={() => aller(2)}>Retour</button>
                    <button className="btn btn--red" type="submit" disabled={envoi}>
                      {envoi ? "Enregistrement…" : `Payer ${prixSec(d.montantNet)}`}
                    </button>
                  </div>
                </form>

                <p className="muted" style={{ marginTop: "1.5rem", fontSize: ".84rem" }}>
                  En validant, vous acceptez les conditions d'annulation : remboursement intégral
                  jusqu'à 7 jours avant la séance.
                </p>
              </div>
              <aside className="panel">
                <div className="panel__head"><p className="meta">Votre réservation</p></div>
                <div className="panel__body">{recap}</div>
              </aside>
            </div>
          )}

          {/* --------------------------------------------------- confirmation */}
          {etape === 4 && (
            <div className="done">
              <div className="done__mark" ref={marque}><Coche /></div>
              <p className="eyebrow" style={{ justifyContent: "center" }}>Réservation confirmée</p>
              <h2 style={{ fontSize: "var(--t-h2)" }}>Votre place est réservée</h2>
              <p className="lede" style={{ margin: "1rem auto 0" }}>
                Un montant de <strong style={{ color: "var(--ink)" }}>{prixSec(totalRegle ?? d.montantNet)}</strong> a été réglé.
                La confirmation part à <strong style={{ color: "var(--ink)" }}>{client.email}</strong>.
              </p>
              <p className="done__ref">{reference}</p>
              <p className="muted" style={{ maxWidth: "56ch", margin: "2rem auto 0", fontSize: ".92rem" }}>
                Conservez cette référence : elle vous sera demandée à l'accueil. Votre réservation apparaît
                dès maintenant dans le back-office de la Maison, écran « Réservations ».
              </p>
              <div style={{ marginTop: "2.5rem", display: "flex", gap: ".8rem", justifyContent: "center", flexWrap: "wrap" }}>
                <Link className="btn" to="/visiter">Préparer votre venue</Link>
                <Link className="btn btn--ghost" to="/douirya">Réserver la table</Link>
                <Link className="btn btn--ghost" to="/">Retour à l'accueil</Link>
              </div>
            </div>
          )}
        </section>
        <div style={{ height: "4rem" }} />
      </div>
    </div>
  );
}

const enLigne = { fontSize: "inherit", letterSpacing: 0, textTransform: "none" };

function LigneRecap({ k, v }) {
  return <div className="recap__l"><span>{k}</span><span>{v}</span></div>;
}

function Champ({ id, label, type = "text", valeur, surChangement }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={valeur} onChange={(e) => surChangement(e.target.value)} />
    </div>
  );
}
