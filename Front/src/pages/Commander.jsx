import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { boutique } from "../api/index.js";
import * as MO from "../lib/store.js";
import { prixSec } from "../lib/format.js";
import { animerEtape, animerConfirmation, useReveal } from "../lib/anim.js";
import { FilAriane, TetePage, MentionDonnees } from "../components/ui.jsx";
import { Coche, Cadenas } from "../components/Icones.jsx";
import { useToast } from "../components/Toast.jsx";

/* ============================================================================
   Commande de la boutique
   ----------------------------------------------------------------------------
   Trois étapes, sur le modèle du tunnel de réservation : remise, coordonnées,
   règlement. Deux chemins se séparent à la dernière : le retrait se règle à
   la Maison, l'expédition se règle en ligne. Dans les deux cas, c'est la
   commande qui décompte le stock — jamais le panier.
   ============================================================================ */

const ETAPES = ["Remise", "Vos coordonnées", "Règlement"];

export default function Commander() {
  const [etape, setEtape] = useState(0);
  const [mode, setMode] = useState("retrait");
  const [client, setClient] = useState({ nom: "", email: "", telephone: "", adresse: "", note: "" });
  const [commande, setCommande] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const t = MO.useStore(() => MO.totalPanier(mode));
  const boite = useRef(null);
  const marque = useRef(null);
  const sens = useRef(1);
  const portee = useReveal([etape]);
  const toast = useToast();

  useEffect(() => {
    animerEtape(boite.current, sens.current);
    if (etape === 3) animerConfirmation(marque.current);
  }, [etape]);

  /* Le panier n'est vidé qu'une fois la confirmation affichée. Le vider dans
     la fonction d'envoi déclencherait un rendu où le panier est vide et la
     confirmation pas encore posée — et la garde ci-dessous renverrait le
     visiteur vers /panier juste après avoir payé. */
  useEffect(() => {
    if (etape === 3 && commande) MO.viderPanier();
  }, [etape, commande]);

  /* Un panier vidé dans un autre onglet ne doit pas laisser un tunnel ouvert
     sur rien. La confirmation, elle, survit — et c'est la commande enregistrée
     qui en fait foi, pas le numéro d'étape : le panier est vidé au même
     moment, et le rendu qui suit ne doit pas repartir vers /panier. */
  if (!t.lignes.length && !commande) return <Navigate to="/panier" replace />;

  function aller(n) {
    sens.current = n > etape ? 1 : -1;
    setEtape(n);
    document.getElementById("steps")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function versCoordonnees() {
    if (mode === "expedition" && !t.expeditionPossible) {
      toast("Expédition impossible", "Un article de votre panier est à retirer sur place uniquement.");
      return;
    }
    aller(1);
  }

  function versReglement() {
    if (!client.nom.trim() || !client.email.trim()) {
      toast("Coordonnées incomplètes", "Votre nom et votre adresse e-mail sont nécessaires pour la confirmation.");
      return;
    }
    if (mode === "expedition" && !client.adresse.trim()) {
      toast("Adresse manquante", "L'adresse de livraison est nécessaire pour une expédition.");
      return;
    }
    aller(2);
  }

  /* La commande part au serveur, qui recalcule tout : montants, frais,
     moyen de règlement. Le panier n'envoie que des identifiants et des
     quantités — c'est la seule chose qu'un client a le droit de décider. */
  async function valider(e) {
    e.preventDefault();
    setEnvoi(true);
    try {
      const c = await boutique.commander({
        ...client, mode,
        lignes: t.lignes.map((l) => ({ produitId: l.produit.id, quantite: l.quantite }))
      });
      setCommande(c);
      aller(3);
    } catch (ex) {
      /* 409 : le stock a bougé entre l'ajout au panier et la validation.
         422 : une règle a parlé, avec le champ fautif. */
      toast(ex.estConflit ? "Stock insuffisant" : "Commande impossible", ex.message);
    } finally {
      setEnvoi(false);
    }
  }

  const recap = commande || t;
  const lignes = commande ? commande.lignes : t.lignes;

  const bloc = (
    <div className="recap" style={{ border: 0, padding: 0, background: "none" }}>
      {lignes.map((l) => (
        <div className="recap__l" key={commande ? l.produitId : l.produit.id}>
          <span>{commande ? l.titre : l.produit.titre} × {l.quantite}</span>
          <span>{prixSec((commande ? l.prixUnitaire : l.produit.prix) * l.quantite)}</span>
        </div>
      ))}
      <div className="recap__l">
        <span>Sous-total</span><span>{prixSec(recap.sousTotal)}</span>
      </div>
      <div className="recap__l">
        <span>{mode === "expedition" ? "Expédition" : "Retrait à la Maison"}</span>
        <span>{(commande ? commande.fraisLivraison : t.frais) ? prixSec(commande ? commande.fraisLivraison : t.frais) : "Sans frais"}</span>
      </div>
      <div className="recap__t">
        <span>Total</span><b>{prixSec(commande ? commande.total : t.total)}</b>
      </div>
    </div>
  );

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" },
          { label: "La Boutique MO", href: "/boutique" },
          { label: "Panier", href: "/panier" },
          { label: "Commander" }
        ]} />
        <TetePage surtitre="Boutique" titre="Finaliser la commande"
                  lede="Trois étapes. Le retrait à la Maison se règle sur place, l'expédition se règle en ligne." />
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
            <div className="detail">
              <div>
                <p className="eyebrow">Étape 1</p>
                <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "1.6rem" }}>Comment récupérer votre commande ?</h2>

                <div className="choix">
                  <button className="choix__o" type="button" aria-pressed={mode === "retrait"}
                          onClick={() => setMode("retrait")}>
                    <b>Retrait à la Maison</b>
                    <span>Sans frais. Votre commande est mise de côté et vous la réglez à l'accueil,
                      aux horaires d'ouverture.</span>
                    <span className="choix__prix">Sans frais</span>
                  </button>

                  <button className="choix__o" type="button" aria-pressed={mode === "expedition"}
                          disabled={!t.expeditionPossible}
                          onClick={() => setMode("expedition")}>
                    <b>Expédition</b>
                    <span>
                      {t.expeditionPossible
                        ? `Emballage adapté à chaque pièce. Frais offerts à partir de ${prixSec(t.franchise)}.`
                        : "Indisponible : un article de votre panier est à retirer sur place uniquement."}
                    </span>
                    <span className="choix__prix">
                      {t.expeditionPossible
                        ? (t.sousTotal >= t.franchise ? "Offerte" : prixSec(MO.settings().fraisLivraison))
                        : "—"}
                    </span>
                  </button>
                </div>

                <div style={{ marginTop: "2.5rem", display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
                  <Link className="btn btn--ghost" to="/panier">Retour au panier</Link>
                  <button className="btn btn--red" type="button" onClick={versCoordonnees}>Continuer</button>
                </div>
              </div>
              <aside className="panel">
                <div className="panel__head"><p className="meta">Votre commande</p></div>
                <div className="panel__body">{bloc}</div>
              </aside>
            </div>
          )}

          {/* ------------------------------------------------------ étape 2 */}
          {etape === 1 && (
            <div className="detail">
              <div>
                <p className="eyebrow">Étape 2</p>
                <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "1.6rem" }}>Vos coordonnées</h2>

                <div className="form">
                  <div className="form__row">
                    <Champ id="cm-nom" label="Nom et prénom" valeur={client.nom}
                           surChangement={(v) => setClient({ ...client, nom: v })} />
                    <Champ id="cm-mail" label="E-mail" type="email" valeur={client.email}
                           surChangement={(v) => setClient({ ...client, email: v })} />
                  </div>
                  <Champ id="cm-tel" label="Téléphone (facultatif)" type="tel" valeur={client.telephone}
                         surChangement={(v) => setClient({ ...client, telephone: v })} />

                  {mode === "expedition" && (
                    <div className="field">
                      <label htmlFor="cm-adr">Adresse de livraison</label>
                      <textarea id="cm-adr" rows="3" value={client.adresse}
                                placeholder="Numéro et rue, ville, code postal, pays"
                                onChange={(e) => setClient({ ...client, adresse: e.target.value })} />
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor="cm-note">Précisions (facultatif)</label>
                    <textarea id="cm-note" rows="3" value={client.note}
                              placeholder={mode === "retrait"
                                ? "Date de passage envisagée, emballage cadeau…"
                                : "Instructions de livraison, emballage cadeau…"}
                              onChange={(e) => setClient({ ...client, note: e.target.value })} />
                  </div>

                  <MentionDonnees>
                    Ces informations servent uniquement à préparer et à vous remettre votre commande.
                    Elles ne sont ni partagées, ni vendues, ni transmises à des tiers. Vous pouvez
                    demander leur suppression à tout moment (loi 09-08).
                  </MentionDonnees>
                </div>

                <div style={{ marginTop: "2.5rem", display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
                  <button className="btn btn--ghost" type="button" onClick={() => aller(0)}>Retour</button>
                  <button className="btn btn--red" type="button" onClick={versReglement}>
                    {mode === "expedition" ? "Aller au paiement" : "Vérifier la commande"}
                  </button>
                </div>
              </div>
              <aside className="panel">
                <div className="panel__head"><p className="meta">Votre commande</p></div>
                <div className="panel__body">{bloc}</div>
              </aside>
            </div>
          )}

          {/* ------------------------------------------------------ étape 3 */}
          {etape === 2 && (
            <div className="detail">
              <div>
                <p className="eyebrow">Étape 3</p>
                <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "2rem" }}>
                  {mode === "expedition" ? "Paiement" : "Règlement à la Maison"}
                </h2>

                <form className="pay" onSubmit={valider}>
                  {mode === "expedition" ? (
                    <>
                      <div className="pay__head">
                        <div>
                          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>Carte bancaire</p>
                          <p className="muted" style={{ fontSize: ".84rem" }}>Paiement immédiat, en dirhams</p>
                        </div>
                        <div className="pay__cards"><span>CMI</span><span>VISA</span><span>MASTERCARD</span></div>
                      </div>

                      <p className="pay__sim">
                        <strong>Écran de simulation.</strong> La commande est bien enregistrée par le serveur,
                        mais le paiement est simulé : les champs ci-dessous sont inertes, aucune donnée de
                        carte n'est envoyée ni enregistrée. N'y saisissez pas de véritables coordonnées bancaires. En production,
                        la saisie sera déportée chez le prestataire de paiement, de sorte qu'aucune donnée
                        de carte ne transite par le site — conformément au §28 du cahier des charges.
                      </p>

                      <div className="form">
                        <div className="field">
                          <label htmlFor="cm-num">Numéro de carte</label>
                          <input id="cm-num" inputMode="numeric" autoComplete="off"
                                 placeholder="•••• •••• •••• ••••" disabled />
                        </div>
                        <div className="form__row">
                          <div className="field"><label htmlFor="cm-exp">Expiration</label>
                            <input id="cm-exp" placeholder="MM / AA" disabled /></div>
                          <div className="field"><label htmlFor="cm-cvc">Cryptogramme</label>
                            <input id="cm-cvc" placeholder="•••" disabled /></div>
                        </div>
                      </div>

                      <p className="pay__lock">
                        <Cadenas />Connexion chiffrée · aucune donnée bancaire stockée par le site
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="pay__head">
                        <div>
                          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>Règlement sur place</p>
                          <p className="muted" style={{ fontSize: ".84rem" }}>Carte ou espèces, à l'accueil</p>
                        </div>
                      </div>
                      <p className="pay__sim">
                        <strong>Rien n'est débité maintenant.</strong> Votre commande est mise de côté à la
                        Maison sous la référence qui vous sera donnée à l'étape suivante. Vous réglez au
                        retrait, aux horaires d'ouverture. Passé quinze jours sans nouvelles, les pièces
                        retournent en rayon.
                      </p>
                      <div className="recap" style={{ marginTop: "1.2rem" }}>
                        <div className="recap__l"><span>Remise</span><span>Retrait à la Maison de l'Oralité</span></div>
                        <div className="recap__l"><span>Adresse</span><span>{MO.settings().adresse}</span></div>
                        <div className="recap__l"><span>Horaires</span><span>{MO.horairesResume()}</span></div>
                        <div className="recap__t"><span>À régler sur place</span><b>{prixSec(t.total)}</b></div>
                      </div>
                    </>
                  )}

                  <div style={{ marginTop: "2rem", display: "flex", gap: ".8rem", flexWrap: "wrap", alignItems: "center" }}>
                    <button className="btn btn--ghost" type="button" onClick={() => aller(1)}>Retour</button>
                    <button className="btn btn--red" type="submit" disabled={envoi}>
                      {envoi ? "Enregistrement…"
                        : mode === "expedition" ? `Payer ${prixSec(t.total)}` : "Confirmer la commande"}
                    </button>
                  </div>
                </form>
              </div>
              <aside className="panel">
                <div className="panel__head"><p className="meta">Votre commande</p></div>
                <div className="panel__body">{bloc}</div>
              </aside>
            </div>
          )}

          {/* --------------------------------------------------- confirmation */}
          {etape === 3 && commande && (
            <div className="done">
              <div className="done__mark" ref={marque}><Coche /></div>
              <p className="eyebrow" style={{ justifyContent: "center" }}>Commande enregistrée</p>
              <h2 style={{ fontSize: "var(--t-h2)" }}>
                {commande.mode === "expedition" ? "Votre commande part en préparation" : "Vos pièces sont mises de côté"}
              </h2>
              <p className="lede" style={{ margin: "1rem auto 0" }}>
                {commande.mode === "expedition"
                  ? <>Un montant de <strong style={{ color: "var(--ink)" }}>{prixSec(commande.total)}</strong> a
                      été réglé. Le suivi part à <strong style={{ color: "var(--ink)" }}>{commande.email}</strong>.</>
                  : <>Un montant de <strong style={{ color: "var(--ink)" }}>{prixSec(commande.total)}</strong> est
                      à régler au retrait. La confirmation part à <strong style={{ color: "var(--ink)" }}>{commande.email}</strong>.</>}
              </p>
              <p className="done__ref">{commande.reference}</p>
              <p className="muted" style={{ maxWidth: "56ch", margin: "2rem auto 0", fontSize: ".92rem" }}>
                Conservez cette référence : elle sera demandée à l'accueil. Votre commande apparaît dès
                maintenant dans le back-office de la Maison, écran « Commandes », et le stock du catalogue
                a été décompté.
              </p>
              <div style={{ marginTop: "2.5rem", display: "flex", gap: ".8rem", justifyContent: "center", flexWrap: "wrap" }}>
                <Link className="btn" to="/boutique">Retour au catalogue</Link>
                <Link className="btn btn--ghost" to="/visiter">Horaires et accès</Link>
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

function Champ({ id, label, type = "text", valeur, surChangement }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={valeur} onChange={(e) => surChangement(e.target.value)} />
    </div>
  );
}
