import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useReveal } from "../lib/anim.js";
import { img } from "../lib/images.js";
import { Hero, FilAriane, Ecoute, TeteSection, Faits } from "../components/ui.jsx";

const METHODE = [
  ["Nous demandons avant d'enregistrer, et nous restituons après",
   "Chaque personne enregistrée signe un accord de diffusion daté. Sans cet accord, la fiche existe dans nos archives mais n'est pas publiable — et ne le sera pas. Une copie de l'enregistrement est systématiquement remise à la personne ou à sa famille."],
  ["Nous documentons le contexte autant que le contenu",
   "Une notice indique qui parle, qui a collecté, où, quand, dans quelle langue, et dans quelles conditions le document peut être consulté. Un enregistrement sans contexte est un enregistrement qui ment."],
  ["Nous publions ce qui peut l'être, et nous décrivons le reste",
   "Certains fonds ne sont pas diffusables, d'autres ne sont pas encore numérisés. Ils apparaissent quand même dans le centre de ressources, avec leur statut : savoir qu'une chose existe fait partie du travail."],
  ["Nous faisons transmettre par celles et ceux qui savent",
   "Les ateliers ne sont pas animés par des médiateurs formés à un contenu. Ils sont animés par les tisserandes, les potiers et les conteurs eux-mêmes, rémunérés pour ce travail."]
];

const CHIFFRES = [
  ["Depuis", "2019", "Première campagne de collecte"],
  ["Ressources", "1 240", "Documents inventoriés, dont 318 numérisés"],
  ["Personnes", "176", "Détentrices d'un savoir, enregistrées avec leur accord"],
  ["Publications", "14", "Titres parus aux Éditions AWAL"]
];

export default function LaMaison() {
  const equipe = MO.useStore(() => MO.list("personnes").filter((p) => p.accordDiffusion));
  const portee = useReveal([equipe.length]);

  return (
    <div ref={portee}>
      <Hero compact image="ksarAerial" alt="Vue du ksar d'Aït Ben Haddou"
            surtitre="La Maison" titre="Une maison habitée, pas un musée"
            lede="Un musée conserve ce qui a cessé. Ici, ce qui est gardé continue de se dire, de se tisser et de se cuire." />

      <div className="wrap">
        <FilAriane items={[{ label: "Accueil", href: "/" }, { label: "La Maison" }]} />
      </div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="duo">
            <div className="duo__body reveal">
              <p className="eyebrow">Présentation</p>
              <h2>Rechercher, préserver, transmettre</h2>
              <div className="prose lede" style={{ marginTop: "1.4rem" }}>
                <p>La Maison de l'Oralité est un lieu culturel implanté au cœur du ksar d'Aït Ben Haddou. Son travail s'organise autour de trois gestes, qui sont aussi sa devise : rechercher ce qui se dit encore, préserver ce qui risque de se perdre, transmettre ce qui peut continuer.</p>
                <p>Expositions, ateliers, publications, enregistrements, hospitalité, table : ce ne sont pas des services empilés les uns sur les autres. Ce sont des expressions différentes d'un même projet.</p>
              </div>
            </div>
            <div className="duo__media reveal d1">
              <img src={img("portraitThe", 1200)} alt="Portrait d'un habitant de la vallée" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight section--paper2">
        <div className="wrap">
          <div className="grid grid--4">
            {CHIFFRES.map(([k, v, d], i) => (
              <div className={`reveal d${i}`} key={k}>
                <p className="eyebrow eyebrow--plain">{k}</p>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "2.6rem", lineHeight: 1 }}>{v}</p>
                <p className="muted" style={{ fontSize: ".9rem" }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="histoire">
        <div className="wrap">
          <div className="duo duo--reverse">
            <div className="duo__media reveal">
              <img loading="lazy" src={img("ksarVillage", 1200)} alt="Architecture de terre du ksar" />
            </div>
            <div className="duo__body reveal d1">
              <p className="eyebrow">Histoire du lieu</p>
              <h2>Une maison de terre, rendue à l'usage</h2>
              <div className="prose" style={{ marginTop: "1.4rem", color: "var(--ink-2)" }}>
                <p>Le bâtiment qui abrite la Maison est une maison de terre du ksar, restée vide une vingtaine d'années. Sa restauration a été menée avec des maçons de la vallée, selon les techniques qu'ils tenaient de leurs pères : pisé, enduits de terre, bois de palmier.</p>
                <p>Le chantier lui-même a été documenté. Ce qui devait être une remise en état est devenu la première collecte de la Maison : quarante heures d'enregistrement sur le vocabulaire du bâti, aujourd'hui consultables au centre de ressources.</p>
                <blockquote>« On ne restaure pas une maison de terre en la figeant. On la restaure en la réhabitant. »</blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ink" id="oralite">
        <div className="wrap">
          <div style={{ maxWidth: "64ch" }}>
            <p className="eyebrow">L'oralité</p>
            <h2 style={{ color: "#fff", fontSize: "var(--t-h2)" }}>Ce qui n'est pas écrit n'est pas perdu</h2>
            <div className="prose lede" style={{ marginTop: "1.4rem", color: "#C8BEBA" }}>
              <p>Une grande partie de ce que sait cette vallée n'a jamais été écrite : la manière de mesurer un tour d'eau, l'ordre des gestes d'un tissage, le nom d'un vent, l'ouverture d'un conte. Ces savoirs se transmettent par la voix, le geste et la présence.</p>
              <p>Notre travail ne consiste pas à les figer en textes. Il consiste à les enregistrer, à les documenter avec le soin qu'on accorde à une archive, et à créer les occasions où ils continuent de se transmettre directement.</p>
            </div>
          </div>
          <div style={{ marginTop: "3rem", maxWidth: 720 }}>
            <Ecoute sombre titre="Ouverture de conte — « Il était, il n'était pas »"
                    note={<>0 min 48<br />Collecté en 2025</>} />
          </div>
        </div>
      </section>

      <section className="section" id="missions">
        <div className="wrap">
          <TeteSection surtitre="Missions et méthode" titre="Comment nous travaillons" />
          <div className="numlist">
            {METHODE.map(([t, d], i) => (
              <div className={`numitem reveal d${i}`} key={t}>
                <span className="numitem__n">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{t}</h3><p className="muted">{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--paper2" id="equipe">
        <div className="wrap">
          <TeteSection surtitre="L'équipe" titre="Les personnes de la Maison"
                       lede="Ne figurent ici que les personnes ayant donné leur accord de diffusion." />
          <div className="grid grid--4">
            {equipe.map((p, i) => (
              <article className={`card reveal d${i % 4}`} key={p.id}>
                <div className="card__media card__media--tall">
                  <img loading="lazy" src={img(p.photo, 720)} alt={p.nom} />
                </div>
                <h3 className="card__title" style={{ fontSize: "1.1rem" }}>{p.nom}</h3>
                <p className="meta">{p.role}</p>
                <p className="card__desc">{p.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="partenaires">
        <div className="wrap">
          <TeteSection surtitre="Partenaires" titre="Avec qui nous travaillons" />
          <div className="reveal">
            <Faits lignes={[
              ["Institutions", "Ministère de la Culture · Conseil régional Drâa-Tafilalet · Commune d'Aït Ben Haddou"],
              ["Recherche", "IRCAM · Université Cadi Ayyad · Laboratoires partenaires en anthropologie"],
              ["Artisanat", "Collectif de tisserandes de l'Ounila · Atelier de poterie de Tamdakht · Atelier Bouhali, Ouarzazate"],
              ["Édition et diffusion", "Éditions AWAL · Librairies partenaires au Maroc et en France"],
              ["Professionnels", <>Agences, hôtels, écoles et entreprises sous contrat — <Link className="link" to="/partenaires" style={{ fontSize: "inherit", letterSpacing: 0, textTransform: "none" }}>devenir partenaire</Link></>],
              ["Soutiens", "Mécènes privés et fondations culturelles · Liste détaillée disponible sur demande"]
            ]} />
          </div>
          <p className="muted" style={{ marginTop: "2rem", fontSize: ".86rem" }}>
            Ces mentions sont des exemples de calibrage. La liste réelle sera saisie dans le back-office.
          </p>
        </div>
      </section>

      <section className="section section--tight section--paper2">
        <div className="wrap">
          <div className="duo duo--reverse">
            <div className="duo__media duo__media--wide reveal">
              <img loading="lazy" src={img("entretien", 1200)} alt="Séance d'entretien enregistrée" />
            </div>
            <div className="duo__body reveal d1">
              <p className="eyebrow">Nous confier quelque chose</p>
              <h2>Vous détenez un enregistrement, un carnet, des photographies ?</h2>
              <p className="lede" style={{ marginTop: "1rem" }}>
                La Maison accueille des dépôts de fonds privés, sous convention. Les droits restent à la famille ;
                nous prenons en charge l'inventaire, la conservation et, lorsque c'est souhaité, la numérisation.
              </p>
              <div style={{ marginTop: "2rem" }}>
                <Link className="btn" to="/contact">Nous écrire</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
