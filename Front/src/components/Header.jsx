import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import NAV from "../nav.js";
import { Chevron, Plus, Fleche, Panier } from "./Icones.jsx";
import * as MO from "../lib/store.js";
import { gsap, EASE, mouvementReduit } from "../lib/anim.js";
import { useToast } from "./Toast.jsx";

/* Un lien du menu peut porter une ancre (« /visiter#horaires ») : react-router
   ne défile pas tout seul vers une ancre, on s'en charge après le rendu. */
function useAncre() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return; }
    const cible = document.querySelector(hash);
    if (!cible) return;
    const t = setTimeout(() => {
      cible.scrollIntoView({ behavior: mouvementReduit() ? "auto" : "smooth", block: "start" });
    }, 80);
    return () => clearTimeout(t);
  }, [pathname, hash]);
}

export default function Header({ navActif }) {
  const [colle, setColle] = useState(false);
  const [tiroir, setTiroir] = useState(false);
  const [ouvert, setOuvert] = useState(null);   // groupe déplié dans le tiroir
  const [langue, setLangue] = useState("fr");
  const refTiroir = useRef(null);
  const toast = useToast();
  const { pathname } = useLocation();

  useAncre();

  /* En-tête qui se rétracte au défilement. */
  useEffect(() => {
    const auDefilement = () => setColle(window.scrollY > 12);
    window.addEventListener("scroll", auDefilement, { passive: true });
    auDefilement();
    return () => window.removeEventListener("scroll", auDefilement);
  }, []);

  /* Le tiroir se referme dès qu'on change de page. */
  useEffect(() => { setTiroir(false); setOuvert(null); }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("is-locked", tiroir);
    const el = refTiroir.current;
    if (!el || mouvementReduit()) return;
    if (!tiroir) return;
    /* Le tiroir commence sous l'en-tête, quelle que soit la position de
       défilement : sinon il recouvre le bouton qui sert à le refermer. */
    const bas = document.getElementById("masthead")?.getBoundingClientRect().bottom || 86;
    el.style.paddingTop = `${Math.max(bas + 20, 96)}px`;
    /* Le glissement du tiroir lui-même est une transition CSS (.drawer.is-open) :
       elle s'exécute même si requestAnimationFrame est gelé. GSAP ne prend en
       charge que la cascade des entrées, qui n'est que décorative. */
    gsap.fromTo(el.querySelectorAll(".drawer__group, .drawer__foot > *"),
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.42, ease: EASE.moOut, stagger: 0.04, delay: 0.14 });
  }, [tiroir]);

  function changerLangue(code) {
    setLangue(code);
    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
    toast(
      "Langue de l'interface",
      code === "ar"
        ? "Bascule RTL démontrée. Les contenus restent en français dans la maquette."
        : "Architecture multilingue en place. Les contenus traduits seront saisis dans le back-office."
    );
  }

  const ouv = MO.ouvertAujourdhui();
  const p = MO.settings();
  const articles = MO.useStore(() => MO.articlesPanier());

  return (
    <>
      <div className="topbar">
        <div className="topbar__in">
          <div className="topbar__status">
            <span className={"dot" + (ouv.ouvert ? "" : " dot--red")} />{ouv.texte}
          </div>
          <div className="topbar__links">
            <Link className="topbar__hide" to="/actualites">Actualités</Link>
            <Link className="topbar__hide" to="/partenaires">Partenaires</Link>
            <Link className="topbar__hide topbar__hide-lg" to="/espace-partenaire">Espace partenaires</Link>
            <Link className="topbar__hide" to="/contact">Contact</Link>
            <div className="lang" role="group" aria-label="Choix de la langue">
              {[["fr", "FR"], ["en", "EN"], ["ar", "عربية"], ["es", "ES"], ["de", "DE"]].map(([code, l]) => (
                <button key={code} type="button" lang={code === "ar" ? "ar" : undefined}
                        aria-current={langue === code} onClick={() => changerLangue(code)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={"masthead" + (colle ? " is-stuck" : "")} id="masthead">
        <div className="masthead__in">
          <Link className="brand" to="/">
            <span className="brand__mark" aria-hidden="true">MO</span>
            <span>
              <span className="brand__name">Maison de l'Oralité</span>
              <span className="brand__sub">{p.baseline}</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Navigation principale">
            {NAV.map((item) => (
              <div className="nav__item" key={item.id}>
                <NavLink
                  className="nav__link"
                  to={item.href}
                  aria-current={navActif === item.id ? "page" : undefined}
                >
                  {item.label}<Chevron />
                </NavLink>
                <div className="submenu">
                  {item.sous.map((s, i) =>
                    s.sep
                      ? <div className="submenu__sep" key={`sep${i}`} />
                      : (
                        <Link to={s.href} key={s.href + i}>
                          {s.label}{s.note && <small>{s.note}</small>}
                        </Link>
                      )
                  )}
                </div>
              </div>
            ))}
          </nav>

          <div className="masthead__cta">
            <Link className="cart-btn" to="/panier"
                  aria-label={articles ? `Panier, ${articles} article${articles > 1 ? "s" : ""}` : "Panier, vide"}>
              <Panier />
              {articles > 0 && <span className="cart-btn__n">{articles}</span>}
            </Link>
            <Link className="btn btn--red btn--sm" to="/reserver">Réserver</Link>
            <button className="burger" type="button" aria-expanded={tiroir}
                    aria-controls="drawer" aria-label="Ouvrir le menu"
                    onClick={() => setTiroir((v) => !v)}>
              <span />
            </button>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------- menu du téléphone */}
      <div className={"drawer" + (tiroir ? " is-open" : "")} id="drawer" ref={refTiroir}>
        {NAV.map((item) => (
          <div className="drawer__group" key={item.id}>
            <button className="drawer__head" type="button"
                    aria-expanded={ouvert === item.id}
                    onClick={() => setOuvert((v) => (v === item.id ? null : item.id))}>
              {item.label}<Plus />
            </button>
            <PanneauTiroir ouvert={ouvert === item.id}>
              <Link to={item.href}><strong>Tout voir</strong></Link>
              {item.sous.filter((s) => !s.sep).map((s, i) => (
                <Link to={s.href} key={s.href + i}>{s.label}</Link>
              ))}
            </PanneauTiroir>
          </div>
        ))}
        <div className="drawer__group"><Link className="drawer__head" to="/actualites">Actualités</Link></div>
        <div className="drawer__group"><Link className="drawer__head" to="/partenaires">Partenaires</Link></div>
        <div className="drawer__group"><Link className="drawer__head" to="/contact">Contact</Link></div>
        <div className="drawer__foot">
          <Link className="btn btn--red" to="/reserver">Réserver un atelier<Fleche /></Link>
          <Link className="btn btn--ghost" to="/panier">
            Voir le panier{articles > 0 ? ` (${articles})` : ""}
          </Link>
          <Link className="btn btn--ghost" to="/espace-partenaire">Espace partenaires</Link>
          <Link className="btn btn--ghost" to="/visiter">Horaires, tarifs et accès</Link>
        </div>
      </div>
    </>
  );
}

/* Accordéon : la hauteur s'anime, sinon le panneau apparaît d'un coup. */
function PanneauTiroir({ ouvert, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const haut = el.firstElementChild?.scrollHeight || 0;
    if (mouvementReduit()) { el.style.maxHeight = ouvert ? "none" : "0px"; return; }
    gsap.to(el, { maxHeight: ouvert ? haut : 0, duration: 0.42, ease: EASE.mo });
  }, [ouvert]);
  return <div className="drawer__panel" ref={ref}><div>{children}</div></div>;
}
