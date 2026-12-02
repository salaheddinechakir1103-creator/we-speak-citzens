/* Traits, 16 × 16, hérités de la maquette HTML. */

const base = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true"
};

export const Fleche = (p) => (
  <svg {...base} {...p}><path d="M2 8h12M9 3l5 5-5 5" /></svg>
);
export const Chevron = (p) => (
  <svg {...base} strokeWidth={1.8} {...p}><path d="M3 6l5 5 5-5" /></svg>
);
export const Plus = (p) => (
  <svg {...base} strokeWidth={1.8} {...p}><path d="M8 2v12M2 8h12" /></svg>
);
export const Moins = (p) => (
  <svg {...base} strokeWidth={1.8} {...p}><path d="M2 8h12" /></svg>
);
export const Panier = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}>
    <path d="M3 5h10l-.8 8.5H3.8z" /><path d="M5.5 5V3.6a2.5 2.5 0 015 0V5" />
  </svg>
);
export const Croix = (p) => (
  <svg {...base} {...p}><path d="M4 4l8 8M12 4l-8 8" /></svg>
);
export const Lecture = (p) => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...p}><path d="M4 2.5v11l10-5.5z" /></svg>
);
export const Pause = (p) => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" {...p}>
    <rect x="3.5" y="2.5" width="3.5" height="11" /><rect x="9" y="2.5" width="3.5" height="11" />
  </svg>
);
export const Coche = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}><path d="M3 8.4l3.2 3.2L13 4.8" /></svg>
);
export const Cadenas = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}>
    <rect x="3" y="7" width="10" height="7" /><path d="M5.5 7V4.8a2.5 2.5 0 015 0V7" />
  </svg>
);
export const Loupe = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}><circle cx="7" cy="7" r="4.4" /><path d="M10.3 10.3L14 14" /></svg>
);
export const Externe = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}>
    <path d="M9 2.5h4.5V7M13.5 2.5L7.6 8.4M11.5 9.5v3.9H2.6V4.5h4" />
  </svg>
);
export const Fichier = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}><path d="M4 2h5l3 3v9H4z" /><path d="M9 2v3h3" /></svg>
);
export const Televerser = (p) => (
  <svg {...base} strokeWidth={1.4} {...p}>
    <path d="M8 11V3M5 6l3-3 3 3" /><path d="M2.5 10.5v2.2a.8.8 0 00.8.8h9.4a.8.8 0 00.8-.8v-2.2" />
  </svg>
);
