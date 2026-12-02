import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { prixSec } from "../lib/format.js";
import { Hero, FilAriane, TeteSection, Faits, Galerie } from "../components/ui.jsx";
import { useDemande, valeursFormulaire } from "../lib/demande.js";

export default function Douirya() {
  const formules = MO.useStore(() => MO.list("formules", { publiesSeulement: true }));
  const portee = useReveal([formules.length]);
  const envoyer = useDemande();

  return (
    <div ref={portee}>
      <Hero compact image="tableMezze2" alt="Table dressée à la Douirya n'Wawal"
            surtitre="Partager la table" titre="Douirya n'Wawal"
            lede="La table de la Maison de l'Oralité. Une cuisine de la vallée, cuisinée par des femmes de la vallée." />

      <div className="wrap">
        <FilAriane items={[
          { label: "Accueil", href: "/" }, { label: "Visiter", href: "/visiter" }, { label: "Douirya n'Wawal" }
        ]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="duo duo--reverse">
            <div className="duo__media reveal">
              <img loading="lazy" src={img("mainsPain", 1200)} alt="Mains pétrissant la pâte" />
            </div>
            <div className="duo__body reveal d1">
              <p className="eyebrow">Le concept</p>
              <h2>Manger fait partie de la transmission</h2>
              <div className="prose lede" style={{ marginTop: "1.4rem" }}>
                <p>La Douirya est la petite maison attenante, où l'on cuisine depuis toujours. Ce qui s'y transmet — l'ordre des gestes, le nom des plats, la mesure de la semoule à la main — relève exactement du même travail que le reste de la Maison.</p>
                <p>La carte est courte et change avec ce que les jardins donnent. Les recettes viennent des familles de la vallée, et sont créditées comme telles.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper2">
        <div className="wrap">
          <TeteSection surtitre="Les formules" titre="Midi, soir et grandes tables"
                       lede="Prix et horaires sont administrés depuis le back-office et changent sans intervention technique." />
          <div className="grid grid--2">
            {formules.map((f, i) => (
              <article className={`card reveal d${i % 4}`} key={f.id}>
                <div className="card__media card__media--wide">
                  <img loading="lazy" src={img(f.image, 1200)} alt={f.nom} />
                </div>
                <h3 className="card__title">{f.nom}</h3>
                <p className="card__desc">{f.description}</p>
                <div className="card__foot">
                  <span>{f.horaire} · {f.jours}</span>
                  <span className="card__price">{prixSec(f.prix)}</span>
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
              <p className="eyebrow">La cuisine et les personnes</p>
              <h2 style={{ fontSize: "var(--t-h2)", marginBottom: "1.5rem" }}>Ce que nous servons, et d'où ça vient</h2>
              <Faits lignes={[
                ["Produits", "Légumes et fruits des jardins de la vallée, huile d'olive de Tamdakht, pain cuit au four du ksar"],
                ["Viandes", "Agneau et volaille d'élevages de la commune, en quantité limitée"],
                ["Régimes", "Une option végétarienne est proposée à chaque service. Autres régimes à signaler à la réservation"],
                ["Équipe", "Quatre cuisinières de la vallée, salariées de la Maison"],
                ["Espaces", "La cour, la salle basse en hiver, la terrasse aux beaux jours"],
                ["Couverts", "32 en intérieur, 48 avec la terrasse"]
              ]} />
              <div style={{ marginTop: "2.5rem" }}>
                <Galerie cles={["tagines", "plat", "tagine", "mainsPain2"]} />
              </div>
            </div>

            <aside className="panel">
              <div className="panel__head">
                <p className="meta">Réserver une table</p>
                <p className="panel__price" style={{ fontSize: "1.3rem", marginTop: ".3rem" }}>
                  Le soir sur réservation
                </p>
              </div>
              <div className="panel__body">
                <form className="form" onSubmit={(e) => {
                  e.preventDefault();
                  envoyer({ ...valeursFormulaire(e.currentTarget), objet: "douirya" });
                  e.currentTarget.reset();
                }}>
                  <div className="field"><label htmlFor="d-nom">Nom</label><input id="d-nom" name="nom" required /></div>
                  <div className="field"><label htmlFor="d-mail">E-mail</label><input id="d-mail" name="email" type="email" required /></div>
                  <div className="form__row">
                    <div className="field"><label htmlFor="d-date">Date</label><input id="d-date" name="cible" type="date" /></div>
                    <div className="field"><label htmlFor="d-pers">Couverts</label><input id="d-pers" name="personnes" type="number" min="1" max="20" defaultValue="2" /></div>
                  </div>
                  <div className="field">
                    <label htmlFor="d-msg">Régimes, allergies</label>
                    <textarea id="d-msg" name="message" rows="3" />
                  </div>
                  <button className="btn btn--red" type="submit">Demander une table</button>
                  <p className="panel__note">
                    Le service du midi se prend sans réservation, dans la limite des places.
                    Vos données servent uniquement à traiter cette demande (loi 09-08).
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
