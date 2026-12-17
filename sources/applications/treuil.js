// R5.01 · Onglet 1 — Visualiser : le treuil à tambour massif (PFD en translation et en rotation)
// Organisation du fichier : textes des étapes → commandes « À vous de jouer » → modèle → dessin (demarrer).
// Modèle (cours, § 2.4, application GMP 2) : charge T − mg = m a ; tambour C − T R = J ω̇ ; câble a = R ω̇
//   ⟹ C − mgR = (J + mR²) ω̇ ; valeurs du cours : R = 0,20 m, J = 2 kg·m², m = 100 kg, C = 250 N·m.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';
import { sol, blocRot, couple, tambour } from './meca2d.js';

const g = 9.81, R = 0.20;

const NOTES = [
  ["On isole <b>la charge</b> : poids mg vers le bas, tension T du câble vers le haut.", "PFD sur l'axe vertical ascendant : <b>T − mg = m a</b>. Si la charge accélère vers le haut, T > mg."],
  ["On isole <b>le tambour</b> : couple moteur C, et le câble qui tire à la distance R de l'axe.", "PFD en rotation : <b>C − T R = J ω̇</b>. J joue pour la rotation le rôle de la masse.", "Câble inextensible, sans glissement : <b>a = R ω̇</b>."],
  ["On élimine T : <b>C − mgR = (J + mR²) ω̇</b>.", "<b>J + mR²</b> est l'inertie équivalente de l'ensemble, ramenée à l'axe du tambour.", "La charge ne monte que si <b>C > mgR</b>."],
  ["T = mg n'est vrai qu'à vitesse constante (a = 0)."],
];
const ETAPES = [
  { txt: "Un tambour de rayon R = 0,20 m, entraîné par un moteur, soulève une charge de 100 kg. Commençons par <b>isoler la charge</b>." },
  { txt: "Isolons maintenant <b>le tambour</b>, qui tourne autour d'un axe fixe." },
  { txt: "On combine les trois équations pour obtenir le mouvement : la charge <b>monte en accélérant</b>." },
  { txt: "<b>À vous de jouer</b> : réglez le couple moteur, l'inertie du tambour et la masse levée." },
];
ETAPES[0].seq = [[0, "La frontière en pointillés entoure la charge : seules comptent les actions <b>extérieures</b> à cette frontière."],
  [3.5, "Le <b style=\"color:#4d9bff\">poids mg</b> tire vers le bas, la <b style=\"color:#5fd38d\">tension T</b> du câble tire vers le haut."],
  [7, "Projection sur l'axe vertical ascendant : <b>T − mg = m a</b>. On ne connaît encore ni T ni a."]];
ETAPES[1].seq = [[0, "Sur le tambour agissent le <b style=\"color:#e8c35a\">couple moteur C</b> et la <b style=\"color:#5fd38d\">tension T</b> du câble, qui le tire à la distance R de l'axe."],
  [4, "La réaction de l'axe passe par le centre : son moment est nul. Le PFD en rotation donne <b>C − T R = J ω̇</b>."],
  [8, "Le câble ne glisse pas sur le tambour : la charge monte de R dθ quand le tambour tourne de dθ, donc <b>a = R ω̇</b>."]];
ETAPES[2].seq = [[0, "Trois équations, trois inconnues (T, a, ω̇). On remplace T = m(g + a) et a = R ω̇ dans l'équation du tambour."],
  [4.5, "On obtient <b>C − mgR = (J + mR²) ω̇</b> : ω̇ = (250 − 196,2) / (2 + 4) ≈ <b style=\"color:#e8c35a\">8,97 rad/s²</b>."],
  [9, "D'où a = R ω̇ ≈ 1,79 m/s² et <b>T = m(g + a) ≈ 1160 N</b> : le câble porte plus que le poids (981 N) pendant l'accélération."]];
const aller = etapes(ETAPES, NOTES, e => { t0 = null; if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { C: 250, J: 2, m: 100 };
const iC = el('iC'), iJ = el('iJ'), iM = el('iM');
function synchro() {
  iC.value = J.C; iJ.value = J.J; iM.value = J.m;
  el('vC').textContent = fmt(J.C, 0) + ' N·m'; el('vJ').textContent = fmt(J.J, 1) + ' kg·m²'; el('vM').textContent = fmt(J.m, 0) + ' kg';
  t0 = null;
}
iC.oninput = () => { J.C = +iC.value; synchro(); };
iJ.oninput = () => { J.J = +iJ.value; synchro(); };
iM.oninput = () => { J.m = +iM.value; synchro(); };

// ---------- modèle ----------
function resoudre(Cm, Jt, m) {
  const wp = (Cm - m * g * R) / (Jt + m * R * R), a = R * wp;
  return { wp, a, T: m * (g + a), Jeq: Jt + m * R * R };
}
// Mouvement depuis le repos : x = ½ a t², jusqu'à 1,3 m de course, puis pause et recommencement
let t0 = null;
function course(u, a) {
  if (t0 === null) t0 = u;
  const tmax = Math.abs(a) < 1e-6 ? 3 : Math.sqrt(2 * 1.3 / Math.abs(a));
  const t = Math.min(u - t0, tmax);
  if (u - t0 > tmax + 1.6) t0 = u;
  return { x: 0.5 * a * t * t, v: a * t, t };
}

// ---------- scène ----------
function scene(sc, r, x, opts) {
  const Rpx = Math.max(28, Math.min(62, sc.h * 0.15, sc.w * 0.13));
  const cx = sc.x + sc.w * 0.5, cy = sc.y + Rpx + 34;
  const ppm = (sc.h - Rpx * 2 - 120) / 1.7;                       // pixels par mètre (course de la charge)
  const hb = Math.max(34, Math.min(58, sc.h * 0.12)), wb = hb * 1.25;
  const yBas = sc.y + sc.h - 24;                                   // position basse du bas de la charge
  const yCharge = yBas - hb / 2 - x * ppm;                          // centre de la charge
  const xc = cx + Rpx;                                              // le câble descend à droite du tambour
  const ctx = C.ctx, fond = k => { ctx.globalAlpha = k; };
  // bâti et moteur
  fond(opts.fadeTambour ? 0.3 : 1);
  ligne(cx - Rpx - 70, cy, cx, cy, '#6e737d', 6);
  ctx.fillStyle = '#262a33'; ctx.strokeStyle = GRIS; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(cx - Rpx - 118, cy - 26, 56, 52, 6); ctx.fill(); ctx.stroke();
  texte('moteur', cx - Rpx - 90, cy, GRIS, 11.5, 'center', 700);
  tambour(cx, cy, Rpx, x / R);
  fond(1);
  // câble
  ligne(xc, cy, xc, yCharge - hb / 2, '#cfd3da', 2);
  // charge
  fond(opts.fadeCharge ? 0.3 : 1);
  blocRot(xc, yCharge, wb, hb, 0, 'rgba(232,195,90,.35)');
  texte(`m = ${fmt(opts.m, 0)} kg`, xc, yCharge, TEXTE, 12, 'center', 700);
  fond(1);
  sol(sc.x + 16, yBas + 1, sc.x + sc.w - 16);
  // isolements et actions
  const echF = Math.min(80, sc.h * 0.18) / (opts.m * g);           // longueur à l'écran par newton (mg ↦ ~80 px)
  if (opts.isoleCharge) {
    const k = opts.isoleCharge; ctx.globalAlpha = k;
    ctx.setLineDash([6, 5]); ctx.strokeStyle = OR; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(xc - wb / 2 - 14, yCharge - hb / 2 - 22, wb + 28, hb + 40, 10); ctx.stroke(); ctx.setLineDash([]);
    if (opts.forces > 0) {
      ctx.globalAlpha = Math.min(k, opts.forces);
      fleche(xc - wb / 4, yCharge, xc - wb / 4, yCharge + opts.m * g * echF, BLEU, 2.6); pastille('mg', xc - wb / 4 - 6, yCharge + opts.m * g * echF + 4, BLEU, 12, 'right');
      fleche(xc, yCharge - hb / 2, xc, yCharge - hb / 2 - r.T * echF, VERT, 2.6); pastille('T', xc + 8, yCharge - hb / 2 - r.T * echF + 6, VERT, 12, 'left');
    }
    ctx.globalAlpha = 1;
  }
  if (opts.isoleTambour) {
    const k = opts.isoleTambour; ctx.globalAlpha = k;
    ctx.setLineDash([6, 5]); ctx.strokeStyle = OR; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, Rpx + 16, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    if (opts.forces > 0) {
      ctx.globalAlpha = Math.min(k, opts.forces);
      couple(cx, cy, Rpx + 26, Math.PI * 0.55, Math.PI * 1.15, OR, 3);       // C enroule le câble (à droite) : sens trigonométrique à l'écran
      pastille('C', cx - Rpx - 30, cy - Rpx - 18, OR, 12.5);
      fleche(xc, cy, xc, cy + Math.min(90, r.T * echF), VERT, 2.6); pastille('T', xc + 8, cy + Math.min(90, r.T * echF) - 4, VERT, 12, 'left');
      ligne(cx, cy + 4, xc, cy + 4, GRIS, 1, [3, 3]); texte('R', (cx + xc) / 2, cy + 16, GRIS, 12, 'center', 700);
    }
    ctx.globalAlpha = 1;
  }
  return { xc, yCharge, cx, cy, Rpx, hb };
}

// ---------- panneau des équations ----------
function tableau(pa, r, actives, opts) {
  panneau(pa);
  const lignes = [
    ['charge', 'T − mg = m a', BLEU],
    ['tambour', 'C − T R = J ω̇', OR],
    ['câble', 'a = R ω̇', VIOLET],
    ['bilan', 'C − mgR = (J + mR²) ω̇', VERT],
  ];
  const pas = Math.max(20, Math.min(34, (pa.h - (pa.h < 270 ? 70 : 130)) / 4));
  let y = pa.y + 20;
  lignes.forEach(([nom, eq, c], i) => {
    const on = actives.includes(i);
    C.ctx.globalAlpha = on ? 1 : 0.3;
    texte(nom, pa.x + 12, y, c, 12, 'left', 700); texte(eq, pa.x + pa.w - 12, y, TEXTE, 14.5, 'right', 600, 'Georgia, serif');
    C.ctx.globalAlpha = 1; y += pas;
  });
  if (opts.resultats) {
    y += 6; ligne(pa.x + 12, y - 12, pa.x + pa.w - 12, y - 12, '#2c3039', 1);
    const res = [[`J + mR² = ${fmt(r.Jeq, 2)} kg·m²`, GRIS], [`ω̇ = ${fmt(r.wp, 2)} rad/s²`, OR], [`a = ${fmt(r.a, 2)} m/s²`, VIOLET], [`T = ${fmt(r.T, 0)} N (mg = ${fmt(opts.m * g, 0)} N)`, VERT]];
    const deuxCol = pa.h < 270;                                    // petit panneau : résultats sur deux colonnes
    res.forEach(([t, c], i) => {
      const col = deuxCol ? i % 2 : 0;
      texte(t, pa.x + 12 + col * pa.w / 2, y, c, deuxCol ? 12 : 13, 'left', 700);
      if (!deuxCol || col === 1) y += Math.min(22, pas);
    });
  }
}

function decoupe(z) {
  if (z.portrait) { const hs = z.h * 0.58; return { sc: { x: z.x, y: z.y, w: z.w, h: hs }, pa: { x: z.x + 8, y: z.y + hs + 6, w: z.w - 16, h: z.h - hs - 10 } }; }
  const ws = z.w * 0.55; return { sc: { x: z.x, y: z.y, w: ws, h: z.h }, pa: { x: z.x + ws + 10, y: z.y + 10, w: z.w - ws - 18, h: z.h - 20 } };
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  const { sc, pa } = decoupe(z);
  if (e === 0) {
    const r = resoudre(250, 2, 100);
    scene(sc, r, 0, { m: 100, fadeTambour: true, isoleCharge: entre(u, 0.3, 1.2), forces: entre(u, 3.5, 4.5) });
    tableau(pa, r, [0], {});
    majEquation(`<div class="eq">charge : T − mg = m a</div><div class="sous">axe vertical ascendant · m = 100 kg, mg = 981 N</div>`);
  } else if (e === 1) {
    const r = resoudre(250, 2, 100);
    scene(sc, r, 0, { m: 100, fadeCharge: true, isoleTambour: entre(u, 0.3, 1.2), forces: entre(u, 0.8, 1.8) });
    tableau(pa, r, u < 8 ? [0, 1] : [0, 1, 2], {});
    majEquation(`<div class="eq">tambour : C − T R = J ω̇ &nbsp;·&nbsp; câble : a = R ω̇</div><div class="sous">R = 0,20 m · J = 2 kg·m² · C = 250 N·m</div>`);
  } else if (e === 2) {
    const r = resoudre(250, 2, 100), c = course(u, u < 4.5 ? 0 : r.a);
    const p = scene(sc, r, c.x, { m: 100 });
    if (u >= 4.5) pastille(`v = ${fmt(c.v, 2)} m/s`, p.xc - 60, p.yCharge, OR, 12.5, 'right');
    tableau(pa, r, u < 4.5 ? [0, 1, 2] : [0, 1, 2, 3], { resultats: u >= 4.5, m: 100 });
    majEquation(`<div class="eq">C − mgR = (J + mR²) ω̇</div><div class="sous">ω̇ = (250 − 196,2) / (2 + 0,04 × 100) = ${fmt(r.wp, 2)} rad/s² · a = R ω̇ = ${fmt(r.a, 2)} m/s² · T = m(g + a) = ${fmt(r.T, 0)} N</div>`);
  } else {
    const r = resoudre(J.C, J.J, J.m), c = course(u, r.a);
    const p = scene(sc, r, c.x + (r.a < 0 ? 1.3 : 0), { m: J.m });
    pastille(`v = ${fmt(c.v, 2)} m/s`, p.xc - 60, p.yCharge, OR, 12.5, 'right');
    tableau(pa, r, [0, 1, 2, 3], { resultats: true, m: J.m });
    const seuil = J.m * g * R;
    majEquation(r.a > 1e-6
      ? `<div class="eq">C = ${fmt(J.C, 0)} N·m > mgR = ${fmt(seuil, 1)} N·m : la charge <span style="color:${VERT}">monte en accélérant</span></div><div class="sous">a = ${fmt(r.a, 2)} m/s² · T = ${fmt(r.T, 0)} N · inertie équivalente J + mR² = ${fmt(r.Jeq, 2)} kg·m²</div>`
      : r.a < -1e-6
        ? `<div class="eq">C = ${fmt(J.C, 0)} N·m < mgR = ${fmt(seuil, 1)} N·m : la charge <span style="color:${ROUGE}">descend</span></div><div class="sous">le moteur ne retient pas la charge · a = ${fmt(r.a, 2)} m/s² · T = ${fmt(r.T, 0)} N < mg</div>`
        : `<div class="eq">C = mgR : l'équilibre est atteint (a = 0)</div><div class="sous">partie du repos, la charge reste immobile ; en mouvement, elle garderait sa vitesse · T = mg</div>`);
  }
});
aller(0);
