import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import { usePageTransition } from "../lib/anim.js";

/* Correspondance page → entrée de menu à surligner. Une fiche de détail
   surligne l'entrée de sa rubrique parente. */
const RUBRIQUE = {
  "/la-maison": "maison",
  "/programmation": "programmation",
  "/exposition": "programmation",
  "/visiter": "visiter",
  "/zawya": "visiter",
  "/douirya": "visiter",
  "/ateliers": "ateliers",
  "/atelier": "ateliers",
  "/reserver": "ateliers",
  "/partenaires": "ateliers",
  "/espace-partenaire": "ateliers",
  "/panier": "boutique",
  "/commander": "boutique",
  "/ressources": "ressources",
  "/ressource": "ressources",
  "/awal": "ressources",
  "/ouvrage": "ressources",
  "/boutique": "boutique",
  "/produit": "boutique"
};

export default function Layout() {
  const { pathname } = useLocation();
  const racine = pathname.split("/").slice(0, 2).join("/");
  const portee = usePageTransition(pathname);

  return (
    <>
      <a className="skip" href="#main">Aller au contenu</a>
      <Header navActif={RUBRIQUE[racine]} />
      <main id="main" ref={portee}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
