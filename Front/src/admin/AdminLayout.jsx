import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../api/Session.jsx";
import * as MO from "../lib/store.js";
import RES, { GROUPES } from "./schemas.jsx";
import I from "./icones.jsx";
import { usePageTransition } from "../lib/anim.js";
import { useToast } from "../components/Toast.jsx";
import Modale from "./Modale.jsx";

export default function AdminLayout() {
  const [theme, setTheme] = useState(() => localStorage.getItem("mo.admin.theme") || "light");
  const [menu, setMenu] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [reinit, setReinit] = useState(false);
  const { pathname } = useLocation();
  const naviguer = useNavigate();
  const { nom, role, deconnexion } = useSession();

  async function quitter() {
    await deconnexion();
    naviguer("/admin/connexion", { replace: true });
  }
  /* useParams ne remonte pas les paramètres des routes enfants jusqu'ici :
     on lit le module directement dans le chemin. */
  const entite = pathname.replace(/^\/admin\/?/, "").split("/")[0] || null;
  const toast = useToast();
  const portee = usePageTransition(pathname);

  MO.useVersion();   // les pastilles de la barre latérale suivent les écritures

  useEffect(() => {
    document.documentElement.setAttribute("data-admin-theme", theme);
    localStorage.setItem("mo.admin.theme", theme);
    /* Le fond du back-office doit couvrir toute la page, pas seulement
       le conteneur : sinon le blanc du site public réapparaît au rebond
       du défilement. */
    document.body.style.background = theme === "dark" ? "#100D0C" : "#F5F2F0";
    return () => { document.body.style.background = ""; };
  }, [theme]);

  useEffect(() => { setMenu(false); }, [pathname]);

  const def = entite ? RES[entite] : null;
  const titre = def ? def.label : "Tableau de bord";
  const fil = def ? def.groupe : "Pilotage";

  useEffect(() => { document.title = `${titre} — Back-office MO`; }, [titre]);

  function chercherModule(e) {
    if (e.key !== "Enter") return;
    const q = MO.normalise(recherche);
    const trouve = Object.keys(RES).find((k) => MO.normalise(RES[k].label).includes(q));
    if (trouve) { setRecherche(""); e.target.blur(); naviguer(`/admin/${trouve}`); }
    else toast("Recherche", `Aucun module ne correspond à « ${recherche} ».`);
  }

  return (
    <div className="admin app">
      <aside className={"side" + (menu ? " is-open" : "")}>
        <div className="side__brand">
          <span className="side__mark" aria-hidden="true">MO</span>
          <span>
            <span className="side__name">Maison de l'Oralité</span>
            <span className="side__sub">Back-office</span>
          </span>
        </div>

        <nav className="side__nav" aria-label="Modules d'administration">
          <NavLink end className={({ isActive }) => "side__link" + (isActive ? " is-active" : "")} to="/admin">
            <I.dash />Tableau de bord
          </NavLink>

          {GROUPES.map((g) => {
            const cles = Object.keys(RES).filter((k) => RES[k].groupe === g);
            if (!cles.length) return null;
            return (
              <div key={g}>
                <p className="side__group">{g}</p>
                {cles.map((k) => {
                  const d = RES[k];
                  const n = d.pastille ? d.pastille() : MO.list(k).length;
                  return (
                    <NavLink key={k} to={`/admin/${k}`}
                             className={({ isActive }) => "side__link" + (isActive ? " is-active" : "")}>
                      <d.icon />{d.label}
                      {n ? <span className="side__count">{n}</span> : null}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}

          {/* La page « Paramètres » a été retirée. Le seul réglage qui reste
              utile à une maquette — repartir du jeu de données d'origine —
              vit ici, discrètement. */}
          <p className="side__group">Maquette</p>
          <button className="side__link" type="button" style={{ width: "100%", background: "none", border: 0, cursor: "pointer" }}
                  onClick={() => setReinit(true)}>
            <I.reset />Réinitialiser les données
          </button>
        </nav>

        <div className="side__foot">
          <span className="side__avatar" aria-hidden="true">{initiales(nom)}</span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", color: "#fff", fontSize: ".82rem" }}>{nom || "—"}</span>
            <span style={{ fontSize: ".7rem", color: "#8C817C" }}>{role || ""}</span>
          </span>
          <button type="button" onClick={quitter}
                  style={{ marginInlineStart: "auto", fontSize: ".72rem", color: "#8C817C",
                           background: "none", border: 0, cursor: "pointer" }}>
            Quitter
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar2">
          <button className="b b--icon b--ghost burger2" type="button"
                  aria-label="Afficher les modules" onClick={() => setMenu((v) => !v)}>
            <I.burger />
          </button>
          <div>
            <p className="topbar2__crumb">{fil}</p>
            <h1>{titre}</h1>
          </div>
          <div className="topbar2__end">
            <div className="search">
              <I.search />
              <input type="search" placeholder="Aller à un module…" aria-label="Rechercher un module"
                     value={recherche} onChange={(e) => setRecherche(e.target.value)}
                     onKeyDown={chercherModule} />
            </div>
            <button className="b b--icon" type="button" aria-label="Changer de thème"
                    onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}>
              <I.moon />
            </button>
            <Link className="b" to="/" target="_blank" rel="noopener noreferrer">
              <I.ext />Voir le site
            </Link>
          </div>
        </header>

        <div className="content" ref={portee}>
          <Outlet />
        </div>
      </div>

      <Modale
        ouverte={reinit}
        titre="Réinitialiser toutes les données ?"
        texte="Tous les contenus créés ou modifiés dans la maquette seront remplacés par le jeu de données d'origine."
        surAnnuler={() => setReinit(false)}
        surConfirmer={() => { MO.reset(); setReinit(false); toast("Données réinitialisées", "Le jeu de départ est restauré."); }}
      />
    </div>
  );
}

/* Deux lettres pour la pastille du pied de barre. */
function initiales(nom) {
  if (!nom) return "MO";
  return nom.split(/\s+/).slice(0, 2).map((m) => m[0]).join("").toUpperCase();
}
