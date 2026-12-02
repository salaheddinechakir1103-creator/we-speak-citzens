import { useLayoutEffect, useRef } from "react";
import { gsap, EASE, mouvementReduit } from "../lib/anim.js";
import { prixSec } from "../lib/format.js";

/* ============================================================================
   Graphiques du tableau de bord — SVG, sans bibliothèque.
   Le format d'entrée est celui décrit au module 4 de l'atelier de lancement
   ({ labels, series }) : passer à Chart.js ou Recharts ne touchera pas au
   backend, seulement à ce fichier.
   ============================================================================ */

const VIDE = (
  <div className="empty2"><p>Données indisponibles pour ce graphique.</p></div>
);
const sansDonnees = (d) => !d || !d.labels || !d.series || d.series.length < 2;

/* ---------------------------------------------- barres groupées (recettes) */
export function BarresGroupees({ donnees: d }) {
  const svg = useRef(null);

  useLayoutEffect(() => {
    if (!svg.current || mouvementReduit()) return;
    const barres = svg.current.querySelectorAll("rect.bar");
    const ctx = gsap.context(() => {
      gsap.from(barres, {
        scaleY: 0, transformOrigin: "bottom center",
        duration: 0.7, ease: EASE.moOut, stagger: 0.03
      });
    }, svg);
    return () => ctx.revert();
  }, [d]);

  if (sansDonnees(d)) return VIDE;

  const W = 640, H = 240, P = { t: 14, r: 14, b: 28, l: 54 };
  const n = d.labels.length;
  const [s1, s2] = [d.series[0].data, d.series[1].data];
  const max = Math.max(...s1, ...s2) * 1.12;
  const pas = (W - P.l - P.r) / n;
  const bw = Math.min(16, pas / 3.2);
  const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);

  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} ref={svg} role="img"
           aria-label="Recettes des ateliers par public, sur sept mois">
        <g className="grid">
          {[0, 1, 2, 3, 4].map((i) => {
            const gy = P.t + (i * (H - P.t - P.b)) / 4;
            return (
              <g key={i}>
                <line x1={P.l} y1={gy} x2={W - P.r} y2={gy} />
                <text x={P.l - 8} y={gy + 3} textAnchor="end">
                  {Math.round((max - (i * max) / 4) / 1000)}k
                </text>
              </g>
            );
          })}
        </g>
        {d.labels.map((l, i) => {
          const cx = P.l + pas * (i + 0.5);
          return (
            <g key={l}>
              <rect className="bar" x={cx - bw - 2} y={y(s1[i])} width={bw}
                    height={H - P.b - y(s1[i])} fill="var(--red)" rx="2">
                <title>{l} · clients · {prixSec(s1[i])}</title>
              </rect>
              <rect className="bar" x={cx + 2} y={y(s2[i])} width={bw}
                    height={H - P.b - y(s2[i])} fill="var(--awal-recherche)" rx="2">
                <title>{l} · partenaires · {prixSec(s2[i])}</title>
              </rect>
              <text x={cx} y={H - 9} textAnchor="middle">{l}</text>
            </g>
          );
        })}
      </svg>
      <div className="legend">
        <span><i style={{ background: "var(--red)" }} />{d.series[0].label}</span>
        <span><i style={{ background: "var(--awal-recherche)" }} />{d.series[1].label}</span>
      </div>
    </>
  );
}

/* ------------------------------------------------- courbe (fréquentation) */
export function Courbe({ donnees: d }) {
  const svg = useRef(null);

  useLayoutEffect(() => {
    if (!svg.current || mouvementReduit()) return;
    const trace = svg.current.querySelector("path.line");
    const aire = svg.current.querySelector("path.area");
    const points = svg.current.querySelectorAll("circle.dot");
    const barres = svg.current.querySelectorAll("rect.bar");
    const ctx = gsap.context(() => {
      if (trace) {
        const longueur = trace.getTotalLength();
        gsap.fromTo(trace, { strokeDasharray: longueur, strokeDashoffset: longueur },
          { strokeDashoffset: 0, duration: 1.2, ease: EASE.moOut });
      }
      gsap.from(barres, { scaleY: 0, transformOrigin: "bottom center", duration: 0.6, ease: EASE.moOut, stagger: 0.04 });
      gsap.from(aire, { opacity: 0, duration: 1, ease: EASE.mo });
      gsap.from(points, { scale: 0, transformOrigin: "center", duration: 0.4, ease: EASE.moDoux, stagger: 0.05, delay: 0.5 });
    }, svg);
    return () => ctx.revert();
  }, [d]);

  if (sansDonnees(d)) return VIDE;

  const W = 640, H = 230, P = { t: 14, r: 42, b: 26, l: 40 };
  const n = d.labels.length;
  const [s1, s2] = [d.series[0].data, d.series[1].data];
  const max1 = Math.max(...s1) * 1.12;
  const max2 = Math.max(...s2) * 1.25;
  const x = (i) => P.l + (i * (W - P.l - P.r)) / (n - 1);
  const y1 = (v) => H - P.b - (v / max1) * (H - P.t - P.b);
  const y2 = (v) => H - P.b - (v / max2) * (H - P.t - P.b);

  const trace = s1.map((v, j) => `${j ? "L" : "M"}${x(j)} ${y1(v)}`).join(" ");
  const aire = `${trace} L${x(n - 1)} ${H - P.b} L${P.l} ${H - P.b} Z`;

  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} ref={svg} role="img"
           aria-label="Fréquentation et demandes sur sept mois">
        <g className="grid">
          {[0, 1, 2, 3, 4].map((i) => {
            const gy = P.t + (i * (H - P.t - P.b)) / 4;
            return (
              <g key={i}>
                <line x1={P.l} y1={gy} x2={W - P.r} y2={gy} />
                <text x={P.l - 8} y={gy + 3} textAnchor="end">{Math.round(max1 - (i * max1) / 4)}</text>
              </g>
            );
          })}
        </g>
        {s2.map((v, j) => (
          <rect className="bar" key={j} x={x(j) - 6} y={y2(v)} width="12"
                height={H - P.b - y2(v)} fill="var(--awal-recherche)" rx="2">
            <title>{d.labels[j]} · {v} demandes</title>
          </rect>
        ))}
        <path className="area" d={aire} fill="var(--red)" />
        <path className="line" d={trace} stroke="var(--red)" />
        {s1.map((v, j) => (
          <circle className="dot" key={j} cx={x(j)} cy={y1(v)} r="3.5" fill="var(--red)">
            <title>{d.labels[j]} · {v} visiteurs</title>
          </circle>
        ))}
        {d.labels.map((l, j) => (
          <text key={l} x={x(j)} y={H - 8} textAnchor="middle">{l}</text>
        ))}
      </svg>
      <div className="legend">
        <span><i style={{ background: "var(--red)" }} />Visiteurs du site</span>
        <span><i style={{ background: "var(--awal-recherche)" }} />Demandes reçues</span>
      </div>
    </>
  );
}

/* ------------------------------------------------------ anneau (provenance) */
export function Anneau({ items }) {
  const svg = useRef(null);

  useLayoutEffect(() => {
    if (!svg.current || mouvementReduit()) return;
    const ctx = gsap.context(() => {
      gsap.from(svg.current, { rotate: -22, opacity: 0, transformOrigin: "center", duration: 0.9, ease: EASE.moOut });
    }, svg);
    return () => ctx.revert();
  }, [items]);

  if (!items || !items.length) return VIDE;

  const total = items.reduce((a, b) => a + b.value, 0);
  const couleurs = ["var(--red)", "var(--awal-recherche)", "var(--awal-patrimoine)",
                    "var(--awal-jeunesse)", "var(--awal-histoire)"];
  const R0 = 52, C = 2 * Math.PI * R0;
  let decalage = 0;
  const tete = [...items].sort((a, b) => b.value - a.value)[0];

  return (
    <>
      <svg className="chart" viewBox="0 0 140 140" ref={svg}
           style={{ maxWidth: 180, margin: "0 auto" }} role="img"
           aria-label="Provenance des visiteurs">
        {items.map((it, i) => {
          const longueur = (it.value / total) * C;
          const el = (
            <circle key={it.label} cx="70" cy="70" r={R0} fill="none"
                    stroke={couleurs[i % couleurs.length]} strokeWidth="20"
                    strokeDasharray={`${longueur} ${C - longueur}`}
                    strokeDashoffset={-decalage}
                    transform="rotate(-90 70 70)">
              <title>{it.label} · {it.value} %</title>
            </circle>
          );
          decalage += longueur;
          return el;
        })}
        <text x="70" y="68" textAnchor="middle" style={{ fontSize: 17, fill: "var(--a-ink)" }}>
          {tete.value}%
        </text>
        <text x="70" y="81" textAnchor="middle">{tete.label.toUpperCase()}</text>
      </svg>
      <div className="legend" style={{ flexDirection: "column", gap: ".35rem", marginTop: "1rem" }}>
        {items.map((it, i) => (
          <span key={it.label}>
            <i style={{ background: couleurs[i % couleurs.length] }} />
            {it.label} <span className="mono" style={{ color: "var(--a-ink-3)" }}>{it.value}%</span>
          </span>
        ))}
      </div>
    </>
  );
}
