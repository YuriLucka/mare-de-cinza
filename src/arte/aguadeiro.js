import { H } from './pixel.js';
// Aguadeiro: penitente curvado sob um tonel imenso, com máscara de chafariz que verte água sem parar.
// p: {viga: ângulo do bordão, furos: 0 a 4, anda: fase do passo, jato: 0 a 1, magro: segunda fase, preso}
const jorro = (b, x, y, t, f = 1) => { for (let q = 0; y + q < 0; q++) { const v = x + Math.min(5, Math.sqrt(q) * .9), m = (q - t * 60 | 0) % 7; for (let k = 0; k < 2 + f; k++) b.p(v + k, y + q, 'mar', k === 1 ? (m ? 2.4 : 3.4) : .9); } for (let i = 0; i < 6; i++) b.p(x + 5 + Math.cos(i * 1.1 + t * 7) * (3 + i % 3), -1 - Math.abs(Math.sin(t * 9 + i)) * 3, 'eye'); };
const mascara = (b, x, y, p, t) => { // capuz encharcado e rosto de bronze
  const k = p.jato || 0; x += k > .3 ? Math.round(Math.sin(t * 60)) : 0; b.ell(x - 4, y - 1, 9, 10, 'cloth', .7); b.poly([[x - 12, y - 4], [x - 5, y - 13], [x + 5, y - 10], [x + 6, y - 5], [x - 2, y - 2], [x - 4, y + 11], [x - 13, y + 9]], 'cloth', (u, v) => .9 - (u - x + 12) * .05);
  b.ell(x + 3, y, 5.5, 8, 'bronze', 1); b.line(x - 1, y - 4, x + 8, y - 4, 1, 'bronze', 2); b.rect(x + 4, y - 3, 3, 2, 'ink'); b.p(x, y - 3, 'ink'); b.line(x + 8, y - 2, x + 9, y + 1, 1, 'bronze', 1.8);
  if (p.preso) b.p(x + 5, y - 3, 'ember'); else if (k > .3) b.rect(x + 4, y - 3, 3, 2, 'hot'); b.ell(x + 6, y + 5, 2.5, 2, 'ink'); b.rect(x + 6, y + 6, 4, 2, 'bronze', 1.6); for (let i = 0; i < 3; i++) b.line(x + i * 2, y + 8, x - 1 + i * 2, y + 13 + i, 1, 'bronze', .4);
  if (!p.preso) jorro(b, x + 8, y + 6, t, k > .3 ? 3 : 1);
};
const trapos = (b, x0, x1, n, y, len, t, m = 'cloth') => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1), l = len * (.5 + H(i, n, 3) * .6); let px = x, py = y; for (let q = 3; q <= l; q += 3) { const nx = x + Math.sin(t * 1.6 + i + q * .12) * q * .05; b.line(px, py, nx, y + q, 2, m, (i % 3 - 1) * .5 + .2); px = nx; py = y + q; } } };
const bordao = (b, x, y, a, t) => { const c = Math.cos(a), s = Math.sin(a), q = d => [x + c * d, y + s * d]; b.line(...q(-38), ...q(46), 3, 'wood', 1); for (const d of [-22, 14, 38]) b.line(...q(d), ...q(d + 2), 4, 'rust', .8); const [u, v] = q(45), o = Math.sin(t * 1.8) * 2, e = Math.min(-9, v + 14); b.line(u, v, u + 5, v + 1, 2, 'wood', 1.2); b.chain([[u + 5, v + 2], [u + 5 + o, e]], 'bone'); b.poly([[u + o, e], [u + o + 10, e], [u + o + 8, e + 9], [u + o + 2, e + 9]], 'wood', 1); b.rect(u + o, e, 11, 1, 'rust', 1.3); };
const canela = (b, x, y, jx, jy, fx, k, c) => { b.line(x, y, jx, jy - k, 4, 'flesh', c); b.line(jx, jy - k, fx, -2 - k, 3, 'flesh', c + .2); b.ell(jx, jy - k, 2.5, 2.5, 'flesh', c + .4); b.rect(fx - 2, -3 - k, 8, 3, 'flesh', c); b.rect(fx - 2, -9 - k, 4, 2, 'rust', .6 + c); };
const braco = (b, x, y, cx, cy, mx, my, c) => { b.line(x, y, cx, cy, 4, 'flesh', c); b.line(cx, cy, mx, my, 3, 'flesh', c + .3); b.ell(mx, my, 2.5, 2.5, 'bone', c); };

export function aguadeiro(b, t, p) {
  const a = p.anda || 0, s = Math.sin(t * 1.4) * 1.2, d = p.preso ? 6 : 0, w = a ? Math.cos(a) * 6 : 0, k1 = Math.max(0, Math.sin(a)) * 4, k2 = Math.max(0, -Math.sin(a)) * 4, Y = y => y + s + d;
  if (p.magro) { // ereto: as aduelas cravadas nas costas abrem em auréola
    for (let i = 0; i < 9; i++) { const z = -3.5 + i * .44, l = 37 - (i % 2) * 6 - H(i, 3) * 4, c = Math.cos(z), n = Math.sin(z), x0 = -3 + c * 9, y0 = -82 + n * 9, x1 = -3 + c * l, y1 = -82 + n * l; b.line(x0, Y(y0), x1, Y(y1), 4, 'wood', .6 - i * .06); b.line(x1 - n, Y(y1 + c), x1 + c * 4, Y(y1 + n * 4), 2, 'wood', 1); }
    for (let z = -3.4; z < -.1; z += .03) if (Math.abs(z + 1.35) > .16) for (const q of [25, 26]) b.p(-3 + Math.cos(z) * q, Y(-82 + Math.sin(z) * q), 'rust', q === 26 ? 1.4 : .5);
    braco(b, -7, Y(-80), -16, Y(-62), -8, Y(-46), -.3);
    canela(b, 2, -42, 8, -22, 6 + w, k2, -.6); canela(b, -5, -42, -6, -22, -9 - w, k1, .1);
    b.poly([[-9, Y(-86)], [9, Y(-87)], [6, Y(-62)], [9, -34], [-11, -34], [-6, Y(-62)]], 'cloth', (x, y) => .9 - (x + 8) * .09 + (Math.round(x * 2 + y * .2 + 200) % 7 === 0 ? -.8 : 0)); for (let i = 0; i < 4; i++) b.line(-3, Y(-80 + i * 5), 6, Y(-81 + i * 5), 1, 'bone', -.3);
    trapos(b, -11, 9, 11, -36, 34, t); b.line(-7, Y(-60), 7, Y(-60), 2, 'rust', .8);
    b.line(1, Y(-86), 5, Y(-94), 4, 'flesh', .2); mascara(b, 8, Y(-98) + d, p, t); bordao(b, 27, Y(-58), p.viga, t); braco(b, 7, Y(-82), 21, Y(-73), 27, Y(-59), .5); return;
  }
  canela(b, 4, -36, 14, -20, 9 + w, k2, -.6); canela(b, -10, -36, -5, -19, -13 - w, k1, .2);
  // o tonel, maior que ele
  const T = [-21, -78], R = [27, 31], lado = y => Math.round(R[0] * (1 - (y / R[1]) ** 2 * .24)), X = y => T[0] + y * -.16;
  for (let y = -R[1]; y <= R[1]; y++) { const l = lado(y); for (let x = -l; x <= l; x++) { const n = x / l, j = Math.round(Math.asin(Math.max(-1, Math.min(1, n))) * 11 + 40) % 5 === 0; b.p(X(y) + x, Y(T[1] + y), 'wood', .95 - Math.abs(n + .3) * 1.5 + (j ? -1 : 0) + (H(Math.round(Math.asin(n) * 2.2 + 9), y >> 3, 5) - .5) * .6 - (y > 14 ? (y - 14) * .04 : 0)); } }
  for (const y of [-25, -13, 11, 23]) for (let x = -lado(y); x <= lado(y); x++) for (let q = 0; q < 3; q++) b.p(X(y) + x, Y(T[1] + y + q + Math.round((x / R[0]) ** 2 * -2)), 'rust', .9 - Math.abs(x / R[0] + .3) * 1.3 - q * .35);
  b.ell(X(-31), Y(T[1] - 31), lado(-31) - 1, 4, 'ink'); b.ell(X(-31), Y(T[1] - 30), lado(-31) - 4, 2.5, 'mar', 1.4); for (let i = 0; i < 4; i++) b.ell(X(-31) - 16 + i * 11, Y(T[1] - 33), 4, 2, 'mar', .3);
  trapos(b, -43, -6, 12, Y(-48), 20, t, 'mar'); for (let i = 0; i < 12; i++) b.ell(-40 + H(i, 2) * 32, Y(-58 + H(i, 7) * 10), 1.5, 1.5, 'bone', -.2);
  [[-33, -72], [-12, -88], [-24, -96], [-18, -62]].forEach(([x, y], i) => { if (i >= p.furos) return; b.line(x - 3, Y(y - 7), x, Y(y), 1, 'ink'); b.line(x, Y(y), x - 2, Y(y + 6), 1, 'ink'); b.ell(x, Y(y), 2.5, 2.5, 'ink'); for (let q = 0; y + q < -1; q++) { const v = x + 1 + Math.sin(q * .25 + t * 11 + i) * .7; b.p(v, y + q, 'mar', (q - t * 50 | 0) % 6 ? 2 : 3.4); b.p(v + 1, y + q, 'mar', .9); } });
  // corpo dobrado, cordas no ombro, trapos molhados
  b.poly([[-16, -34], [8, -32], [20, Y(-44)], [29, Y(-55)], [22, Y(-64)], [6, Y(-60)], [-10, Y(-48)]], 'cloth', (x, y) => 1 - (y + 62) * .045 - x * .01 + (Math.round(x - y * .7 + 200) % 9 === 0 ? -.8 : 0)); for (let i = 0; i < 5; i++) b.line(2 + i * 4, Y(-58 - i * .6), -1 + i * 4, Y(-50 - i * .6), 1, 'bone', -.4);
  trapos(b, -16, 10, 12, -35, 25, t); b.line(14, Y(-64), -2, Y(-104), 2, 'bone', -.1); b.line(20, Y(-62), 4, Y(-48), 2, 'bone', .3); b.line(4, Y(-48), -8, Y(-50), 2, 'bone', 0);
  braco(b, 14, Y(-56), 10, Y(-38), 24, Y(-34), -.2); b.line(24, Y(-60), 32, Y(-62), 5, 'flesh', .2); bordao(b, 33, Y(-42), p.viga, t); mascara(b, 37, Y(-62) + d, p, t); braco(b, 22, Y(-57), 24, Y(-43), 33, Y(-42), .5);
}
export const barrilSolto = r => b => {
  b.ell(0, -9, 10, 9, 'wood', .6); for (let i = 0; i < 4; i++) { const a = r + i * .785; b.line(-Math.cos(a) * 8, -9 - Math.sin(a) * 7, Math.cos(a) * 8, -9 + Math.sin(a) * 7, 1, 'wood', -.9); }
  for (let a = 0; a < 6.28; a += .12) b.p(Math.cos(a) * 9, -9 + Math.sin(a) * 8, 'rust', 1); b.ell(Math.cos(r) * 4, -9 + Math.sin(r) * 3, 2, 2, 'ink');
};
/** Chão seco no meio da água. r: raio; o y é achatado como nas distâncias do jogo. */
export function pedra(b, x, y, r, destroco) {
  const h = r / 1.8; if (r < 2) return;
  for (let j = -Math.ceil(h); j <= h + 3; j++) for (let i = -Math.ceil(r); i <= r; i++) {
    const e = (i / r) ** 2 + (j / h) ** 2, f = (i / r) ** 2 + ((j - 3) / h) ** 2;
    if (e <= 1) { const X = x + i | 0, Y = y + j | 0; destroco ? b.p(X, Y, 'wood', (Y % 4 === 0 ? -.9 : .7) + H(X >> 3, Y >> 2) * .6) : b.p(X, Y, 'cobble', (Y % 6 === 0 || (X + (Y / 6 | 0) * 5) % 11 === 0 ? -.9 : .9) + (H(X / 11 | 0, Y / 6 | 0, 2) - .5) * .9 + (e > .86 ? .5 : 0)); }
    else if (f <= 1) b.p(x + i, y + j, destroco ? 'rust' : 'stone', -.6);
  }
}
export function ralo(b, x, y, aberto, pronto, seca, t) {
  if (aberto) { const h = seca / 1.8; for (let j = -h; j <= h; j++) for (let i = -seca; i <= seca; i++) { const e = (i / seca) ** 2 + (j / h) ** 2; if (e < .9 + H(i >> 2, j >> 1) * .12) b.p(x + i, y + j, e > .84 ? 'mar' : 'mud', e > .84 ? 1.6 : .6 + H(x + i >> 1, y + j | 0, 3) * .8); }
    for (let a = 0; a < 18; a += .12) { const r = seca * .75 * (1 - a / 18); b.p(x + Math.cos(a - t * 9) * r, y + Math.sin(a - t * 9) * r / 1.8, 'mar', 1.8); } }
  b.ell(x, y, 12, 6.5, 'stone', .9); b.ell(x, y, 9.5, 5, 'ink'); if (aberto) return;
  for (let i = -8; i < 9; i += 4) b.line(x + i, y - 3, x + i, y + 3, 2, pronto ? 'bronze' : 'stone', pronto ? 1.1 : -.2); b.line(x - 9, y, x + 9, y, 2, pronto ? 'bronze' : 'stone', pronto ? 1.4 : 0);
}
/** Cisterna sob o porto: abóbadas de tijolo, colunas e água rasa. */
export function cisterna(b) {
  for (let y = 0; y < 92; y++) for (let x = 0; x < 320; x++) b.p(x, y, 'stone', -.9 + (y % 7 === 0 || (x + (y / 7 | 0) % 2 * 8) % 16 === 0 ? -.8 : 0) + (H(x / 16 | 0, y / 7 | 0) - .5) * .7);
  for (const x of [0, 80, 160, 240, 320]) for (let y = 0; y < 86; y++) for (let i = -33; i <= 33; i++) { const top = 18 + (1 - Math.sqrt(Math.max(0, 1 - (i / 33) ** 2))) * 34, e = y - top; if (e > 0) b.p(x + i, y, e < 5 ? 'stone' : 'sky', e < 5 ? .9 + ((i + 40) % 7 === 0 ? -1.2 : 0) : -1.2 + y * .012); }
  for (const x of [0, 80, 160, 240, 320]) { for (let i = -18; i < 19; i++) { const h = 60 + Math.abs(i) * .5; if (Math.abs(i) < 15) b.line(x + i, h, x + i, 85, 1, 'mar', -1.7 + H(x + i, 2) * .5); } b.line(x, 22, x, 46, 1, 'stone', .4); }
  for (const x of [40, 120, 200, 280]) { b.rect(x - 8, 34, 16, 56, 'stone', .4); b.rect(x - 8, 34, 5, 56, 'stone', 1); b.rect(x + 4, 34, 4, 56, 'stone', -.6); b.rect(x - 11, 30, 22, 5, 'stone', 1.1); b.rect(x - 11, 84, 22, 8, 'stone', .7); for (let i = -8; i < 8; i++) { b.p(x + i, 66 + (i & 1), 'mar', 1); b.rect(x + i, 67, 1, 4 + H(x + i) * 9, 'mar', -.2); } }
  for (let y = 86; y < 180; y++) for (let x = 0; x < 320; x++) { const s = Math.sin(x * .06 + y * .5) + Math.sin(x * .021 - y * .27); b.p(x, y, 'mar', s > 1.35 ? .3 : s > .9 ? -.6 : -1.3 - (H(x >> 2, y) > .8 ? .3 : 0)); }
  for (let y = 87; y < 132; y++) for (let x = 0; x < 320; x++) { const o = Math.round(Math.sin(y * .9 + x * .03) * (1 + (y - 87) * .05)), q = (86 - Math.round((y - 86) * 1.25)) * 320 + Math.max(0, Math.min(319, x + o)); b.b[y * 320 + x] += Math.max(-1, Math.min(1, b.b[q] + .2)) * .75 * (1 - (y - 87) / 45); } // reflexo das colunas
  for (const x of [80, 240]) { for (let i = -2; i < 3; i++) b.rect(x + i * 4, 0, 2, 5, 'bone', .2); for (let y = 5; y < 128; y++) for (let i = -8 - y * .16; i < 8 + y * .16; i++) if ((Math.round(i * 2 + y * .3) % 9 + 9) % 9 < 6) b.tint(x + i + y * .12, y, .24 * (1 - y / 130)); } // claridade que desce das grades
  for (const x of [8, 168, 312]) { b.ell(x, 50, 7, 7, 'rust', .4); b.ell(x, 50, 4.5, 4.5, 'ink'); for (let q = 0; q < 36; q++) for (let i = -2; i < 3; i++) b.p(x + i + Math.sin(q * .4) * .6, 52 + q, 'mar', (i + q) % 3 ? 1.2 : 2.6); for (let i = -7; i < 8; i++) b.p(x + i, 88 + (i & 1), 'mar', 3); }
  for (const [x, l] of [[56, 36], [104, 22], [216, 30], [264, 18]]) { b.chain([[x, 0], [x, l]]); b.poly([[x - 5, l + 2], [x + 5, l + 2], [x + 4, l + 10], [x - 4, l + 10]], 'wood', (X, Y) => .5 - (X - x) * .12); b.line(x - 5, l + 4, x + 5, l + 4, 1, 'rust', .8); }
  for (const x of [40, 120, 200, 280]) { for (let i = 0; i < 7; i++) b.line(x - 10 + i * 3.4, 35, x - 10 + i * 3.4 + Math.sin(i * 3) * 2, 39 + H(i, x) * 15, 1, 'mar', .4); b.shade(x, 94, 18, 6, -1); }
  return b;
}
