// R5.01 · Onglet 4 — Visualiser : le démarrage d'un moteur (équation du mouvement du premier ordre)
// Organisation du fichier : textes des étapes → commandes « À vous de jouer » → modèle → dessin (demarrer).
// Modèle (cours, § 5.4 et § 7.3, application GMP 9 : démarrage du treuil motorisé) :
//   Jeq = Jm + k² Jt + m (kR)² = 0,005 + 0,008 + m × 10⁻⁴ ; Cr = m g k R ; Cm = C0 (1 − ω/ω0)
//   Jeq ω̇ = Cm − Cr ⟹ ω(t) = ω∞ (1 − e^(−t/τ)), ω∞ = ω0 (1 − Cr/C0), τ = Jeq ω0 / C0.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, repere, courbe, demarrer } from './cadre2d.js';

const g = 9.81, kR = 0.01, W0 = 160;            // k R = 0,1 × 0,1 m ; vitesse à vide ω0 (rad/s)
const DUREE = 6;                                  // durée de l'animation du démarrage (s), quel que soit τ
const NOTES = [
  ["Caractéristique du moteur : <b>Cm = C0 (1 − ω/ω0)</b>, le couple baisse quand la vitesse augmente.", "Couple résistant ramené au moteur : <b>Cr = m g k R</b> (le poids de la charge)."],
  ["TEC sous forme puissance : <b>Jeq ω̇ = Cm − Cr</b>. L'écart entre les deux droites accélère le moteur.", "Cet écart diminue : le moteur accélère de moins en moins et tend vers <b>ω∞</b>, où Cm = Cr."],
  ["<b>ω(t) = ω∞ (1 − e^(−t/τ))</b> avec <b>τ = Jeq ω0 / C0</b>.", "À t = τ : 63 % de ω∞ ; à t = 3τ : 95 %. La tangente à l'origine coupe l'asymptote à t = τ."],
  ["Plus d'inertie équivalente ⟹ démarrage plus lent ; plus de charge ⟹ vitesse finale plus basse."],
];
const ETAPES = [
  { txt: "Le treuil du cours (charge 200 kg) est entraîné par un moteur dont le couple <b>baisse avec la vitesse</b>. Comparons les deux couples." },
  { txt: "Le démarrage : le point de fonctionnement glisse le long de la caractéristique, la vitesse monte <b>de moins en moins vite</b>." },
  { txt: "La <b>constante de temps τ</b> résume la rapidité du démarrage." },
  { txt: "<b>À vous de jouer</b> : changez la charge levée et le couple de démarrage du moteur." },
];
ETAPES[0].seq = [[0, "La droite <b style=\"color:#e8c35a\">dorée</b> est la caractéristique du moteur : 40 N·m à l'arrêt, 0 N·m à vide (160 rad/s)."],
  [4, "La droite <b style=\"color:#ff4a3c\">rouge</b> est le couple résistant ramené au moteur : Cr = m g k R = 200 × 9,81 × 0,01 ≈ 19,6 N·m."],
  [8, "Au démarrage, Cm = 40 N·m > Cr : l'écart <b style=\"color:#b18cff\">Cm − Cr</b> accélère l'ensemble. Le moteur démarre."]];
ETAPES[1].seq = [[0, "Jeq ω̇ = Cm − Cr : plus l'écart est grand, plus l'accélération est forte."],
  [3, "La vitesse monte, Cm baisse, l'écart se réduit… La courbe ω(t) s'aplatit."],
  [6.5, "Le moteur se stabilise quand Cm = Cr : <b style=\"color:#5fd38d\">ω∞ ≈ 81,5 rad/s</b> (778 tr/min), soit une levée à 0,82 m/s."]];
ETAPES[2].seq = [[0, "La tangente à l'origine coupe l'asymptote à t = τ = Jeq ω0 / C0 = 0,033 × 160 / 40 = <b style=\"color:#e8c35a\">0,132 s</b>."],
  [4.5, "À τ, la vitesse atteint 63 % de ω∞ ; à 3τ ≈ 0,40 s, 95 % : le démarrage est pratiquement fini."]];
const aller = etapes(ETAPES, NOTES, e => { t0 = null; if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { m: 200, C0: 40 };
const iM = el('iM'), iC = el('iC');
function synchro() { iM.value = J.m; iC.value = J.C0; el('vM').textContent = fmt(J.m, 0) + ' kg'; el('vC').textContent = fmt(J.C0, 0) + ' N·m'; t0 = null; }
iM.oninput = () => { J.m = +iM.value; synchro(); };
iC.oninput = () => { J.C0 = +iC.value; synchro(); };

// ---------- modèle ----------
function modele(m, C0) {
  const Jeq = 0.005 + 0.008 + m * kR * kR, Cr = m * g * kR;
  const winf = W0 * (1 - Cr / C0), tau = Jeq * W0 / C0;
  return { Jeq, Cr, C0, winf, tau, cale: Cr >= C0 };
}
const pasRond = v => { const p = 10 ** Math.floor(Math.log10(v)), r = v / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; };
let t0 = null;

// ---------- les deux graphiques ----------
function decoupe(z) {
  if (z.portrait) { const h = (z.h - 10) / 2; return [{ x: z.x, y: z.y, w: z.w, h }, { x: z.x, y: z.y + h + 10, w: z.w, h }]; }
  const w = (z.w - 12) / 2; return [{ x: z.x, y: z.y, w, h: z.h }, { x: z.x + w + 12, y: z.y, w, h: z.h }];
}
function grapheCouples(z, M, w, montre) {
  const g1 = repere(z, 0, W0 * 1.08, 0, Math.max(M.C0, M.Cr) * 1.18, { pasX: 40, pasY: pasRond(Math.max(M.C0, M.Cr) / 4), nomX: 'ω (rad/s)', nomY: 'C (N·m)' });
  texte('Couples ramenés au moteur', z.x + z.w / 2, z.y + 14, GRIS, 12, 'center', 700);
  courbe(g1, x => M.C0 * (1 - x / W0), 0, W0, OR, 2.6);
  pastille('Cm = C0 (1 − ω/ω0)', g1.X(W0 * 0.42), g1.Y(M.C0 * 0.58) - 18, OR, 11.5, 'left');
  if (montre.Cr) { C.ctx.globalAlpha = montre.Cr; courbe(g1, () => M.Cr, 0, W0 * 1.06, ROUGE, 2.4); pastille('Cr = m g k R', g1.X(W0 * 1.04), g1.Y(M.Cr) - 14, ROUGE, 11.5, 'right'); C.ctx.globalAlpha = 1; }
  if (!M.cale && montre.ecart) {
    const Cm = M.C0 * (1 - w / W0);
    C.ctx.globalAlpha = montre.ecart;
    if (Cm - M.Cr > 0.3) { fleche(g1.X(w), g1.Y(M.Cr), g1.X(w), g1.Y(Cm), VIOLET, 3); pastille('Cm − Cr', g1.X(w) + 8, g1.Y((Cm + M.Cr) / 2), VIOLET, 11.5, 'left'); }
    point(g1.X(w), g1.Y(Cm), TEXTE, 6);
    C.ctx.globalAlpha = 1;
  }
  if (!M.cale && montre.final) { ligne(g1.X(M.winf), g1.Y(0), g1.X(M.winf), g1.Y(M.Cr), VERT, 1.5, [5, 4]); point(g1.X(M.winf), g1.Y(M.Cr), VERT, 6); pastille(`ω∞ = ${fmt(M.winf, 1)}`, g1.X(M.winf), g1.Y(0) - 14, VERT, 11.5); }
}
function grapheVitesse(z, M, t, montre) {
  const tMax = 5 * M.tau;
  const yMax = M.cale ? 100 : Math.max(40, M.winf * 1.3);
  const g2 = repere(z, 0, tMax * 1.05, 0, yMax, { pasX: pasRond(tMax / 5), pasY: pasRond(yMax / 5), nomX: 't (s)', nomY: 'ω (rad/s)' });
  texte('Vitesse du moteur' + (montre.ralenti ? ' · ralenti' : ''), z.x + z.w / 2, z.y + 14, GRIS, 12, 'center', 700);
  if (M.cale) { pastille('Cr ≥ C0 : le moteur ne démarre pas', z.x + z.w / 2, z.y + z.h / 2, ROUGE, 13); return; }
  const f = x => M.winf * (1 - Math.exp(-x / M.tau));
  ligne(g2.X(0), g2.Y(M.winf), g2.X(tMax * 1.05), g2.Y(M.winf), 'rgba(95,211,141,.6)', 1.3, [6, 4]);
  courbe(g2, f, 0, Math.min(t, tMax), BLEU, 2.8);
  if (t > 0) point(g2.X(Math.min(t, tMax)), g2.Y(f(Math.min(t, tMax))), BLEU, 5);
  if (montre.tau) {
    const k = montre.tau; C.ctx.globalAlpha = k;
    ligne(g2.X(0), g2.Y(0), g2.X(M.tau), g2.Y(M.winf), OR, 1.6, [4, 4]);
    ligne(g2.X(M.tau), g2.Y(0), g2.X(M.tau), g2.Y(f(M.tau)), OR, 1.2, [3, 3]);
    point(g2.X(M.tau), g2.Y(f(M.tau)), OR, 5); pastille(`τ : 63 %`, g2.X(M.tau) + 8, g2.Y(f(M.tau)) + 14, OR, 11.5, 'left');
    ligne(g2.X(3 * M.tau), g2.Y(0), g2.X(3 * M.tau), g2.Y(f(3 * M.tau)), OR, 1.2, [3, 3]);
    point(g2.X(3 * M.tau), g2.Y(f(3 * M.tau)), OR, 5); pastille(`3τ : 95 %`, g2.X(3 * M.tau), g2.Y(f(3 * M.tau)) + 16, OR, 11.5);
    C.ctx.globalAlpha = 1;
  }
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  const [z1, z2] = decoupe(z);
  const M = e === 3 ? modele(J.m, J.C0) : modele(200, 40);
  if (t0 === null) t0 = u;
  // temps « réel » du démarrage, ralenti pour durer DUREE secondes à l'écran
  const debut = e === 0 ? 1e9 : e === 1 ? 2.5 : 0.5;
  const t = Math.max(0, (u - t0 - debut)) * (5 * M.tau / DUREE);
  if (t > 5 * M.tau * 1.25) t0 = null;
  const w = M.cale ? 0 : M.winf * (1 - Math.exp(-t / M.tau));
  grapheCouples(z1, M, w, { Cr: e === 0 ? entre(u, 4, 5) : 1, ecart: e === 0 ? entre(u, 8, 9) : 1, final: e >= 1 && (e > 1 || u > 6.5) });
  grapheVitesse(z2, M, e === 0 ? 0 : t, { tau: e === 2 ? entre(u, 0.5, 1.5) : e === 3 ? 1 : 0, ralenti: e >= 1 });
  if (e === 0) majEquation(`<div class="eq">Cm = C0 (1 − ω/ω0) &nbsp;·&nbsp; Cr = m g k R ≈ 19,6 N·m</div><div class="sous">C0 = 40 N·m · ω0 = 160 rad/s · m = 200 kg · k = 0,1 · R = 0,1 m</div>`);
  else if (e === 1) majEquation(`<div class="eq">Jeq ω̇ = Cm − Cr &nbsp;⟹&nbsp; 0,033 ω̇ + 0,25 ω = 20,38</div><div class="sous">t = ${fmt(t, 3)} s · ω = ${fmt(w, 1)} rad/s · régime permanent ω∞ = 20,38 / 0,25 ≈ ${fmt(M.winf, 1)} rad/s</div>`);
  else if (e === 2) majEquation(`<div class="eq">ω(t) = ω∞ (1 − e^(−t/τ)) &nbsp;·&nbsp; τ = Jeq ω0 / C0 = ${fmt(M.tau, 3)} s</div><div class="sous">63 % de ω∞ à τ = ${fmt(M.tau, 3)} s · 95 % à 3τ = ${fmt(3 * M.tau, 2)} s</div>`);
  else majEquation(M.cale
    ? `<div class="eq">Cr = ${fmt(M.Cr, 1)} N·m ≥ C0 = ${fmt(J.C0, 0)} N·m : le moteur <span style="color:${ROUGE}">cale</span></div><div class="sous">il ne peut pas lever la charge : il faut un moteur plus puissant ou un réducteur plus démultiplié</div>`
    : `<div class="eq">ω∞ = ω0 (1 − Cr/C0) = <span style="color:${VERT}">${fmt(M.winf, 1)} rad/s</span> &nbsp;·&nbsp; τ = Jeq ω0 / C0 = <span style="color:${OR}">${fmt(M.tau, 3)} s</span></div><div class="sous">Jeq = 0,013 + m (kR)² = ${fmt(M.Jeq, 4)} kg·m² · Cr = ${fmt(M.Cr, 1)} N·m · vitesse de levée k R ω∞ = ${fmt(kR * M.winf, 2)} m/s</div>`);
});
aller(0);
