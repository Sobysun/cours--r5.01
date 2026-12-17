// R5.01 · Onglet 3 — Visualiser : disque ou anneau ? (moment d'inertie, énergie cinétique de rotation)
// Organisation du fichier : textes des étapes → commandes « À vous de jouer » → modèle → dessin (demarrer).
// Modèle (cours, § 5.2 et 5.3) : Ec = ½ J ω² ; disque plein J = ½ m R², anneau J = m R².
// Course sur une pente (roulement sans glissement, v = R ω) : mgh = ½ m v² (1 + k) avec k = J / (m R²),
//   d'où a = g sin α / (1 + k) et t = √(2 L (1 + k) / (g sin α)) : ni m ni R n'interviennent.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';
import { sol, blocRot, arcAngle } from './meca2d.js';

const g = 9.81, L = 2.0, RALENTI = 0.5;      // longueur de pente (m), facteur de ralenti de l'animation
const rad = d => d * Math.PI / 180;

const NOTES = [
  ["Énergie cinétique de rotation : <b>Ec = ½ J ω²</b>. J dépend de la <b>répartition</b> de la masse autour de l'axe.", "Même masse, même rayon : disque plein <b>J = ½ mR²</b>, anneau <b>J = mR²</b> (matière loin de l'axe)."],
  ["Lâchés ensemble, le disque arrive <b>avant</b> l'anneau : il a moins d'inertie à mettre en rotation."],
  ["Bilan d'énergie : <b>mgh = ½ m v² + ½ J ω²</b> avec v = R ω.", "Disque : 1/3 de l'énergie part en rotation ; anneau : la moitié. Il en reste moins pour avancer.", "Ni la masse ni le rayon n'interviennent : seule compte <b>k = J / (mR²)</b>."],
  ["Les volants de presse ont une jante épaisse et un moyeu léger : beaucoup d'inertie pour peu de matière."],
];
const ETAPES = [
  { txt: "Un disque plein et un anneau de <b>même masse</b> et de <b>même rayon</b> tournent à la même vitesse. Lequel stocke le plus d'énergie ?" },
  { txt: "La course : on les lâche ensemble en haut d'une pente de 2 m. Ils roulent sans glisser." },
  { txt: "Ajoutons un bloc qui <b>glisse sans frottement</b> : il ne tourne pas. Comparez le partage de l'énergie." },
  { txt: "<b>À vous de jouer</b> : réglez la pente et la répartition de la masse de votre roue, puis lâchez." },
];
ETAPES[0].seq = [[0, "Les points dorés représentent la matière. Dans le <b style=\"color:#4d9bff\">disque</b>, elle est répartie partout ; dans l'<b style=\"color:#ffa45e\">anneau</b>, elle est toute sur le bord."],
  [4.5, "Plus la matière est loin de l'axe, plus elle va vite pour un même ω : <b>J = Σ m r²</b>. L'anneau a une inertie <b>double</b>."],
  [9, "Exemple du cours : un volant d'acier de 77 kg et de 0,25 m de rayon, à 3000 tr/min, stocke ≈ 119 kJ en disque plein, deux fois plus en anneau."]];
ETAPES[1].seq = [[0, "Même masse, même rayon, même pente : on les lâche au même instant."], [3, "Le <b style=\"color:#4d9bff\">disque</b> prend de l'avance. L'<b style=\"color:#ffa45e\">anneau</b> doit mettre en rotation une matière plus éloignée de l'axe."]];
ETAPES[2].seq = [[0, "Le <b style=\"color:#5fd38d\">bloc</b> ne tourne pas : toute l'énergie potentielle devient de l'énergie de translation. Il arrive le premier."],
  [4, "Barres de droite, à l'arrivée : part <b style=\"color:#e8c35a\">translation</b> et part <b style=\"color:#b18cff\">rotation</b>. Disque : 2/3 – 1/3 ; anneau : 1/2 – 1/2."]];
const aller = etapes(ETAPES, NOTES, e => { t0 = null; if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { a: 20, k: 0.8 };
const iA = el('iA'), iK = el('iK');
function synchro() { iA.value = J.a; iK.value = J.k; el('vA').textContent = fmt(J.a, 0) + '°'; el('vK').textContent = fmt(J.k, 2); t0 = null; }
iA.oninput = () => { J.a = +iA.value; synchro(); };
iK.oninput = () => { J.k = +iK.value; synchro(); };
el('lacher').onclick = () => { t0 = null; };

// ---------- couloirs de la course ----------
const BLOC = { nom: 'bloc sans frottement', k: 0, c: VERT, type: 'bloc' };
const DISQUE = { nom: 'disque plein  (k = ½)', k: 0.5, c: BLEU, type: 'disque' };
const ANNEAU = { nom: 'anneau  (k = 1)', k: 1, c: ORANGE, type: 'anneau' };
let t0 = null;

function roue(cx, cy, r, phi, type, c) {
  const ctx = C.ctx;
  if (type === 'bloc') { blocRot(cx, cy, r * 2, r * 1.4, phi, 'rgba(95,211,141,.35)', c); return; }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  if (type === 'disque') { ctx.fillStyle = 'rgba(77,155,255,.35)'; ctx.fill(); }
  ctx.strokeStyle = c; ctx.lineWidth = type === 'anneau' ? Math.max(3, r * 0.28) : 2; ctx.stroke();
  for (let k = 0; k < 2; k++) { const a = phi + k * Math.PI; ligne(cx, cy, cx + r * 0.8 * Math.cos(a), cy - r * 0.8 * Math.sin(a), 'rgba(243,241,234,.8)', 1.6); }
  point(cx, cy, TEXTE, 2.5);
}

// Une course : couloirs empilés dans sc ; renvoie les temps d'arrivée
function course(sc, alpha, couloirs, u, avecBarres) {
  if (t0 === null) t0 = u;
  const t = Math.max(0, (u - t0 - 0.8) * RALENTI);
  const n = couloirs.length, Hl = sc.h / n, marge = 30;
  const Lpx = Math.min((sc.w - 40 - marge) / Math.cos(alpha), (Hl - 40) / Math.sin(alpha)), ppm = Lpx / L;
  const r = Math.max(9, Math.min(22, Hl * 0.15));
  const tous = couloirs.map(c => Math.sqrt(2 * L * (1 + c.k) / (g * Math.sin(alpha))));
  const premier = Math.min(...tous);
  couloirs.forEach((c, i) => {
    const y0 = sc.y + i * Hl + 26, x0 = sc.x + 20;                          // haut de la pente
    const d = { x: Math.cos(alpha), y: Math.sin(alpha) }, nrm = { x: Math.sin(alpha), y: -Math.cos(alpha) };
    const xF = x0 + Lpx * d.x, yF = y0 + Lpx * d.y;
    ligne(x0, y0, xF, yF, GRIS, 2);
    sol(x0 - 6, yF + 1, xF + 26);
    ligne(xF, yF - 30, xF, yF, 'rgba(232,195,90,.6)', 1.5, [4, 3]);            // ligne d'arrivée
    texte(c.nom + (i === 0 ? `   · ralenti × ${fmt(RALENTI, 1)}` : ''), x0, y0 - 16, c.c, 12.5, 'left', 700);
    const tA = tous[i], tt = Math.min(t, tA), sM = 0.5 * g * Math.sin(alpha) / (1 + c.k) * tt * tt;
    const sPx = r + Math.min(L, sM) * (Lpx - 2 * r) / L;                    // le centre va de r à Lpx − r
    const cx = x0 + sPx * d.x + r * nrm.x, cy = y0 + sPx * d.y + r * nrm.y;
    roue(cx, cy, r, c.type === 'bloc' ? -alpha : -sPx / r, c.type, c.c);
    if (t >= tA) {
      pastille(`t = ${fmt(tA, 2)} s${Math.abs(tA - premier) < 1e-9 ? '  🏁' : ''}`, xF + 6, yF - 2 * r - 14, c.c, 12, 'left');
      if (avecBarres) {                                                        // partage translation / rotation à l'arrivée
        const bw = Math.min(150, sc.w * 0.32), bx = Math.min(sc.x + sc.w - bw - 8, xF + 90), by = y0 - 6, part = 1 / (1 + c.k), ctx = C.ctx;
        ctx.fillStyle = 'rgba(232,195,90,.75)'; ctx.fillRect(bx, by, bw * part, 14);
        ctx.fillStyle = 'rgba(177,140,255,.75)'; ctx.fillRect(bx + bw * part, by, bw * (1 - part), 14);
        texte(`translation ${fmt(100 * part, 0)} %` + (c.k > 0 ? ` · rotation ${fmt(100 * (1 - part), 0)} %` : ''), bx + bw, by + 26, TEXTE, 11, 'right', 600);
      }
    }
  });
  if (t > Math.max(...tous) + 2.5) t0 = null;                                 // on recommence la course
  return tous;
}

// ---------- étape 0 : disque et anneau côte à côte ----------
function deuxRoues(z, u) {
  const n = 2, R = Math.max(40, Math.min(110, z.w / 6, z.h * 0.3));
  const cy = z.y + z.h * 0.42, phi = u * 1.2;
  [[DISQUE, 'disque plein', 'J = ½ m R²'], [ANNEAU, 'anneau', 'J = m R²']].forEach(([c, nom, form], i) => {
    const cx = z.x + z.w * (i === 0 ? 0.3 : 0.7), ctx = C.ctx;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.strokeStyle = c.c; ctx.lineWidth = 2; ctx.stroke();
    // la matière : points répartis (disque : sur toute la surface ; anneau : sur le bord)
    for (let k = 0; k < 60; k++) {
      const rr = c.type === 'disque' ? R * Math.sqrt((k + 0.5) / 60) : R * 0.9, a = phi + k * 2.39996;
      point(cx + rr * Math.cos(a), cy - rr * Math.sin(a), OR, 2.6);
    }
    ligne(cx, cy, cx + R * Math.cos(phi), cy - R * Math.sin(phi), TEXTE, 2);
    texte(nom, cx, cy + R + 22, c.c, 15, 'center', 700);
    texte(form, cx, cy + R + 44, TEXTE, 15, 'center', 600, 'Georgia, serif');
    if (u > 4.5) { const k = entre(u, 4.5, 5.5); C.ctx.globalAlpha = k; pastille(i === 0 ? 'Ec = ½ J ω² ≈ 119 kJ' : 'Ec = ½ J ω² ≈ 238 kJ', cx, cy - R - 20, c.c, 13); C.ctx.globalAlpha = 1; }
  });
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  const sc = { x: z.x + 6, y: z.y + 6, w: z.w - 12, h: z.h - 12 };
  if (e === 0) {
    deuxRoues(sc, u);
    majEquation(`<div class="eq">Ec = ½ J ω² &nbsp;·&nbsp; J = Σ m r²</div><div class="sous">volant m = 77 kg, R = 0,25 m, 3000 tr/min : disque J ≈ 2,41 kg·m², anneau J ≈ 4,82 kg·m²</div>`);
  } else if (e === 1) {
    const ts = course(sc, rad(20), [DISQUE, ANNEAU], u, false);
    majEquation(`<div class="eq">a = g sin α / (1 + k) &nbsp;·&nbsp; k = J / (m R²)</div><div class="sous">α = 20°, L = 2 m : disque t = ${fmt(ts[0], 2)} s · anneau t = ${fmt(ts[1], 2)} s</div>`);
  } else if (e === 2) {
    const ts = course(sc, rad(20), [BLOC, DISQUE, ANNEAU], u, true);
    majEquation(`<div class="eq">m g h = ½ m v² + ½ J ω² = ½ m v² (1 + k)</div><div class="sous">bloc ${fmt(ts[0], 2)} s · disque ${fmt(ts[1], 2)} s · anneau ${fmt(ts[2], 2)} s : plus la rotation absorbe d'énergie, plus on arrive tard</div>`);
  } else {
    const perso = { nom: `votre roue  (k = ${fmt(J.k, 2)})`, k: J.k, c: VIOLET, type: J.k < 0.01 ? 'bloc' : J.k > 0.75 ? 'anneau' : 'disque' };
    const ts = course(sc, rad(J.a), [BLOC, DISQUE, perso], u, true);
    majEquation(`<div class="eq">t = √( 2 L (1 + k) / (g sin α) ) &nbsp;⟹&nbsp; votre roue : <span style="color:${VIOLET}">${fmt(ts[2], 2)} s</span></div><div class="sous">α = ${fmt(J.a, 0)}° · part de l'énergie en rotation : k / (1 + k) = ${fmt(100 * J.k / (1 + J.k), 0)} % · ni m ni R n'interviennent</div>`);
  }
});
aller(0);
