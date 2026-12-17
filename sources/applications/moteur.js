// R5.01 · Onglet 2 — Visualiser : choisir un moteur (puissance utile, rendements en série, moteur normalisé)
// Organisation du fichier : textes des étapes → commandes « À vous de jouer » → modèle → dessin (demarrer).
// Modèle (cours, § 4.2, application GMP 4) : Pu = m g v ; chaque composant restitue Ps = η Pe ;
//   Pm = Pu / (η1 η2) ; on choisit le moteur normalisé de puissance immédiatement supérieure.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';

const g = 9.81;
// Puissances normalisées usuelles des moteurs asynchrones (kW)
const GAMME = [0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75];

const NOTES = [
  ["Puissance d'une force : <b>P = F v</b>. Pour une charge levée à vitesse constante : <b>Pu = m g v</b>."],
  ["Chaque composant reçoit Pe et restitue <b>Ps = η Pe</b> ; la différence <b>(1 − η) Pe</b> est perdue en chaleur.", "En série, les rendements <b>se multiplient</b> : η_tot = η1 η2."],
  ["Puissance à fournir : <b>Pm = Pu / η_tot</b> (on <b>divise</b>, le moteur fournit plus que l'utile).", "On choisit le moteur normalisé <b>immédiatement supérieur</b>, puis on vérifie le couple de démarrage."],
  ["Multiplier par η au lieu de diviser sous-dimensionne le moteur."],
];
const ETAPES = [
  { txt: "Un monte-charge doit lever <b>500 kg à 0,4 m/s</b>. Quelle puissance la charge reçoit-elle ?" },
  { txt: "Remontons la chaîne : le tambour, puis le réducteur, <b>prélèvent chacun une partie</b> de la puissance." },
  { txt: "Le moteur doit fournir toute la puissance de la chaîne. Quel moteur choisir dans la gamme normalisée ?" },
  { txt: "<b>À vous de jouer</b> : changez la charge, la vitesse et les rendements, et suivez le choix du moteur." },
];
ETAPES[0].seq = [[0, "La charge monte à vitesse constante : le câble exerce une force égale au poids, F = mg = 4905 N."],
  [4, "Puissance reçue par la charge : <b>Pu = F v = m g v</b> = 500 × 9,81 × 0,4 = <b style=\"color:#5fd38d\">1962 W</b>. C'est la puissance <b>utile</b>."]];
ETAPES[1].seq = [[0, "Le tambour et ses paliers ont un rendement η2 = 0,90 : pour restituer 1962 W, il doit recevoir 1962 / 0,90 ≈ 2180 W."],
  [5.5, "Le réducteur (η1 = 0,95) doit recevoir 2180 / 0,95 ≈ 2295 W. Les bandes <b style=\"color:#ff4a3c\">rouges</b> sont les pertes, dissipées en chaleur."],
  [10, "Au total η_tot = 0,95 × 0,90 = 0,855 : seuls 85,5 % de la puissance du moteur arrivent à la charge."]];
ETAPES[2].seq = [[0, "Pm = Pu / η_tot = 1962 / 0,855 ≈ <b style=\"color:#e8c35a\">2,29 kW</b>. Dans la gamme normalisée, le moteur immédiatement supérieur est le <b>3 kW</b>."],
  [6, "Erreur fréquente : multiplier par le rendement. 1962 × 0,855 ≈ 1,68 kW conduirait à un moteur de 2,2 kW, <b style=\"color:#ff4a3c\">trop faible</b>."]];
const aller = etapes(ETAPES, NOTES, e => { if (e === 3) synchro(); });

// ---------- « À vous de jouer » ----------
const J = { m: 500, v: 0.4, e1: 0.95, e2: 0.90 };
const iM = el('iM'), iV = el('iV'), i1 = el('i1'), i2 = el('i2');
function synchro() {
  iM.value = J.m; iV.value = J.v; i1.value = J.e1; i2.value = J.e2;
  el('vM').textContent = fmt(J.m, 0) + ' kg'; el('vV').textContent = fmt(J.v, 2) + ' m/s'; el('v1').textContent = fmt(J.e1, 2); el('v2').textContent = fmt(J.e2, 2);
}
iM.oninput = () => { J.m = +iM.value; synchro(); };
iV.oninput = () => { J.v = +iV.value; synchro(); };
i1.oninput = () => { J.e1 = +i1.value; synchro(); };
i2.oninput = () => { J.e2 = +i2.value; synchro(); };

// ---------- modèle ----------
function chaine(m, v, e1, e2) {
  const Pu = m * g * v, Pt = Pu / e2, Pm = Pt / e1;
  const choix = GAMME.find(p => p * 1000 >= Pm - 1e-6);
  return { Pu, Pt, Pm, pertesT: Pt - Pu, pertesR: Pm - Pt, eta: e1 * e2, choix };
}
const kW = P => P >= 10000 ? fmt(P / 1000, 1) + ' kW' : fmt(P, 0) + ' W';

// ---------- dessin de la chaîne ----------
// vis : visibilité de chaque élément (0 → 1) ; anim : temps, pour faire défiler le flux
function dessinChaine(sc, r, vis, anim, echelleP) {
  const ctx = C.ctx, n = 4;
  const bw = Math.max(62, Math.min(130, (sc.w - 40) / n - 26)), bh = Math.max(46, Math.min(70, sc.h * 0.2));
  const pasX = (sc.w - 20 - bw) / (n - 1), x0 = sc.x + 10 + bw / 2;
  const yc = sc.y + Math.max(70, sc.h * 0.34);
  const epMax = Math.max(20, Math.min(64, sc.h * 0.17)), ep = P => Math.max(3, epMax * P / echelleP);
  const noms = [['Moteur', ''], ['Réducteur', 'η1 = ' + fmt(r.e1, 2)], ['Tambour', 'η2 = ' + fmt(r.e2, 2)], ['Charge', 'm = ' + fmt(r.m, 0) + ' kg']];
  const X = i => x0 + i * pasX;
  // bandes de puissance entre les blocs (de gauche à droite : moteur → charge)
  const flux = [[0, r.Pm, vis.b0], [1, r.Pt, vis.b1], [2, r.Pu, vis.b2]];
  flux.forEach(([i, P, k]) => {
    if (!k) return;
    const xa = X(i) + bw / 2, xb = X(i + 1) - bw / 2, e = ep(P);
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(232,195,90,.30)'; ctx.fillRect(xa, yc - e / 2, xb - xa, e);
    ctx.save(); ctx.beginPath(); ctx.rect(xa, yc - e / 2, xb - xa, e); ctx.clip();           // rayures qui défilent : sens du flux
    ctx.strokeStyle = 'rgba(232,195,90,.55)'; ctx.lineWidth = 3;
    for (let x = xa - 40 + (anim * 40) % 20; x < xb + 20; x += 20) { ctx.beginPath(); ctx.moveTo(x, yc + e / 2); ctx.lineTo(x + e * 0.5, yc - e / 2); ctx.stroke(); }
    ctx.restore();
    pastille(kW(P), (xa + xb) / 2, yc - e / 2 - 14, i === 2 ? VERT : OR, 12);
    ctx.globalAlpha = 1;
  });
  // pertes : bandes rouges qui descendent sous le réducteur et le tambour
  [[1, r.pertesR, vis.p1], [2, r.pertesT, vis.p2]].forEach(([i, P, k]) => {
    if (!k) return;
    const e = ep(P), xp = X(i), yTop = yc + bh / 2, L = Math.max(34, sc.h * 0.16);
    ctx.globalAlpha = k; ctx.fillStyle = 'rgba(255,74,60,.45)'; ctx.fillRect(xp - e / 2, yTop, e, L);
    fleche(xp, yTop + L - 2, xp, yTop + L + 12, ROUGE, 2);
    pastille('pertes ' + kW(P), xp, yTop + L + 26, ROUGE, 11.5);
    ctx.globalAlpha = 1;
  });
  // blocs
  noms.forEach(([nom, sous], i) => {
    const k = vis.blocs[i]; if (!k) return;
    ctx.globalAlpha = k;
    ctx.fillStyle = i === 3 ? 'rgba(232,195,90,.25)' : '#20242c'; ctx.strokeStyle = i === 0 ? OR : GRIS; ctx.lineWidth = i === 0 ? 2 : 1.4;
    ctx.beginPath(); ctx.roundRect(X(i) - bw / 2, yc - bh / 2, bw, bh, 8); ctx.fill(); ctx.stroke();
    const petit = bw < 90;
    texte(nom, X(i), yc - (sous ? 9 : 0), TEXTE, petit ? 12 : 14, 'center', 700);
    if (sous) texte(sous, X(i), yc + 11, GRIS, petit ? 10.5 : 12, 'center', 600);
    ctx.globalAlpha = 1;
  });
  // la charge monte (flèche de vitesse au-dessus du bloc charge)
  if (vis.blocs[3]) { const xv = X(3), yv = yc - bh / 2 - 8; fleche(xv + bw / 2 - 12, yv, xv + bw / 2 - 12, yv - 26, BLEU, 2.2); texte('v', xv + bw / 2 - 2, yv - 22, BLEU, 12, 'left', 700); }
  return { yBas: yc + bh / 2 + Math.max(34, sc.h * 0.16) + 58 };
}

// ---------- gamme normalisée ----------
function gamme(z, y, Pm, faux) {
  const iChoix = GAMME.findIndex(p => p * 1000 >= Pm - 1e-6);
  const k0 = Math.max(0, Math.min(GAMME.length - 8, (iChoix < 0 ? GAMME.length : iChoix) - 4));
  const vis = GAMME.slice(k0, k0 + 8), w = (z.w - 20) / vis.length;
  texte('Gamme normalisée (kW)', z.x + z.w / 2, y, GRIS, 12, 'center', 700);
  const iFaux = faux ? GAMME.findIndex(p => p * 1000 >= faux - 1e-6) : -1;
  vis.forEach((p, j) => {
    const k = k0 + j, cx = z.x + 10 + (j + 0.5) * w, cy = y + 26;
    const c = k === iChoix ? VERT : k === iFaux ? ROUGE : GRIS;
    const ctx = C.ctx; ctx.fillStyle = k === iChoix ? 'rgba(95,211,141,.18)' : k === iFaux ? 'rgba(255,74,60,.16)' : 'rgba(255,255,255,.04)';
    ctx.strokeStyle = c; ctx.lineWidth = k === iChoix || k === iFaux ? 2 : 1;
    ctx.beginPath(); ctx.roundRect(cx - w / 2 + 3, cy - 14, w - 6, 28, 7); ctx.fill(); ctx.stroke();
    texte(fmt(p, p < 1 ? 2 : p % 1 ? 1 : 0), cx, cy, c, 13, 'center', 700);
  });
  if (iChoix < 0) pastille('au-delà de la gamme affichée', z.x + z.w / 2, y + 58, ROUGE, 12);
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  const sc = { x: z.x + 6, y: z.y + 6, w: z.w - 12, h: z.h - 12 };
  if (e < 3) {
    const r = { ...chaine(500, 0.4, 0.95, 0.90), m: 500, e1: 0.95, e2: 0.90 };
    let vis;
    if (e === 0) vis = { blocs: [0.15, 0.15, 1, 1], b2: entre(u, 4, 5) };
    else if (e === 1) vis = { blocs: [entre(u, 5.5, 6.5) * 0.85 + 0.15, 1, 1, 1], b2: 1, b1: entre(u, 1, 2.2), p2: entre(u, 1.6, 2.8), b0: entre(u, 6, 7.2), p1: entre(u, 6.6, 7.8) };
    else vis = { blocs: [1, 1, 1, 1], b0: 1, b1: 1, b2: 1, p1: 1, p2: 1 };
    const d = dessinChaine(sc, r, vis, u, r.Pm);
    if (e === 2) gamme(sc, Math.min(sc.y + sc.h - 60, d.yBas), r.Pm, u > 6 ? r.Pu * r.eta : null);
    majEquation(e === 0
      ? `<div class="eq">Pu = F v = m g v = 500 × 9,81 × 0,4 = 1962 W</div><div class="sous">puissance utile : celle que reçoit la charge</div>`
      : e === 1
        ? `<div class="eq">η = Ps / Pe &nbsp;⟹&nbsp; Pe = Ps / η</div><div class="sous">tambour : 1962 / 0,90 ≈ 2180 W · réducteur : 2180 / 0,95 ≈ 2295 W · η_tot = 0,95 × 0,90 = 0,855</div>`
        : `<div class="eq">Pm = Pu / η_tot = 1962 / 0,855 ≈ <span style="color:${OR}">2,29 kW</span> &nbsp;⟹&nbsp; moteur de <span style="color:${VERT}">3 kW</span></div><div class="sous">${u > 6 ? `<span style="color:${ROUGE}">faux : 1962 × 0,855 ≈ 1,68 kW ⟹ 2,2 kW, moteur trop faible</span>` : 'on prend la puissance normalisée immédiatement supérieure'}</div>`);
  } else {
    const r = { ...chaine(J.m, J.v, J.e1, J.e2), m: J.m, e1: J.e1, e2: J.e2 };
    const d = dessinChaine(sc, r, { blocs: [1, 1, 1, 1], b0: 1, b1: 1, b2: 1, p1: 1, p2: 1 }, u, r.Pm);
    gamme(sc, Math.min(sc.y + sc.h - 60, d.yBas), r.Pm, null);
    majEquation(`<div class="eq">Pm = Pu / (η1 η2) = ${kW(r.Pu)} / ${fmt(r.eta, 3)} = <span style="color:${OR}">${kW(r.Pm)}</span>${r.choix ? ` &nbsp;⟹&nbsp; moteur de <span style="color:${VERT}">${fmt(r.choix, r.choix < 1 ? 2 : r.choix % 1 ? 1 : 0)} kW</span>` : ''}</div><div class="sous">Pu = m g v = ${fmt(J.m, 0)} × 9,81 × ${fmt(J.v, 2)} · pertes totales ${kW(r.Pm - r.Pu)} (${fmt(100 * (1 - r.eta), 1)} % de Pm)</div>`);
  }
});
aller(0);
