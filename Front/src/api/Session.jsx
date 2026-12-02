import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { auth, session as sessionCourante, surSession } from "./index.js";

/* ============================================================================
   La session côté navigateur, et les gardes de route.

   Rappel utile : ces gardes ne protègent rien. Elles évitent d'afficher un
   écran vide à quelqu'un qui n'y a pas accès, ce qui est une question de
   politesse, pas de sécurité. Qui retire la garde dans la console obtient
   l'écran — et pas une donnée de plus, puisque chaque appel est vérifié par
   le serveur.
   ========================================================================== */

const Contexte = createContext(null);

export function useSession() {
  const contexte = useContext(Contexte);
  if (!contexte) throw new Error("useSession hors de FournisseurSession");
  return contexte;
}

export function FournisseurSession({ children }) {
  const [etat, setEtat] = useState(() => sessionCourante());
  const [pret, setPret] = useState(false);

  /* Au premier rendu : s'il reste un cookie de rafraîchissement valide, la
     session repart seule. C'est le seul endroit où l'application en dépend. */
  useEffect(() => {
    let vivant = true;
    auth.reprendre().finally(() => { if (vivant) setPret(true); });
    return () => { vivant = false; };
  }, []);

  useEffect(() => surSession(setEtat), []);

  const valeur = useMemo(() => ({
    session: etat,
    pret,
    estAgent: etat?.audience === "agent",
    estPartenaire: etat?.audience === "partenaire",
    role: etat?.role ?? null,
    nom: etat?.nom ?? null,
    /* L'API qui a ouvert la session (« historique » ou « hoo »). Les permissions
       ne viennent que de « hoo » : elles servent à masquer ce qui serait refusé,
       le serveur les vérifiant de toute façon. */
    source: etat?.source ?? null,
    permissions: etat?.permissions ?? null,
    peut: (permission) => !etat?.permissions || etat.permissions.includes(permission),
    connexionAgent: auth.connexionAgent,
    connexionPartenaire: auth.connexionPartenaire,
    deconnexion: auth.deconnexion
  }), [etat, pret]);

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

/** Attend la reprise de session avant de trancher : sans cela, un rechargement
    renverrait vers la connexion le temps d'un aller-retour. */
function Attente() {
  return (
    <div className="admin" style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
      <p className="count">Vérification de la session…</p>
    </div>
  );
}

export function ProtegeAgent({ children, roles }) {
  const { session, pret, estAgent, role } = useSession();
  const lieu = useLocation();

  if (!pret) return <Attente />;
  if (!session || !estAgent) {
    return <Navigate to="/admin/connexion" replace state={{ retour: lieu.pathname }} />;
  }
  if (roles && !roles.includes(role)) {
    return (
      <div className="wrap" style={{ paddingBlock: "4rem" }}>
        <p className="eyebrow">Accès refusé</p>
        <h1 style={{ fontSize: "var(--t-h2)" }}>Ce module ne vous est pas ouvert</h1>
        <p className="lede" style={{ marginTop: "1rem" }}>
          Votre profil est « {role} ». Demandez à un administrateur de la Maison.
        </p>
      </div>
    );
  }
  return children;
}

export function ProtegePartenaire({ children, connexion }) {
  const { session, pret, estPartenaire } = useSession();
  if (!pret) return <Attente />;
  if (!session || !estPartenaire) return connexion;
  return children;
}

/** Appel de données avec ses trois états : chargement, erreur, résultat. */
export function useApi(appel, deps = []) {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [charge, setCharge] = useState(false);

  const executer = useCallback(() => {
    let vivant = true;
    setCharge(true);
    setErreur(null);

    appel()
      .then((d) => { if (vivant) setDonnees(d); })
      .catch((e) => { if (vivant) setErreur(e); })
      .finally(() => { if (vivant) setCharge(false); });

    return () => { vivant = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(executer, [executer]);

  return { donnees, erreur, charge, recharger: executer };
}
