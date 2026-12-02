import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import { Hero, FilAriane, TeteSection, Faits } from "../components/ui.jsx";
import { useDemande, valeursFormulaire } from "../lib/demande.js";

export default function Zawya() {
  const chambres = MO.useStore(() => MO.list("chambres", { publiesSeulement: true }));
  const portee = useReveal([chambres.length]);
  const envoyer = useDemande();

  return (
    <div ref={portee}>
      <Hero compact image="chambre3" alt="Chambre de la Zawya n'Wawal"
            surtitre="Séjourner" titre="Zawya n'Wawal"
            lede="L'hospitalité de la Maison de l'Oralité. Pas un hôtel : la manière dont la Maison prolonge l'accueil quand la journée ne suffit pas." />

      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Visiter", href: "/visiter" }, { label: "Zawya n'Wawal" }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="duo">
            <div className="duo__body reveal">
              <p className="eyebrow">Le concept</p>
              <h2>Dormir dans le prolongement du projet</h2>
              <div className="prose lede" style={{ marginTop: "1.4rem" }}>
                <p>Quatre chambres occupent l'étage d'une maison de terre mitoyenne, restaurée avec les mêmes maçons et les mêmes techniques que la Maison elle-même. Les tissages sont ceux de l'atelier, les poteries celles de Tamdakht, et les livres sur les tables ceux des Éditions AWAL.</p>
                <p>Y séjourner, c'est rester après la fermeture : entendre la cour se vider, prendre le petit-déjeuner avec l'équipe qui arrive, et parfois assister à un enregistrement.</p>
              </div>
            </div>
            <div className="duo__media reveal d1">
              <img loading="lazy" src={img("riadSalon", 1200)} alt="Salon intérieur de la Zawya" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Les chambres" titre="Quatre chambres, deux à quatre personnes" />
          <div className="grid grid--2">
            {chambres.map((c, i) => (
              <article className={`card reveal d${i % 4}`} key={c.id}>
                <div className="card__media card__media--wide">
                  <img loading="lazy" src={img(c.image, 1200)} alt={c.nom} />
                </div>
                <h3 className="card__title">{c.nom}</h3>
                <p className="card__desc">{c.equipements}</p>
                <p className="meta">{c.services}</p>
                <div className="card__foot">
                  <span>{c.capacite} personnes</span>
                  <span className="card__price">{prixSec(c.tarif)} / nuit</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="detail">
            <div>
              <p className="eyebrow">Informations pratiques</p>
              <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "1.5rem" }}>Ce qui est compris, ce qui ne l'est pas</h2>
              <Faits lignes={[
                ["Compris", "Petit-déjeuner, thé à l'arrivée, linge de maison, accès au centre de ressources en dehors des heures publiques"],
                ["Non compris", "Repas à la Douirya n'Wawal, ateliers, taxe de séjour communale"],
                ["Arrivée", "À partir de 15 h. Arrivée tardive possible, à signaler à la réservation"],
                ["Départ", "Avant 11 h"],
                ["Enfants", "Bienvenus. Lit d'appoint sur demande dans la chambre Agadir"],
                ["Animaux", "Non acceptés"],
                ["Annulation", "Sans frais jusqu'à 7 jours avant l'arrivée"],
                ["Résidences", "La chambre Awal est réservée aux auteurs et chercheurs en résidence de novembre à février"]
              ]} />
              <div className="legal" style={{ marginTop: "2rem" }}>
                Note de maquette — la gestion fine des disponibilités et le paiement en ligne relèvent du
                Niveau 2 du cahier des charges. En V1, la Zawya se réserve par formulaire ; la demande arrive
                dans le back-office et l'équipe confirme.
              </div>
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">À partir de</p>
                <p className="panel__price">780 MAD</p>
                <p className="meta">par nuit, petit-déjeuner compris</p>
              </div>
              <div className="panel__body">
                <form className="form" onSubmit={(e) => {
                  e.preventDefault();
                  envoyer({ ...valeursFormulaire(e.currentTarget), objet: "zawya" });
                  e.currentTarget.reset();
                }}>
                  <div className="field"><label htmlFor="z-nom">Nom</label><input id="z-nom" name="nom" required /></div>
                  <div className="field"><label htmlFor="z-mail">E-mail</label><input id="z-mail" name="email" type="email" required /></div>
                  <div className="form__row">
                    <div className="field"><label htmlFor="z-arr">Arrivée</label><input id="z-arr" name="cible" type="date" /></div>
                    <div className="field"><label htmlFor="z-pers">Personnes</label><input id="z-pers" name="personnes" type="number" min="1" max="8" defaultValue="2" /></div>
                  </div>
                  <div className="field"><label htmlFor="z-msg">Message</label><textarea id="z-msg" name="message" rows="3" /></div>
                  <button className="btn btn--red" type="submit">Demander une chambre</button>
                  <p className="panel__note">
                    Vos données servent uniquement à traiter cette demande. Elles ne sont ni partagées ni vendues (loi 09-08).
                  </p>
                </form>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
