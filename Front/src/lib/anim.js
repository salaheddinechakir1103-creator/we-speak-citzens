/* ============================================================================
   MAISON DE L'ORALITÉ — Couche d'animation (GSAP)
   ----------------------------------------------------------------------------
   Toutes les courbes sont des cubiques de Bézier, déclarées une seule fois et
   reprises telles quelles depuis tokens.css. C'est la condition pour qu'une
   apparition pilotée par GSAP et un survol piloté par une transition CSS aient
   exactement le même caractère : mêmes points de contrôle, même sensation.

   GSAP n'accepte pas nativement une chaîne `cubic-bezier(...)`. CustomEase, lui,
   comprend la notation abrégée « x1,y1,x2,y2 » de cubic-bezier.com — c'est donc
   par là que passent les valeurs de la charte.
   ============================================================================ */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger, CustomEase);

/* --------------------------------------------------------------- courbes */
/* Reprises à l'identique de tokens.css :
     --ease     : cubic-bezier(.22,.61,.36,1)
     --ease-out : cubic-bezier(.16,1,.3,1)                                   */
export const BEZIER = {
  mo: ".22,.61,.36,1",      // courbe générale de la charte
  moOut: ".16,1,.3,1",      // sortie longue, très amortie
  moIn: ".55,.06,.68,.19",  // entrée sèche, pour ce qui disparaît
  moDoux: ".33,1,.68,1"     // adoucissement des grands déplacements
};

/* CustomEase est enregistré au chargement du module ; si une version de GSAP
   ne l'expose pas, on retombe sur les courbes intégrées les plus proches. */
function enregistrer(nom, valeurs, repli) {
  try {
    CustomEase.create(nom, valeurs);
    return nom;
  } catch (e) {
    console.warn("[MO] CustomEase indisponible pour", nom, "— repli sur", repli);
    return repli;
  }
}

export const EASE = {
  mo: enregistrer("mo", BEZIER.mo, "power2.out"),
  moOut: enregistrer("mo-out", BEZIER.moOut, "power3.out"),
  moIn: enregistrer("mo-in", BEZIER.moIn, "power2.in"),
  moDoux: enregistrer("mo-doux", BEZIER.moDoux, "power3.out")
};

/* Durées, alignées sur --dur-1/2/3 de tokens.css (en secondes ici). */
export const DUREE = { courte: 0.16, moyenne: 0.32, longue: 0.62 };

/* --------------------------------------------------------- accessibilité */
export function mouvementReduit() {
  return typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ==========================================================================
   Apparition au défilement
   --------------------------------------------------------------------------
   Remplace l'IntersectionObserver de la maquette HTML. ScrollTrigger gère
   nativement le cas qui posait problème : un bloc franchi d'un saut d'ancre
   est considéré comme passé, donc révélé, au lieu de rester invisible.
   ========================================================================== */
export function useReveal(deps = []) {
  const portee = useRef(null);

  useLayoutEffect(() => {
    const racine = portee.current;
    if (!racine) return;

    const cibles = racine.querySelectorAll(".reveal");
    if (!cibles.length) return;

    if (mouvementReduit()) {
      gsap.set(cibles, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      cibles.forEach((el) => {
        /* .d1 à .d4 reprennent les décalages de la maquette HTML. */
        const retard =
          (el.classList.contains("d1") && 0.07) ||
          (el.classList.contains("d2") && 0.14) ||
          (el.classList.contains("d3") && 0.21) ||
          (el.classList.contains("d4") && 0.28) || 0;

        gsap.fromTo(
          el,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: DUREE.longue,
            delay: retard,
            ease: EASE.moOut,
            scrollTrigger: {
              trigger: el,
              start: "top 94%",
              once: true
            }
          }
        );
      });
    }, racine);

    ScrollTrigger.refresh();
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return portee;
}

/* ==========================================================================
   Héros : l'image se détend de 1.06 à 1, le texte monte derrière elle
   ========================================================================== */
export function useHero() {
  const portee = useRef(null);

  useLayoutEffect(() => {
    const racine = portee.current;
    if (!racine) return;
    if (mouvementReduit()) return;

    const ctx = gsap.context(() => {
      const image = racine.querySelector(".hero__media img");
      const lignes = racine.querySelectorAll(
        ".hero__devise, .hero h1, .hero__lede, .hero__actions"
      );

      const tl = gsap.timeline();
      if (image) {
        tl.fromTo(image, { scale: 1.06 }, { scale: 1, duration: 1.6, ease: EASE.moOut }, 0);
      }
      if (lignes.length) {
        tl.fromTo(
          lignes,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.8, ease: EASE.moOut, stagger: 0.09 },
          0.12
        );
      }

      /* Parallaxe discrète : l'image recule un peu pendant le défilement.
         6 % de course, pas davantage : au-delà, l'effet se remarque. */
      if (image) {
        gsap.to(image, {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: racine, start: "top top", end: "bottom top", scrub: true }
        });
      }
    }, racine);

    return () => ctx.revert();
  }, []);

  return portee;
}

/* ==========================================================================
   Transition entre les pages — courte, sinon elle se paie à chaque clic
   ========================================================================== */
export function usePageTransition(cle) {
  const portee = useRef(null);

  useLayoutEffect(() => {
    const racine = portee.current;
    if (!racine || mouvementReduit()) return;
    const anim = gsap.fromTo(
      racine,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: DUREE.moyenne, ease: EASE.mo, clearProps: "transform" }
    );
    return () => anim.kill();
  }, [cle]);

  return portee;
}

/* ==========================================================================
   Compteurs du tableau de bord et de l'espace partenaire
   ========================================================================== */
export function useCompteur(valeur, options = {}) {
  const ref = useRef(null);
  const { format = (v) => Math.round(v).toLocaleString("fr-FR"), duree = 1 } = options;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cible = Number(valeur) || 0;
    if (mouvementReduit()) { el.textContent = format(cible); return; }

    const etat = { v: 0 };
    const anim = gsap.to(etat, {
      v: cible,
      duration: duree,
      ease: EASE.moOut,
      onUpdate: () => { el.textContent = format(etat.v); },
      onComplete: () => { el.textContent = format(cible); }
    });

    /* Filet de sécurité : dans un onglet d'arrière-plan, requestAnimationFrame
       est gelé et le compte pourrait rester figé sur une valeur intermédiaire.
       Un chiffre faux est pire qu'un chiffre non animé. */
    const filet = setTimeout(() => {
      if (anim.progress() < 1) { anim.kill(); el.textContent = format(cible); }
    }, duree * 1000 + 600);

    return () => { clearTimeout(filet); anim.kill(); el.textContent = format(cible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valeur]);

  return ref;
}

/* ==========================================================================
   Barres de progression (quotas, pages consultées)
   ========================================================================== */
export function useBarres(deps = []) {
  const portee = useRef(null);

  useLayoutEffect(() => {
    const racine = portee.current;
    if (!racine) return;
    const barres = racine.querySelectorAll("[data-barre]");
    if (!barres.length) return;

    if (mouvementReduit()) {
      barres.forEach((b) => { b.style.transform = "scaleX(1)"; });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        barres,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.8,
          ease: EASE.moOut,
          stagger: 0.07,
          transformOrigin: "left center"
        }
      );
    }, racine);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return portee;
}

/* ==========================================================================
   Tiroirs et panneaux
   --------------------------------------------------------------------------
   Règle que l'on s'impose : un changement d'ÉTAT (ouvert / fermé) se fait par
   une classe CSS, jamais par GSAP. Une transition CSS s'exécute même quand
   requestAnimationFrame est gelé — onglet d'arrière-plan, fenêtre réduite,
   économiseur de batterie. Si l'ouverture d'un tiroir dépendait de GSAP, elle
   pourrait ne jamais se produire, et l'écran resterait bloqué.

   GSAP garde ce qui est décoratif : la cascade des champs à l'intérieur.
   Une cascade manquée ne coûte rien ; un tiroir qui ne s'ouvre pas, si.
   ========================================================================== */

/* Entrée en cascade des champs, une fois le tiroir ouvert. */
export function animerChamps(racine) {
  if (!racine || mouvementReduit()) return;
  const champs = racine.querySelectorAll(".f, .f2, .f3, .fieldset");
  if (!champs.length) return;

  const anim = gsap.fromTo(
    champs,
    { opacity: 0, y: 12 },
    {
      opacity: 1, y: 0, duration: 0.42, ease: EASE.moOut, stagger: 0.025, delay: 0.08,
      clearProps: "opacity,transform"
    }
  );

  /* Même filet que pour les compteurs : un formulaire resté à opacité zéro
     parce que l'onglet était en arrière-plan serait illisible. */
  const total = 0.08 + 0.42 + 0.025 * champs.length;
  setTimeout(() => {
    if (anim.progress() < 1) { anim.kill(); gsap.set(champs, { clearProps: "opacity,transform" }); }
  }, total * 1000 + 600);

  return anim;
}

/* ==========================================================================
   Lignes de tableau, cartes : entrée en cascade après un filtrage
   ========================================================================== */
export function useCascade(deps = [], selecteur = ":scope > *") {
  const portee = useRef(null);

  useLayoutEffect(() => {
    const racine = portee.current;
    if (!racine || mouvementReduit()) return;
    const items = racine.querySelectorAll(selecteur);
    if (!items.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, ease: EASE.moOut, stagger: 0.035, clearProps: "transform" }
      );
    }, racine);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return portee;
}

/* ==========================================================================
   Étapes du tunnel de réservation
   ========================================================================== */
export function animerEtape(el, sens = 1) {
  if (!el || mouvementReduit()) return;
  gsap.fromTo(
    el,
    { opacity: 0, x: 26 * sens },
    { opacity: 1, x: 0, duration: 0.5, ease: EASE.moOut, clearProps: "transform" }
  );
}

/* Coche de confirmation : un rebond court, une seule fois. */
export function animerConfirmation(el) {
  if (!el || mouvementReduit()) return;
  gsap.fromTo(
    el,
    { scale: 0.7, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.6, ease: EASE.moDoux }
  );
}

export { gsap, ScrollTrigger, CustomEase };
