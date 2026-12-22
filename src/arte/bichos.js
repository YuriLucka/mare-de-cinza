// Inimigos dos bairros. Pés em (0,0), olhando para a esquerda. e: estado; k: preparo do golpe, de 0 a 1.
import { H } from './pixel.js';

function lampadeiro(b, t, e, k) { // marinheiro com um farolete no lugar da cabeça; dentro do vidro, um olho boia na chama
  const s = Math.sin(t * 2) * 1.2, ergue = e === 'prepara' ? k * 9 : e === 'golpe' ? -5 : 0, anda = e === 'persegue' ? s * 2 : 0, apagado = e === 'atordoado';
  // botas e pernas
  b.line(-4, -10, -6 + anda, -2, 3, 'oil', -.5); b.line(4, -10, 5 - anda, -2, 3, 'oil', -.9); b.rect(-9 + anda, -2, 6, 2, 'wood', -.2); b.rect(3 - anda, -2, 6, 2, 'wood', -.6); b.p(-9 + anda, -2, 'bronze', .6);
  // casaco comprido, com dobras e a barra em farrapo
  b.poly([[-11, -6], [10, -5], [8, -24], [4, -34], [-5, -34], [-9, -22]], 'cloth', (x, y) => .2 - x * .08 + (Math.abs(((x * 3 + y * .5) % 7 + 7) % 7) < 1 ? -.9 : 0) + (y < -26 ? .3 : 0));
  for (let i = -10; i < 10; i += 2) b.line(i, -6, i + H(i + 20) * 2 - 1, -3 + H(i, 4) * 2, 1, 'cloth', -1.1);
  b.line(-1, -33, -2, -8, 1, 'cloth', -1.2); for (const y of [-29, -24, -19]) b.p(-3, y, 'bronze', 1.4); // abotoado
  b.line(-8, -15, 8, -13, 2, 'oil', -.2); b.rect(-3, -16, 4, 4, 'bronze', 1); b.p(-2, -15, 'ink'); // cinto e fivela
  b.poly([[-7, -34], [7, -34], [9, -30], [-9, -30]], 'cloth', .8); // gola alta
  // braço de trás e a mão magra
  b.line(6, -29, 11, -18, 3, 'cloth', -.5); for (const q of [-1, 0, 1]) b.line(11, -17, 11 + q, -13, 1, 'afogado', .3);
  // o braço que segura a vara com a lanterna de isca
  b.line(-6, -30, -13, -25 - ergue, 3, 'cloth', .3); for (const q of [-1, 0, 1]) b.line(-14, -24 - ergue, -15 + q, -21 - ergue, 1, 'afogado', .6);
  b.line(-14, -4 - ergue, -15, -50 - ergue, 1, 'wood', 1.4); b.line(-15, -50 - ergue, -22, -48 - ergue, 1, 'bronze', 1); b.line(-21, -48 - ergue, -21, -46 - ergue, 1, 'stone', 1);
  b.rect(-24, -46 - ergue, 5, 1, 'bronze', 1.3); b.rect(-24, -45 - ergue, 5, 6, k > .5 ? 'hot' : 'eye', 1); b.p(-22, -43 - ergue, k > .5 ? 'fire' : 'water', 2); b.rect(-24, -39 - ergue, 5, 1, 'bronze', .5);
  // a cabeça: gaiola de bronze, vidro sujo, a chama e o olho dentro dela
  const y = -47 + s * .4;
  b.rect(-7, y, 14, 14, 'bronze', -.1); b.rect(-6, y + 1, 12, 11, apagado ? 'ink' : 'ember', apagado ? 0 : -.3);
  if (!apagado) { b.ell(-1, y + 7, 3.5, 4.5, 'fire', .2); b.ell(-1, y + 8, 2, 2.5, 'hot', .5); b.ell(-1, y + 6, 2.2, 1.6, 'bone', 2); b.ell(-1.5, y + 6, 1, 1, 'ink'); b.p(-2, y + 5, 'bone', 3); } // o olho
  else for (let i = 0; i < 4; i++) b.p(-3 + i * 2, y + 3 + H(i, 2) * 6, 'stone', .4); // fuligem
  for (const x of [-7, -2, 3, 6]) b.rect(x, y, 1, 13, 'bronze', x < 0 ? 1.1 : .5); b.rect(-7, y + 6, 14, 1, 'bronze', .7);
  for (let i = 0; i < 6; i++) b.p(-5 + H(i, 9) * 10, y + 2 + H(i, 8) * 9, 'stone', -.3); // sujeira no vidro
  b.poly([[-10, y], [10, y], [5, y - 6], [-5, y - 6]], 'rust', x => .7 - x * .09); b.rect(-1, y - 9, 2, 3, 'rust', 1); b.ell(0, y - 10, 2, 1.4, 'rust', .4); // tampa e argola
  b.rect(-8, y + 13, 16, 2, 'bronze', .2);
  if (!apagado) for (let i = 0; i < 3; i++) { const p = (t * 9 + i * 5) % 14; b.p(1 + Math.sin(p * .5 + i) * 2, y - 11 - p, 'stone', 1 - p / 14); } // fumaça
}
function caranguejo(b, t, e, k) { // carrega um casco de barco nas costas; lá dentro ainda há luz
  const a = e === 'golpe' ? t * 9 : e === 'persegue' ? t * 3 : t * .6, ergue = e === 'prepara' ? k * 12 : 0;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = s * (6 + i * 3), p = Math.sin(a + i * 1.7 + s) * 2, jx = x + s * 8, jy = -13 + i * 2 + p; b.line(x, -8, jx, jy, 2, 'rust', s < 0 ? .5 : .1); b.p(jx, jy, 'bone', .8); b.line(jx, jy, x + s * 11, p * .4, 1, 'rust', -.1); b.p(x + s * 11, p * .4, 'bone', 1.2); }
  b.ell(0, -9, 15, 6, 'rust', .2); for (let i = -12; i < 13; i += 3) b.p(i, -6, 'rust', -1); b.ell(-6, -11, 4, 2, 'rust', 1); // ventre em placas
  // o casco: tábuas, craca, vigia acesa, mastro quebrado com farrapo
  b.poly([[-20, -10], [-15, -22], [-4, -29], [10, -28], [19, -20], [22, -10]], 'wood', (x, y) => .6 - x * .03 + ((Math.round(y - x * .12) + 90) % 5 === 0 ? -1.3 : 0) + (H(x >> 2, y >> 1) - .5) * .4);
  b.line(-20, -10, 22, -10, 2, 'wood', 1.1); b.line(-14, -22, 18, -21, 1, 'bronze', .5); for (const x of [-10, 0, 10]) { b.p(x, -21, 'bronze', 1.6); b.p(x + 2, -11, 'stone', 1.4); }
  b.ell(4, -16, 2.4, 2.4, 'bronze', 1); b.ell(4, -16, 1.4, 1.4, k > .5 ? 'hot' : 'win', .6);
  for (let i = 0; i < 12; i++) { const x = -15 + H(i, 2) * 33, y = -12 - H(i, 3) * 14; b.ell(x, y, 1.6, 1.4, 'bone', .3); b.p(x, y, 'ink'); }
  for (let i = 0; i < 5; i++) b.line(-17 + i * 4, -11, -18 + i * 4, -7 + H(i, 6) * 3, 1, 'kraken', -.1); // alga pendurada
  b.line(8, -28, 6, -40, 1, 'wood', .6); b.line(6, -36, 11, -34, 1, 'wood', .3); b.poly([[6, -40], [14, -38 + Math.sin(t * 3)], [12, -35], [6, -36]], 'cloth', -.3); b.p(12, -37, 'cloth', -1.2);
  // olhos em pedúnculo e a garra serrilhada
  for (const x of [-12, -8]) { b.line(x, -9, x - 1, -16, 1, 'rust', .8); b.ell(x - 1, -17, 1.6, 1.6, e === 'prepara' && k > .5 ? 'hot' : 'ink'); b.p(x - 1, -17, e === 'prepara' && k > .5 ? 'fire' : 'eye', 1.6); }
  const g = (x, y, r) => { b.ell(x, y, r * 1.1, r * .8, 'rust', .7); b.p(x - 1, y - 2, 'rust', 2); b.poly([[x - r, y - 1], [x - r * 2.2, y - r * 1 - ergue * .2], [x - r * .6, y - r * .8]], 'rust', 1.1); b.poly([[x - r, y + 1], [x - r * 2, y + r * .7], [x - r * .4, y + r * .6]], 'rust', .3); for (let i = 1; i < 4; i++) b.p(x - r - i * 2.5, y - i * 1.2 - ergue * .1 * i, 'bone', 1.8); };
  b.line(-12, -7, -19, -9 - ergue, 3, 'rust', .5); g(-22, -10 - ergue, 5); b.line(12, -6, 17, -4, 2, 'rust', 0); b.ell(19, -4, 3, 2.5, 'rust', .3);
}
function afogado(b, t, e, k) { // inchado de água, sempre pingando; a boca não fecha
  const s = Math.sin(t * 1.6), mexe = e === 'persegue' ? Math.sin(t * 5) * 2 : 0, u = e === 'prepara' ? k : 0;
  b.line(-4, -10, -5 + mexe, -1, 4, 'afogado', -.5); b.line(4, -10, 5 - mexe, -1, 4, 'afogado', -.9); b.rect(-8 + mexe, 0, 5, 1, 'afogado', -.4); b.rect(4 - mexe, 0, 5, 1, 'afogado', -.8);
  // corpo inchado, camisa em farrapos, veias escuras
  b.ell(0, -19, 10, 12, 'afogado', .3); b.ell(-2, -16, 7, 7, 'afogado', .6);
  b.poly([[-9, -26], [9, -28], [11, -12], [6, -8], [2, -13], [-2, -9], [-6, -13], [-11, -10]], 'mar', (x, y) => -.3 - x * .05 + ((x + y + 90) % 7 === 0 ? -.7 : 0));
  for (const v of [[-6, -14, -3, -18, -4, -22], [3, -15, 5, -19, 3, -23]]) { b.line(v[0], v[1], v[2], v[3], 1, 'kraken', -.4); b.line(v[2], v[3], v[4], v[5], 1, 'kraken', -.6); }
  for (const [x, y] of [[7, -26], [9, -24], [8, -28]]) { b.ell(x, y, 1.5, 1.3, 'bone', .4); b.p(x, y, 'ink'); } // cracas no ombro
  // a cabeça: olhos de leite, bochecha caída, boca aberta que escorre
  const h = -34 + s * .5; b.ell(-3, h, 6.5, 7, 'afogado', .5); b.ell(-1, h + 3, 5, 3.5, 'afogado', .2);
  b.ell(-6, h - 1, 2, 2.2, 'ink'); b.ell(-1, h - 1, 2, 2.2, 'ink'); b.ell(-6, h - 1, 1.2, 1.4, 'nacar', 1.8); b.ell(-1, h - 1, 1.2, 1.4, 'nacar', 1.6);
  b.ell(-4, h + 4, 2.6, 1.5 + u * 2.5, 'ink'); b.p(-5, h + 3, 'bone', 1.4); b.p(-3, h + 3, 'bone', 1.2); for (let i = 0; i < 3; i++) { const p = (t * 12 + i * 4) % 10; b.p(-4 + i - 1, h + 6 + p, 'water', 1.8 - p / 8); }
  for (let i = 0; i < 8; i++) b.line(-9 + i * 2, h - 6 + Math.abs(i - 3.5) * .6, -11 + i * 2.6 + s, h + 3 + H(i, 5) * 9, 1, i % 2 ? 'water' : 'kraken', i % 3 ? -.1 : .5); // cabelo de alga
  // o braço que agarra, com mão inchada e unhas
  const y = e === 'golpe' ? -18 : -20 - u * 18, x = e === 'golpe' ? -29 : -17 + u * 4; b.line(-7, -25, x + 6, y + 4, 4, 'afogado', .3); b.line(x + 6, y + 4, x + 1, y, 3, 'afogado', .6); b.ell(x, y, 2.6, 2.2, 'afogado', .7);
  for (const q of [-3, -1, 1, 3]) { b.line(x - 1, y + q * .6, x - 5, y + q, 1, 'afogado', .4); b.p(x - 6, y + q, 'bone', 1.6); }
  b.line(8, -24, 13, -12 + s, 3, 'afogado', -.5); b.ell(13, -11 + s, 2, 1.8, 'afogado', -.2);
  for (let i = 0; i < 6; i++) { const p = (t * 18 + i * 13) % 30; b.p(-12 + i * 5, -30 + p, 'water', 1.6 - p / 30); }
}
function sanguessuga(b, t, e, k) { // gorda de sangue, com uma boca de anel cheia de dentes
  const pula = e === 'golpe', n = 10;
  for (let i = n; i >= 0; i--) {
    const x = -9 + i * (pula ? 2.7 : 2 - (e === 'prepara' ? k * .7 : 0)), y = -4 - (pula ? 2 : Math.max(0, Math.sin(i * .9 - t * 6)) * (e === 'prepara' ? 2 + k * 5 : 3)), r = 3.6 - Math.abs(i - 4) * .22;
    b.ell(x, y, r * .8, r, 'sangue', -.2 + (i % 2 ? -.5 : .2)); b.p(x - 1, y - r + 1, 'flesh', 1.6); b.p(x, y + r - 1, 'rust', -1); if (i % 3 === 1) b.p(x, y - 1, 'sangue', 1.4);
  }
  if (!pula) for (let i = 0; i < 6; i++) b.p(-2 + i * 3, 0, 'water', .4); // rastro de gosma
  b.ell(-12, -5, 3.6, 4, 'flesh', .6); b.ell(-13, -5, 2.4, 3, 'ink'); b.ell(-13.5, -5, 1.2, 1.6, 'sangue', -.8);
  for (let a = 0; a < 6.28; a += .9) b.p(-13 + Math.cos(a) * 2.3, -5 + Math.sin(a) * 2.8, 'bone', 2.2);
}
function salgado(b, t, e, k) { // estátua de sal que acordou: rachada, com brasa por dentro e uma lâmina de cristal
  const vivo = e !== 'parado', s = vivo ? Math.sin(t * 2) : 0, anda = e === 'persegue' ? Math.sin(t * 4) * 2 : 0, u = e === 'prepara' ? k : 0, brasa = k > .5 ? 'fire' : 'ember';
  // pedaço do pedestal ainda preso aos pés
  b.poly([[-11 + anda, 0], [11 - anda, 0], [10, -3], [-10, -3]], 'stone', .3); b.line(-11, -3, 10, -3, 1, 'stone', 1.2);
  // manto esculpido em pregas
  b.poly([[-9 + anda, -3], [9 - anda, -3], [7, -24], [-7, -24]], 'sal', (x, y) => .2 - x * .1 + (((Math.round(x * 1.5 - y * .2) % 4) + 4) % 4 === 0 ? -.8 : 0));
  b.poly([[-8, -22], [8, -22], [6, -33], [-6, -33]], 'sal', x => .5 - x * .1); b.line(-6, -33, 6, -33, 1, 'sal', 1.4);
  // rosto: órbitas ocas que brilham e a coroa de cristais
  b.ell(-2, -38 + s * .4, 5, 5.5, 'sal', .1); b.rect(-6, -41 + s * .4, 8, 1, 'sal', -1.2); b.ell(-4, -39 + s * .4, 1.6, 1.4, 'ink'); b.ell(0, -39 + s * .4, 1.4, 1.4, 'ink'); if (vivo) { b.p(-4, -39 + s * .4, brasa, 2.6); b.p(0, -39 + s * .4, brasa, 2.2); } b.line(-4, -35 + s * .4, 0, -35 + s * .4, 1, 'stone', -.5);
  b.poly([[-8, -34], [-6, -45], [3, -46], [7, -34], [4, -37], [-5, -37]], 'sal', -.2);
  for (const [x, h] of [[-6, 6], [-3, 9], [0, 7], [3, 5]]) b.poly([[x - 1.5, -45], [x + 1.5, -45], [x, -45 - h]], 'sal', 1.8);
  // rachaduras com brasa e o sal que se solta
  if (vivo) { for (const l of [[-3, -30, 1, -22], [1, -22, -3, -14], [-3, -14, 2, -6], [4, -28, 2, -22], [-5, -26, -7, -18], [-6, -40, -3, -42]]) b.line(...l, 1, brasa, 1); for (let i = 0; i < 4; i++) { const p = (t * 10 + i * 7) % 16; b.p(-6 + i * 4, -20 + p, 'sal', 1.8 - p / 10); } }
  // braço com a lâmina de cristal
  const y = e === 'golpe' ? -12 : vivo ? -18 - u * 24 : -17, x = e === 'golpe' ? -27 : vivo ? -15 + u * 6 : -6; b.line(-6, -30, x + 4, y - 4, 4, 'sal', .3); b.line(x + 4, y - 4, x, y, 3, 'sal', .6);
  if (vivo) { b.poly([[x - 6, y - 5], [x + 3, y - 6], [x + 2, y + 6], [x - 10, y + 4]], 'sal', (X, Y) => 1.4 - (X - x) * .08 + ((X + Y) % 3 === 0 ? .8 : 0)); b.line(x - 9, y + 3, x - 12, y + 6, 1, 'sal', 2); b.line(x - 5, y - 4, x + 1, y + 5, 1, brasa, .6); }
  b.line(6, -30, 10, -18, 3, 'sal', -.4); b.ell(10, -17, 1.8, 1.6, 'sal', -.2);
}
function ave(b, t, e, k) { // ave de osso e penas de sal: costelas à mostra, bico longo, olho de brasa
  const mergulha = e === 'golpe', chao = e === 'volta' || e === 'atordoado', w = mergulha ? -.9 : chao ? .7 : Math.sin(t * 9), y0 = -8;
  for (const s of [-1, 1]) {
    const x1 = s * 10 + (mergulha ? 8 : 0), y1 = y0 - w * 9 - 2, x2 = s * 21 + (mergulha ? 16 : 2), y2 = y0 - w * 12 + 3;
    b.line(s * 2, y0 - 1, x1, y1, 1, 'bone', s < 0 ? 1.6 : .8); b.line(x1, y1, x2, y2, 1, 'bone', s < 0 ? 1.4 : .6); // osso da asa
    for (let i = 0; i < 6; i++) { const f = i / 5, X = x1 + (x2 - x1) * f, Y = y1 + (y2 - y1) * f, comp = 4 + i * .8; if (H(i, s + 5) > .2) b.line(X, Y, X + 4 + comp * .9, Y + 2 + comp * .25, 1, 'sal', (s < 0 ? .4 : -.3) - f * .3); } // penas puxadas para trás
    b.poly([[s * 2, y0 - 2], [x1, y1], [x1 + (x2 - x1) * .4, y1 + 3], [s * 3, y0 + 2]], 'sal', s < 0 ? .3 : -.4);
  }
  b.ell(1, y0, 7, 3.8, 'sal', .4); for (let i = -3; i < 5; i += 2) { b.line(i, y0 - 2, i + 1, y0 + 2, 1, 'ink'); b.line(i + 1, y0 - 2, i + 1.5, y0 + 2, 1, 'bone', .6); } // costelas
  b.poly([[6, y0 - 1], [16, y0 - 4], [14, y0], [17, y0 + 3], [6, y0 + 2]], 'sal', -.2); b.p(15, y0 - 2, 'bone', .2);
  // pescoço, crânio e o bico comprido
  b.line(-5, y0 - 1, -9, y0 - 5, 2, 'bone', .9); b.ell(-11, y0 - 6, 3.4, 2.8, 'bone', .8); b.ell(-11, y0 - 6, 1.4, 1.2, 'ink'); b.p(-11, y0 - 6, e === 'prepara' && k > .4 ? 'hot' : 'ember', 1.8);
  b.poly([[-13, y0 - 7], [-24, y0 - 4], [-13, y0 - 4]], 'bone', e === 'prepara' ? 1.6 : .9); b.line(-14, y0 - 5, -23, y0 - 4, 1, 'ink'); b.poly([[-13, y0 - 4], [-21, y0 - 3], [-13, y0 - 2]], 'bone', .2);
  if (chao) { b.line(-1, -5, -2, 0, 1, 'bone', .6); b.line(3, -5, 4, 0, 1, 'bone', .6); b.line(-3, 0, 0, 0, 1, 'bone', .4); } else for (let i = 0; i < 3; i++) { const p = (t * 14 + i * 6) % 14; b.p(6 + i * 3, y0 + 3 + p, 'sal', 1.4 - p / 10); } // pó de sal
}
function devoto(b, t, e, k) { // manto violeta, máscara de concha; por baixo da barra, tentáculos no lugar dos pés
  const s = Math.sin(t * 1.8), reza = e === 'prepara' ? k : e === 'golpe' ? 1 : 0, olho = reza > .5 ? 'eye' : 'ink';
  for (let i = 0; i < 5; i++) { const x = -8 + i * 4, w = Math.sin(t * 3 + i) * 2; b.line(x, -3, x - 2 + w, 0, 2, 'kraken', -.3); b.p(x - 3 + w, 0, 'kraken', .6); } // tentáculos
  b.poly([[-11, -2], [11, -2], [7, -20], [4, -35], [-5, -35], [-8, -20]], 'contra', (x, y) => .3 - x * .08 + ((Math.round(x * 1.4 - y * .15) + 90) % 6 === 0 ? -.9 : 0));
  for (let i = -10; i < 11; i += 3) b.line(i, -2, i + s * .5, -6, 1, 'contra', -1.1);
  for (let x = -9; x < 10; x += 2) b.p(x, -7 - (x & 2 ? 1 : 0), 'nacar', 1); // bordado na barra
  b.line(-2, -33, -3, -8, 1, 'contra', -1); b.line(-3, -16, -6, -9, 1, 'nacar', .2); b.ell(-6, -8, 1.4, 1.2, 'nacar', 1.2); // uma concha pendurada no cordão
  // capuz e a máscara de concha em espiral, com escorrido escuro
  b.poly([[-8, -31], [-6, -47], [1, -51], [7, -45], [7, -31], [2, -28], [-4, -28]], 'contra', x => .5 - x * .1); b.poly([[-6, -45], [1, -49], [5, -44], [-1, -42]], 'contra', -.8);
  b.ell(-3, -38, 4.5, 6, 'nacar', .8); for (let a = 0; a < 9; a += .25) b.p(-3 + Math.cos(a) * a * .42, -38 + Math.sin(a) * a * .55, olho, reza > .5 ? 1.6 : 0); b.line(-5, -33, -5, -29, 1, 'ink'); b.line(-1, -33, -1, -30, 1, 'ink');
  // mãos pálidas de unhas longas
  const y = -26 - reza * 14; b.line(-6, -29, -13, y, 4, 'contra', .6); b.ell(-14, y, 2, 2, 'afogado', .6); b.line(-16, y + 1, -18, y + 2, 1, 'bone', 1.2);
  b.line(6, -29, reza ? 13 : 11, reza ? y : -17, 4, 'contra', -.2); b.ell(reza ? 14 : 11, reza ? y : -15, 2, 2, 'afogado', .3);
  // cajado em espiral, com sinos de concha
  b.line(-14, y + 24, -14, y - 14, 2, 'nacar', .4); for (let a = 0; a < 10; a += .2) b.p(-14 + Math.cos(a) * (1 + a * .55), y - 20 + Math.sin(a) * (1 + a * .55), reza > .3 ? 'eye' : 'nacar', 1.2);
  for (const d of [-1, 1]) { b.line(-14, y - 12, -14 + d * 3, y - 8 + Math.sin(t * 4 + d), 1, 'stone', .6); b.ell(-14 + d * 3, y - 7 + Math.sin(t * 4 + d), 1.2, 1.4, 'nacar', 1); }
  if (reza) for (let i = 0; i < 8; i++) { const a = t * 3 + i * .8; b.p(-14 + Math.cos(a) * 11, y - 20 + Math.sin(a) * 11, 'eye', 1.6); }
}
function cria(b, t, e, k) { // cão de escamas com três olhos, guelras e barbatana de espinhos; baba o tempo todo
  const corre = e === 'persegue' ? t * 9 : t, pula = e === 'golpe', u = e === 'prepara' ? k : 0, d = u * 4;
  for (const [x, f] of [[-7, 0], [-3, 2], [9, 1], [13, 3]]) { const p = pula ? (x < 0 ? -6 : 6) : Math.sin(corre + f * 1.6) * 3; b.line(x, -10 + d, x + p * .5, -5, 3, 'kraken', f % 2 ? -.8 : -.1); b.line(x + p * .5, -5, x + p, pula ? -3 : 0, 2, 'kraken', f % 2 ? -.9 : -.2); for (const q of [-1, 1]) b.p(x + p + q - 1, pula ? -2 : 0, 'bone', 1.2); }
  b.ell(3, -14 + d, 14, 6, 'kraken', .3); b.ell(-7, -15 + d, 7, 6.5, 'kraken', .4); b.ell(2, -10 + d, 10, 2, 'kraken', 1); // barriga clara
  for (let i = 0; i < 30; i++) { const x = -9 + H(i, 1) * 24, y = -19 + d + H(i, 2) * 7; b.p(x, y, 'kraken', 1.3); b.p(x + 1, y + 1, 'ink', -.2); } // escamas
  for (let i = 0; i < 4; i++) b.line(0 + i * 3, -12 + d, 1 + i * 3, -9 + d, 1, 'kraken', -1); // costelas sob a pele
  for (let i = 0; i < 3; i++) b.line(-5 + i * 1.6, -19 + d, -4 + i * 1.6, -15 + d, 1, 'ink'); // guelras, logo atrás da boca
  for (let i = 0; i < 6; i++) { const x = -8 + i * 4.4; b.line(x, -19 + d, x + 4, -29 + d + Math.abs(i - 2) * 2 - u * 3, 1, 'bone', .6); if (i) b.poly([[x, -20 + d], [x + 4, -28 + d + Math.abs(i - 2) * 2 - u * 3], [x + 4, -20 + d]], 'sangue', -.6); }
  let x = 16, y = -14 + d; for (let i = 0; i < 12; i++) { const nx = x + 1.4, ny = y - .7 + Math.sin(t * 4 + i * .6) * 1.1; b.line(x, y, nx, ny, i < 6 ? 2 : 1, 'kraken', 0); x = nx; y = ny; } b.poly([[x, y], [x + 5, y - 4], [x + 4, y + 3]], 'sangue', -.2);
  const a = pula ? 4 : u * 4; b.poly([[-11, -21 + d], [-25, -16 + d - a], [-24, -13 + d - a], [-11, -13 + d]], 'kraken', .7); b.poly([[-11, -13 + d], [-22, -10 + d + a * .6], [-11, -9 + d]], 'kraken', -.1); b.poly([[-12, -14 + d], [-23, -13 + d - a * .7], [-21, -10 + d + a * .4]], 'sangue', -1);
  for (let i = 0; i < 5; i++) { b.line(-14 - i * 2.4, -14 + d - a * .5 * (i / 5), -14 - i * 2.4, -12 + d - a * .5 * (i / 5), 1, 'bone', 2.2); b.line(-13 - i * 2.2, -10 + d + a * .3 * (i / 5), -13 - i * 2.2, -12 + d + a * .3 * (i / 5), 1, 'bone', 1.8); } // presas
  for (let i = 0; i < 2; i++) { const p = (t * 8 + i * 5) % 8; b.p(-18 + i * 4, -9 + d + p, 'water', 1.4 - p / 8); } // baba
  for (const [X, Y] of [[-13, -19], [-16, -18], [-11, -17]]) { b.ell(X, Y + d, 1.2, 1, 'ink'); b.p(X, Y + d, u > .5 ? 'hot' : 'win', 1.6); }
}
export const bicho = { lampadeiro, caranguejo, afogado, sanguessuga, salgado, ave, devoto, cria };

/** Só os olhos e as ondas, enquanto o afogado espera. */
export function submerso(b, x, y, t) { for (let a = 0; a < 6.28; a += .12) for (const r of [7, 13 + (t * 5) % 8]) if (H(a * 30 | 0, r | 0) > .35) b.p(x + Math.cos(a) * r, y + Math.sin(a) * r * .35, 'water', 1); b.ell(x, y - 1, 5, 2, 'afogado', -.6); if (Math.sin(t * .9 + x) > -.8) { b.p(x - 2, y - 1, 'eye'); b.p(x + 2, y - 1, 'eye'); } }

/** Marca no chão: anel que se fecha antes de cair, depois o estouro. */
export function marca(b, m, M, t) {
  const k = Math.min(1, m.t / M.cai), cor = m.tipo === 'fogo' ? 'fire' : m.tipo === 'sal' ? 'sal' : m.tipo === 'piche' ? 'ember' : 'eye', pos = (m.t - M.cai) / .4;
  if (m.tipo === 'piche') { // o piche voa em arco e espalha uma poça que fumega
    if (!m.caiu) { const x = m.de.x + (m.x - m.de.x) * k, y = m.de.y + (m.y - m.de.y) * k - Math.sin(k * Math.PI) * 34; b.ell(x, y, 3, 2.4, 'ink', .6); b.p(x - 1, y - 1, 'ember', 1.6); b.p(x, y - 1, 'hot'); for (let a = 0; a < 6.28; a += .1) if ((a * 9 + t * 8) % 3 < 2) b.p(m.x + Math.cos(a) * M.raio, m.y + Math.sin(a) * M.raio * .55, 'ember', 1.3); return [x, y, 22, .3]; }
    const u = Math.min(1, pos); b.ell(m.x, m.y, M.raio * (.4 + u * .6), M.raio * .4, 'ink', .3); for (let i = 0; i < 7; i++) b.p(m.x + (H(i, 41) - .5) * M.raio * 1.4 * u, m.y + (H(i, 42) - .5) * M.raio * .6 * u, 'ember', .4 + Math.sin(t * 3 + i) * .4); // brilho quente na poça preta for (let i = 0; i < 5; i++) { const v = (t * .8 + i / 5) % 1; b.p(m.x - 8 + i * 4, m.y - v * 10, 'stone', 2.6 - v * 2); } b.p(m.x, m.y - 1, 'hot');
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
