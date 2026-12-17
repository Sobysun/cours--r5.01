// ════════════════════════════════════════════════════════════════════════════════════════════════
// meca2d.js — outils de dessin mécaniques communs aux applications 2D de R5.01
// ────────────────────────────────────────────────────────────────────────────────────────────────
// Complète cadre2d.js : sol hachuré, solide tourné, arc d'angle, flèche courbe (couple), barres d'énergie,
// tambour avec câble, cote. Toutes les coordonnées sont en pixels CSS du canevas.
// ════════════════════════════════════════════════════════════════════════════════════════════════
import { C, GRIS, TEXTE, OR, fmt, texte, ligne, fleche, pastille } from './cadre2d.js';

// Sol (ou bâti) hachuré sous le segment (x1, y) → (x2, y)
export function sol(x1, y, x2, c = GRIS) {
  ligne(x1, y, x2, y, c, 2);
  for (let x = x1 + 4; x < x2; x += 10) ligne(x, y + 1, x - 7, y + 9, 'rgba(138,143,153,.55)', 1);
}

// Rectangle w × h centré en (cx, cy), tourné de ang (radians, sens trigonométrique à l'écran)
export function blocRot(cx, cy, w, h, ang, fond, bord = TEXTE) {
  const x = C.ctx; x.save(); x.translate(cx, cy); x.rotate(-ang);
  x.fillStyle = fond; x.strokeStyle = bord; x.lineWidth = 1.6;
  x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 4); x.fill(); x.stroke(); x.restore();
}

// Arc d'angle de centre (cx, cy) entre les angles a1 et a2 (radians, sens trigonométrique à l'écran)
export function arcAngle(cx, cy, r, a1, a2, c = OR, l = 1.6) {
  const x = C.ctx; x.strokeStyle = c; x.lineWidth = l; x.beginPath();
  x.arc(cx, cy, r, -a1, -a2, a2 > a1); x.stroke();
}

// Flèche courbe autour de (cx, cy) : couple. De a1 à a2 (radians, trigonométrique à l'écran).
export function couple(cx, cy, r, a1, a2, c, l = 2.6) {
  const x = C.ctx, sens = a2 > a1 ? 1 : -1;
  x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.arc(cx, cy, r, -a1, -a2, sens > 0); x.stroke();
  const px = cx + r * Math.cos(a2), py = cy - r * Math.sin(a2);
  const t = -a2 - sens * Math.PI / 2;                        // tangente à l'écran au bout de l'arc
  const tl = 10; x.fillStyle = c; x.beginPath(); x.moveTo(px + 3 * Math.cos(t), py + 3 * Math.sin(t));
  x.lineTo(px - tl * Math.cos(t - 0.45), py - tl * Math.sin(t - 0.45));
  x.lineTo(px - tl * Math.cos(t + 0.45), py - tl * Math.sin(t + 0.45)); x.fill();
}

// Barres verticales (énergies, puissances) dans la zone z. items = [{ nom, val, c, txt? }], max = valeur pleine échelle
export function barres(z, items, max, titre = '') {
  const n = items.length, ctx = C.ctx;
  const haut = z.h - (titre ? 46 : 30), base = z.y + z.h - 18, larg = Math.min(46, (z.w - 10) / n - 12);
  if (titre) texte(titre, z.x + z.w / 2, z.y + 10, GRIS, 12, 'center', 700);
  items.forEach((it, i) => {
    const cx = z.x + (i + 0.5) * z.w / n, hb = Math.max(0, Math.min(1, it.val / max)) * haut;
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(cx - larg / 2, base - haut, larg, haut);
    ctx.fillStyle = it.c; ctx.fillRect(cx - larg / 2, base - hb, larg, hb);
    texte(it.nom, cx, base + 10, it.c, 12, 'center', 700);
    texte(it.txt ?? fmt(it.val, 0), cx, Math.max(z.y + (titre ? 24 : 8), base - hb - 9), TEXTE, 11.5, 'center', 600);
  });
}

// Cote verticale ou horizontale avec son texte
export function cote(x1, y1, x2, y2, t, c = GRIS) {
  fleche((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, c, 1.2); fleche((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, c, 1.2);
  const vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  pastille(t, (x1 + x2) / 2 + (vert ? 4 : 0), (y1 + y2) / 2 - (vert ? 0 : 14), c, 12, vert ? 'left' : 'center');
}

// Tambour de rayon r (px) tournant de l'angle th, avec ses rayons repères
export function tambour(cx, cy, r, th, fond = '#3a4150', bord = TEXTE) {
  const x = C.ctx; x.beginPath(); x.arc(cx, cy, r, 0, 2 * Math.PI); x.fillStyle = fond; x.fill(); x.strokeStyle = bord; x.lineWidth = 1.8; x.stroke();
  for (let k = 0; k < 3; k++) { const a = th + k * 2 * Math.PI / 3; ligne(cx, cy, cx + 0.85 * r * Math.cos(a), cy - 0.85 * r * Math.sin(a), 'rgba(243,241,234,.7)', 2); }
  x.beginPath(); x.arc(cx, cy, Math.max(3, r * 0.12), 0, 2 * Math.PI); x.fillStyle = '#2c3039'; x.fill(); x.stroke();
}

// Pas de temps entre deux images (s), borné : une page restée en arrière-plan ne fait pas « sauter » la simulation
export function horloge() {
  let avant = null;
  return u => { const dt = avant === null || u < avant ? 0 : Math.min(0.05, u - avant); avant = u; return dt; };
}
