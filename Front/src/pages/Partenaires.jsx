import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { Hero, FilAriane, TeteSection, MentionDonnees } from "../components/ui.jsx";
import { useDemande, valeursFormulaire } from "../lib/demande.js";

const TEXTES = {
  agence: "Vous construisez des circuits et vous amenez des groupes. Réservez plusieurs séances d'un coup, au tarif de votre contrat.",
  hotel: "Vous orientez vos clients vers nos ateliers. Réservez pour eux, nous vous facturons en fin de mois.",
  scolaire: "Vous venez avec une classe. Tarif scolaire, accompagnateurs gratuits, convention annuelle et dossier pédagogique.",
  entreprise: "Vous cherchez une journée de cohésion qui ait du sens. Ateliers privatisés pour votre personnel, hors séances publiques.",
  institution: "Vous travaillez avec nous dans un cadre conventionné. Quotas et tarifs définis au contrat.",
  association: "Vous accompagnez des publics de la vallée. Tarif solidaire, dans la limite d'un quota annuel."
};

const ETAPES = [
  ["Vous déposez une candidature",
   "Le formulaire en bas de page. Nous répondons sous dix jours ouvrés, après un échange sur vos volumes et vos périodes."],
  ["Nous établissons un contrat",
   "Il fixe la remise, le quota annuel de places, le plafond d'encours, la modalité de règlement et le délai d'annulation. Rien n'est laissé à l'appréciation du moment."],
  ["Vous réservez depuis votre espace",
   "Atelier, séance, nombre de participants, liste nominative si vous en avez une. Le montant s'affiche déjà remisé. Aucune carte n'est demandée."],
  ["Nous vous facturons",
   "À 30 jours, ou une facture mensuelle qui regroupe toutes vos réservations. Vos factures restent consultables dans votre espace."]
];

export default function Partenaires() {
  const portee = useReveal([]);
  const envoyer = useDemande();
  const types = MO.REFERENTIELS.typesPartenaire;

  return (
    <div ref={portee}>
      <Hero compact image="atelierTable" alt="Groupe en atelier à la Maison de l'Oralité"
            surtitre="Partenaires" titre="Amener un groupe, former une équipe"
            lede="Vous réservez pour d'autres que vous : des voyageurs, des élèves, des salariés. Vous n'avez pas à payer atelier par atelier sur un site — vous avez un contrat, un quota et une facture."
            actions={
              <>
                <a className="btn btn--red" href="#candidature">Devenir partenaire</a>
                <Link className="btn btn--light" to="/espace-partenaire">Accéder à mon espace</Link>
              </>
            } />

      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Partenaires" }]} />
      </div>

      {/* --------------------------------------------------- deux publics */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="reveal" style={{ maxWidth: "62ch", marginBottom: "2.5rem" }}>
            <p className="eyebrow">Deux manières de réserver</p>
            <h2 style={{ fontSize: "var(--t-h2)" }}>Le particulier paie, le partenaire est facturé</h2>
            <p className="lede" style={{ marginTop: ".9rem" }}>
              Ce n'est pas une différence de traitement, c'est une différence de situation. Quelqu'un qui
              réserve sa propre place veut régler en trois clics. Une agence qui nous amène quarante
              personnes par saison veut un tarif négocié et une facture mensuelle.
            </p>
          </div>

          <div className="choix">
            <div className="choix__carte reveal">
              <p className="eyebrow eyebrow--plain">Particulier</p>
              <h3>Vous réservez pour vous</h3>
              <p className="muted" style={{ fontSize: ".94rem" }}>
                Vous choisissez une séance, vous payez par carte, votre place est bloquée immédiatement.
              </p>
              <ul>
                <li>Tarif public affiché avant le clic</li>
                <li>Paiement par carte bancaire, en ligne</li>
                <li>Confirmation immédiate par e-mail</li>
                <li>Annulation sans frais jusqu'à 7 jours avant</li>
                <li>Aucun compte à créer</li>
              </ul>
              <Link className="btn btn--ghost" to="/reserver">Réserver un atelier</Link>
            </div>

            <div className="choix__carte reveal d1" style={{ borderColor: "var(--red)" }}>
              <p className="eyebrow">Partenaire</p>
              <h3>Vous réservez pour d'autres</h3>
              <p className="muted" style={{ fontSize: ".94rem" }}>
                Vous disposez d'un espace, d'un contrat et d'un quota. Aucun paiement ne transite par le site.
              </p>
              <ul>
                <li>Tarif préférentiel appliqué automatiquement</li>
                <li>Réservation de plusieurs places en une fois</li>
                <li>Quota annuel suivi en temps réel</li>
                <li>Facturation à 30 jours ou mensuelle groupée</li>
                <li>Historique et factures dans votre espace</li>
              </ul>
              <Link className="btn btn--red" to="/espace-partenaire">Accéder à mon espace</Link>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- profils */}
      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Avec qui nous travaillons" titre="Six profils de partenaires"
                       lede="Les conditions ne sont pas les mêmes selon que vous amenez des voyageurs, une classe ou vos salariés. Chaque contrat fixe sa remise, son quota et sa modalité de règlement." />
          <div className="grid grid--3">
            {types.map((t, i) => (
              <article className={`reveal d${i % 4}`} key={t.id}
                       style={{ border: "1px solid var(--rule)", padding: "1.6rem" }}>
                <p className="eyebrow">0{i + 1}</p>
                <h3 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>{t.label}</h3>
                <p className="muted" style={{ fontSize: ".93rem" }}>{TEXTES[t.id]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- comment ça marche */}
      <section className="section">
        <div className="wrap">
          <TeteSection surtitre="Comment ça marche" titre="Quatre étapes, une seule fois" />
          <div className="numlist">
            {ETAPES.map(([t, d], i) => (
              <div className={`numitem reveal d${i}`} key={t}>
                <span className="numitem__n">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{t}</h3><p className="muted">{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ candidature */}
      <section className="section section--paper2" id="candidature">
        <div className="wrap">
          <div className="detail">
            <div>
              <p className="eyebrow">Candidature</p>
              <h2 style={{ fontSize: "var(--t-h2)", marginBottom: ".8rem" }}>Devenir partenaire</h2>
              <p className="lede" style={{ marginBottom: "2rem" }}>
                Dites-nous qui vous êtes et ce que vous amenez. Nous revenons vers vous pour caler les conditions.
              </p>

              <form className="form" onSubmit={(e) => {
                e.preventDefault();
                envoyer({ ...valeursFormulaire(e.currentTarget), objet: "partenariat" },
                  "Votre candidature apparaît dans le back-office, écran « Messages et demandes ». Le partenaire sera créé au moment de la signature du contrat.");
                e.currentTarget.reset();
              }}>
                <div className="form__row">
                  <div className="field"><label htmlFor="pa-raison">Raison sociale</label>
                    <input id="pa-raison" name="cible" required /></div>
                  <div className="field">
                    <label htmlFor="pa-type">Type de structure</label>
                    <select id="pa-type" name="typePartenaire">
                      {types.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form__row">
                  <div className="field"><label htmlFor="pa-nom">Personne à contacter</label>
                    <input id="pa-nom" name="nom" required /></div>
                  <div className="field"><label htmlFor="pa-mail">E-mail professionnel</label>
                    <input id="pa-mail" name="email" type="email" required /></div>
                </div>
                <div className="form__row">
                  <div className="field"><label htmlFor="pa-tel">Téléphone</label>
                    <input id="pa-tel" name="telephone" type="tel" /></div>
                  <div className="field"><label htmlFor="pa-vol">Volume annuel estimé (personnes)</label>
                    <input id="pa-vol" name="personnes" type="number" min="1" defaultValue="50" /></div>
                </div>
                <div className="field">
                  <label htmlFor="pa-msg">Ce que vous cherchez</label>
                  <textarea id="pa-msg" name="message" rows="5" required
                            placeholder="Périodes, types de groupes, ateliers visés, contraintes de facturation" />
                </div>
                <MentionDonnees>
                  Ces informations servent uniquement à instruire votre candidature. Elles ne sont
                  ni partagées, ni vendues, ni transmises à des tiers (loi 09-08).
                </MentionDonnees>
                <div><button className="btn btn--red" type="submit">Envoyer la candidature</button></div>
              </form>
            </div>

            <aside className="panel">
              <div className="panel__head"><p className="meta">Ce qui figure au contrat</p></div>
              <div className="panel__body">
                <Ligne k="Remise" v="10 à 50 %" />
                <Ligne k="Quota annuel" v="En places" />
                <Ligne k="Plafond d'encours" v="En dirhams" />
                <Ligne k="Règlement" v="30 jours ou mensuel" />
                <Ligne k="Annulation" v="72 h avant" />
                <Ligne k="Durée" v="12 mois reconductibles" dernier />
                <p className="panel__note">
                  Les valeurs ci-dessus sont des ordres de grandeur de la maquette. Chaque contrat est
                  négocié, puis saisi dans le back-office : c'est lui qui pilote ensuite les tarifs
                  affichés dans votre espace.
                </p>
                <Link className="btn btn--ghost" to="/contact">Poser une question</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

function Ligne({ k, v, dernier }) {
  return (
    <div className="panel__row" style={dernier ? { borderBottom: 0 } : undefined}>
      <span>{k}</span><span>{v}</span>
    </div>
  );
}
