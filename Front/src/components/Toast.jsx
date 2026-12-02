import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { gsap, EASE, mouvementReduit } from "../lib/anim.js";

/* Notification brève. Un seul message à la fois : deux toasts empilés ne se
   lisent pas, et celui qui compte est toujours le dernier. */
const Contexte = createContext(() => {});

export function useToast() { return useContext(Contexte); }

export function FournisseurToast({ children }) {
  const [message, setMessage] = useState(null);
  const boite = useRef(null);
  const minuterie = useRef(null);

  const montrer = useCallback((titre, texte) => {
    setMessage({ titre, texte, cle: Date.now() });
  }, []);

  useEffect(() => {
    if (!message) return;
    const el = boite.current;
    if (el && !mouvementReduit()) {
      gsap.fromTo(el, { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.32, ease: EASE.moOut });
    }
    clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => {
      if (el && !mouvementReduit()) {
        gsap.to(el, {
          opacity: 0, y: 10, duration: 0.24, ease: EASE.moIn,
          onComplete: () => setMessage(null)
        });
      } else setMessage(null);
    }, 5200);
    return () => clearTimeout(minuterie.current);
  }, [message]);

  return (
    <Contexte.Provider value={montrer}>
      {children}
      {message && (
        <div className="toast" role="status" ref={boite} key={message.cle}>
          <b>{message.titre}</b>{message.texte}
        </div>
      )}
    </Contexte.Provider>
  );
}
