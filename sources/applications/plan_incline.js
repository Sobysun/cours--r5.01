// R5.01 · Onglet 1 — Visualiser : le solide sur un plan incliné (projections, adhérence, glissement)
// Organisation du fichier : textes des étapes (NOTES = « À retenir », ETAPES = légendes et sous-titres seq)
// → commandes « À vous de jouer » → modèle → dessin image par image (demarrer). Mise en page : cadre2d.js.
// Modèle (cours, § 2.2) : axe x parallèle au plan vers le haut, y perpendiculaire.
//   Rn = mg cos α ; équilibre si tan α ≤ fs (Rt = mg sin α) ; en glissement vers le bas a = g (sin α − fg cos α).
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';
import { sol, blocRot, arcAngle, horloge } from './meca2d.js';

const g = 9.81, M = 20;                      // masse du lopin (kg) : sert aux valeurs en newtons
const L_PLAN = 4.2;                          // longueur du plan (m)
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

const NOTES = [
  ["Axes liés au plan : x <b>parallèle</b> au plan, y <b>perpendiculaire</b>.", "Le poids se projette : <b>mg sin α</b> le long du plan (vers le bas), <b>mg cos α</b> contre le plan.", "Le solide ne décolle pas : <b>Rn = mg cos α</b> (et non mg)."],
  ["Tant qu'il adhère, le frottement compense juste ce qu'il faut : <b>Rt = mg sin α</b>.", "Il reste immobile si <b>Rt ≤ fs Rn</b>, c'est-à-dire <b>tan α ≤ fs</b>.", "L'angle limite <b>αs = arctan fs</b> ne dépend pas de la masse."],
  ["En glissement, <b>Rt = fg Rn</b>, opposé à la vitesse.", "PFD sur x (vers le bas) : <b>a = g (sin α − fg cos α)</b>.", "La masse se simplifie : une palette lourde ou légère accélère de la même façon."],
  ["Vérifiez toujours la cohérence : Rn ≥ 0, Rt ≤ fs Rn à l'équilibre, a dans le bon sens."],
];
const ETAPES = [
  { txt: "Un lopin posé sur un <b>plan incliné</b>. Faisons le bilan des actions et projetons-les dans des axes liés au plan." },
  { txt: "On incline le plan peu à peu : le lopin <b>adhère</b>… jusqu'à l'angle limite où il <b>décroche</b>." },
  { txt: "Une palette sur un <b>convoyeur gravitaire</b> (α = 15°, fg = 0,10) : elle glisse avec une accélération constante." },
  { txt: "<b>À vous de jouer</b> : réglez l'angle et les coefficients, puis lâchez le solide. Adhère-t-il ou glisse-t-il ?" },
];
ETAPES[0].seq = [[0, "Première action : le <b style=\"color:#4d9bff\">poids P = mg</b>, vertical, appliqué au centre de gravité."],
  [3, "On le projette sur les axes du plan : <b style=\"color:#ffa45e\">mg sin α</b> tire le lopin vers le bas du plan, <b style=\"color:#b18cff\">mg cos α</b> le plaque contre le plan."],
  [6.5, "Le plan repousse le lopin : la <b style=\"color:#5fd38d\">réaction normale Rn</b> compense exactement mg cos α. Donc Rn = mg cos α, pas mg."],
  [10, "Et s'il ne glisse pas, c'est grâce au <b style=\"color:#ff4a3c\">frottement Rt</b>, dirigé vers le haut du plan, qui compense mg sin α."]];
ETAPES[1].seq = [[0, "Le plan se relève. Comparez les deux barres : le frottement <b>nécessaire</b> mg sin α et le frottement <b>maximal</b> fs·mg cos α."],
  [5, "Tant que la barre orange reste sous la barre verte, le contact <b>adhère</b> : le lopin ne bouge pas."],
  [8.2, "À α = 21,8° les deux barres se rejoignent : tan α = fs = 0,40. Le lopin <b style=\"color:#ff4a3c\">décroche</b> et glisse, freiné par fg Rn."]];
ETAPES[2].seq = [[0, "La palette glisse : le frottement vaut maintenant <b>fg Rn</b>, opposé à la vitesse."],
  [3, "Projection sur l'axe du mouvement : m a = mg sin α − fg mg cos α. La masse <b>se simplifie</b>."],
  [6, "a = 9,81 × (0,259 − 0,097) ≈ <b style=\"color:#e8c35a\">1,59 m/s²</b>. Après 3 m, elle roule à environ 3,1 m/s : il faudra un ralentisseur en bout de ligne."]];
const aller = etapes(ETAPES, NOTES, e => { reinit(); if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { a: 20, fs: 0.40, fg: 0.30 };
const iA = el('iA'), iS = el('iS'), iG = el('iG');
function synchro() {
  J.fg = Math.min(J.fg, J.fs);
  iA.value = J.a; iS.value = J.fs; iG.value = J.fg;
  el('vA').textContent = fmt(J.a, 0) + '°'; el('vS').textContent = fmt(J.fs, 2); el('vG').textContent = fmt(J.fg, 2);
}
iA.oninput = () => { J.a = +iA.value; synchro(); reinit(); };
iS.oninput = () => { J.fs = +iS.value; synchro(); reinit(); };
iG.oninput = () => { J.fg = +iG.value; if (J.fg > J.fs) { J.fs = J.fg; } synchro(); reinit(); };
el('lacher').onclick = () => { reinit(); lache = true; };

// ---------- simulation du glissement (abscisse s du centre le long du plan, depuis le bas) ----------
let s = 0, v = 0, glisse = false, lache = false;
const dt = horloge();
function reinit() { s = S.etape === 0 ? 2.1 : S.etape === 1 ? 2.8 : 3.55; v = 0; glisse = false; lache = false; }
function avancer(h, alpha, fs, fg) {
  if (!glisse && Math.tan(alpha) > fs + 1e-9) glisse = true;         // décrochage
  if (!glisse || s <= 0.6) return;
  const a = g * (Math.sin(alpha) - fg * Math.cos(alpha));          // vers le bas du plan
  v += a * h; if (v < 0) v = 0;
  s = Math.max(0.6, s - v * h); if (s <= 0.6) v = 0;
}

// ---------- découpage : scène + panneau d'indicateurs ----------
function decoupe(z) {
  if (z.portrait) { const hs = z.h * 0.62; return { sc: { x: z.x, y: z.y, w: z.w, h: hs }, pa: { x: z.x + 8, y: z.y + hs + 8, w: z.w - 16, h: z.h - hs - 12 } }; }
  const ws = z.w * 0.63; return { sc: { x: z.x, y: z.y, w: ws, h: z.h }, pa: { x: z.x + ws + 10, y: z.y + 10, w: z.w - ws - 18, h: z.h - 20 } };
}

// ---------- le plan, le solide et ses actions ----------
// aL : angle qui fixe la taille du dessin (le plan ne change pas d'échelle quand α varie)
function plan(sc, alpha, aL, sM, montre) {
  const O = { x: sc.x + 36, y: sc.y + sc.h - 30 };
  const Lpx = Math.min((sc.w - 70) / Math.cos(aL), (sc.h - 50) / Math.sin(aL)), ppm = Lpx / L_PLAN;
  const d = { x: Math.cos(alpha), y: -Math.sin(alpha) }, n = { x: -Math.sin(alpha), y: -Math.cos(alpha) };
  const T = { x: O.x + Lpx * d.x, y: O.y + Lpx * d.y };
  const ctx = C.ctx;
  ctx.fillStyle = 'rgba(77,155,255,.10)'; ctx.strokeStyle = GRIS; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(T.x, T.y); ctx.lineTo(T.x, O.y); ctx.closePath(); ctx.fill(); ctx.stroke();
  sol(sc.x + 10, O.y, Math.min(sc.x + sc.w - 4, T.x + 30));
  arcAngle(O.x, O.y, 46, 0, alpha, OR); texte('α = ' + fmt(deg(alpha), 1) + '°', O.x + 52, O.y - 14, OR, 13, 'left', 700);
  // le solide
  const bw = Math.max(40, Math.min(72, Lpx * 0.17)), bh = bw * 0.62;
  const Gx = O.x + sM * ppm * d.x + (bh / 2) * n.x, Gy = O.y + sM * ppm * d.y + (bh / 2) * n.y;
  const Kx = Gx - (bh / 2) * n.x, Ky = Gy - (bh / 2) * n.y;          // milieu de la surface de contact
  blocRot(Gx, Gy, bw, bh, alpha, glisse ? 'rgba(255,74,60,.35)' : 'rgba(232,195,90,.35)');
  // axes x, y liés au plan
  if (montre.axes) {
    const ax = sc.x + sc.w - 70, ay = sc.y + 46;
    fleche(ax, ay, ax + 38 * d.x, ay + 38 * d.y, GRIS, 1.4); fleche(ax, ay, ax + 38 * n.x, ay + 38 * n.y, GRIS, 1.4);
    texte('x', ax + 46 * d.x, ay + 46 * d.y, GRIS, 12, 'center', 700); texte('y', ax + 46 * n.x, ay + 46 * n.y, GRIS, 12, 'center', 700);
  }
  const LP = Math.max(48, Math.min(96, sc.h * 0.27));                 // longueur du poids à l'écran
  const ctxA = (k, f) => { ctx.globalAlpha = k; f(); ctx.globalAlpha = 1; };
  const sa = Math.sin(alpha), ca = Math.cos(alpha);
  if (montre.P) ctxA(montre.P, () => { fleche(Gx, Gy, Gx, Gy + LP, BLEU, 2.6); pastille('P = mg', Gx + 8, Gy + LP + 4, BLEU, 12, 'left'); });
  if (montre.comp) ctxA(montre.comp, () => {
    const px = Gx - LP * sa * d.x, py = Gy - LP * sa * d.y;            // mg sin α : vers le bas du plan
    const qx = Gx - LP * ca * n.x, qy = Gy - LP * ca * n.y;            // mg cos α : contre le plan
    ligne(px, py, Gx, Gy + LP, 'rgba(255,255,255,.25)', 1, [4, 4]); ligne(qx, qy, Gx, Gy + LP, 'rgba(255,255,255,.25)', 1, [4, 4]);
    fleche(Gx, Gy, px, py, ORANGE, 2.2); fleche(Gx, Gy, qx, qy, VIOLET, 2.2);
    pastille('mg sin α', px - 6, py - 2, ORANGE, 12, 'right'); pastille('mg cos α', qx + 8, qy + 10, VIOLET, 12, 'left');
  });
  if (montre.Rn) ctxA(montre.Rn, () => { const L = LP * ca; fleche(Kx, Ky, Kx + L * n.x, Ky + L * n.y, VERT, 2.6); pastille('Rn', Kx + L * n.x + 4, Ky + L * n.y - 12, VERT, 12, 'left'); });
  if (montre.Rt) ctxA(montre.Rt, () => {
    const k = montre.RtVal / (M * g);                                   // vers le haut du plan (opposé au glissement ou à sa tendance)
    if (k > 0.002) { const L = LP * k; fleche(Kx, Ky, Kx + L * d.x, Ky + L * d.y, ROUGE, 2.6); pastille('Rt', Kx + L * d.x + 6, Ky + L * d.y - 12, ROUGE, 12, 'left'); }
  });
  return { G: { x: Gx, y: Gy }, ppm };
}

// ---------- panneau : frottement nécessaire / maximal ----------
function jauges(pa, alpha, fs, fg) {
  panneau(pa);
  const Rn = M * g * Math.cos(alpha), besoin = M * g * Math.sin(alpha), maxi = fs * Rn;
  const x0 = pa.x + 12, w = pa.w - 24, ech = w / (M * g * 0.9);
  const pas = Math.max(30, Math.min(39, (pa.h - 76) / 3)), haut = pas - 15;   // interligne adapté à la hauteur disponible
  let y = pa.y + 18;
  texte(`Lopin m = ${M} kg · mg = ${fmt(M * g, 1)} N`, pa.x + pa.w / 2, y, GRIS, 12, 'center', 600); y += Math.min(26, pas - 10);
  const barre = (nom, val, c) => {
    texte(nom, x0, y, c, 12.5, 'left', 700); texte(fmt(val, 1) + ' N', x0 + w, y, TEXTE, 12, 'right', 700); y += 15;
    C.ctx.fillStyle = 'rgba(255,255,255,.07)'; C.ctx.fillRect(x0, y - 6, w, 12);
    C.ctx.fillStyle = c; C.ctx.fillRect(x0, y - 6, Math.min(w, val * ech), 12); y += haut;
  };
  barre('Rn = mg cos α', Rn, VERT);
  barre('Frottement nécessaire mg sin α', besoin, ORANGE);
  barre(glisse ? 'Frottement de glissement fg Rn' : 'Frottement maximal fs Rn', glisse ? fg * Rn : maxi, glisse ? ROUGE : '#2f9e62');
  const etat = glisse || Math.tan(alpha) > fs + 1e-9 ? 'GLISSEMENT' : 'ADHÉRENCE';
  pastille(`tan α = ${fmt(Math.tan(alpha), 3)} ${Math.tan(alpha) > fs ? '>' : '≤'} fs = ${fmt(fs, 2)}  →  ${etat}`, pa.x + pa.w / 2, y + 4, etat === 'GLISSEMENT' ? ROUGE : VERT, 12.5);
}

// ---------- dessin ----------
demarrer(u => {
  const e = S.etape, z = zoneLibre(), h = dt(u);
  panneau(z);
  const { sc, pa } = decoupe(z);
  if (e === 0) {
    const a = rad(25);
    plan(sc, a, rad(32), s, { axes: true, P: entre(u, 0.6, 1.4), comp: entre(u, 3, 4), Rn: entre(u, 6.5, 7.5), Rt: entre(u, 10, 11), RtVal: M * g * Math.sin(a) });
    jauges(pa, a, 0.6, 0.45);
    majEquation(`<div class="eq">sur y : Rn − mg cos α = 0 &nbsp;⟹&nbsp; Rn = mg cos α</div><div class="sous">sur x : Rt − mg sin α = 0 (immobile) · m = ${M} kg, α = 25° : Rn = ${fmt(M * g * Math.cos(a), 1)} N, Rt = ${fmt(M * g * Math.sin(a), 1)} N</div>`);
  } else if (e === 1) {
    const fs = 0.40, fg = 0.30, a = rad(Math.min(28, 6 + 2.2 * Math.max(0, u - 1)));
    avancer(h, a, fs, fg);
    const Rt = glisse ? fg * M * g * Math.cos(a) : M * g * Math.sin(a);
    plan(sc, a, rad(30), s, { P: 1, Rn: 1, Rt: 1, RtVal: Rt });
    jauges(pa, a, fs, fg);
    majEquation(`<div class="eq">équilibre ⟺ mg sin α ≤ fs mg cos α ⟺ tan α ≤ fs</div><div class="sous">fs = 0,40 : αs = arctan 0,40 ≈ <b style="color:${OR}">21,8°</b> · ensuite fg = 0,30 freine le glissement</div>`);
  } else if (e === 2) {
    const a = rad(15), fg = 0.10, acc = g * (Math.sin(a) - fg * Math.cos(a));
    glisse = true;
    const t = (u - 0.8) % 5.2, tt = Math.max(0, Math.min(t, Math.sqrt(2 * 3 / acc)));
    s = 3.6 - 0.5 * acc * tt * tt; v = acc * tt;
    const r = plan(sc, a, rad(22), s, { P: 1, Rn: 1, Rt: 1, RtVal: fg * M * g * Math.cos(a) });
    pastille(`v = ${fmt(v, 2)} m/s`, r.G.x, r.G.y - 46, OR, 12.5);
    jauges(pa, a, 0.25, fg);
    majEquation(`<div class="eq">m a = mg sin α − fg mg cos α &nbsp;⟹&nbsp; a = g (sin α − fg cos α)</div><div class="sous">α = 15°, fg = 0,10 : a = 9,81 × (0,259 − 0,097) ≈ <b style="color:${OR}">${fmt(acc, 2)} m/s²</b> · après 3 m : v = √(2 a x) ≈ ${fmt(Math.sqrt(2 * acc * 3), 2)} m/s</div>`);
  } else {
    const a = rad(J.a);
    if (lache) avancer(h, a, J.fs, J.fg);
    const Rt = glisse ? J.fg * M * g * Math.cos(a) : M * g * Math.sin(a);
    const r = plan(sc, a, rad(46), s, { axes: true, P: 1, Rn: 1, Rt: 1, comp: 0.35, RtVal: Rt });
    if (lache && glisse) pastille(`v = ${fmt(v, 2)} m/s`, r.G.x, r.G.y - 46, OR, 12.5);
    jauges(pa, a, J.fs, J.fg);
    const acc = g * (Math.sin(a) - J.fg * Math.cos(a));
    majEquation(Math.tan(a) <= J.fs
      ? `<div class="eq">tan α = ${fmt(Math.tan(a), 3)} ≤ fs = ${fmt(J.fs, 2)} : le solide <span style="color:${VERT}">adhère</span></div><div class="sous">Rt = mg sin α = ${fmt(M * g * Math.sin(a), 1)} N ≤ fs Rn = ${fmt(J.fs * M * g * Math.cos(a), 1)} N · angle limite αs = ${fmt(deg(Math.atan(J.fs)), 1)}°</div>`
      : `<div class="eq">tan α > fs : le solide <span style="color:${ROUGE}">glisse</span> · a = g (sin α − fg cos α) = <b style="color:${OR}">${fmt(acc, 2)} m/s²</b></div><div class="sous">${lache ? 'Rn = ' + fmt(M * g * Math.cos(a), 1) + ' N · Rt = fg Rn = ' + fmt(J.fg * M * g * Math.cos(a), 1) + ' N' : 'touchez « ▶ Lâcher » pour le voir glisser'}</div>`);
  }
});
aller(0);
