import { Link, useSearchParams } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { FilAriane, TetePage, MentionDonnees } from "../components/ui.jsx";
import { useDemande, valeursFormulaire } from "../lib/demande.js";

const OBJETS = [
  ["contact", "Question générale"],
  ["atelier", "Réserver un atelier"],
  ["groupe", "Groupe ou visite scolaire"],
  ["zawya", "Séjour à la Zawya n'Wawal"],
  ["douirya", "Table à la Douirya n'Wawal"],
  ["ressource", "Demande d'accès à une ressource"],
  ["partenariat", "Devenir partenaire"],
  ["depot", "Proposer un dépôt de fonds"],
  ["presse", "Presse"],
  ["editorial", "Proposition éditoriale AWAL"]
];

export default function Contact() {
  const [params] = useSearchParams();
  const portee = useReveal([]);
  const envoyer = useDemande();
  const p = MO.settings();

  return (
    <div ref={portee}>
      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "Contact" }]} />
        <TetePage surtitre="Nous écrire" titre="Contact et réservations"
                  lede="Un seul formulaire pour toutes les demandes. C'est l'objet choisi qui oriente le message vers la bonne personne — pas une adresse différente à chaque fois." />
      </div>

      <section className="section" id="reserver">
        <div className="wrap">
          <div className="detail">
            <div>
              <form className="form" onSubmit={(e) => {
                e.preventDefault();
                envoyer(valeursFormulaire(e.currentTarget));
                e.currentTarget.reset();
              }}>
                <div className="field">
                  <label htmlFor="objet">Objet de la demande</label>
                  <select id="objet" name="objet" defaultValue={params.get("objet") || "contact"}>
                    {OBJETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div className="form__row">
                  <div className="field"><label htmlFor="c-nom">Nom et prénom</label>
                    <input id="c-nom" name="nom" required /></div>
                  <div className="field"><label htmlFor="c-mail">E-mail</label>
                    <input id="c-mail" name="email" type="email" required /></div>
                </div>
                <div className="form__row">
                  <div className="field"><label htmlFor="c-tel">Téléphone (facultatif)</label>
                    <input id="c-tel" name="telephone" type="tel" /></div>
                  <div className="field"><label htmlFor="c-pers">Nombre de personnes</label>
                    <input id="c-pers" name="personnes" type="number" min="1" defaultValue="1" /></div>
                </div>
                <div className="field">
                  <label htmlFor="c-cible">Date ou élément concerné (facultatif)</label>
                  <input id="c-cible" name="cible" placeholder="Atelier de tissage du 27/09, chambre Agadir…" />
                </div>
                <div className="field">
                  <label htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" name="message" rows="6" required />
                </div>
                <MentionDonnees />
                <div><button className="btn btn--red" type="submit">Envoyer la demande</button></div>
              </form>

              <div id="acces" style={{ marginTop: "4rem", paddingTop: "3rem", borderTop: "1px solid var(--rule)" }}>
                <p className="eyebrow">Demande d'accès aux ressources</p>
                <h2 style={{ fontSize: "var(--t-h2)" }}>Consulter un document restreint</h2>
                <p className="lede" style={{ marginTop: "1rem" }}>
                  Choisissez « Demande d'accès à une ressource » ci-dessus et indiquez la notice concernée,
                  ainsi que le cadre de votre travail. Une réponse est apportée sous dix jours ouvrés.
                </p>
                <p className="muted" style={{ marginTop: "1rem", fontSize: ".92rem" }}>
                  Pour les documents en consultation sur place, la réponse contient une proposition de
                  rendez-vous en salle de lecture.
                </p>
              </div>
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">La Maison</p>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", marginTop: ".3rem" }}>
                  {p.baseline}
                </p>
              </div>
              <div className="panel__body">
                <div className="panel__row">
                  <span>Adresse</span>
                  <span style={{ textAlign: "end" }}>Ksar d'Aït Ben Haddou<br />45300 Ouarzazate</span>
                </div>
                <div className="panel__row"><span>Téléphone</span><span>{p.telephone}</span></div>
                <div className="panel__row"><span>E-mail</span><span>{p.email}</span></div>
                <div className="panel__row"><span>Presse</span><span>presse@maisondeloralite.ma</span></div>
                <div className="panel__row"><span>Groupes</span><span>groupes@maisondeloralite.ma</span></div>
                <div className="panel__row" style={{ borderBottom: 0 }}>
                  <span>Ressources</span><span>ressources@maisondeloralite.ma</span>
                </div>
                <Link className="btn btn--ghost" to="/visiter#acces">Accès et carte</Link>
                <p className="panel__note">
                  Délais de réponse : 48 h pour une réservation, 10 jours ouvrés pour une demande
                  d'accès documentaire.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <div className="grid grid--3">
            <Bloc surtitre="Où arrivent les demandes" titre="Dans le back-office, pas dans une boîte mail"
                  texte="Chaque envoi crée une ligne dans l'écran « Messages et demandes » du back-office, avec son statut : reçue, confirmée, refusée, close. Essayez : votre demande y apparaîtra." />
            <Bloc surtitre="Protection contre le spam" titre="Sans CAPTCHA tiers" retard="d1"
                  texte="Le filtrage se fera côté serveur (champ piège, limitation de débit), sans service tiers qui collecterait les données des visiteurs." />
            <Bloc surtitre="Loi 09-08" titre="Une mention à côté de chaque formulaire" retard="d2"
                  texte="Usage des données, absence de partage, durée de conservation et droit de suppression sont rappelés partout où des données sont saisies." />
          </div>
        </div>
      </section>
    </div>
  );
}

function Bloc({ surtitre, titre, texte, retard = "" }) {
  return (
    <div className={`reveal ${retard}`}>
      <p className="eyebrow">{surtitre}</p>
      <h3 style={{ fontSize: "var(--t-h3)", marginBottom: ".6rem" }}>{titre}</h3>
      <p className="muted" style={{ fontSize: ".94rem" }}>{texte}</p>
    </div>
  );
}
