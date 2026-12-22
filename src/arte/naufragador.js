import { H } from './pixel.js';
// Naufragador: um casco partido em pé, feito capuz. A luz falsa pende da proa; dentro, um afogado pálido.
// p: {cab: [x, y] da lanterna, anda: fase do passo, luz: 'eye' | 'hot' | 'ember' | 'ink', racha: segunda fase, garra: -1 ergue, 1 desce, cai: cego}
const curva = (P, u) => { const i = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), k = u * (P.length - 1) - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k)); };
const braco = (b, x, y, cx, cy, mx, my, c) => {
  b.line(x, y, cx, cy, 3, 'flesh', c + .3); b.line(cx, cy, mx, my, 2, 'flesh', c + .5); b.ell(cx, cy, 2, 2, 'flesh', c + .6);
  const a = Math.atan2(my - cy, mx - cx); for (const k of [-.55, -.2, .15, .5]) { const l = 8 - Math.abs(k) * 4; b.line(mx, my, mx + Math.cos(a + k) * l, my + Math.sin(a + k) * l, 1, 'bone', c + .6); }
};
export function naufragador(b, t, p) {
  const s = Math.sin(t * 1.2) * 1.4, a = p.anda || 0, r = p.racha ? 1 : 0, d = p.cai ? 7 : 0, g = p.garra || 0, Y = y => y + s + d;
  // vela: cauda longa que se arrasta
  b.poly([[-10, Y(-98)], [-30, Y(-84)], [-43, -50], [-56, -16], [-62, -2], [-48, -6], [-41, 0], [-32, -8], [-22, -2], [-14, -30], [-8, -60]], 'cloth', (x, y) => .35 - (x + 34) * .025 + (Math.round(x * 1.4 + y * .55 + 300) % 8 < 1 ? -.9 : 0) + (y > -14 ? -.5 : 0));
  for (let i = 0; i < 9; i++) { const x = -58 + i * 5; b.line(x + 6, -22, x + Math.sin(t * 1.5 + i) * 2, 1 + H(i, 5) * 3, 1, 'cloth', i % 2 ? .6 : -.4); }
  // pernas de garça: três mastros finos
  const perna = (qx, jx, jy, px, f, c) => { const k = Math.max(0, Math.sin(a + f)) * 6, fx = px + (a ? Math.cos(a + f) * 5 : 0); b.line(qx, Y(-38), jx, jy + d * .6 - k, 3, 'wood', .4 + c); b.line(jx, jy + d * .6 - k, fx, -4 - k, 3, 'wood', .7 + c); b.ell(jx, jy + d * .6 - k, 3, 3, 'wood', .9 + c); b.rect(fx - 2, -13 - k, 4, 2, 'rust', .7 + c); b.poly([[fx - 2, -5 - k], [fx + 2, -5 - k], [fx + 1, 1 - k]], 'bone', .4 + c); };
  perna(-6, 2, -24, -2, 2.1, -.9); perna(-18, -29, -24, -20, 4.2, 0); perna(2, 17, -23, 13, 0, .3);
  // casco: tábuas que seguem a curva da quilha até a proa
  const O = [[-14, -30], [-33, -46], [-39, -70], [-29, -97], [-6, -114], [33, -120]], I = [[-4, -34], [-9, -48], [-11, -68], [-6, -86], [6, -101], [33, -119]], J = [[4, -33], [15 + r * 5, -47], [20 + r * 8, -68], [22 + r * 9, -88], [26 + r * 4, -105], [33, -118]];
  for (let u = 0; u <= 1; u += .004) { const i = curva(I, u), j = curva(J, u), n = Math.ceil(Math.hypot(j[0] - i[0], j[1] - i[1])); for (let k = 0; k <= n; k++) { const v = k / Math.max(1, n); b.p(i[0] + (j[0] - i[0]) * v, Y(i[1] + (j[1] - i[1]) * v), 'ink'); } }
  if (r) { b.ell(5, Y(-58), 11, 17, 'ember'); b.ell(5, Y(-56), 7, 12, 'fire'); }
  for (let q = .1; q < .86; q += .105) { const i = curva(I, q), j = curva(J, q); b.line(i[0], Y(i[1]), (i[0] * 2 + j[0]) / 3, Y((i[1] * 2 + j[1]) / 3 + 3), 2, 'bone', r ? .2 : -.7); } // cavernas do casco
  // o afogado: corpo magro preso até a cintura
  const hx = 6 + r * 9 + (g > 0 ? 4 : 0), hy = -82 + r * 5 + (g > 0 ? 5 : 0);
  braco(b, 3, Y(-69), ...(g < 0 ? [20, Y(-84), 30, Y(-104)] : g > 0 ? [26, Y(-52), 44, -22] : [13, Y(-56), 8, Y(-41 + s)]), -.8);
  b.poly([[-4, Y(-70)], [11 + r * 3, Y(-71)], [8, Y(-54)], [10, Y(-38)], [-2, Y(-38)], [0, Y(-54)]], 'flesh', (x, y) => .5 - Math.abs(x - 5) * .09); for (let i = 0; i < 5; i++) b.line(0, Y(-67 + i * 3.5), 8 + r, Y(-68 + i * 3.5), 1, 'bone', i % 2 ? -.4 : .1); b.line(4, Y(-70), hx - 1, Y(hy + 5), 3, 'flesh', .2);
  b.ell(hx, Y(hy), 5.5, 7, 'bone', 1); b.rect(hx + 1, Y(hy - 2), 3, 2, 'ink'); b.p(hx - 2, Y(hy - 2), 'ink'); b.ell(hx + 2, Y(hy + 5 + r), 1.8, 2 + r * 2, 'ink'); if (r) b.p(hx + 2, Y(hy - 2), 'hot');
  for (let i = 0; i < 6; i++) { const x = hx - 6 + i * .8; b.line(x, Y(hy - 6 + i * .2), x - 3 + Math.sin(t * 1.6 + i), Y(hy + 9 + H(i, 8) * 13), 1, i % 3 ? 'water' : 'cloth', .2); }
  for (let u = 0; u <= 1; u += .0032) { const o = curva(O, u), i = curva(I, u), n = Math.ceil(Math.hypot(o[0] - i[0], o[1] - i[1]) * 1.3); for (let k = 0; k <= n; k++) { const v = k / Math.max(1, n), f = v * 5 % 1; if (r && v < .34 && Math.sin(u * 41) > .55) continue; // tábuas arrancadas
      b.p(i[0] + (o[0] - i[0]) * v, Y(i[1] + (o[1] - i[1]) * v), 'wood', v > .94 ? 1.5 : .15 + u * .7 + v * .55 + (f < .17 ? -1.2 : 0) + (H(u * 26 | 0, v * 5 | 0, 2) - .5) * .8); } }
  for (const u of [.16, .42, .68]) { const o = curva(O, u), i = curva(I, u); b.line(o[0], Y(o[1]), i[0], Y(i[1]), 2, 'rust', .6); }
  for (let i = 0; i < 16; i++) { const o = curva(O, .05 + H(i, 4) * .5), q = curva(I, .05 + H(i, 4) * .5), v = .45 + H(i, 6) * .5; b.ell(q[0] + (o[0] - q[0]) * v, Y(q[1] + (o[1] - q[1]) * v), 1.5, 1.5, 'bone', -.1); }
  for (let u = .04; u < .99; u += .004) { const j = curva(J, u); b.p(j[0], Y(j[1]), 'wood', .9); b.p(j[0] + 1, Y(j[1]), 'wood', 1.5); }
  if (r) for (let i = 0; i < 9; i++) { const u = .12 + i * .09, j = curva(J, u), q = curva(I, u); b.poly([[j[0] + 1, Y(j[1] - 3)], [j[0] + 1, Y(j[1] + 3)], [j[0] - 9, Y(j[1] + 2)]], 'bone', .7); b.poly([[q[0], Y(q[1] - 3)], [q[0], Y(q[1] + 3)], [q[0] + 8, Y(q[1] + 1)]], 'bone', .4); } // a boca do casco
  // braço da frente conta o golpe de perto
  braco(b, 8 + r * 2, Y(-68), ...(g < 0 ? [30, Y(-80), 41, Y(-103)] : g > 0 ? [38, Y(-50), 60, -12] : [23 + r * 5, Y(-58), 24 + r * 12, Y(-39 + s)]), .2);
  // gurupés, corrente e a luz falsa
  b.line(24, Y(-118), 43, Y(-122), 2, 'wood', 1); const [x, y] = p.cab; b.chain([[42, Y(-121)], [(42 + x) / 2 + 2, (Y(-121) + y - 14) / 2 + 2], [x, y - 14]], 'bone');
  if (r) { b.line(x - 5, y - 11, x + 5, y - 13, 2, 'bronze', .8); b.line(x - 5, y - 10, x - 8, y, 1, 'bronze', .8); b.line(x + 5, y - 12, x + 6, y - 4, 1, 'bronze', .5); b.line(x, y - 11, x + 2, y - 5, 1, 'bronze', 1); return; }
  b.poly([[x - 8, y - 9], [x + 8, y - 9], [x + 2, y - 15], [x - 2, y - 15]], 'bronze', .8); b.rect(x - 6, y - 8, 13, 16, p.luz === 'ink' ? 'ink' : p.luz === 'ember' ? 'ember' : 'eye'); if (p.luz !== 'ink') b.ell(x, y, p.luz === 'hot' ? 5 : 3, p.luz === 'hot' ? 7 : 5, p.luz === 'ember' ? 'fire' : 'hot');
  for (const k of [-7, 0, 7]) b.rect(x + k, y - 9, 1, 18, 'bronze', .7); b.rect(x - 8, y + 8, 17, 3, 'bronze', 1); b.line(x, y + 11, x, y + 15, 1, 'bronze', .4);
}
export const lente = aberta => b => {
  b.line(0, 0, 0, -18, 3, 'wood', .4); b.rect(-5, -2, 11, 3, 'stone', .4); b.ell(0, -27, 10, 10, 'bronze', .8);
  if (aberta) { b.ell(0, -27, 8, 8, 'water', 2.2); b.ell(0, -27, 4, 4, 'eye'); b.line(-4, -32, 0, -33, 1, 'hot'); }
  else { b.ell(0, -27, 8, 8, 'ink'); b.poly([[-10, -34], [10, -36], [11, -22], [6, -17], [1, -21], [-5, -15], [-10, -20]], 'cloth', x => .5 + (x % 4 == 0 ? -.6 : 0)); }
};
export const estaca = b => { b.line(0, -88, 0, -8, 5, 'wood', .6); b.poly([[-4, -9], [4, -9], [0, 2]], 'bone', .9); for (const y of [-24, -50, -74]) b.rect(-4, y, 9, 2, 'rust', .8); };
export const fogo = t => b => { const s = Math.sin(t * 9) * 2; b.poly([[-5, -6], [5, -6], [s, -18]], 'eye'); b.ell(0, -6, 5, 5, 'eye'); b.ell(0, -5, 2.5, 3, 'hot'); };
