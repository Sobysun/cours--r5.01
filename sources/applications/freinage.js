// R5.01 · Onglet 4 — Visualiser : la distance de freinage (théorème de l'énergie cinétique entre deux positions)
// Organisation du fichier : textes des étapes → commandes « À vous de jouer » → modèle → dessin (demarrer).
// Modèle (cours, § 7.1, exemple du freinage) : voiture m = 1250 kg, force de freinage constante F = 7500 N.
//   TEC entre le début du freinage et l'arrêt : 0 − ½ m v0² = − F d ⟹ d = m v0² / (2F) (distance de réaction non comptée).
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, repere, courbe, demarrer } from './cadre2d.js';
import { barres } from './meca2d.js';

const kmh = v => v / 3.6;
const NOTES = [
  ["TEC entre le début du freinage et l'arrêt : <b>0 − ½ m v0² = − F d</b>.", "Le poids et la réaction de la route ne travaillent pas (perpendiculaires au déplacement) : seule la force de freinage compte.", "<b>d = m v0² / (2 F)</b> : 90 km/h, 1250 kg, 7500 N ⟹ d ≈ 52 m."],
  ["La distance de freinage est proportionnelle au <b>carré</b> de la vitesse : la courbe d(v) est une parabole."],
  ["Doubler la vitesse <b>multiplie par 4</b> la distance de freinage (et l'énergie à dissiper)."],
  ["Ce modèle ne compte pas la <b>distance de réaction</b> (environ 1 s à v0) parcourue avant d'appuyer sur la pédale."],
];
const ETAPES = [
  { txt: "Une voiture de 1250 kg roule à <b>90 km/h</b> et freine avec une force constante de 7500 N. Où s'arrête-t-elle ?" },
  { txt: "Trois voitures identiques freinent au même endroit, à <b>50, 90 et 130 km/h</b>." },
  { txt: "À 45 km/h puis à 90 km/h : <b>deux fois plus vite</b>, combien de fois plus loin ?" },
  { txt: "<b>À vous de jouer</b> : réglez la vitesse, la force de freinage et la masse, puis freinez." },
];
ETAPES[0].seq = [[0, "La voiture arrive à 25 m/s. À la ligne, elle freine : la force F s'oppose au déplacement."],
  [3, "Suivez les barres : l'<b style=\"color:#ffa45e\">énergie cinétique</b> diminue exactement de ce que le frein « consomme », le <b style=\"color:#ff4a3c\">travail F × x</b>."],
  [6.5, "Elle s'arrête quand tout ½ m v0² ≈ 391 kJ est dissipé : d = 390 625 / 7500 ≈ <b style=\"color:#e8c35a\">52 m</b>."]];
ETAPES[1].seq = [[0, "Même voiture, même frein, trois vitesses. Elles commencent à freiner sur la même ligne."],
  [5, "50 km/h : 16 m. 90 km/h : 52 m. 130 km/h : <b style=\"color:#ff4a3c\">109 m</b>. Les points se placent sur une <b>parabole</b> : d ∝ v²."]];
ETAPES[2].seq = [[0, "À 45 km/h : 13 m. À 90 km/h : 52 m."], [3.5, "Deux fois plus vite, <b style=\"color:#e8c35a\">quatre fois plus loin</b> : l'énergie cinétique, et donc la distance, varie comme v²."]];
const aller = etapes(ETAPES, NOTES, e => { t0 = null; if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { v: 90, F: 7500, m: 1250 };
const iV = el('iV'), iF = el('iF'), iM = el('iM');
function synchro() {
  iV.value = J.v; iF.value = J.F; iM.value = J.m;
  el('vV').textContent = fmt(J.v, 0) + ' km/h'; el('vF').textContent = fmt(J.F / 1000, 1) + ' kN'; el('vM').textContent = fmt(J.m, 0) + ' kg';
}
iV.oninput = () => { J.v = +iV.value; synchro(); t0 = null; };
iF.oninput = () => { J.F = +iF.value; synchro(); t0 = null; };
iM.oninput = () => { J.m = +iM.value; synchro(); t0 = null; };
el('freiner').onclick = () => { t0 = null; };

// ---------- modèle : position x (m) par rapport à la ligne de freinage ----------
const APPROCHE = 1.2;                                  // durée de l'approche à vitesse constante (s)
let t0 = null;
function etat(t, v0, b) {
  if (t < APPROCHE) return { x: -v0 * (APPROCHE - t), v: v0, freine: false };
  const tf = Math.min(t - APPROCHE, v0 / b);
  return { x: v0 * tf - 0.5 * b * tf * tf, v: v0 - b * tf, freine: true };
}

// ---------- dessin ----------
function voiture(xAvant, y, lpx, v, couleur) {
  const ctx = C.ctx, h = lpx * 0.32, x = xAvant - lpx;
  ctx.fillStyle = couleur; ctx.beginPath(); ctx.roundRect(x, y - h - lpx * 0.1, lpx, h, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.roundRect(x + lpx * 0.25, y - h - lpx * 0.1 - h * 0.65, lpx * 0.45, h * 0.7, 4); ctx.fill();
  const r = lpx * 0.1;
  [0.22, 0.78].forEach(k => { ctx.beginPath(); ctx.arc(x + k * lpx, y - r, r, 0, 2 * Math.PI); ctx.fillStyle = '#15171d'; ctx.fill(); ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 1.5; ctx.stroke(); });
}
// Une voie : route, graduations, ligne de freinage, voiture ; renvoie l'état
function voie(z, y, ppm, xLigne, dMax, v0, b, t, nom, couleur) {
  const e = etat(t, v0, b);
  ligne(z.x + 6, y, z.x + z.w - 6, y, '#3a3f4a', 3);
  for (let d = 0; d <= dMax; d += 10) { const xx = xLigne + d * ppm; if (xx > z.x + z.w - 8) break; ligne(xx, y + 2, xx, y + 8, GRIS, 1); if (d % 20 === 0) texte(d + ' m', xx, y + 17, GRIS, 10.5, 'center', 500); }
  ligne(xLigne, y - 34, xLigne, y, ROUGE, 2, [4, 3]);
  const lpx = Math.max(38, Math.min(64, 4.2 * ppm));
  const xA = xLigne + e.x * ppm;
  if (xA > z.x - 10) { voiture(xA, y, lpx, e.v, couleur); texte(`${fmt(e.v * 3.6, 0)} km/h`, xA - lpx / 2, y - lpx * 0.62 - 10, TEXTE, 11, 'center', 600); }
  const dArr = v0 * v0 / (2 * b);
  if (e.freine && e.v <= 1e-6) {                                  // étiquette de distance, jamais sur le nom de la voie
    const xd = xLigne + dArr * ppm, aDroite = xd > z.x + z.w - 90;
    pastille(`d = ${fmt(dArr, 1)} m`, aDroite ? z.x + z.w - 8 : Math.max(z.x + 170, xd + 6), y - 44, couleur, 12, aDroite ? 'right' : 'left');
  }
  texte(nom, z.x + 10, y - 46, couleur, 12.5, 'left', 700);
  return { ...e, dArr };
}

function decoupe(z, panneauBas) {
  if (z.portrait || panneauBas) { const hs = z.h * 0.56; return { sc: { x: z.x, y: z.y, w: z.w, h: hs }, pa: { x: z.x + 8, y: z.y + hs + 6, w: z.w - 16, h: z.h - hs - 10 } }; }
  const ws = z.w * 0.64; return { sc: { x: z.x, y: z.y, w: ws, h: z.h }, pa: { x: z.x + ws + 10, y: z.y + 10, w: z.w - ws - 18, h: z.h - 20 } };
}

const pasRond = v => { const p = 10 ** Math.floor(Math.log10(v)), r = v / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; };   // 1, 2 ou 5 × 10ⁿ
function graphe(pa, pts, F, m, vMax) {
  const yMax = m * kmh(vMax) ** 2 / (2 * F) * 1.1;
  const g = repere({ x: pa.x, y: pa.y, w: pa.w, h: pa.h }, 0, vMax, 0, yMax, { pasX: 50, pasY: pasRond(yMax / 6), nomX: 'v (km/h)', nomY: 'd (m)' });
  courbe(g, v => m * kmh(v) ** 2 / (2 * F), 0, vMax, OR, 2.2);
  pts.forEach(([v, c]) => { const d = m * kmh(v) ** 2 / (2 * F); point(g.X(v), g.Y(d), c, 6); pastille(`${fmt(d, 0)} m`, g.X(v) - 8, g.Y(d) - 16, c, 11.5, 'right'); });
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  if (t0 === null) t0 = u;
  const t = u - t0;
  if (e === 0) {
    const { sc, pa } = decoupe(z, false), m = 1250, F = 7500, v0 = kmh(90), b = F / m;
    const xL = sc.x + sc.w * 0.16, ppm = (sc.x + sc.w - 20 - xL) / 62;
    const st = voie(sc, sc.y + sc.h * 0.6, ppm, xL, 62, v0, b, t, 'départ à 90 km/h', BLEU);
    if (st.freine) fleche(xL + st.x * ppm - 8, sc.y + sc.h * 0.6 - 30, xL + st.x * ppm - 8 - 40 * (st.v > 0 ? 1 : 0), sc.y + sc.h * 0.6 - 30, ROUGE, 2.2);
    const Ec0 = 0.5 * m * v0 * v0, Ec = 0.5 * m * st.v * st.v, W = st.freine ? F * st.x : 0;
    panneau(pa);
    barres({ x: pa.x + 6, y: pa.y + 6, w: pa.w - 12, h: pa.h - 12 }, [{ nom: 'Ec', val: Ec / 1000, c: ORANGE, txt: fmt(Ec / 1000, 0) + ' kJ' }, { nom: 'F × x', val: W / 1000, c: ROUGE, txt: fmt(W / 1000, 0) + ' kJ' }], Ec0 / 1000 * 1.05, 'Énergie (kJ)');
    if (t > APPROCHE + v0 / b + 3) t0 = null;
    majEquation(`<div class="eq">0 − ½ m v0² = − F d &nbsp;⟹&nbsp; d = m v0² / (2F)</div><div class="sous">m = 1250 kg · v0 = 90 km/h = 25 m/s · F = 7500 N : d = 1250 × 25² / 15 000 ≈ <b style="color:${OR}">52 m</b></div>`);
  } else if (e === 1 || e === 2) {
    const { sc, pa } = decoupe(z, false), m = 1250, F = 7500, b = F / m;
    const vit = e === 1 ? [[50, VERT], [90, BLEU], [130, ROUGE]] : [[45, VERT], [90, BLEU]];
    const dMax = e === 1 ? 115 : 58;
    const xL = sc.x + sc.w * 0.14, ppm = (sc.x + sc.w - 20 - xL) / dMax;
    const pasY = sc.h / vit.length;
    let fin = 0;
    vit.forEach(([v, c], i) => { voie(sc, sc.y + (i + 0.72) * pasY, ppm, xL, dMax, kmh(v), b, t, `départ à ${v} km/h`, c); fin = Math.max(fin, APPROCHE + kmh(v) / b); });
    panneau(pa);
    graphe({ x: pa.x + 4, y: pa.y + 4, w: pa.w - 8, h: pa.h - 8 }, t > 2 ? vit : [], F, m, 150);
    if (t > fin + 3) t0 = null;
    majEquation(e === 1
      ? `<div class="eq">d = m v0² / (2F) : d est proportionnelle à v0²</div><div class="sous">50 km/h : 16 m · 90 km/h : 52 m · 130 km/h : 109 m</div>`
      : `<div class="eq">v × 2 &nbsp;⟹&nbsp; d × 4</div><div class="sous">45 km/h : ${fmt(m * kmh(45) ** 2 / (2 * F), 1)} m · 90 km/h : ${fmt(m * kmh(90) ** 2 / (2 * F), 1)} m</div>`);
  } else {
    const { sc, pa } = decoupe(z, false), b = J.F / J.m, v0 = kmh(J.v), d = v0 * v0 / (2 * b);
    const dMax = Math.max(40, Math.ceil(d * 1.15 / 10) * 10);
    const xL = sc.x + sc.w * 0.16, ppm = (sc.x + sc.w - 20 - xL) / dMax;
    voie(sc, sc.y + sc.h * 0.6, ppm, xL, dMax, v0, b, t, `votre voiture · départ à ${fmt(J.v, 0)} km/h`, VIOLET);
    panneau(pa);
    graphe({ x: pa.x + 4, y: pa.y + 4, w: pa.w - 8, h: pa.h - 8 }, [[J.v, VIOLET]], J.F, J.m, 150);
    majEquation(`<div class="eq">d = m v0² / (2F) = ${fmt(J.m, 0)} × ${fmt(v0, 1)}² / ${fmt(2 * J.F, 0)} = <span style="color:${OR}">${fmt(d, 1)} m</span></div><div class="sous">décélération F/m = ${fmt(b, 2)} m/s² · durée du freinage v0 m / F = ${fmt(v0 / b, 1)} s · + distance de réaction ≈ ${fmt(v0, 0)} m en 1 s</div>`);
  }
});
aller(0);
