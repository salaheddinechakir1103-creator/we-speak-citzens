/* Jeu d'icônes du back-office — traits, 16 × 16. */

const base = {
  viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4,
  strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true"
};
const ico = (d) => (p) => <svg {...base} {...p}>{d}</svg>;

export const I = {
  dash: ico(<><rect x="2" y="2" width="5" height="5" /><rect x="9" y="2" width="5" height="9" /><rect x="2" y="9" width="5" height="5" /><path d="M9 13.5h5" /></>),
  expo: ico(<><rect x="2" y="3" width="12" height="9" /><path d="M2 10l3-3 2.5 2.5L11 6l3 3M5.5 6h.01" /></>),
  event: ico(<><rect x="2" y="3" width="12" height="11" /><path d="M2 6.5h12M5.5 2v2M10.5 2v2" /></>),
  atelier: ico(<path d="M3 13V6l5-3 5 3v7M6 13V9h4v4" />),
  ticket: ico(<><path d="M2 5.5h12v2a1.4 1.4 0 000 2.8v2.2H2v-2.2a1.4 1.4 0 000-2.8z" /><path d="M9 5.5v7" strokeDasharray="1.5 1.5" /></>),
  handshake: ico(<><path d="M1.8 6.5l2.6-2.2 3 .7 3-.7 2.8 2.2" /><path d="M4.4 4.3v6.2l3.6 2.2 3.6-2.2V4.3" /><path d="M8 5v7.4" /></>),
  invoice: ico(<><path d="M3.5 2h9v12l-1.8-1.1-1.8 1.1-1.9-1.1L5.3 14 3.5 12.9z" /><path d="M6 5.4h4M6 8h4" /></>),
  demande: ico(<path d="M2.5 4h11v8h-11zM2.5 4l5.5 4 5.5-4" />),
  person: ico(<><circle cx="8" cy="5" r="2.6" /><path d="M2.8 13.5a5.2 5.2 0 0110.4 0" /></>),
  book: ico(<><path d="M3 2.5h6a2 2 0 012 2v9a1.6 1.6 0 00-1.6-1.6H3z" /><path d="M13 2.5v9.4" /></>),
  collection: ico(<><rect x="2" y="4" width="3.2" height="9" /><rect x="6.4" y="4" width="3.2" height="9" /><path d="M11.4 4.6l2.4.7-2 8.3" /></>),
  shop: ico(<path d="M3 5h10l-.8 8.5H3.8zM5.5 5V3.6a2.5 2.5 0 015 0V5" />),
  cart: ico(<><path d="M1.6 2.5h2l1.8 7.4h6.4l1.6-5.4H4.2" /><circle cx="6.4" cy="12.6" r="1.1" /><circle cx="11.4" cy="12.6" r="1.1" /></>),
  tag: ico(<><path d="M2.5 7.6V2.5H7.6L13.5 8.4 8.4 13.5z" /><circle cx="5" cy="5" r=".8" /></>),
  res: ico(<><circle cx="7" cy="7" r="4.4" /><path d="M10.3 10.3L14 14" /></>),
  media: ico(<><rect x="2" y="3" width="12" height="10" /><circle cx="5.5" cy="6.3" r="1" /><path d="M2 11l3.4-3 2.6 2.3L11 7l3 2.8" /></>),
  news: ico(<><rect x="2" y="3" width="12" height="10" /><path d="M4.5 6h4M4.5 8.4h7M4.5 10.6h5" /></>),
  bed: ico(<path d="M2 12V5M2 8.5h12V12M5.5 8.5V6.8h3.2A2 2 0 0110.7 8.5" />),
  table: ico(<path d="M2.5 6.5h11M4 6.5V13M12 6.5V13M8 2.5v4" />),
  clock: ico(<><circle cx="8" cy="8" r="5.6" /><path d="M8 4.8V8l2.2 1.4" /></>),
  price: ico(<path d="M8 2v12M10.8 4.6H6.6a1.9 1.9 0 100 3.8h2.8a1.9 1.9 0 110 3.8H5" />),
  user: ico(<><circle cx="8" cy="5.4" r="2.4" /><path d="M3.4 13a4.6 4.6 0 019.2 0" /></>),
  plus: ico(<path d="M8 3v10M3 8h10" />),
  edit: ico(<path d="M11.2 2.6l2.2 2.2L5.6 12.6 2.6 13.4l.8-3z" />),
  trash: ico(<path d="M3 4.2h10M6.4 4.2V2.8h3.2v1.4M4.4 4.2l.7 9h5.8l.7-9M6.6 6.6v4.2M9.4 6.6v4.2" />),
  search: ico(<><circle cx="7" cy="7" r="4.4" /><path d="M10.3 10.3L14 14" /></>),
  ext: ico(<path d="M9 2.5h4.5V7M13.5 2.5L7.6 8.4M11.5 9.5v3.9H2.6V4.5h4" />),
  check: ico(<path d="M3 8.4l3.2 3.2L13 4.8" />),
  alert: ico(<><circle cx="8" cy="8" r="6" /><path d="M8 5v3.6M8 10.8h.01" /></>),
  eye: ico(<><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="1.9" /></>),
  moon: ico(<path d="M13 9.4A5.6 5.6 0 116.6 3a4.8 4.8 0 006.4 6.4z" />),
  burger: ico(<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />),
  reset: ico(<path d="M13.5 8a5.5 5.5 0 11-1.7-4M13.5 2v3.4h-3.4" />),
  close: ico(<path d="M4 4l8 8M12 4l-8 8" />),
  upload: ico(<><path d="M8 11V3M5 6l3-3 3 3" /><path d="M2.5 10.5v2.2a.8.8 0 00.8.8h9.4a.8.8 0 00.8-.8v-2.2" /></>),
  file: ico(<><path d="M4 2h5l3 3v9H4z" /><path d="M9 2v3h3" /></>)
};

export default I;
