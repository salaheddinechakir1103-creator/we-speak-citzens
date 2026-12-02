import { Link } from "react-router-dom";
import * as MO from "../lib/store.js";
import { useToast } from "./Toast.jsx";

export default function Footer() {
  const p = MO.settings();
  const toast = useToast();

  return (
    <div className="footer">
      <div className="wrap">
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="brand">
              <span className="brand__mark" aria-hidden="true">MO</span>
              <span>
                <span className="brand__name">Maison de l'Oralité</span>
                <span className="brand__sub">{p.baseline}</span>
              </span>
            </div>
            <p className="footer__devise">{p.devise}</p>
            <p style={{ fontSize: ".9rem", maxWidth: "34ch" }}>{p.adresse}</p>
            <form
              className="newsletter"
              onSubmit={(e) => {
                e.preventDefault();
                e.currentTarget.reset();
                toast("Inscription enregistrée",
                  "Dans la maquette, rien n'est envoyé. Le branchement se fera sur l'outil de newsletter retenu.");
              }}
            >
              <input type="email" required placeholder="Votre adresse e-mail" aria-label="Adresse e-mail" />
              <button className="btn btn--red btn--sm" type="submit">S'inscrire</button>
            </form>
            <p style={{ fontSize: ".72rem", color: "#8A807C", marginTop: ".6rem", maxWidth: "38ch" }}>
              Une lettre par mois. Vos données ne sont ni partagées ni vendues (loi 09-08).
            </p>
          </div>

          <Colonne titre="Découvrir" liens={[
            ["/la-maison", "La Maison"],
            ["/programmation", "Programmation"],
            ["/exposition", "Exposition en cours"],
            ["/ateliers", "Ateliers"],
            ["/actualites", "Actualités"]
          ]} />

          <Colonne titre="Réserver" liens={[
            ["/reserver", "Réserver un atelier"],
            ["/partenaires", "Devenir partenaire"],
            ["/espace-partenaire", "Espace partenaires"],
            ["/visiter#groupes", "Groupes et scolaires"],
            ["/contact", "Nous écrire"]
          ]} />

          <Colonne titre="Venir" liens={[
            ["/visiter#horaires", "Horaires et tarifs"],
            ["/visiter#acces", "Accès et carte"],
            ["/zawya", "Zawya n'Wawal"],
            ["/douirya", "Douirya n'Wawal"]
          ]} />

          <Colonne titre="Ressources" liens={[
            ["/ressources", "Centre de ressources"],
            ["/awal", "Éditions AWAL"],
            ["/boutique", "La Boutique MO"],
            ["/contact#acces", "Demande d'accès"],
            ["/contact", "Contact et presse"]
          ]} />
        </div>

        <div className="footer__bottom">
          <div>© {new Date().getFullYear()} Maison de l'Oralité — Maquette de travail</div>
          <nav>
            <Link to="/contact">Mentions légales</Link>
            <Link to="/contact">Données personnelles (09-08)</Link>
            <Link to="/admin">Espace d'administration</Link>
          </nav>
        </div>
      </div>
    </div>
  );
}

function Colonne({ titre, liens }) {
  return (
    <div>
      <h4>{titre}</h4>
      <ul>
        {liens.map(([href, l]) => <li key={href + l}><Link to={href}>{l}</Link></li>)}
      </ul>
    </div>
  );
}
