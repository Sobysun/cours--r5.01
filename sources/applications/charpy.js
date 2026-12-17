// R5.01 · Onglet 3 — Visualiser : le mouton-pendule de Charpy (conservation et perte d'énergie mécanique)
// Organisation du fichier : textes des étapes → commandes « À vous de jouer » → modèle → dessin (demarrer).
// Modèle (cours, § 6.2, application GMP 7) : marteau m = 20 kg, centre de gravité à L = 0,80 m de l'axe,
//   lâché à θ0 = 150°, remonte à θ1 = 60° après la rupture. h = L (1 − cos θ) ; K = mg (h0 − h1) ≈ 214 J.
//   Mouvement simulé comme un pendule (θ̈ = −(g/L) sin θ), sans frottement ; la rupture retire K à Ec.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';
import { sol, blocRot, arcAngle, barres, cote, horloge } from './meca2d.js';

const g = 9.81, M = 20, L = 0.80;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const haut = th => L * (1 - Math.cos(th));                    // altitude de G au-dessus du point bas
const K_COURS = M * g * (haut(rad(150)) - haut(rad(60)));     // ≈ 214 J : remontée exacte à 60°

const NOTES = [
  ["Sans frottement, l'énergie mécanique se conserve : <b>Em = Ec + Ep = constante</b>.", "Au point bas, toute l'énergie potentielle est devenue cinétique : <b>½ m v² = m g h0</b>."],
  ["En cassant l'éprouvette, le marteau lui cède une énergie <b>K</b> : son énergie mécanique diminue d'autant.", "Il remonte donc <b>moins haut</b> de l'autre côté."],
  ["<b>K = m g (h0 − h1)</b>, avec h = L (1 − cos θ).", "On lit simplement l'angle de remontée : c'est la mesure de la <b>résilience</b> du matériau."],
  ["Un matériau fragile absorbe peu d'énergie : le marteau remonte presque aussi haut qu'il est parti."],
];
const ETAPES = [
  { txt: "Le marteau d'un mouton de Charpy (20 kg, G à 0,80 m de l'axe) est lâché à <b>150°</b>. Sans éprouvette, suivons ses énergies." },
  { txt: "On place une <b>éprouvette entaillée</b> au point bas. Le marteau la casse et remonte de l'autre côté." },
  { txt: "La mesure : l'aiguille garde l'angle de remontée, <b>60°</b>. On en déduit l'énergie absorbée." },
  { txt: "<b>À vous de jouer</b> : choisissez l'énergie absorbée par l'éprouvette et l'angle de lâcher." },
];
ETAPES[0].seq = [[0, "En haut, le marteau est immobile : toute son énergie est <b style=\"color:#4d9bff\">potentielle</b>, Ep = m g h0."],
  [3.5, "En descendant, Ep se transforme en énergie <b style=\"color:#ffa45e\">cinétique</b>. La barre <b style=\"color:#e8c35a\">Em</b> ne bouge pas : sans frottement, l'énergie mécanique se conserve."],
  [8, "Au point bas, v = √(2 g h0) ≈ 5,4 m/s. Puis il remonte exactement à 150° de l'autre côté."]];
ETAPES[1].seq = [[0, "Même lâcher, mais cette fois une éprouvette attend au point bas."],
  [2.2, "Au choc, le marteau cède à l'éprouvette une énergie <b style=\"color:#ff4a3c\">K</b> : son énergie mécanique <b>chute</b> d'un coup."],
  [5, "Avec moins d'énergie, il remonte moins haut : seulement jusqu'à 60°."]];
ETAPES[2].seq = [[0, "h0 = 0,80 × (1 − cos 150°) ≈ 1,49 m ; h1 = 0,80 × (1 − cos 60°) = 0,40 m."],
  [4, "K = m g (h0 − h1) = 20 × 9,81 × 1,09 ≈ <b style=\"color:#e8c35a\">214 J</b>. Il suffit de lire l'angle : pas besoin de mesurer une vitesse."]];
const aller = etapes(ETAPES, NOTES, e => { depart(); if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { K: 100, t0: 150 };
const iK = el('iK'), iT = el('iT');
function synchro() { iK.value = J.K; iT.value = J.t0; el('vK').textContent = fmt(J.K, 0) + ' J'; el('vT').textContent = fmt(J.t0, 0) + '°'; }
iK.oninput = () => { J.K = +iK.value; synchro(); depart(); };
iT.oninput = () => { J.t0 = +iT.value; synchro(); depart(); };
el('lacher').onclick = () => depart();

// ---------- simulation ----------
// th : angle de la tige depuis la verticale descendante (positif à gauche) ; w = dθ/dt
let th = 0, w = 0, casse = false, fini = false, attente = 0, thMax = 0, Kpris = 0, enAttente = 0;
const dt = horloge();
function depart() {
  const e = S.etape; th = rad(e === 3 ? J.t0 : 150); w = 0; casse = false; fini = false; attente = 0; thMax = 0; Kpris = 0; enAttente = 0.8;
}
function avancer(h, K, avecEprouvette) {
  if (enAttente > 0) { enAttente -= h; return; }                   // petite pause avant le lâcher
  if (fini) { attente += h; if (attente > 2.8) depart(); return; }
  const n = 20, d = h / n;
  for (let i = 0; i < n; i++) {
    const avant = th;
    w += -(g / L) * Math.sin(th) * d; th += w * d;
    if (avecEprouvette && !casse && avant > 0 && th <= 0) {          // passage au point bas : rupture
      casse = true;
      const Ec = 0.5 * M * L * L * w * w, reste = Ec - K;
      Kpris = Math.min(K, Ec);
      w = reste > 0 ? -Math.sqrt(2 * reste / (M * L * L)) : 0;
      if (reste <= 0) { th = 0; fini = true; thMax = 0; return; }
    }
    if (casse && w >= 0) { fini = true; thMax = -th; return; }       // sommet atteint après la rupture
  }
}

// ---------- dessin ----------
function decoupe(z) {
  if (z.portrait) { const hs = z.h * 0.66; return { sc: { x: z.x, y: z.y, w: z.w, h: hs }, pa: { x: z.x + 8, y: z.y + hs + 4, w: z.w - 16, h: z.h - hs - 8 } }; }
  const ws = z.w * 0.64; return { sc: { x: z.x, y: z.y, w: ws, h: z.h }, pa: { x: z.x + ws + 10, y: z.y + 10, w: z.w - ws - 18, h: z.h - 20 } };
}
function pendule(sc, opts) {
  const Lpx = Math.max(60, Math.min((sc.h - 60) / 2.0, sc.w * 0.36));
  const O = { x: sc.x + sc.w / 2, y: sc.y + 22 + 0.92 * Lpx };
  const pos = a => ({ x: O.x - Lpx * Math.sin(a), y: O.y + Lpx * Math.cos(a) });
  const ctx = C.ctx, tete = Math.max(14, Lpx * 0.13);
  // bâti : socle, enclume et éprouvette
  const yBas = O.y + Lpx + tete + 10;
  sol(sc.x + 20, yBas, sc.x + sc.w - 20);
  // bâti en A (les montants sont de part et d'autre du plan de balancement : dessinés en arrière-plan)
  ligne(O.x, O.y, O.x - 0.75 * Lpx, yBas, 'rgba(138,143,153,.35)', 6); ligne(O.x, O.y, O.x + 0.75 * Lpx, yBas, 'rgba(138,143,153,.35)', 6);
  ctx.fillStyle = '#3a3f4a'; ctx.fillRect(O.x - 46, yBas - 12, 30, 12); ctx.fillRect(O.x + 16, yBas - 12, 30, 12);   // appuis de l'éprouvette
  if (opts.eprouvette) {
    const ye = yBas - 20, ecart = casse ? Math.min(16, 4 + 30 * (opts.u || 0)) : 0;
    ctx.globalAlpha = casse ? 0.55 : 1;
    ctx.fillStyle = '#b9bcc4'; ctx.fillRect(O.x - 30 - ecart, ye, 28, 8); ctx.fillRect(O.x + 2 + ecart, ye, 28, 8);
    if (!casse) ctx.fillRect(O.x - 2, ye + 4, 4, 4);                   // la matière sous l'entaille
    ctx.globalAlpha = 1;
  }
  // position de départ (fantôme) et cadran de l'aiguille entraînée
  const a0 = opts.a0, P0 = pos(a0);
  ligne(O.x, O.y, P0.x, P0.y, 'rgba(243,241,234,.18)', 3, [5, 5]);
  arcAngle(O.x, O.y, Lpx * 0.3, -Math.PI / 2, -Math.PI / 2 - a0, GRIS, 1.2);
  texte(fmt(deg(a0), 0) + '°', O.x - Lpx * 0.36 * Math.sin(a0 / 2) - 10, O.y + Lpx * 0.36 * Math.cos(a0 / 2), GRIS, 12, 'right', 700);
  if (opts.aiguille) {
    const a1 = -opts.aiguille, A = pos(a1);
    ligne(O.x, O.y, O.x + (A.x - O.x) * 0.45, O.y + (A.y - O.y) * 0.45, ROUGE, 3);
    pastille(`remontée : ${fmt(deg(opts.aiguille), 1)}°`, O.x + 8, O.y - 22, ROUGE, 12, 'left');
  }
  // le marteau
  const P = pos(th);
  ligne(O.x, O.y, P.x, P.y, '#cfd3da', 4);
  blocRot(P.x, P.y, tete * 2.2, tete * 1.3, th, 'rgba(232,195,90,.55)');
  point(O.x, O.y, TEXTE, 5);
  // cotes h0 et h1
  if (opts.cotes) {
    const xc = sc.x + sc.w - 36, yB = O.y + Lpx;
    const y0 = O.y + Lpx * Math.cos(a0), y1 = O.y + Lpx * Math.cos(rad(60));
    ligne(P0.x, y0, xc + 6, y0, 'rgba(232,195,90,.35)', 1, [3, 3]); ligne(O.x, yB, xc + 6, yB, 'rgba(232,195,90,.35)', 1, [3, 3]);
    ligne(O.x + Lpx * Math.sin(rad(60)), y1, xc - 22, y1, 'rgba(255,74,60,.4)', 1, [3, 3]);
    cote(xc, yB, xc, y0, 'h0 = ' + fmt(haut(a0), 2) + ' m', OR);
    cote(xc - 30, yB, xc - 30, y1, 'h1 = ' + fmt(haut(rad(60)), 2) + ' m', ROUGE);
  }
  return { O, Lpx };
}
function energies(pa, a0, K) {
  const Ep = M * g * haut(th), Ec = 0.5 * M * L * L * w * w, max = M * g * haut(a0);
  const items = [{ nom: 'Ep', val: Ep, c: BLEU }, { nom: 'Ec', val: Ec, c: ORANGE }, { nom: 'Em', val: Ep + Ec, c: OR }];
  if (K !== null) items.push({ nom: 'K', val: casse ? Kpris : 0, c: ROUGE });
  panneau(pa);
  barres({ x: pa.x + 4, y: pa.y + 6, w: pa.w - 8, h: pa.h - 10 }, items, max * 1.05, 'Énergies (J)');
}

demarrer(u => {
  const e = S.etape, z = zoneLibre(), h = dt(u);
  panneau(z);
  const { sc, pa } = decoupe(z);
  if (e === 0) {
    if (enAttente > 0) enAttente -= h; else { const n = 20; for (let i = 0; i < n; i++) { w += -(g / L) * Math.sin(th) * h / n; th += w * h / n; } }
    pendule(sc, { a0: rad(150) });
    energies(pa, rad(150), null);
    majEquation(`<div class="eq">Em = Ec + Ep = constante &nbsp;⟹&nbsp; ½ m v² = m g h0</div><div class="sous">h0 = L (1 − cos 150°) ≈ 1,49 m · Em = m g h0 ≈ ${fmt(M * g * haut(rad(150)), 0)} J · au point bas v = √(2 g h0) ≈ ${fmt(Math.sqrt(2 * g * haut(rad(150))), 2)} m/s</div>`);
  } else if (e === 1 || e === 2) {
    avancer(h, K_COURS, true);
    pendule(sc, { a0: rad(150), eprouvette: true, aiguille: fini && thMax > 0 ? thMax : 0, cotes: e === 2 && u > 0.3, u });
    energies(pa, rad(150), K_COURS);
    majEquation(e === 1
      ? `<div class="eq">Em après le choc = Em avant − K</div><div class="sous">l'éprouvette absorbe l'énergie K : le marteau remonte moins haut</div>`
      : `<div class="eq">K = m g (h0 − h1) = 20 × 9,81 × (1,493 − 0,400) ≈ <span style="color:${OR}">${fmt(K_COURS, 0)} J</span></div><div class="sous">c'est l'énergie de rupture de l'éprouvette : elle caractérise la résilience du matériau</div>`);
  } else {
    const a0 = rad(J.t0), E0 = M * g * haut(a0);
    avancer(h, J.K, true);
    pendule(sc, { a0, eprouvette: true, aiguille: fini && thMax > 0 ? thMax : 0, u });
    energies(pa, a0, J.K);
    const h1 = haut(a0) - J.K / (M * g), th1 = h1 > 0 ? deg(Math.acos(1 - h1 / L)) : 0;
    majEquation(J.K < E0
      ? `<div class="eq">h1 = h0 − K / (m g) = ${fmt(haut(a0), 3)} − ${fmt(J.K / (M * g), 3)} = ${fmt(h1, 3)} m &nbsp;⟹&nbsp; θ1 = <span style="color:${ROUGE}">${fmt(th1, 1)}°</span></div><div class="sous">énergie disponible m g h0 = ${fmt(E0, 0)} J · l'éprouvette en absorbe ${fmt(J.K, 0)} J (${fmt(100 * J.K / E0, 0)} %)</div>`
      : `<div class="eq">K ≥ m g h0 = ${fmt(E0, 0)} J : le marteau <span style="color:${ROUGE}">s'arrête</span> sur l'éprouvette</div><div class="sous">l'énergie disponible ne suffit pas pour la casser : il faut lâcher de plus haut</div>`);
  }
});
aller(0);
