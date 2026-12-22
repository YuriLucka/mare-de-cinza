// Cenários dos bairros novos, em três camadas. Material 0 é vazado: deixa ver a camada de trás.
import { Buf, H } from './pixel.js';
import { ceu, house, cobbles, puddle, barril, corda } from './cenario.js';
/** Casas das oficinas da doca: x, largura, topo do telhado, estilo. */
export const CASAS_DA_DOCA = [[-8, 62, 2, 1], [96, 58, 10, 0], [212, 66, 0, 3]];
export const LARGO = 1440;
const PORTA = 1330;
const camadas = () => [new Buf(460, 180), new Buf(830, 180), new Buf(LARGO, 180)];
const poe = (b, lista) => { for (const [x, y, f, o] of lista) { b.shade(x + 2, y, 13, 3); b.spr(x, y, f, o); } };
const lampiao = (b, x, y) => { b.line(x, y, x, y + 3, 1, 'bronze', 1); b.rect(x - 2, y + 3, 5, 7, 'bronze', .4); b.rect(x - 1, y + 4, 3, 5, 'fire'); b.p(x, y + 6, 'hot'); };

// --- Doca seca: estaleiro, casco em construção, parede rachada e o galeão onde mora o Naufragador
const guindaste = q => {
  q.poly([[-16, 0], [-10, -8], [10, -8], [16, 0]], 'stone', .2); q.line(-8, -8, -2, -78, 4, 'wood', .4); q.line(8, -8, 2, -78, 4, 'wood', 0);
  for (let i = 0; i < 6; i++) q.line(-8 + i, -14 - i * 11, 8 - i, -22 - i * 11, 2, 'wood', i % 2 ? .5 : -.2);
  q.line(-20, -70, 48, -84, 4, 'wood', .6); q.line(0, -86, 48, -84, 1, 'oil', 0); q.chain([[46, -82], [46, -44]], 'bone'); q.line(46, -44, 42, -38, 2, 'rust', 1); q.line(42, -38, 47, -35, 2, 'rust', .7); q.rect(-24, -76, 12, 12, 'rust', .1);
};
const cavalete = q => { q.line(-12, 0, -7, -16, 2, 'wood', .3); q.line(12, 0, 7, -16, 2, 'wood', 0); q.line(-14, -16, 14, -16, 3, 'wood', .8); q.line(-30, -18, 26, -20, 3, 'wood', .4); };
export function docaSeca() {
  const [longe, meio, b] = camadas();
  ceu(longe, 0, 460, 92, 120, 24);
  for (let i = 0; i < 26; i++) { const x = i * 18 + H(i, 1) * 10, h = 22 + H(i, 2) * 34, d = (H(i, 3) - .5) * 10; longe.line(x, 92, x + d, 92 - h, 2, 'cloth', -.3); longe.line(x + d - 7, 92 - h * .7, x + d + 8, 92 - h * .64, 1, 'cloth', -.4); if (i % 3 === 0) longe.line(x + d, 92 - h, x + 20, 90, 1, 'cloth', -.8); }
  for (let x = 0; x < 830; x++) for (let y = 70 + Math.round(Math.sin(x * .02) * 3); y < 92; y++) meio.p(x, y, 'mud', .2 + (Math.sin(x * .06 + y * .7) > .85 ? .8 : 0));
  for (const [x, f] of [[90, 0], [430, 1], [700, 0]]) meio.spr(x, 86, guindaste, { grande: true, flip: !!f });
  // chão: tábuas de estaleiro que viram lama na doca rachada
  for (let y = 84; y < 180; y++) for (let x = 0; x < LARGO; x++) {
    const j = y - 84, fiada = j >> 3, lama = x > 770 + Math.sin(y * .21) * 14 + H(x >> 2, y >> 1) * 10 && x < 1130 + Math.sin(y * .17) * 12 - H(x >> 2, y >> 1, 2) * 10, off = (x + fiada * 37) % 64;
    if (lama) { const n = Math.sin(x * .031 + y * .07 + Math.sin(y * .11) * 2) + Math.sin(x * .053 - y * .13) * .7; b.p(x, y, n > 1.15 ? 'water' : 'mud', n > 1.15 ? .3 : .3 + (Math.sin(y * .8 + Math.sin(x * .04) * 2.6) > .75 ? .7 : 0) + (H(x >> 1, y, 2) - .5) * .5); }
    else b.p(x, y, 'wood', j % 8 === 7 ? -1.4 : off === 0 ? -1.2 : (H(fiada, (x + fiada * 37) >> 6, 4) - .5) * .9 + (j % 8 === 0 ? .4 : 0) - .1 - (off === 3 && j % 8 === 3 ? 1.2 : 0));
  }
  // 1: oficinas
  for (const a of CASAS_DA_DOCA) house(b, ...a);
  b.rect(56, 50, 40, 3, 'wood', .8); for (const x of [58, 92]) b.rect(x, 52, 3, 34, 'wood', .3); for (let i = 0; i < 5; i++) b.line(62 + i * 6, 54, 62 + i * 6, 62 + H(i) * 8, 1, i % 2 ? 'oil' : 'bone', .2); // ferramentas penduradas
  for (let i = 0; i < 4; i++) b.rect(290, 82 - i * 5, 60 - i * 8, 4, 'wood', .6 - i * .1); // pilha de tábuas
  lampiao(b, 84, 52); lampiao(b, 262, 44);
  // 2: costelas de um navio que nunca foi terminado
  for (let i = 0; i < 13; i++) { const x = 408 + i * 27, c = Math.sin((i + .6) / 13.5 * Math.PI), alto = 24 + c * 56; let ax = x, ay = 86; for (let k = 1; k <= 12; k++) { const t = k / 12, nx = x - Math.sin(t * 2.2) * 15 * c, ny = 86 - alto * t; b.line(ax, ay, nx, ny, 5 - (t > .7 ? 1 : 0), 'wood', .5 - t * .4); ax = nx; ay = ny; } }
  b.line(396, 84, 756, 80, 5, 'wood', .7); for (const [y, x0, x1] of [[60, 424, 720], [40, 452, 690]]) { b.line(x0, y, x1, y - 2, 2, 'wood', .2); for (let x = x0; x < x1; x += 46) { b.line(x, y, x, 86, 1, 'wood', -.4); } }
  for (let y = 40; y < 84; y += 5) b.rect(588, y, 9, 1, 'wood', 1); b.rect(587, 38, 1, 48, 'wood', .6); b.rect(597, 38, 1, 48, 'wood', .6);
  // 3: parede de pedra partida
  for (let x = 770; x < 1110; x++) { const t = 46 + Math.sin(x * .05) * 8 + H(x >> 3, 2) * 12 + (Math.abs(x - 945) < 60 ? 40 - Math.abs(x - 945) * .6 : 0); for (let y = Math.round(t); y < 88; y++) b.p(x, y, 'stone', (y % 9 === 0 || (x + (Math.floor(y / 9) % 2) * 11) % 22 === 0 ? -1 : 0) + (y - t < 2 ? 1 : 0) + (H(x / 22 | 0, y / 9 | 0) - .5) * .7); }
  for (let i = 0; i < 26; i++) b.ell(900 + H(i, 41) * 92, 84 + H(i, 42) * 10, 2 + H(i, 43) * 3, 2, 'stone', .4);
  // 4: costado do galeão, com vigias acesas
  for (let x = 1112; x < LARGO; x++) { const t = 10 - Math.min(0, (x - 1150) * -.1) * .15 + (x < 1140 ? (1140 - x) * 1.6 : 0) + Math.sin(x * .013) * 4; for (let y = Math.max(0, Math.round(t)); y < 88; y++) b.p(x, y, 'wood', (y % 7 === 0 ? -1.2 : 0) + (H(x / 46 | 0, y / 7 | 0) - .5) * .7 + (y - t < 3 ? .9 : 0) - .1); }
  for (const y of [24, 59]) for (let x = 1130; x < LARGO; x++) { b.p(x, y, 'bronze', .5); b.p(x, y + 1, 'bronze', -.5); }
  for (const x of [1168, 1222, 1276, 1392]) { b.rect(x - 7, 33, 15, 15, 'wood', 1); b.rect(x - 5, 35, 11, 11, x === 1222 || x === 1392 ? 'win' : 'ink'); b.rect(x, 35, 1, 11, 'wood', .4); b.rect(x - 5, 40, 11, 1, 'wood', .4); }
  for (let i = 0; i < 40; i++) b.ell(1120 + H(i, 44) * 310, 76 + H(i, 45) * 10, 1.6, 1.4, 'bone', -.1);
  lampiao(b, 1296, 50); lampiao(b, 1366, 50);
  poe(b, [[150, 95, barril], [176, 96, corda], [300, 96, barril], [398, 95, barril], [690, 95, cavalete], [800, 96, corda], [1150, 95, barril], [1164, 97, barril], [1250, 94, corda]]);
  for (let i = 0; i < 9; i++) puddle(b, 60 + i * 84, 112 + H(i, 46) * 56, 13 + H(i, 47) * 12, 3);
  return { longe, meio, frente: b, luzes: [[84, 60, 40, .5], [262, 52, 40, .45], [1222, 42, 36, .4], [1392, 42, 36, .4], [1296, 56, 38, .45], [1366, 56, 38, .45]] };
}
/** Rombo no casco: pregado por tábuas, ou aberto com a luz fria lá dentro. */
export const rombo = aberta => b => {
  b.poly([[-18, 0], [-20, -18], [-13, -30], [-15, -40], [-3, -37], [6, -44], [12, -34], [19, -28], [16, -14], [20, 0]], aberta ? 'contra' : 'ink', (x, y) => -.6 + (y + 44) * .02);
  if (aberta) { b.ell(2, -16, 6, 8, 'eye'); b.ell(2, -16, 3, 5, 'hot'); return; }
  for (const [x0, y0, x1, y1] of [[-22, -8, 22, -12], [-20, -24, 21, -18], [-16, -34, 18, -32]]) { b.line(x0, y0, x1, y1, 4, 'wood', .7); b.p(x0 + 2, y0, 'bone', 1); b.p(x1 - 2, y1, 'bone', 1); }
};

// --- Aqueduto: galeria de arcos debaixo da cidade
export function aqueduto() {
  const [longe, meio, b] = camadas();
  for (let y = 0; y < 92; y++) for (let x = 0; x < 460; x++) longe.p(x, y, 'mar', -.6 + y * .008 + (H(x >> 3, y >> 2) - .5) * .4);
  for (let i = 0; i < 9; i++) { const x = i * 54 + 20; for (let y = 24; y < 92; y++) for (let k = -16; k <= 16; k++) if (y > 24 + (k * k) / 12) longe.p(x + k, y, 'sky', -1 + (y - 24) * .022); longe.rect(x - 1, 70, 2, 10, 'eye'); }
  for (let y = 74; y < 92; y++) for (let x = 0; x < 830; x++) meio.p(x, y, 'mar', .3 + (Math.sin(x * .08 + y * 1.1) > .7 ? .9 : 0));
  // nora quebrada ao fundo: a roda que subia a água do mar, parada e pingando
  for (const [cx, cy, R, g] of [[250, 52, 36, .3], [610, 48, 40, -.5]]) { for (let a = 0; a < 6.28; a += .012) for (let k = 0; k < 4; k++) meio.p(cx + Math.cos(a) * (R - k), cy + Math.sin(a) * (R - k), 'wood', -.2 + (k === 0 ? .6 : 0)); for (let j = 0; j < 10; j++) { const a = g + j * .628; if (j === 3) continue; meio.line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 2, 'wood', -.5); meio.rect(cx + Math.cos(a) * R - 3, cy + Math.sin(a) * R - 2, 6, 5, 'wood', .2); } meio.ell(cx, cy, 5, 5, 'rust', .3); for (let k = 0; k < 5; k++) meio.line(cx - 10 + k * 5, cy + R, cx - 10 + k * 5, 78, 1, 'water', .4 + (k % 2) * .5); }
  for (let i = 0; i < 10; i++) { const x = i * 86 + 30; meio.rect(x, 0, 16, 78, 'stone', -.4); meio.rect(x, 0, 4, 78, 'stone', .2); for (let y = 6; y < 78; y += 9) meio.rect(x, y, 16, 1, 'stone', -1.2); meio.rect(x - 4, 12, 24, 5, 'stone', .2); if (i % 3 === 1) for (let k = 0; k < 7; k++) meio.line(x + 34 + k, 0, x + 35 + k, 78, 1, 'water', k % 2 ? .9 : .2); }
  // parede da frente com arcos vazados
  const vao = (x, y) => { const c = ((x + 20) % 124) - 62, i = Math.floor((x + 20) / 124); return i !== 0 && i !== 11 && i !== 10 && Math.abs(c) < 40 && y > 18 + (c * c) / 62 && y < 82; };
  for (let y = 0; y < 88; y++) for (let x = 0; x < LARGO; x++) { if (vao(x, y)) continue; const borda = vao(x + 3, y) || vao(x - 3, y) || vao(x, y + 4); b.p(x, y, 'stone', (y % 10 === 0 || (x + (Math.floor(y / 10) % 2) * 12) % 24 === 0 ? -1 : 0) + (H(x / 24 | 0, y / 10 | 0, 3) - .5) * .7 + (borda ? .9 : -.2) + (H(x >> 2, y >> 2, 6) > .95 ? -.8 : 0)); }
  for (let i = 0; i < 70; i++) { const x = H(i, 51) * LARGO, l = 5 + H(i, 52) * 22, y = H(i, 53) * 40; for (let k = 0; k < l; k++) if (!vao(Math.round(x), Math.round(y + k))) b.p(x, y + k, 'water', .2 + H(i, k) * .5); }
  // chão de pedra com canais
  cobbles(b, 84, 180);
  for (let y = 84; y < 180; y++) for (let x = 0; x < LARGO; x++) { const canal = Math.abs(y - 143 - Math.sin(x * .011) * 10) < 5 + Math.sin(x * .03) * 2 && x > 380 && x < 1120; if (canal) b.p(x, y, 'mar', .1 + (Math.sin(x * .12 + y * 1.4) > .75 ? 1 : 0)); }
  // musgo e limo na base da parede, onde a água batia
  for (let x = 0; x < LARGO; x++) { const h = 6 + Math.sin(x * .05) * 4 + H(x >> 2, 71) * 7; for (let y = 88 - h; y < 88; y++) if (!vao(x, y) && H(x, y, 72) > .35) b.p(x, y, 'kraken', -.9 + (88 - y) / h * .5 + (H(x, y, 73) > .9 ? .8 : 0)); }
  // canal que corre o bairro todo, com as grelhas onde os olhos esperam
  for (let y = 120; y < 140; y++) for (let x = 120; x < 1300; x++) { const m = Math.abs(y - 130 - Math.sin(x * .013) * 4); if (m < 4.5) b.p(x, y, 'mar', -.5 + (Math.sin(x * .15 - y * 1.3) > .85 ? .7 : 0)); else if (m < 6) b.p(x, y, 'stone', 1); }
  for (const x of [260, 520, 880, 1210]) { const y = 130 + Math.sin(x * .013) * 4; b.rect(x - 7, y - 3, 15, 7, 'ink'); for (let k = -6; k <= 6; k += 3) b.rect(x + k, y - 3, 1, 7, 'rust', .6); b.p(x - 2, y, 'eye'); b.p(x + 2, y, 'eye'); }
  for (let i = 8; i >= 0; i--) { const y = 81 - i * 8; b.rect(6, y, 100 - i * 11, 8, 'stone', -.7); b.rect(6, y, 100 - i * 11, 3, 'stone', 1.2); b.rect(105 - i * 11, y, 1, 8, 'ink'); } // escada da cripta
  // tanque partido
  for (let x = -64; x <= 64; x++) { const c = Math.sqrt(1 - (x / 65) ** 2), y0 = 50 + c * 9, y1 = 80 + c * 12; for (let y = Math.round(y0); y < y1; y++) b.p(930 + x, y, 'stone', .7 - Math.abs(x + 18) * .022 + (Math.round(y - c * 10) % 9 === 0 || (x + (Math.round(y - c * 10) / 9 & 1) * 9 + 90) % 18 === 0 ? -1 : 0)); }
  b.ell(930, 50, 65, 11, 'stone', 1); b.ell(930, 50, 58, 8, 'ink'); b.ell(930, 51, 56, 7, 'mar', .7, .4); for (const y of [64, 82]) for (let x = -64; x <= 64; x++) { const c = Math.sqrt(1 - (x / 65) ** 2) * 10; b.p(930 + x, y + c, 'rust', .8 - Math.abs(x + 18) * .02); b.p(930 + x, y + 1 + c, 'rust', -.4); }
  b.poly([[958, 56], [966, 59], [976, 55], [973, 66], [964, 69], [960, 64]], 'ink'); for (let k = 0; k < 9; k++) b.line(962 + k, 64, 960 + k * 1.6, 97, 1, 'water', k % 2 ? 1 : .3); b.ell(968, 98, 18, 4, 'water', .6);
  for (const x of [186, 434, 700, 1060, 1180, 1290, 1372]) { b.rect(x - 4, 44, 8, 1, 'bronze', 1); lampiao(b, x, 45); }
  // baldes pendurados em correntes, no alto dos arcos
  for (const [x, l] of [[132, 30], [228, 44], [356, 26], [476, 40], [604, 34], [820, 46], [1004, 30], [1112, 40]]) { for (let y = 0; y < l; y += 2) b.rect(x, y, 1, 1, y % 4 ? 'rust' : 'stone', .6); b.poly([[x - 5, l], [x + 6, l], [x + 4, l + 9], [x - 3, l + 9]], 'wood', X => .4 - (X - x) * .08); b.rect(x - 5, l, 12, 1, 'rust', .8); b.rect(x - 4, l + 4, 9, 1, 'rust', -.2); for (let k = 1; k < 6; k++) if (H(x, k) > .5) b.p(x + 1, l + 9 + k * 3, 'water', .8); }
  // a lua entra pelos arcos e risca o chão
  for (let i = 1; i < 10; i++) { const cx = 42 + i * 124; for (let y = 84; y < 168; y++) { const d = (y - 84) * .55, w = 30 - (y - 84) * .1; for (let x = -w; x < w; x++) if (H(x + cx >> 1, y, 74) > .18) b.tint(cx + x + d, y, .55 * (1 - (y - 84) / 84) * (1 - Math.abs(x) / w)); } }
  poe(b, [[150, 95, barril], [300, 96, corda], [610, 95, barril], [1150, 96, corda], [1240, 95, barril]]);
  for (let i = 0; i < 16; i++) puddle(b, 220 + i * 74, 106 + H(i, 54) * 60, 18 + H(i, 55) * 14, 4);
  return { longe, meio, frente: b, luzes: [...[186, 434, 700, 1060, 1180, 1290, 1372].map(x => [x, 52, 44, .5]), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [42 + i * 124 + 20, 120, 40, .22]), ...[260, 520, 880, 1210].map(x => [x, 130, 14, .3])] };
}
export const comporta = aberta => b => {
  b.rect(-22, -48, 45, 48, 'stone', .9); b.rect(-17, -43, 35, 43, 'ink'); if (aberta) for (let y = -30; y < 0; y++) for (let x = -16; x < 18; x++) b.p(x, y, 'mar', -.6 + (Math.sin(x * .6 + y) > .8 ? 1 : 0));
  const y1 = aberta ? -30 : 0; for (let x = -15; x < 18; x += 5) b.rect(x, -43, 2, 43 + y1, 'rust', .6); for (let y = -38; y < y1; y += 9) b.rect(-17, y, 35, 2, 'rust', .9); b.ell(0, -52, 7, 4, 'bronze', .6); b.line(0, -56, 0, -48, 2, 'bronze', 1);
};

// --- Estrada do sal: dunas ao amanhecer, moinhos parados e uma procissão de estátuas
const moinho = q => {
  q.poly([[-13, 0], [-8, -44], [8, -44], [13, 0]], 'sal', (x, y) => .1 - x * .07 + (y % 7 === 0 ? -.6 : 0)); q.poly([[-11, -44], [11, -44], [0, -56]], 'rust', .3); q.rect(-3, -12, 7, 12, 'ink'); q.rect(-2, -34, 4, 6, 'ink');
  for (let i = 0; i < 4; i++) { const a = .5 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); q.line(0, -46, c * 32, -46 + s * 32, 2, 'wood', .4); for (let k = 10; k < 32; k += 4) q.line(c * k, -46 + s * k, c * k - s * 7, -46 + s * k + c * 7, 1, 'bone', (k + i) % 3 ? .3 : -.8); } q.ell(0, -46, 3, 3, 'bronze', .8);
};
export const estatua = v => q => { // gente de sal: só a forma, sem rosto
  const c = v % 3; q.poly([[-8, 0], [8, 0], [5, -22], [-5, -22]], 'sal', (x, y) => -.2 - x * .1 + (Math.round(x * 2 + y * .3) % 5 === 0 ? -.5 : 0)); q.ell(c === 1 ? -3 : 0, -27, 4, 5, 'sal', 0);
  if (c === 0) { q.line(-4, -20, -9, -13, 3, 'sal', .2); q.line(-9, -13, -3, -15, 2, 'sal', .3); } else if (c === 1) { q.line(-4, -20, -12, -24, 3, 'sal', .1); } else { q.poly([[-7, -8], [-5, -33], [6, -32], [8, -8]], 'sal', -.3); q.ell(-1, -26, 3, 4, 'sal', -1); }
  for (let i = 0; i < 4; i++) q.line(-7 + i * 4, 0, -8 + i * 5, -4 - H(i, v) * 4, 1, 'sal', 1);
};
export function estradaDoSal() {
  const [longe, meio, b] = camadas();
  ceu(longe, 0, 460, 92, 330, 40, 'aurora');
  for (let x = 0; x < 460; x++) { const h = 66 + Math.sin(x * .02) * 9 + Math.sin(x * .047 + 1) * 4; for (let y = Math.round(h); y < 92; y++) longe.p(x, y, 'sal', -.9 + (y - h < 2 ? .8 : 0) - (Math.sin(x * .02 + 1.2) > .2 ? .4 : 0)); }
  for (let x = 0; x < 830; x++) { const h = 74 + Math.sin(x * .026 + 2) * 6; for (let y = Math.round(h); y < 92; y++) meio.p(x, y, 'sal', -.3 + (y - h < 2 ? .9 : 0) + (Math.sin(x * .15 + y * .9) > .8 ? -.5 : 0)); }
  for (const x of [60, 238, 320, 420, 640]) meio.spr(x, 82, moinho, { grande: true });
  for (let i = 0; i < 9; i++) { const x = 130 + i * 78; meio.poly([[x - 15, 84], [x, 66 - H(i) * 8], [x + 16, 84]], 'sal', (X) => .5 - (X - x) * .06); }
  // chão: crosta de sal, com tanques rasos de borda reta
  for (let y = 82; y < 180; y++) for (let x = 0; x < LARGO; x++) {
    const d = y - 82, racha = Math.abs(Math.sin(x * .09 + Math.sin(y * .12) * 2) + Math.sin(y * .21 + x * .03)) < .07, duna = Math.sin(x * .02 + y * .05);
    if (d < 3 + Math.sin(x * .07) * 2) continue;
    b.p(x, y, 'sal', -.25 + duna * .3 + (racha ? -1 : 0) + (H(x >> 1, y, 5) - .5) * .5 + (H(x, y, 7) > .985 ? 1.3 : 0));
  }
  for (const [x, y, w, h] of [[440, 112, 70, 16], [560, 142, 84, 20], [470, 156, 60, 14], [680, 148, 54, 14], [1170, 150, 80, 16], [300, 158, 56, 12]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const borda = j < 2 || j >= h - 2 || i < 2 || i >= w - 2; b.p(x + i + j * .6, y + j, borda ? 'sal' : 'aurora', borda ? 1 : .8 + (Math.sin(i * .2 + j) > .8 ? .9 : 0) + j * .04); }
  // cercas de rede de pesca e mastros
  for (let x = 20; x < 420; x += 34) { b.line(x, 88, x + 2, 64, 2, 'wood', .2); if (x < 380) { b.line(x + 2, 66, x + 36, 69, 1, 'bone', -.4); b.line(x + 1, 76, x + 35, 78, 1, 'bone', -.6); } }
  for (const x of [470, 690]) b.spr(x, 90, moinho, { grande: true });
  // a procissão: todas viradas para a casa
  for (let i = 0; i < 17; i++) { const x = 786 + i * 19, y = 88 + (i % 3) * 3; b.shade(x + 2, y, 9, 2, -.8); b.spr(x, y, estatua(i), { flip: true }); }
  // casa coberta
  for (let x = 1120; x < LARGO; x++) { const t = 26 + Math.abs(x - 1330) * .16 + Math.sin(x * .09) * 3; for (let y = Math.round(t); y < 90; y++) b.p(x, y, 'sal', -.5 + (y - t < 3 ? 1.2 : 0) + (Math.sin(x * .13 + Math.sin(y * .1) * 2) > .7 ? .5 : 0) + (H(x >> 2, y >> 2, 8) - .5) * .5); }
  for (const x of [1186, 1254, 1404]) { b.rect(x - 7, 50, 15, 20, 'sal', 1.2); b.rect(x - 5, 52, 11, 16, 'ink'); b.rect(x, 52, 1, 16, 'sal', .4); b.rect(x - 5, 59, 11, 1, 'sal', .4); for (let i = 0; i < 4; i++) b.line(x - 5 + i * 3, 52, x - 5 + i * 3, 55 + H(i, x) * 6, 1, 'sal', 1); }
  poe(b, [[120, 95, barril], [140, 96, corda], [420, 95, barril], [760, 96, corda]]);
  // o caminho pisado: uma faixa mais escura de sal, com pegadas que vão e não voltam
  for (let x = 0; x < 1120; x++) { const c = 124 + Math.sin(x * .011) * 10 + Math.sin(x * .037) * 3; for (let y = c - 7; y < c + 7; y++) if (H(x >> 1, y | 0, 91) > .2) b.tint(x, y, -.8 * (1 - (Math.abs(y - c) / 7) ** 2)); if (x % 11 === 0) { const p = x % 22 ? -2.5 : 2.5; b.ell(x, c + p, 2, 1.2, 'sal', -1.6); b.p(x + 1, c + p - 1, 'sal', .9); } }
  // sapatos deixados na crosta, em pares, apontando para o mar
  for (const x of [90, 262, 418, 598, 742, 912, 1060]) { const y = 140 + H(x, 92) * 24; for (const d of [0, 5]) { b.ell(x + d, y, 2.6, 1.4, 'wood', -.6); b.rect(x + d - 2, y - 2, 3, 2, 'wood', -.3); b.p(x + d + 2, y - 1, 'sal', 1.2); } }
  // varais com a roupa de quem não voltou, endurecida de sal
  for (const [x0, x1] of [[150, 214], [520, 590], [980, 1040]]) { for (const x of [x0, x1]) b.line(x, 90, x, 58, 2, 'wood', .1); for (let x = x0; x <= x1; x++) { const y = 60 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6; b.p(x, y, 'bone', -.4); } for (let k = 0; k < 3; k++) { const x = x0 + 10 + k * (x1 - x0 - 20) / 2, y = 60 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6, l = 10 + H(x, k) * 8; b.poly([[x - 5, y], [x + 5, y], [x + 6, y + l], [x + 1, y + l - 3], [x - 4, y + l]], k === 1 ? 'rust' : 'cloth', X => .4 - (X - x) * .08); for (let j = 0; j < l; j += 3) b.p(x - 3 + j % 6, y + j, 'sal', 1.4); } }
  // barco de pesca encalhado, coberto de sal, e uma carroça tombada
  b.spr(300, 104, q => { q.poly([[-40, -4], [-34, -18], [30, -22], [44, -12], [34, 0], [-30, 2]], 'wood', (x, y) => -.3 + (Math.round(y + x * .1 + 90) % 5 === 0 ? -1 : 0)); q.poly([[-34, -18], [30, -22], [36, -17], [-30, -13]], 'ink'); for (let x = -38; x < 42; x++) for (let y = -22; y < 2; y++) if (H(x, y, 95) > .72 && y < -6 + Math.sin(x * .3) * 4) q.p(x, y, 'sal', .9); q.line(4, -20, 10, -52, 2, 'wood', -.2); q.poly([[10, -50], [28, -34], [11, -30]], 'cloth', -.4); });
  b.spr(1010, 102, q => { q.rect(-22, -14, 40, 10, 'wood', -.1); for (let x = -22; x < 18; x += 6) q.rect(x, -14, 1, 10, 'wood', -.9); for (let a = 0; a < 6.3; a += .05) q.p(-26 + Math.cos(a) * 9, -6 + Math.sin(a) * 9, 'wood', .3); for (let a = 0; a < 6.3; a += .79) q.line(-26, -6, -26 + Math.cos(a) * 9, -6 + Math.sin(a) * 9, 1, 'wood', -.3); q.line(18, -8, 34, 2, 2, 'wood', .1); for (let i = 0; i < 6; i++) q.ell(-14 + i * 6, -16 - (i % 2) * 2, 3, 2, 'sal', 1); });
  // cruzes de beira de estrada, com vela e pano
  const CRUZ = [44, 340, 650, 860, 1090];
  for (const x of CRUZ) { const y = 100; b.rect(x - 1, y - 26, 3, 26, 'wood', .2); b.rect(x - 7, y - 21, 15, 3, 'wood', .5); b.poly([[x + 2, y - 20], [x + 8, y - 19], [x + 6, y - 10], [x + 3, y - 12]], 'rust', .1); b.ell(x, y, 6, 2, 'sal', .8); for (const d of [-4, 3]) { b.rect(x + d, y - 4, 2, 4, 'bone', .6); b.p(x + d, y - 5, 'fire'); b.p(x + d, y - 6, 'hot'); } }
  // cristais de sal que brilham na luz baixa
  for (let i = 0; i < 26; i++) { const x = H(i, 93) * LARGO, y = 104 + H(i, 94) * 70; for (const [dx, h] of [[-3, 7], [0, 12], [3, 6], [-1, 9]]) b.line(x + dx, y, x + dx * 1.6, y - h, 2, 'sal', 1.5 - h * .06); b.p(x, y - 12, 'hot'); b.shade(x, y + 1, 6, 2, -.6); }
  return { longe, meio, frente: b, luzes: CRUZ.map(x => [x, 92, 30, .4]) };
}
export const veu = aberta => b => {
  b.poly([[-22, 0], [-20, -40], [-8, -52], [9, -52], [21, -40], [23, 0]], 'sal', 1); b.poly([[-16, 0], [-15, -36], [-6, -45], [7, -45], [16, -36], [17, 0]], aberta ? 'aurora' : 'ink', aberta ? 1 : 0);
  const abre = aberta ? 9 : 0; for (const s of [-1, 1]) for (let i = 0; i < 16 - abre; i++) { const x = s * (16 - i); b.line(x, -38 + i * -.4, x + s * (aberta ? 1 : 0), -1, 1, 'bone', i % 4 === 0 ? -.6 : .6 - (i % 3) * .2); }
};

// --- Fundo do mar: o chão que nunca viu céu
const pilar = (h, torto) => q => { for (let y = 0; y < h; y++) { const x = Math.sin(y * .03) * torto; q.rect(x - 8 + (y > h - 5 ? -2 : 0), -y, 16 + (y > h - 5 ? 4 : 0), 1, 'contra', (y % 11 === 0 ? -1 : .2)); q.p(x - 7, -y, 'contra', 1.1); if (y % 22 > 7 && y % 22 < 15) { const a = (y % 22 - 7) / 8 * Math.PI; q.p(x + Math.cos(a) * 4, -y, 'eye'); } } };
const alga = q => { for (let k = -2; k < 3; k++) { let x = k * 4; for (let y = 0; y < 34 + k * 5; y++) { x += Math.sin(y * .22 + k) * .5; q.rect(x, -y, 2, 1, 'kraken', -.2 + y * .02); } } };
const coral = q => { q.line(0, 0, 0, -12, 3, 'nacar', 0); q.line(0, -8, -8, -18, 2, 'nacar', .4); q.line(0, -10, 8, -20, 2, 'nacar', .2); q.line(-5, -14, -5, -22, 1, 'nacar', .6); for (const [x, y] of [[-8, -19], [8, -21], [-5, -23], [0, -14]]) q.ell(x, y, 1.5, 1.5, 'eye'); };
export function fundoDoMar() {
  const [longe, meio, b] = camadas();
  for (let y = 0; y < 94; y++) for (let x = 0; x < 460; x++) { const dx = x - 270, dy = (y - 20) * 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = Math.sin(a * 3 + r * .06) + Math.sin(a * 5 - r * .08) * .4; longe.p(x, y, 'abismo', .9 - r / 230 + (n > .6 ? .8 : n < -.7 ? -.6 : 0)); }
  for (let i = 0; i < 7; i++) { const x = i * 70 + 10; for (let k = 0; k < 40; k++) { const t = k / 40; longe.rect(x + Math.sin(t * 2.6) * 26, 92 - t * 66, 5 - t * 3, 2, 'contra', -.7); } }
  // a tranca: elos de corrente do tamanho de casas, descendo do céu e entrando na areia
  for (let k = 0; k < 16; k++) { const t = k / 15, cx = 330 - t * 120 + Math.sin(t * 3) * 10, cy = -10 + t * 100, a = k % 2; for (let q = 0; q < 6.28; q += .03) for (let e = 0; e < 3; e++) longe.p(cx + Math.cos(q) * (a ? 4 : 9 - e), cy + Math.sin(q) * (a ? 9 - e : 5), 'rust', -.6 + (e === 0 ? .5 : 0) - t * .3); }
  for (let x = 0; x < 830; x++) for (let y = 78 + Math.round(Math.sin(x * .04) * 3); y < 94; y++) meio.p(x, y, 'afogado', -.6 + (H(x >> 2, y) - .5) * .5);
  for (const [x, h, t] of [[70, 60, 4], [150, 34, -8], [330, 72, 2], [400, 46, 10], [560, 80, -3], [640, 54, 8], [760, 66, 0]]) meio.spr(x, 86, pilar(h, t), { grande: true });
  // cascos que o mar deixou: tombados, com os mastros quebrados
  for (const [x, w, inc, f] of [[210, 90, -.18, 0], [470, 70, .22, 1], [700, 110, -.1, 0]]) { for (let i = 0; i < w; i++) { const u = i / w, alto = Math.sin(u * Math.PI) * 22 + 4, base = 88 + (i - w / 2) * inc; for (let y = 0; y < alto; y++) meio.p(x + i - w / 2, base - y, 'wood', -.9 + (y % 5 === 0 ? -.6 : 0) + (y > alto - 2 ? .6 : 0) + (H(i >> 3, y >> 2, 83) > .9 ? -1 : 0)); } const mx = x + (f ? -10 : 8); meio.line(mx, 86 - 18, mx + (f ? -14 : 12), 20, 2, 'wood', -.6); meio.line(mx + (f ? -9 : 8), 40, mx + (f ? 6 : -10), 46, 1, 'wood', -.8); }
  // chão do mar seco: areia em ondulações, rachada, com poças do resto da água
  for (let y = 84; y < 180; y++) for (let x = 0; x < LARGO; x++) {
    const onda = Math.sin(x * .09 + Math.sin(y * .21 + x * .01) * 2.2 + y * .35), gx = Math.floor(x / 30), gy = Math.floor(y / 14);
    let a = 99, z = 99; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = gx + i, r = gy + j, d = Math.hypot((q + .2 + H(q, r, 81) * .6) * 30 - x, ((r + .2 + H(q, r, 82) * .6) * 14 - y) * 1.6); if (d < a) { z = a; a = d; } else if (d < z) z = d; }
    const poca = Math.sin(x * .021 + y * .05) + Math.sin(x * .047 - y * .11) * .6 + H(x >> 2, y >> 1, 90) * .15 > 1.42;
    b.p(x, y, poca ? 'afogado' : 'mud', poca ? -.9 + (Math.sin(x * .2 + y) > .85 ? .6 : 0) : z - a < 1.6 ? -1.3 : -.2 + (onda > .65 ? .6 : onda < -.7 ? -.4 : 0) + (H(x >> 1, y, 9) - .5) * .3 - (y - 84) * .002);
  }
  // 1: talude com rochas
  for (let x = 0; x < 410; x++) { const t = 40 + Math.sin(x * .03) * 10 + x * .09 + H(x >> 3, 4) * 7; for (let y = Math.round(t); y < 88; y++) b.p(x, y, 'stone', -.5 + (y - t < 3 ? .9 : 0) + (H(x >> 3, y >> 2, 5) - .5) * .9); }
  // 2: costelas de baleia
  for (let i = 0; i < 12; i++) { const x = 424 + i * 28, c = Math.sin((i + 1) / 13 * Math.PI); for (let k = 0; k < 60; k++) { const t = k / 60; b.ell(x + Math.sin(t * 2.4) * 17 * c, 88 - t * (34 + c * 44), 3 - t * 1.6, 2, 'bone', .3 - t * .5, .8); } }
  // crânio: focinho comprido para a esquerda, órbita pequena e mandíbula solta
  b.poly([[772, 60], [796, 64], [802, 78], [792, 88], [764, 84], [704, 87], [700, 83], [744, 72]], 'bone', (x, y) => .3 - (y - 60) * .03 + (Math.round(x * .3 + y) % 9 === 0 ? -.5 : 0)); b.poly([[776, 72], [786, 71], [788, 78], [779, 80]], 'ink'); b.line(706, 84, 770, 76, 1, 'bone', -1); b.line(702, 92, 774, 90, 3, 'bone', -.1); b.line(774, 90, 794, 84, 3, 'bone', -.3);
  // 3: cidade afundada, com espirais nas paredes
  for (const [x, w, h, t] of [[830, 70, 62, 6], [916, 52, 44, -7], [984, 84, 70, 4]]) { for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const X = x + i + (h - y) * t * .03; b.p(X, 88 - y, 'contra', (y % 12 === 0 || (i + (Math.floor(y / 12) % 2) * 9) % 18 === 0 ? -1 : 0) + (i < 4 ? .9 : 0) + (y > h - 3 ? 1 : 0)); } for (let a = 0; a < 14; a += .12) b.p(x + w / 2 + Math.cos(a) * a * 1.1, 88 - h * .55 + Math.sin(a) * a, 'eye'); }
  for (let i = 0; i < 24; i++) b.rect(820 + H(i, 61) * 270, 84 + H(i, 62) * 9, 5 + H(i) * 6, 4, 'contra', .4);
  // 4: degraus até o limiar
  for (let i = 0; i < 4; i++) b.rect(1230 - i * 10, 70 + i * 5, 200 + i * 20, 5, 'contra', 1 - i * .25); for (const x of [1240, 1282, 1380, 1422]) b.spr(x, 76, pilar(72, 0), { grande: true });
  for (const [x, y, f] of [[250, 95, coral], [300, 92, alga], [382, 94, coral], [520, 95, coral], [690, 94, alga], [815, 95, coral], [905, 93, alga], [1080, 95, coral], [1120, 92, alga], [1190, 95, coral]]) b.spr(x, y, f);
  // velas dos devotos, em grupos, marcando o caminho até o limiar
  const VELAS = [96, 344, 600, 742, 960, 1170, 1300];
  for (const x of VELAS) for (let j = 0; j < 5; j++) { const vx = x + (H(x, j, 84) - .5) * 22, vy = 96 + H(x, j, 85) * 8, h = 3 + H(x, j, 86) * 5; b.rect(vx, vy - h, 2, h, 'bone', .5); b.p(vx, vy - h - 1, 'fire'); b.p(vx, vy - h - 2, 'hot'); b.ell(vx + 1, vy, 2, 1, 'bone', -.3); }
  // panos de reza amarrados entre os pilares do limiar
  for (const [x0, x1] of [[1240, 1282], [1380, 1422]]) for (let x = x0; x <= x1; x++) { const y = 30 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 10; b.p(x, y, 'cloth', .3); if ((x - x0) % 7 === 3) b.poly([[x - 2, y], [x + 2, y], [x + 1, y + 7], [x - 1, y + 6]], (x >> 3) % 2 ? 'rust' : 'nacar', .2); }
  // conchas e espinhas pela areia
  for (let i = 0; i < 40; i++) { const x = H(i, 87) * LARGO, y = 100 + H(i, 88) * 74; if (H(i, 89) < .5) { b.ell(x, y, 2.5, 1.6, 'nacar', .6); b.line(x - 2, y, x + 2, y - 1, 1, 'nacar', -.4); } else { b.line(x, y, x + 9, y, 1, 'bone', .4); for (let j = 1; j < 9; j += 2) b.line(x + j, y - 2, x + j - 1, y + 2, 1, 'bone', -.1); b.ell(x + 10, y, 2, 1.5, 'bone', .6); } }
  for (let i = 0; i < 60; i++) { const x = H(i, 63) * LARGO, y = 98 + H(i, 64) * 78, k = H(i, 65); if (k < .3) b.p(x, y, 'eye'); else if (k < .7) b.ell(x, y, 2, 1, 'bone', .1); else { b.line(x, y, x + 7, y - 1, 1, 'bone', .2); for (let j = 0; j < 7; j += 2) b.line(x + j, y - 2, x + j, y + 1, 1, 'bone', -.1); } }
  return { longe, meio, frente: b, luzes: [[250, 78, 30, .35], [382, 78, 30, .35], [520, 78, 30, .35], [815, 78, 30, .35], [1080, 78, 30, .35], [1190, 78, 30, .35], [865, 54, 34, .3], [1026, 48, 34, .3], [1330, 40, 90, .3], ...VELAS.map(x => [x, 92, 34, .45])] };
}
export const limiar = aberta => b => {
  b.poly([[-24, 0], [-21, -54], [-12, -62], [13, -62], [22, -54], [25, 0]], 'contra', (x) => .9 - Math.abs(x) * .02); b.poly([[-16, 0], [-14, -44], [0, -54], [15, -44], [17, 0]], aberta ? 'abismo' : 'ink', (x, y) => aberta ? 1.6 + Math.sin(Math.hypot(x, y + 24) * .7) : 0);
  if (!aberta) { b.poly([[-15, 0], [-13, -43], [0, -52], [14, -43], [16, 0]], 'contra', (x, y) => -.5 + (x === 0 ? -1 : 0) + (y % 13 === 0 ? -.6 : 0)); b.ell(0, -26, 8, 4, 'ink'); b.ell(0, -26, 3, 3, 'bronze', .8); }
  else { b.ell(0, -26, 9, 5, 'win'); b.ell(0, -26, 2, 5, 'ink'); }
};
