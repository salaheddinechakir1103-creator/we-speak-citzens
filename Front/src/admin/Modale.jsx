import { useEffect, useRef } from "react";
import { gsap, EASE, mouvementReduit } from "../lib/anim.js";

export default function Modale({ ouverte, titre, texte, surAnnuler, surConfirmer, libelleConfirmer = "Confirmer" }) {
  const boite = useRef(null);

  useEffect(() => {
    if (!ouverte || mouvementReduit()) return;
    gsap.fromTo(boite.current, { scale: 0.96, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.26, ease: EASE.moOut });
  }, [ouverte]);

  useEffect(() => {
    if (!ouverte) return;
    const auClavier = (e) => { if (e.key === "Escape") surAnnuler(); };
    document.addEventListener("keydown", auClavier);
    return () => document.removeEventListener("keydown", auClavier);
  }, [ouverte, surAnnuler]);

  return (
    <div className={"modal" + (ouverte ? " is-open" : "")} role="dialog" aria-modal="true">
      <div className="modal__box" ref={boite}>
        <h3>{titre}</h3>
        <p>{texte}</p>
        <div className="modal__foot">
          <button className="b" type="button" onClick={surAnnuler}>Annuler</button>
          <button className="b b--red" type="button" onClick={surConfirmer}>{libelleConfirmer}</button>
        </div>
      </div>
    </div>
  );
}
