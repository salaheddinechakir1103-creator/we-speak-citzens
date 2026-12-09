import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../api/Session.jsx";
import { auth, HOO } from "../api/index.js";
import { img } from "../lib/images.js";
import { gsap, EASE, mouvementReduit } from "../lib/anim.js";

export default function Connexion() {
  const naviguer = useNavigate();
  const lieu = useLocation();
  const { connexionAgent } = useSession();
  const boite = useRef(null);
  const media = useRef(null);

  const surHoo = auth.source === HOO;
  const [email, setEmail] = useState(surHoo ? "superadmin@maisonoralite.org" : "k.aitoubella@maisondeloralite.ma");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(e) {
    e.preventDefault();
    setErreur(null);
    setEnvoi(true);
    try {
      await connexionAgent(email, motDePasse);
      naviguer(lieu.state?.retour || "/admin", { replace: true });
    } catch (ex) {
      /* Le message vient du serveur et ne dit jamais laquelle des deux valeurs
         est fausse : le distinguer permettrait d'énumérer les comptes. */
      setErreur(ex.message);
    } finally {
      setEnvoi(false);
    }
  }

  useEffect(() => {
    document.title = "Connexion — Back-office MO";
    document.documentElement.setAttribute("data-admin-theme",
      localStorage.getItem("mo.admin.theme") || "light");
  }, []);

  useLayoutEffect(() => {
    if (mouvementReduit()) return;
    const ctx = gsap.context(() => {
      gsap.from(media.current, { opacity: 0, duration: 1, ease: EASE.mo });
      gsap.from(media.current?.querySelector("img"), { scale: 1.08, duration: 1.8, ease: EASE.moOut });
      gsap.from(boite.current?.children, {
        opacity: 0, y: 18, duration: 0.6, ease: EASE.moOut, stagger: 0.07, delay: 0.1
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="admin">
      <div className="login">
        <div className="login__media" ref={media}>
          <img src={img("metierTissage", 1600)} alt="Tisserand au métier vertical" />
          <p className="login__quote">
            Celui qui raconte ne possède pas le récit. Il le garde le temps de le rendre.
            <small>Récits de la vallée d'Ounila — Éditions AWAL</small>
          </p>
        </div>

        <div className="login__form">
          <div className="login__box" ref={boite}>
            <div className="brand2">
              <span className="side__mark" style={{ borderColor: "var(--red)", color: "var(--red)" }} aria-hidden="true">MO</span>
              <span>
                <span style={{ display: "block", fontFamily: "var(--font-display)", fontSize: ".98rem" }}>
                  Maison de l'Oralité
                </span>
                <span className="side__sub" style={{ color: "var(--a-ink-3)" }}>Back-office</span>
              </span>
            </div>

            <h1>Connexion</h1>
            <p className="sub">Accès réservé à l'équipe de la Maison.</p>

            <form onSubmit={soumettre}>
              <div className="f">
                <label htmlFor="mail">Adresse e-mail</label>
                <input type="email" id="mail" value={email} autoComplete="username"
                       onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="f">
                <label htmlFor="pass">Mot de passe</label>
                <input type="password" id="pass" value={motDePasse} autoComplete="current-password"
                       onChange={(e) => setMotDePasse(e.target.value)} required />
              </div>

              {erreur && <p className="login__erreur" role="alert">{erreur}</p>}

              <button className="b b--red" type="submit" disabled={envoi}
                      style={{ width: "100%", padding: ".65rem" }}>
                {envoi ? "Vérification…" : "Se connecter"}
              </button>
            </form>

            {import.meta.env.DEV && (surHoo ? (
              <p className="login__hint">
                <strong>Serveur HouseOfOrality.</strong> Le compte de développement est défini dans
                la section <code>Seed</code> de <code>appsettings.Development.json</code>. Les droits
                viennent des profils attribués au compte ; un compte sans profil se connecte mais
                n'ouvre aucun module.
              </p>
            ) : (
              <p className="login__hint">
                <strong>Comptes de démonstration.</strong> Mot de passe <code>Oralite2026!</code> pour
                les cinq profils du jeu de données. Le mot de passe n'est pas vérifié ici mais par
                l'API, qui compare une empreinte PBKDF2 ; après cinq échecs, le compte se verrouille
                un quart d'heure.
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
