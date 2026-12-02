import { useCallback, useEffect, useState } from "react";
import { reservationsAdmin } from "../api/index.js";
import I from "./icones.jsx";
import { dateCourt, dateHeure, prixSec } from "../lib/format.js";
import { useToast } from "../components/Toast.jsx";

/* ============================================================================
   Réservations — lues sur l'API.

   Toutes les réservations enregistrées en base : celles des partenaires
   (portail) et celles des particuliers (site public). L'équipe valide ici
   les demandes hors quota, ou annule une réservation.
   ========================================================================== */

const ETATS = { confirmee: ["ok", "Confirmée"], en_attente: ["warn", "À valider"], annulee: ["stop", "Annulée"], realisee: ["info", "Réalisée"] };
const REGLEMENTS = { paye: ["ok", "Payé en ligne"], a_facturer: ["warn", "À facturer"], facture: ["info", "Facturé"], regle: ["ok", "Réglé"], attente: ["", "En attente"] };

export default function ReservationsEnDirect() {
  const toast = useToast();
  const [lignes, setLignes] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [q, setQ] = useState("");
  const [filtre, setFiltre] = useState("");

  const charger = useCallback(() => {
    reservationsAdmin.liste()
      .then((d) => { setLignes(d); setErreur(null); })
      .catch((e) => setErreur(e.message));
  }, []);

  useEffect(() => { charger(); }, [charger]);

  async function agir(r, action) {
    try {
      if (action === "confirmer") await reservationsAdmin.confirmer(r.id);
      else await reservationsAdmin.annuler(r.id);
      toast(action === "confirmer" ? "Réservation validée" : "Réservation annulée", r.reference);
      charger();
    } catch (e) {
      toast("Action impossible", e.message);
    }
  }

  let rows = lignes || [];
  const t = q.trim().toLowerCase();
  if (t) rows = rows.filter((r) => [r.reference, r.nom, r.atelier, r.email].some((v) => String(v || "").toLowerCase().includes(t)));
  if (filtre === "partenaire") rows = rows.filter((r) => r.typeClient === "partenaire");
  if (filtre === "client") rows = rows.filter((r) => r.typeClient === "client");
  if (filtre === "en_attente") rows = rows.filter((r) => r.statut === "en_attente");

  return (
    <div className="card2">
      <div className="toolbar">
        <div className="search">
          <I.search />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une référence, un nom, un atelier" />
        </div>
        <div className="seg">
          {[["", "Toutes"], ["partenaire", "Partenaires"], ["client", "Particuliers"], ["en_attente", "À valider"]].map(([v, l]) => (
            <button key={v} type="button" aria-pressed={filtre === v} onClick={() => setFiltre(v)}>{l}</button>
          ))}
        </div>
        <div className="toolbar__end">
          <span className="count">{rows.length} réservation{rows.length > 1 ? "s" : ""} · base de données</span>
          <button className="b" type="button" onClick={charger}>Actualiser</button>
        </div>
      </div>

      <div className="tablewrap">
        {erreur ? (
          <div className="empty2"><h3>Impossible de charger les réservations</h3><p>{erreur}</p></div>
        ) : !lignes ? (
          <div className="empty2"><h3>Chargement…</h3></div>
        ) : rows.length === 0 ? (
          <div className="empty2"><h3>Rien à afficher</h3><p>Aucune réservation ne correspond.</p></div>
        ) : (
          <table className="t">
            <thead>
              <tr><th>Référence</th><th>Public</th><th>Atelier</th><th>Pers.</th><th>Montant</th><th>Règlement</th><th>État</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const [tonE, libE] = ETATS[r.statut] || ["", r.statut];
                const [tonR, libR] = REGLEMENTS[r.statutPaiement] || ["", r.statutPaiement];
                return (
                  <tr key={r.id}>
                    <td><span className="t__title">{r.reference}</span><span className="t__sub">{dateCourt(r.date)}</span></td>
                    <td>
                      {r.typeClient === "partenaire"
                        ? <><span className="tag tag--info">Partenaire</span><span className="t__sub">{r.partenaire}</span></>
                        : <><span className="tag tag--flat">Particulier</span><span className="t__sub">{r.nom}</span></>}
                    </td>
                    <td><span className="t__title">{r.atelier}</span><span className="t__sub">{dateHeure(r.dateSeance)}</span></td>
                    <td>{r.participants}</td>
                    <td>{prixSec(r.montantNet)}{r.remise ? <span className="t__sub">remise {r.remise} %</span> : null}</td>
                    <td><span className={`tag tag--${tonR}`}>{libR}</span></td>
                    <td><span className={`tag tag--${tonE}`}>{libE}</span></td>
                    <td>
                      <div className="t__actions">
                        {r.statut === "en_attente" && (
                          <button className="b b--sm" type="button" onClick={() => agir(r, "confirmer")}>Valider</button>
                        )}
                        {r.statut !== "annulee" && r.statut !== "realisee" && (
                          <button className="b b--sm b--ghost" type="button" onClick={() => agir(r, "annuler")}>Annuler</button>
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
