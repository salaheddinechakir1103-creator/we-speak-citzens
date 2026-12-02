import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import { FournisseurToast } from "./components/Toast.jsx";
import { FournisseurSession, ProtegeAgent } from "./api/Session.jsx";

import Accueil from "./pages/Accueil.jsx";
import LaMaison from "./pages/LaMaison.jsx";
import Programmation from "./pages/Programmation.jsx";
import Exposition from "./pages/Exposition.jsx";
import Visiter from "./pages/Visiter.jsx";
import Zawya from "./pages/Zawya.jsx";
import Douirya from "./pages/Douirya.jsx";
import Ateliers from "./pages/Ateliers.jsx";
import Atelier from "./pages/Atelier.jsx";
import Reserver from "./pages/Reserver.jsx";
import Partenaires from "./pages/Partenaires.jsx";
import EspacePartenaire from "./pages/EspacePartenaire.jsx";
import Ressources from "./pages/Ressources.jsx";
import Ressource from "./pages/Ressource.jsx";
import Awal from "./pages/Awal.jsx";
import Ouvrage from "./pages/Ouvrage.jsx";
import Boutique from "./pages/Boutique.jsx";
import Panier from "./pages/Panier.jsx";
import Commander from "./pages/Commander.jsx";
import Produit from "./pages/Produit.jsx";
import Actualites from "./pages/Actualites.jsx";
import Article from "./pages/Article.jsx";
import Contact from "./pages/Contact.jsx";

/* Le back-office est chargé à la demande : un visiteur du site public n'a
   aucune raison de télécharger les vingt écrans d'administration. */
const AdminLayout = lazy(() => import("./admin/AdminLayout.jsx"));
const Connexion = lazy(() => import("./admin/Connexion.jsx"));
const TableauDeBord = lazy(() => import("./admin/TableauDeBord.jsx"));
const Module = lazy(() => import("./admin/Module.jsx"));

function Chargement() {
  return (
    <div className="admin" style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
      <p className="count">Chargement du back-office…</p>
    </div>
  );
}

export default function App() {
  return (
    <FournisseurSession>
      <FournisseurToast>
      <Routes>
        {/* ------------------------------------------------ site public */}
        <Route element={<Layout />}>
          <Route path="/" element={<Accueil />} />
          <Route path="/la-maison" element={<LaMaison />} />
          <Route path="/programmation" element={<Programmation />} />
          <Route path="/exposition" element={<Exposition />} />
          <Route path="/exposition/:id" element={<Exposition />} />
          <Route path="/visiter" element={<Visiter />} />
          <Route path="/zawya" element={<Zawya />} />
          <Route path="/douirya" element={<Douirya />} />
          <Route path="/ateliers" element={<Ateliers />} />
          <Route path="/atelier/:id" element={<Atelier />} />
          <Route path="/reserver" element={<Reserver />} />
          <Route path="/partenaires" element={<Partenaires />} />
          <Route path="/espace-partenaire" element={<EspacePartenaire />} />
          <Route path="/ressources" element={<Ressources />} />
          <Route path="/ressource/:id" element={<Ressource />} />
          <Route path="/awal" element={<Awal />} />
          <Route path="/ouvrage/:id" element={<Ouvrage />} />
          <Route path="/boutique" element={<Boutique />} />
          <Route path="/produit/:id" element={<Produit />} />
          <Route path="/panier" element={<Panier />} />
          <Route path="/commander" element={<Commander />} />
          <Route path="/actualites" element={<Actualites />} />
          <Route path="/article/:id" element={<Article />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* -------------------------------------------------- back-office */}
        <Route path="/admin/connexion"
               element={<Suspense fallback={<Chargement />}><Connexion /></Suspense>} />
        {/* La garde n'est qu'une politesse : elle évite d'afficher un écran
            vide. Chaque appel derrière est vérifié par l'API, qui ne délivre
            rien sans jeton valide. */}
        <Route path="/admin"
               element={
                 <ProtegeAgent>
                   <Suspense fallback={<Chargement />}><AdminLayout /></Suspense>
                 </ProtegeAgent>
               }>
          <Route index element={<TableauDeBord />} />
          <Route path=":entite" element={<Module />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </FournisseurToast>
    </FournisseurSession>
  );
}
