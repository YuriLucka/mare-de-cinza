// Inimigos dos bairros. Pés em (0,0), olhando para a esquerda. e: estado; k: preparo do golpe, de 0 a 1.
import { H } from '../../src/arte/pixel.js';

function lampadeiro(b, t, e, k) { // marinheiro com um farolete no lugar da cabeça
  const s = Math.sin(t * 2) * 1.2, ergue = e === 'prepara' ? k * 9 : e === 'golpe' ? -5 : 0;
  b.line(-4, -9, -6 + (e === 'persegue' ? s * 2 : 0), 0, 3, 'cloth', -.7); b.line(4, -9, 5 - (e === 'persegue' ? s * 2 : 0), 0, 3, 'cloth', -.5);
  b.poly([[-10, -5], [10, -4], [8, -24], [4, -34], [-5, -34], [-9, -22]], 'cloth', (x, y) => .3 - x * .07 + ((Math.round(x + y * .4) + 90) % 6 === 0 ? -.8 : 0)); for (let i = -9; i < 10; i += 3) b.line(i, -5, i + H(i + 20) * 2 - 1, -2, 1, 'cloth', -1);
  b.line(-7, -13, 7, -11, 2, 'oil', -.3); b.rect(-2, -14, 4, 4, 'bronze', .9);
  b.line(6, -29, 11, -18, 3, 'cloth', -.4); b.ell(11, -16, 2, 2, 'flesh', .2);
  b.line(-6, -30, -13, -25 - ergue, 3, 'cloth', .4); b.ell(-14, -24 - ergue, 2, 2, 'flesh', .5);
  b.line(-14, -4 - ergue, -15, -50 - ergue, 1, 'wood', 1.4); b.line(-15, -50 - ergue, -22, -48 - ergue, 1, 'bronze', 1); b.rect(-24, -47 - ergue, 5, 2, 'bronze', 1.2); b.rect(-24, -45 - ergue, 5, 6, k > .5 ? 'hot' : 'eye'); b.rect(-24, -39 - ergue, 5, 1, 'bronze', .6);
  b.rect(-6, -47 + s * .4, 12, 13, 'bronze', .2); b.rect(-5, -45 + s * .4, 10, 9, e === 'atordoado' ? 'ink' : 'ember'); b.ell(-1, -41 + s * .4, 2.5, 3.5, e === 'atordoado' ? 'ember' : 'fire'); for (const x of [-6, -1, 5]) b.rect(x, -46 + s * .4, 1, 11, 'bronze', 1); b.poly([[-9, -47], [9, -47], [4, -53], [-4, -53]], 'rust', x => .6 - x * .08); b.rect(-1, -56, 2, 3, 'rust', 1);
}
function caranguejo(b, t, e, k) { // carrega um casco de barco nas costas
  const a = e === 'golpe' ? t * 9 : e === 'persegue' ? t * 3 : t * .6, ergue = e === 'prepara' ? k * 12 : 0;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = s * (6 + i * 3), p = Math.sin(a + i * 1.7 + s) * 2; b.line(x, -8, x + s * 8, -12 + i * 2 + p, 2, 'rust', .3); b.line(x + s * 8, -12 + i * 2 + p, x + s * 11, p * .4, 1, 'rust', 0); }
  b.ell(0, -9, 15, 6, 'rust', .1);
  b.poly([[-20, -10], [-15, -22], [-4, -29], [10, -28], [19, -20], [22, -10]], 'wood', (x, y) => .6 - x * .03 + ((Math.round(y - x * .12) + 90) % 5 === 0 ? -1.2 : 0)); b.line(-20, -10, 22, -10, 2, 'wood', 1); b.line(-14, -22, 18, -21, 1, 'bronze', .4);
  for (let i = 0; i < 9; i++) b.ell(-15 + H(i, 2) * 33, -12 - H(i, 3) * 13, 1.6, 1.6, 'bone', .2); b.line(8, -28, 6, -36, 1, 'wood', .5); b.line(6, -36, 12, -33, 1, 'bone', -.2);
  for (const x of [-12, -8]) { b.line(x, -9, x - 1, -15, 1, 'rust', .8); b.ell(x - 1, -16, 1.5, 1.5, e === 'prepara' && k > .5 ? 'hot' : 'eye'); }
  const g = (x, y, r) => { b.ell(x, y, r, r * .8, 'rust', .6); b.poly([[x - r, y], [x - r * 2.1, y - r * .9 - ergue * .2], [x - r * .6, y - r * .7]], 'rust', 1); b.poly([[x - r, y + 1], [x - r * 2, y + r * .7], [x - r * .4, y + r * .6]], 'bone', .2); };
  b.line(-12, -7, -19, -9 - ergue, 3, 'rust', .4); g(-22, -10 - ergue, 5); b.line(12, -6, 17, -4, 2, 'rust', 0); b.ell(19, -4, 3, 2.5, 'rust', .3);
}
function afogado(b, t, e, k) { // inchado de água, sempre pingando
  const s = Math.sin(t * 1.6), mexe = e === 'persegue' ? Math.sin(t * 5) * 2 : 0, u = e === 'prepara' ? k : 0;
  b.line(-4, -10, -5 + mexe, 0, 4, 'afogado', -.6); b.line(4, -10, 5 - mexe, 0, 4, 'afogado', -.8);
  b.ell(0, -19, 10, 12, 'afogado', .1); b.poly([[-9, -24], [9, -26], [11, -10], [5, -7], [0, -12], [-6, -8], [-11, -11]], 'mar', (x, y) => -.2 - x * .05 + ((x + y + 90) % 7 === 0 ? -.6 : 0));
  b.ell(-3, -34 + s * .5, 6, 6.5, 'afogado', .3); b.ell(-6, -35 + s * .5, 1.5, 2, 'ink'); b.ell(0, -35 + s * .5, 1.5, 2, 'ink'); b.p(-6, -35 + s * .5, 'eye'); b.p(0, -35 + s * .5, 'eye'); b.ell(-4, -30 + s * .5, 2.5, 1 + u * 2, 'ink');
  for (let i = 0; i < 7; i++) b.line(-8 + i * 2, -39 + Math.abs(i - 3), -10 + i * 2.6 + s, -30 + H(i, 5) * 9, 1, i % 2 ? 'water' : 'kraken', .2);
  const y = e === 'golpe' ? -18 : -20 - u * 18, x = e === 'golpe' ? -29 : -17 + u * 4; b.line(-7, -25, x + 6, y + 4, 4, 'afogado', .3); b.line(x + 6, y + 4, x, y, 3, 'afogado', .5); for (const q of [-3, 0, 3]) b.line(x, y, x - 4, y + q, 1, 'bone', .6);
  b.line(8, -24, 13, -12 + s, 3, 'afogado', -.4); for (let i = 0; i < 5; i++) { const p = (t * 18 + i * 13) % 30; b.p(-12 + i * 6, -30 + p, 'water', 1.4); }
}
function sanguessuga(b, t, e, k) {
  const pula = e === 'golpe', n = 9; for (let i = n; i >= 0; i--) { const x = -9 + i * (pula ? 2.8 : 2.1 - (e === 'prepara' ? k * .7 : 0)), y = -4 - (pula ? 2 : Math.max(0, Math.sin(i * .9 - t * 6)) * (e === 'prepara' ? 2 + k * 5 : 3)); b.ell(x, y, 2.6 - i * .12, 3.4 - i * .18, 'rust', -.5 + (i % 3 === 0 ? .6 : 0)); b.p(x, y - 3, 'flesh', .8); }
  b.ell(-11, -5, 3, 3.6, 'flesh', .8); b.ell(-12, -5, 1.8, 2.4, 'ink'); for (const [x, y] of [[-13, -7], [-13, -3], [-11, -7], [-11, -3]]) b.p(x, y, 'bone', 2);
}
function salgado(b, t, e, k) { // estátua que acordou: rachada, com brasa por dentro
  const vivo = e !== 'parado', s = vivo ? Math.sin(t * 2) : 0, anda = e === 'persegue' ? Math.sin(t * 4) * 2 : 0, u = e === 'prepara' ? k : 0;
  b.poly([[-9 + anda, 0], [9 - anda, 0], [7, -24], [-7, -24]], 'sal', (x, y) => -.1 - x * .1 + (Math.round(x * 2 + y * .3) % 5 === 0 ? -.6 : 0)); b.poly([[-8, -22], [8, -22], [6, -33], [-6, -33]], 'sal', .1);
  b.ell(-2, -38 + s * .4, 5, 5.5, 'sal', .2); b.poly([[-8, -34], [-6, -45], [3, -46], [7, -34], [4, -37], [-5, -37]], 'sal', -.4);
  if (vivo) { b.line(-5, -38, -3, -38, 1, 'ember'); b.p(0, -38, 'ember'); for (const l of [[-3, -30, 1, -22], [1, -22, -3, -14], [-3, -14, 2, -6], [4, -28, 2, -22]]) b.line(...l, 1, k > .5 ? 'fire' : 'ember'); } else { b.ell(-4, -37, 2, 2, 'sal', -1); }
  const y = e === 'golpe' ? -12 : vivo ? -18 - u * 24 : -17, x = e === 'golpe' ? -27 : vivo ? -15 + u * 6 : -6; b.line(-6, -30, x + 4, y - 4, 4, 'sal', .2); b.line(x + 4, y - 4, x, y, 3, 'sal', .4); if (vivo) { b.poly([[x - 5, y - 4], [x + 3, y - 5], [x + 2, y + 5], [x - 8, y + 3]], 'sal', .9); b.line(x - 7, y + 2, x - 10, y + 5, 1, 'sal', 1.5); }
  b.line(6, -30, 10, -18, 3, 'sal', -.4); for (let i = 0; i < 6; i++) b.line(-9 + i * 3.6, 0, -11 + i * 4.4, -4 - H(i, 7) * 5, 1, 'sal', 1);
}
function ave(b, t, e, k) { // só penas de sal e osso
  const mergulha = e === 'golpe', chao = e === 'volta' || e === 'atordoado', w = mergulha ? -.9 : chao ? .7 : Math.sin(t * 9), y0 = -8;
  for (const s of [-1, 1]) { const x1 = s * 10 + (mergulha ? 8 : 0), y1 = y0 - w * 9 - 2, x2 = s * 20 + (mergulha ? 16 : 2), y2 = y0 - w * 12 + 3; b.poly([[s * 2, y0 - 2], [x1, y1 - 1], [x2, y2], [x1, y1 + 5], [s * 2 + 3, y0 + 2]], 'sal', s < 0 ? .2 : -.5); for (let i = 0; i < 4; i++) b.line(x1 + (x2 - x1) * i / 4, y1 + 3 + (y2 - y1) * i / 4, x1 + (x2 - x1) * i / 4 + 2, y1 + 8 + (y2 - y1) * i / 4, 1, 'bone', -.3); }
  b.ell(1, y0, 7, 3.6, 'sal', .3); for (let i = -2; i < 5; i += 2) b.line(i, y0 - 2, i + 1, y0 + 2, 1, 'bone', -.6); b.poly([[6, y0 - 1], [15, y0 - 3], [15, y0 + 3], [6, y0 + 2]], 'sal', -.2);
  b.line(-5, y0 - 1, -9, y0 - 4, 3, 'sal', .5); b.ell(-10, y0 - 5, 3, 2.6, 'bone', .4); b.poly([[-12, y0 - 6], [-20, y0 - 3], [-12, y0 - 3]], 'rust', e === 'prepara' ? 1.4 : .5); b.p(-11, y0 - 6, e === 'prepara' && k > .4 ? 'hot' : 'ember'); if (chao) { b.line(-1, -5, -2, 0, 1, 'rust', .6); b.line(3, -5, 4, 0, 1, 'rust', .6); }
}
function devoto(b, t, e, k) { // manto violeta, máscara de concha e um cajado em espiral
  const s = Math.sin(t * 1.8), reza = e === 'prepara' ? k : e === 'golpe' ? 1 : 0;
  b.poly([[-11, 0], [11, 0], [7, -20], [4, -35], [-5, -35], [-8, -20]], 'contra', (x, y) => .3 - x * .08 + ((Math.round(x * 1.4 - y * .15) + 90) % 6 === 0 ? -.8 : 0)); for (let i = -10; i < 11; i += 3) b.line(i, 0, i + s * .5, -4, 1, 'contra', -1);
  b.poly([[-8, -31], [-6, -47], [1, -51], [7, -45], [7, -31], [2, -28], [-4, -28]], 'contra', (x) => .5 - x * .1); b.ell(-3, -38, 4.5, 6, 'nacar', .5); for (let a = 0; a < 9; a += .3) b.p(-3 + Math.cos(a) * a * .42, -38 + Math.sin(a) * a * .55, reza > .5 ? 'eye' : 'ink');
  const y = -26 - reza * 14; b.line(-6, -29, -13, y, 4, 'contra', .6); b.ell(-14, y, 2, 2, 'afogado', .6); b.line(6, -29, reza ? 13 : 11, reza ? y : -17, 4, 'contra', -.2); b.ell(reza ? 14 : 11, reza ? y : -15, 2, 2, 'afogado', .3);
  b.line(-14, y + 24, -14, y - 14, 2, 'nacar', .3); for (let a = 0; a < 10; a += .2) b.p(-14 + Math.cos(a) * (1 + a * .55), y - 20 + Math.sin(a) * (1 + a * .55), reza > .3 ? 'eye' : 'nacar', 1); if (reza) for (let i = 0; i < 6; i++) { const a = t * 3 + i; b.p(-14 + Math.cos(a) * 11, y - 20 + Math.sin(a) * 11, 'eye'); }
}
function cria(b, t, e, k) { // cão de escamas, com barbatana de espinhos
  const corre = e === 'persegue' ? t * 9 : t, pula = e === 'golpe', u = e === 'prepara' ? k : 0, d = u * 4;
  for (const [x, f] of [[-7, 0], [-3, 2], [9, 1], [13, 3]]) { const p = pula ? (x < 0 ? -6 : 6) : Math.sin(corre + f * 1.6) * 3; b.line(x, -10 + d, x + p * .5, -5, 3, 'kraken', f % 2 ? -.7 : -.1); b.line(x + p * .5, -5, x + p, pula ? -3 : 0, 2, 'kraken', f % 2 ? -.8 : -.2); }
  b.ell(3, -14 + d, 14, 6, 'kraken', .2); b.ell(-7, -15 + d, 7, 6.5, 'kraken', .3); for (let i = 0; i < 24; i++) b.p(-9 + H(i, 1) * 24, -18 + d + H(i, 2) * 7, 'kraken', 1.2);
  for (let i = 0; i < 6; i++) { const x = -8 + i * 4.4; b.line(x, -19 + d, x + 4, -28 + d + Math.abs(i - 2) * 2 - u * 3, 1, 'bone', .4); if (i) b.line(x, -22 + d, x - 4, -23 + d, 1, 'kraken', .8); }
  let x = 16, y = -14 + d; for (let i = 0; i < 12; i++) { const nx = x + 1.4, ny = y - .7 + Math.sin(t * 4 + i * .6) * 1.1; b.line(x, y, nx, ny, i < 6 ? 2 : 1, 'kraken', 0); x = nx; y = ny; }
  const a = pula ? 4 : u * 4; b.poly([[-11, -21 + d], [-25, -16 + d - a], [-24, -13 + d - a], [-11, -13 + d]], 'kraken', .6); b.poly([[-11, -13 + d], [-22, -10 + d + a * .6], [-11, -9 + d]], 'kraken', -.1); b.poly([[-12, -14 + d], [-23, -13 + d - a * .7], [-21, -10 + d + a * .4]], 'ink'); for (let i = 0; i < 4; i++) { b.p(-14 - i * 2.6, -13 + d - a * .5 * (i / 4), 'bone', 2); b.p(-13 - i * 2.4, -11 + d + a * .3 * (i / 4), 'bone', 2); }
  for (const [X, Y] of [[-13, -19], [-16, -18], [-12, -16]]) b.p(X, Y + d, u > .5 ? 'hot' : 'win');
}
export const bicho = { lampadeiro, caranguejo, afogado, sanguessuga, salgado, ave, devoto, cria };

/** Só os olhos e as ondas, enquanto o afogado espera. */
export function submerso(b, x, y, t) { for (let a = 0; a < 6.28; a += .12) for (const r of [7, 13 + (t * 5) % 8]) if (H(a * 30 | 0, r | 0) > .35) b.p(x + Math.cos(a) * r, y + Math.sin(a) * r * .35, 'water', 1); b.ell(x, y - 1, 5, 2, 'afogado', -.6); if (Math.sin(t * .9 + x) > -.8) { b.p(x - 2, y - 1, 'eye'); b.p(x + 2, y - 1, 'eye'); } }

/** Marca no chão: anel que se fecha antes de cair, depois o estouro. */
export function marca(b, m, M, t) {
  const k = Math.min(1, m.t / M.cai), cor = m.tipo === 'fogo' ? 'fire' : m.tipo === 'sal' ? 'sal' : m.tipo === 'piche' ? 'ember' : 'eye', pos = (m.t - M.cai) / .4;
  if (m.tipo === 'piche') { // o piche voa em arco e espalha uma poça que fumega
    if (!m.caiu) { const x = m.de.x + (m.x - m.de.x) * k, y = m.de.y + (m.y - m.de.y) * k - Math.sin(k * Math.PI) * 34; b.ell(x, y, 3, 2.4, 'oil', .4); b.p(x, y - 1, 'hot'); for (let a = 0; a < 6.28; a += .1) if ((a * 9 + t * 8) % 3 < 2) b.p(m.x + Math.cos(a) * M.raio, m.y + Math.sin(a) * M.raio * .55, 'ember', 1.3); return [x, y, 22, .3]; }
    const u = Math.min(1, pos); b.ell(m.x, m.y, M.raio * (.4 + u * .6), M.raio * .4, 'oil', -.6); for (let i = 0; i < 5; i++) { const v = (t * .8 + i / 5) % 1; b.p(m.x - 8 + i * 4, m.y - v * 10, 'stone', 2.6 - v * 2); } b.p(m.x, m.y - 1, 'hot');
    return [m.x, m.y, 20, .25 * (1 - pos)];
  }
  if (!m.caiu) {
    for (const r of [M.raio, M.raio * k]) for (let a = 0; a < 6.28; a += .07) if (r < M.raio || (a * 9 + t * 8) % 3 < 2) b.p(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .55, cor, 1.3);
    if (m.tipo === 'fogo') { const x = m.de.x + (m.x - m.de.x) * k, y = m.de.y + (m.y - m.de.y) * k - Math.sin(k * Math.PI) * 44; b.ell(x, y, 3, 3, 'ember'); b.ell(x, y, 1.6, 1.6, 'hot'); for (let i = 1; i < 5; i++) b.p(x - (m.x - m.de.x) * .025 * i, y - i * 2 * (k < .5 ? -1 : 1), 'fire'); return [x, y, 34, .5]; }
    if (m.tipo === 'sal') for (let i = 0; i < 7; i++) b.line(m.x - 9 + i * 3, m.y, m.x - 10 + i * 3.4, m.y - 2 - k * 6 * H(i, 3), 1, k > .6 ? 'ember' : 'sal', 1);
    return [m.x, m.y, 26, .15 + k * .2];
  }
  if (m.tipo === 'tentaculo') { const h = Math.sin(Math.min(1, pos) * Math.PI) * 46; let x = m.x; for (let y = 0; y < h; y++) { x = m.x + Math.sin(y * .12 + t * 9) * (y * .16); const r = 5 - y * .085; b.rect(x - r, m.y - y, r * 2, 1, 'kraken', .4); b.p(x - r, m.y - y, 'kraken', 1.3); if (y % 6 === 0) b.p(x + r * .4, m.y - y, 'nacar', 1); } }
  else for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, r = M.raio * (.3 + pos * .8); if (m.tipo === 'sal') b.line(m.x + Math.cos(a) * r * .6, m.y + Math.sin(a) * r * .35, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .5 - (1 - pos) * 16, 2, 'sal', 1.6 - pos * 2); else b.ell(m.x + Math.cos(a) * r * .7, m.y + Math.sin(a) * r * .4 - H(i, 2) * 12 * (1 - pos), 3 * (1 - pos) + 1, 3 * (1 - pos) + 1, pos < .4 ? 'hot' : i % 2 ? 'fire' : 'ember'); }
  return [m.x, m.y - 8, 60, .7 * (1 - pos)];
}
