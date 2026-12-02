import { useCallback, useEffect, useState } from "react";
import { boutiqueAdmin } from "../api/index.js";
import I from "./icones.jsx";
import { dateHeure, prixSec } from "../lib/format.js";
import { useToast } from "../components/Toast.jsx";

/* ============================================================================
   Commandes de la boutique — lues sur l'API.

   L'équipe prépare les commandes, les marque prêtes, remises au comptoir ou
   expédiées. Annuler une commande remet ses pièces en stock (côté serveur).
   ========================================================================== */

const ETATS = {
  a_preparer: ["warn", "À préparer"], prete: ["info", "Prête"], remise: ["ok", "Remise"],
  expediee: ["ok", "Expédiée"], annulee: ["stop", "Annulée"]
};
const REGLEMENTS = { paye: ["ok", "Payé"], attente: ["", "À régler sur place"] };

/* Les étapes possibles depuis chaque état, selon le mode de remise. */
function suites(c) {
  if (c.statut === "a_preparer") return [["prete", "Prête"]];
  if (c.statut === "prete") return c.mode === "expedition" ? [["expediee", "Expédiée"]] : [["remise", "Remise"]];
  return [];
}

export default function CommandesEnDirect() {
  const toast = useToast();
  const [lignes, setLignes] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [q, setQ] = useState("");
  const [filtre, setFiltre] = useState("");

  const charger = useCallback(() => {
    boutiqueAdmin.commandes()
      .then((d) => { setLignes(d); setErreur(null); })
      .catch((e) => setErreur(e.message));
  }, []);

  useEffect(() => { charger(); }, [charger]);

  async function changer(c, statut) {
    try {
      await boutiqueAdmin.changerStatut(c.id, statut);
      toast(statut === "annulee" ? "Commande annulée" : "Commande mise à jour", c.reference);
      charger();
    } catch (e) {
      toast("Action impossible", e.message);
    }
  }

  let rows = lignes || [];
  const t = q.trim().toLowerCase();
  if (t) rows = rows.filter((c) => [c.reference, c.nom, c.email].some((v) => String(v || "").toLowerCase().includes(t)));
  if (filtre) rows = rows.filter((c) => c.statut === filtre);

  return (
    <div className="card2">
      <div className="toolbar">
        <div className="search">
          <I.search />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une référence, un client" />
        </div>
        <div className="seg">
          {[["", "Toutes"], ["a_preparer", "À préparer"], ["prete", "Prêtes"], ["annulee", "Annulées"]].map(([v, l]) => (
            <button key={v} type="button" aria-pressed={filtre === v} onClick={() => setFiltre(v)}>{l}</button>
          ))}
        </div>
        <div className="toolbar__end">
          <span className="count">{rows.length} commande{rows.length > 1 ? "s" : ""} · base de données</span>
          <button className="b" type="button" onClick={charger}>Actualiser</button>
        </div>
      </div>

      <div className="tablewrap">
        {erreur ? (
          <div className="empty2"><h3>Impossible de charger les commandes</h3><p>{erreur}</p></div>
        ) : !lignes ? (
          <div className="empty2"><h3>Chargement…</h3></div>
        ) : rows.length === 0 ? (
          <div className="empty2"><h3>Rien à afficher</h3><p>Aucune commande ne correspond.</p></div>
        ) : (
          <table className="t">
            <thead>
              <tr><th>Référence</th><th>Client</th><th>Articles</th><th>Remise</th><th>Total</th><th>Règlement</th><th>État</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const [tonE, libE] = ETATS[c.statut] || ["", c.statut];
                const [tonR, libR] = REGLEMENTS[c.statutPaiement] || ["", c.statutPaiement];
                return (
                  <tr key={c.id}>
                    <td><span className="t__title">{c.reference}</span><span className="t__sub">{dateHeure(c.date)}</span></td>
                    <td><span className="t__title">{c.nom}</span><span className="t__sub">{c.email}</span></td>
                    <td>
                      {c.lignes.map((l) => (
                        <span key={l.produitId} className="t__sub">{l.quantite} × {l.titre}</span>
                      ))}
                    </td>
                    <td>{c.mode === "expedition" ? "Expédition" : "Retrait"}</td>
                    <td>{prixSec(c.total)}</td>
                    <td><span className={`tag tag--${tonR}`}>{libR}</span></td>
                    <td><span className={`tag tag--${tonE}`}>{libE}</span></td>
                    <td>
                      <div className="t__actions">
                        {suites(c).map(([s, l]) => (
                          <button key={s} className="b b--sm" type="button" onClick={() => changer(c, s)}>{l}</button>
                        ))}
                        {(c.statut === "a_preparer" || c.statut === "prete") && (
                          <button className="b b--sm b--ghost" type="button" onClick={() => changer(c, "annulee")}>Annuler</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
