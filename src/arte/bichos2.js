// Fase 4b: um inimigo novo por bairro e um mini-chefe no meio de cada um, cada qual com sua morte.
// Mesmas regras de bichos.js: pés em (0,0), olhando para a esquerda. e: estado; k: preparo do golpe (ou andamento da morte), de 0 a 1.
import { Buf, H, names } from './pixel.js';

const lim = v => Math.max(0, Math.min(1, v));
const fase = (k, a, b) => lim((k - a) / (b - a));

// Desenha f num rascunho e devolve cada pixel, para a morte poder deslocar, recolorir ou apagar o corpo.
const T = new Buf(180, 110);
function refaz(b, f, cada) {
  T.m.fill(0); T.b.fill(0); T.ox = 90; T.oy = 90; f(T);
  for (let i = 0; i < T.m.length; i++) if (T.m[i]) cada(i % 180 - 90, (i / 180 | 0) - 90, names[T.m[i] - 1], T.b[i], i);
}

// ---------- Rua do porto ----------
/** Arpoador: estivador de oleado que lança um arpão preso a uma corda e puxa de volta. */
function arpoador(b, t, e, k) { // baleeiro de capuz: no buraco do capuz só dois olhos; colar de dentes de baleia e a corda no ombro
  const anda = e === 'persegue' ? Math.sin(t * 6) * 2 : 0, puxa = e === 'prepara' ? k : 0, lanca = e === 'golpe', tonto = e === 'atordoado', s = Math.sin(t * 2);
  b.line(-3, -12, -5 + anda, -2, 3, 'cloth', -.4); b.line(3, -12, 4 - anda, -2, 3, 'cloth', -.8); b.rect(-8 + anda, -2, 5, 2, 'wood', -.3); b.rect(2 - anda, -2, 5, 2, 'wood', -.7);
  b.poly([[-9, -9], [9, -9], [7, -29], [3, -35], [-4, -35], [-8, -27]], 'cloth', (x, y) => .5 - x * .07 + ((Math.round(x * 3 + y) + 99) % 7 === 0 ? -.9 : 0));
  for (const [x, y, w, h] of [[2, -20, 4, 4], [-6, -14, 3, 3]]) { b.rect(x, y, w, h, 'cloth', .2); b.p(x, y, 'bone', .6); b.p(x + w - 1, y + h - 1, 'bone', .4); } // remendos
  for (let i = -8; i < 9; i += 3) b.line(i, -9, i + H(i + 30) * 2 - 1, -6, 1, 'cloth', -.7);
  b.line(-7, -30, 6, -12, 1, 'wood', .8); for (let i = 0; i < 4; i++) { const u = i / 3; b.line(-6 + u * 11, -28 + u * 15, -7 + u * 11, -25 + u * 15, 1, 'stone', 1.6); } // bandoleira de ganchos
  for (let a = 0; a < 6.28; a += .3) b.p(4 + Math.cos(a) * 4.5, -25 + Math.sin(a) * 3, 'wood', 1.4 + Math.sin(a * 3) * .5); // a corda no ombro
  const hy = -40 + s * .4 + (tonto ? 2 : 0);
  b.poly([[-8, hy + 6], [-8, hy - 3], [-1, hy - 8], [7, hy - 3], [7, hy + 6]], 'cloth', x => 1 - x * .08); b.line(-1, hy - 8, 6, hy + 5, 1, 'cloth', -.6); // costura do capuz
  b.ell(-3, hy + 1, 3.8, 3.8, 'ink');
  if (!tonto) { b.p(-5, hy, 'eye', 2); b.p(-2, hy, 'eye', 2); b.p(-5, hy + 1, 'eye', -.5); } else { b.p(-5, hy, 'bone', 1); b.p(-2, hy + 1, 'bone', 1); }
  for (let i = 0; i < 5; i++) { const x = -6 + i * 2.4; b.line(x, hy + 6, x - .5, hy + 9 - Math.abs(i - 2) * .6, 1, 'bone', 1.6); } // colar de dentes
  const mx = lanca ? -14 : 1 + puxa * 6, my = -27 - puxa * 3;
  b.line(5, -29, 9, -18, 3, 'cloth', -.3); b.line(-5, -29, mx, my, 3, 'cloth', .5); b.ell(mx, my, 1.8, 1.8, 'flesh', .5); b.p(mx - 1, my, 'flesh', -.6);
  const ponta = (x0, y, br) => { b.poly([[x0, y], [x0 + 7, y - 4], [x0 + 5, y], [x0 + 7, y + 3]], 'bronze', br); b.p(x0 + 6, y - 3, 'stone', 2); b.line(x0 + 3, y - 2, x0 + 5, y - 5, 1, 'stone', 1.4); };
  if (lanca) { const x0 = -64; b.line(mx, my, x0 + 6, my - 1, 1, 'wood', 1.4); b.line(x0 + 4, my - 1, x0 + 16, my - 1, 1, 'wood', 1.8); ponta(x0, my - 1, 2); }
  else { const x0 = mx - 20 + puxa * 8; b.line(x0 + 4, my - 1, x0 + 32, my - 1, 1, 'wood', 1.6); for (const x of [x0 + 12, x0 + 22]) b.p(x, my - 1, 'rust', 1.6); ponta(x0, my - 1, puxa > .5 ? 2.6 : 1.8); if (puxa > .6) b.p(x0 - 1, my - 1, 'hot'); }
}

/** O Peixeiro: gordo de avental manchado, cabeça de peixe e um cutelo. */
function peixeiro(b, t, e, k) {
  const s = Math.sin(t * 1.6), anda = e === 'persegue' ? Math.sin(t * 5) * 2.5 : 0, ergue = e === 'prepara' ? k : 0, golpe = e === 'golpe', tonto = e === 'atordoado';
  b.line(-7, -16, -8 + anda, 0, 6, 'oil', -.3); b.line(7, -16, 8 - anda, 0, 6, 'oil', -.6); b.rect(-12 + anda, -2, 8, 2, 'ink'); b.rect(4 - anda, -2, 8, 2, 'ink');
  b.line(12, -42, 18, -24, 5, 'flesh', -.2); b.ell(18, -23, 3, 3, 'flesh', 0);
  b.ell(0, -32, 17, 19, 'flesh', .9);
  b.poly([[-13, -44], [11, -44], [15, -13], [-16, -13]], 'cloth', (x, y) => 1.2 - x * .03 + (H(x | 0, y | 0, 4) > .88 ? -1.2 : 0));
  for (let i = 0; i < 16; i++) b.ell(-12 + H(i, 1) * 24, -40 + H(i, 2) * 25, 1 + H(i, 3) * 2.2, 1 + H(i, 4) * 1.6, 'sangue', .6);
  b.line(-13, -44, -6, -50, 1, 'cloth', .4); b.line(11, -44, 4, -50, 1, 'cloth', .4);
  const hy = -55 + s * .6 + (tonto ? 3 : 0);
  b.ell(-2, hy, 11, 9, 'afogado', 1.2); for (let i = 0; i < 12; i++) b.p(-8 + H(i, 5) * 14, hy - 5 + H(i, 6) * 10, 'afogado', .2);
  b.poly([[5, hy - 8], [13, hy - 14], [11, hy - 3]], 'afogado', 0);
  b.ell(-8, hy - 3, 3.2, 3.2, 'bone', 2); b.ell(-8, hy - 3, 1.6, 1.6, 'ink'); if (!tonto) b.p(-9, hy - 4, 'eye');
  b.poly([[-13, hy + 1], [-5, hy + 3], [-13, hy + 7]], 'ink'); for (const q of [-12, -10, -8]) b.p(q, hy + 3, 'bone', 2.4);
  for (let i = 0; i < 3; i++) b.line(-1 + i * 2, hy + 4, -1 + i * 2, hy + 7, 1, 'oil', .4); // guelras
  const hx = golpe ? -28 : tonto ? -20 : -19 + ergue * 5, hy2 = golpe ? -16 : tonto ? -20 : -30 - ergue * 36;
  b.line(-12, -44, hx, hy2, 5, 'flesh', .7); b.ell(hx, hy2, 3, 3, 'flesh', .9);
  const [dx, dy] = golpe ? [-.89, .45] : tonto ? [-.2, .98] : [-.2 + ergue * .2, -.98], nx = -dy, ny = dx, p = (a, c) => [hx + dx * a + nx * c, hy2 + dy * a + ny * c];
  b.line(hx, hy2, ...p(5, 0), 2, 'wood', .8);
  b.poly([p(5, -2), p(20, -2), p(20, 9), p(5, 7)], 'stone', 2); b.line(...p(5, 8), ...p(20, 9), 1, 'bone', 3); b.p(...p(8, 1), 'ink');
  if (golpe) for (let i = 0; i < 5; i++) b.p(hx - 22 - i * 3, hy2 + 4 + i * 2, 'bone', 3 - i * .5);
}
/** A morte do Peixeiro: tomba e o corpo se desfaz num cardume que se debate e foge para o mar; fica o cutelo cravado. */
function peixeiroMorre(b, t, k) {
  const a = fase(k, 0, .3), c = fase(k, .3, .75), d = fase(k, .75, 1);
  refaz(b, z => peixeiro(z, t, 'atordoado', 0), (x, y, m, br, i) => {
    const h = H(i, 7);
    if (c > h) return; // esse pedaço já virou peixe
    const cai = a * a * Math.max(0, -y) * .45; b.p(x + a * (-y) * .35 * a, y + cai, m, br - a * .6);
  });
  for (let i = 0; i < 14; i++) { // o cardume
    const nasce = i / 14 * .9; if (c < nasce || d > 1 - (i % 4) * .05) continue;
    const u = c - nasce + d, dir = i % 2 ? 1 : -1, x = (H(i, 8) - .5) * 26 + dir * u * 60, y = -2 - Math.abs(Math.sin(t * 14 + i)) * 5 * (1 - d), vira = Math.sin(t * 18 + i) > 0 ? 1 : -1;
    b.ell(x, y - 2, 4, 1.6, 'afogado', 1.4); b.p(x - 3 * vira, y - 2, 'ink'); b.poly([[x + 3 * vira, y - 2], [x + 6 * vira, y - 4], [x + 6 * vira, y]], 'afogado', .6);
  }
  if (k > .4) cutelo(b, fase(k, .4, .55));
}
/** O cutelo, cravado no chão: a peça que fica. */
function cutelo(b, a = 1) {
  const y = -14 + (1 - a) * -30; b.poly([[2, y], [12, y], [12, y + 14], [3, y + 12]], 'stone', 2.2); b.line(3, y + 12, 12, y + 14, 1, 'bone', 3); b.line(7, y, 7, y - 8, 2, 'wood', 1.2); b.p(5, y + 3, 'ink');
  b.ell(7, 0, 7, 1.5, 'ink');
}

// ---------- Doca seca ----------
/** Calafate: curvado, com um balde de piche fervendo; joga o piche em arco. */
function calafate(b, t, e, k) { // calafate da doca: avental duro de piche, metade do rosto queimada, balde fervendo
  const anda = e === 'persegue' ? Math.sin(t * 7) * 2 : 0, puxa = e === 'prepara' ? k : 0, joga = e === 'golpe', tonto = e === 'atordoado';
  b.line(-3, -10, -6 + anda, -1, 3, 'cloth', -.8); b.line(3, -10, 5 - anda, -1, 3, 'cloth', -1); b.rect(-9 + anda, -1, 5, 1, 'ink'); b.rect(4 - anda, -1, 5, 1, 'ink');
  b.poly([[-8, -8], [8, -8], [9, -22], [2, -30], [-7, -26]], 'cloth', (x, y) => -.1 - x * .05 + (H(x | 0, y | 0, 9) > .8 ? -.9 : 0));
  b.poly([[-7, -6], [5, -6], [4, -24], [-5, -24]], 'ink', (x, y) => Math.sin(x * 1.3 + y * .4) > .8 ? 1.4 : .2); // o avental de piche, brilhante
  for (let i = 0; i < 4; i++) { const p = (t * 6 + i * 3) % 7; b.line(-5 + i * 3, -6, -5 + i * 3, -5 + p * .6, 1, 'ink', .6); } // escorre
  const hy = -31 + Math.sin(t * 2) * .5 + (tonto ? 2 : 0);
  b.ell(-5, hy, 4.5, 4.8, 'flesh', .3); b.ell(-3, hy + 1, 3, 3.4, 'sangue', -.6); for (let i = 0; i < 5; i++) b.p(-4 + H(i, 3) * 4, hy - 1 + H(i, 4) * 4, 'ember', -.2); // a queimadura
  b.poly([[-11, hy - 2], [1, hy - 4], [0, hy - 7], [-8, hy - 7]], 'rust', .3); b.line(1, hy - 4, 4, hy - 1, 1, 'rust', -.2); // lenço
  b.ell(-8, hy, 1.2, 1.2, 'ink'); b.p(-8, hy, tonto ? 'ink' : 'eye', 1.6); b.p(-4, hy, 'nacar', 1); // um olho bom, outro branco
  b.line(-9, hy + 3, -6, hy + 3, 1, 'ink'); b.p(-8, hy + 3, 'bone', 1.4);
  const bx = joga ? -16 : 8 + puxa * 4, by = joga ? -30 : -14 - puxa * 14;
  b.line(-2, -24, bx, by - 4, 3, 'cloth', .2); b.line(bx - 1, by - 6, bx - 6, by - 10, 1, 'wood', .8); // e a concha de mexer
  b.poly([[bx - 5, by - 6], [bx + 5, by - 6], [bx + 4, by + 3], [bx - 4, by + 3]], 'rust', x => .9 - (x - bx) * .12); b.line(bx - 5, by - 6, bx + 5, by - 6, 1, 'rust', 1.8); for (const y of [by - 3, by + 1]) b.line(bx - 4, y, bx + 4, y, 1, 'rust', -.6);
  for (let i = 0; i < 4; i++) b.line(bx - 4 + i * 2.5, by - 6, bx - 4 + i * 2.5, by - 4 + H(i, 5) * 3, 1, 'ink', .4);
  b.ell(bx, by - 6, 4, 1.3, 'ink', joga ? 0 : .8); if (!joga) b.p(bx - 1, by - 6, 'ember', 1.2); if (!joga) { for (let i = 0; i < 2; i++) { const u = (t * 2 + i * .5) % 1; b.ell(bx - 1 + i * 2, by - 6.5, .8 + u, .6 + u * .5, 'ink', 1.6 - u); } for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; b.p(bx - 2 + i * 2 + Math.sin(u * 7) * 1.5, by - 8 - u * 12, 'stone', 2.6 - u * 2); } }
  if (puxa > .5) b.p(bx, by - 7, 'hot');
  if (joga) for (let i = 0; i < 12; i++) { const u = i / 11, x = bx - 6 - u * 46, y = by - 6 - Math.sin(u * 3.1) * 16 + u * 32; b.ell(x, y, 2 - u * .6, 1.6, 'ink', .8); if (i % 3 === 0) b.p(x, y - 1, 'ember', 1.8); }
}

/** O Contramestre: alto, casaco de oficial podre, barba de algas e uma âncora na corrente. */
function contramestre(b, t, e, k) {
  const s = Math.sin(t * 1.4), anda = e === 'persegue' ? Math.sin(t * 4.5) * 3 : 0, gira = e === 'prepara' ? k : 0, golpe = e === 'golpe', tonto = e === 'atordoado';
  b.line(-5, -24, -7 + anda, 0, 4, 'contra', -.8); b.line(5, -24, 6 - anda, 0, 4, 'contra', -1); b.rect(-10 + anda, -2, 6, 2, 'ink'); b.rect(4 - anda, -2, 6, 2, 'ink');
  b.poly([[-12, -20], [12, -20], [10, -52], [5, -58], [-6, -58], [-11, -50]], 'contra', (x, y) => .3 - x * .06 + ((Math.round(x * 2 - y * .3) + 99) % 8 === 0 ? -.9 : 0));
  for (let i = -11; i < 12; i += 3) b.line(i, -20, i + H(i, 13) * 3 - 1.5, -14 - H(i, 14) * 4, 1, 'contra', -.8); // a barra em farrapos
  for (const y of [-48, -40, -32]) b.p(-2, y, 'bronze', 2.2); b.line(-11, -50, 10, -50, 1, 'bronze', 1); // botões e dragona
  b.rect(-13, -58, 5, 2, 'bronze', 1.6); b.rect(8, -58, 5, 2, 'bronze', 1.4);
  const hy = -64 + s * .5 + (tonto ? 3 : 0);
  b.ell(-2, hy, 6, 6.5, 'afogado', .4); b.p(-5, hy - 1, tonto ? 'ink' : 'eye'); b.p(-1, hy - 1, tonto ? 'ink' : 'eye');
  for (let i = 0; i < 8; i++) b.line(-7 + i * 1.6, hy + 3, -8 + i * 1.7 + Math.sin(t * 2 + i) * 1.5, hy + 10 + H(i, 15) * 6, 1, i % 2 ? 'kraken' : 'mar', .8);
  b.poly([[-10, hy - 4], [8, hy - 4], [5, hy - 10], [-7, hy - 10]], 'contra', -.4); b.rect(-12, hy - 5, 22, 2, 'contra', .3); b.p(-2, hy - 8, 'bronze', 2);
  b.line(10, -52, 14, -32, 4, 'contra', -.4);
  // a âncora: gira por cima da cabeça no preparo e cai à frente no golpe
  const ang = golpe ? Math.PI * .92 : tonto ? Math.PI * .55 : -Math.PI / 2 - gira * Math.PI * 4, R = golpe ? 34 : 22 + gira * 6;
  const hx = -12, hyM = -48, ax = golpe ? -40 : hx + Math.cos(ang) * R, ay = golpe ? -4 : tonto ? -6 : hyM - 12 + Math.sin(ang) * R * .7 - (gira ? 6 : 0);
  b.line(-8, -52, hx, hyM, 4, 'contra', .3); b.ell(hx, hyM, 2, 2, 'afogado', .6);
  for (let i = 0; i <= 10; i++) { const u = i / 10, x = hx + (ax - hx) * u, y = hyM + (ay - hyM) * u + (gira ? 0 : Math.sin(u * 3.1) * 6); b.ell(x, y, 1.3, 1, 'rust', i % 2 ? 1 : 1.8); }
  ancora(b, ax, ay, golpe ? 0 : ang + Math.PI / 2);
  if (golpe) for (let i = 0; i < 8; i++) b.p(ax + (H(i, 16) - .5) * 20, ay - H(i, 17) * 8, 'wood', 1.6);
}
function ancora(b, x, y, g = 0) {
  const c = Math.cos(g), sn = Math.sin(g), p = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
  b.line(...p(0, -10), ...p(0, 4), 2, 'rust', 1.4); b.line(...p(-4, -7), ...p(4, -7), 1, 'rust', 1.2);
  for (const s of [-1, 1]) { b.line(...p(0, 4), ...p(s * 6, 1), 2, 'rust', 1.2); b.poly([p(s * 6, 1), p(s * 8, -2), p(s * 5, -1)], 'rust', 1.8); }
  b.ell(...p(0, -11), 1.6, 1.6, 'rust', .6);
}
/** A morte do Contramestre: a corrente se enrola nele e a âncora o puxa tábua abaixo, para o fundo da doca; fica o apito. */
function contramestreMorre(b, t, k) {
  const a = fase(k, 0, .3), c = fase(k, .3, .9), fundo = c * c * 80;
  b.ell(0, 0, 16 + a * 6, 3, 'ink'); if (c > 0) for (let i = 0; i < 10; i++) { const r = 14 + ((t * 20 + i * 5) % 12); b.p(Math.cos(i) * r, Math.sin(i) * r * .2, 'mar', 2.2 - c); }
  refaz(b, z => contramestre(z, t, 'atordoado', 0), (x, y, m, br) => { const ny = y + fundo; if (ny < -1) b.p(x + Math.sin(t * 30) * a * (1 - c), ny, m, br); });
  for (let v = 0; v < a * 7; v++) { const y = -18 - v * 6 + fundo; if (y < -1) for (let x = -12; x <= 12; x += 2) b.p(x, y + (x % 4 ? 0 : 1), 'rust', 1.6); } // voltas da corrente
  if (c < .5) ancora(b, -6, -2 + c * 20, 0);
  if (k > .9) apito(b, fase(k, .9, 1));
}
/** O apito de contramestre, no chão. */
function apito(b, a = 1) { const y = -2 - (1 - a) * 6; b.ell(0, y, 4, 2, 'bronze', 2); b.rect(3, y - 1, 5, 2, 'bronze', 1.6); b.ell(-1, y, 1.3, 1, 'ink'); for (let i = 0; i < 6; i++) b.p(-6 - i, y - 3 + Math.sin(i) * 1.5, 'rust', 1); }

// ---------- Aqueduto ----------
/** Enguia do cano: mora nos ralos; sobe, morde e afunda de novo. */
function enguia(b, t, e, k) { // enguia do cano: barriga pálida, linha de pontos que brilham, olho morto e boca de agulhas
  const sobe = e === 'parado' ? 0 : e === 'prepara' ? .35 + k * .65 : e === 'volta' || e === 'atordoado' ? .5 : 1, morde = e === 'golpe';
  b.ell(0, 0, 9, 3, 'ink'); b.ell(0, 0, 9, 3, 'rust', -.2); b.ell(0, 0, 7.5, 2.2, 'ink'); for (let x = -7; x <= 7; x += 2.5) b.line(x, -2, x, 2, 1, 'rust', .7); // o ralo
  if (sobe === 0) { b.p(-3, -1, 'eye', 1.6); b.p(1, -1, 'eye', 1.6); for (let i = 0; i < 2; i++) { const u = (t * 1.5 + i * .5) % 1; b.p(-1 + i * 2, -1 - u * 4, 'water', 2 - u * 2); } return; }
  const h = sobe * 30; let px = 0, py = 0;
  for (let i = 0; i <= 16; i++) { const u = i / 16, x = Math.sin(t * 5 + u * 5) * 4 * (1 - u * .5) - (morde ? u * u * 16 : 0), y = -u * h, r = 3.6 - u * .9;
    b.ell(x, y, r, 2.4, 'kraken', .3 + (i % 2) * .3); b.p(x + r - 1, y, 'nacar', .8); b.p(x - r + 1, y, 'kraken', -.6); if (i % 2 === 0 && i > 2) b.p(x - 1, y, 'win', 1.2 + Math.sin(t * 3 + i) * .6); px = x; py = y; }
  b.poly([[px + 2, py + 3], [px + 6, py + 6], [px + 3, py + 8]], 'kraken', -.4); // barbatana
  b.ell(px - 2, py - 1, 4.8, 3.6, 'kraken', .9); b.ell(px - 1, py + 1.5, 3.2, 1.2, 'kraken', 1.6);
  for (let i = 0; i < 3; i++) b.line(px + 1 + i, py - 2, px + 1 + i, py + 1, 1, 'ink'); // guelras
  b.ell(px - 4, py - 2, 1.3, 1.2, 'nacar', .6); b.p(px - 4, py - 2, e === 'atordoado' ? 'ink' : 'eye', e === 'atordoado' ? 0 : -.6);
  const ab = morde ? 4.5 : e === 'prepara' ? k * 3.5 : 1; b.poly([[px - 7, py], [px - 1, py + 1], [px - 7, py + 1 + ab]], 'ink'); b.p(px - 5, py + 1 + ab * .5, 'sangue', -.5);
  if (ab > 1.5) for (let i = 0; i < 4; i++) { b.line(px - 6 + i * 1.3, py, px - 6 + i * 1.3, py + 1.5, 1, 'bone', 2.2); b.line(px - 6 + i * 1.3, py + ab, px - 6 + i * 1.3, py + ab - 1, 1, 'bone', 1.8); } // boca fechada não mostra os dentes
  for (let i = 0; i < 4; i++) { const u = (t * 2 + i / 4) % 1; b.p(-6 + i * 4, -u * 6, 'water', 3 - u * 2); }
}

/** A Lavadeira: alta e curvada, cabelo molhado sobre o rosto, braços longos que torcem um lençol. */
function lavadeira(b, t, e, k) {
  const s = Math.sin(t * 1.2), anda = e === 'persegue' ? Math.sin(t * 3.5) * 2 : 0, torce = e === 'prepara' ? k : 0, golpe = e === 'golpe', tonto = e === 'atordoado';
  b.poly([[-12 + anda, 0], [12 - anda, 0], [8, -34], [3, -50], [-5, -50], [-9, -34]], 'cloth', (x, y) => -.3 - x * .05 + ((Math.round(x * 1.5 + y * .1) + 99) % 5 === 0 ? -.7 : 0) + (y > -6 ? -.6 : 0));
  for (let i = -11; i < 12; i += 2) b.line(i, -1, i + Math.sin(t * 3 + i) * .7, 2, 1, 'water', 1.4); // a barra pinga
  const hy = -55 + s * .6 + (tonto ? 4 : 0), hx = -5;
  b.ell(hx, hy, 6, 6.5, 'afogado', .3); b.p(hx - 3, hy + 1, 'eye');
  for (let i = 0; i < 12; i++) { const x = hx - 6 + i * 1.1; b.line(x, hy - 6, x - 1 + Math.sin(t * 1.5 + i) * .8, hy + 10 + H(i, 21) * 14, 1, 'ink', .4 + (i % 3) * .3); } // o cabelo cobre o rosto
  // braços longos e o lençol torcido entre as mãos; no golpe, o lençol estala à frente
  const m1 = golpe ? [-36, -26] : [-16 - torce * 4, -28 - torce * 10], m2 = golpe ? [-18, -30] : [-4 + torce * 2, -24 - torce * 6];
  b.line(-6, -46, m1[0], m1[1], 2, 'afogado', .4); b.line(3, -46, m2[0], m2[1], 2, 'afogado', 0);
  for (const [x, y] of [m1, m2]) for (let i = 0; i < 4; i++) b.line(x, y, x - 2 + i, y + 3, 1, 'afogado', .6);
  if (golpe) { for (let i = 0; i < 24; i++) { const u = i / 23, x = m1[0] - u * 26, y = m1[1] + Math.sin(u * 8 - t * 30) * 4 * u; b.rect(x, y - 1, 2, 3, 'cloth', 1.8 - u); } for (let i = 0; i < 6; i++) b.p(m1[0] - 26 - i * 2, m1[1] + (H(i, 22) - .5) * 10, 'water', 3); }
  else { const n = 10; for (let i = 0; i <= n; i++) { const u = i / n, x = m1[0] + (m2[0] - m1[0]) * u, y = m1[1] + (m2[1] - m1[1]) * u + Math.sin(u * 3.1) * 7; b.ell(x, y, 2, 2.4, 'cloth', 1.6 - (i + Math.floor(t * 6 * (1 + torce * 3))) % 2 * .8); } if (torce > .3) for (let i = 0; i < 4; i++) b.p(m1[0] + 5 + i * 3, m1[1] + 6 + ((t * 30 + i * 5) % 20), 'water', 3); }
}
/** A morte da Lavadeira: ela se torce como o lençol, vira água e escorre pelo ralo; fica o lençol. */
function lavadeiraMorre(b, t, k) {
  const a = fase(k, 0, .35), c = fase(k, .3, .85), ralo = fase(k, .6, 1);
  b.ell(0, 0, 8, 2.5, 'ink'); for (let x = -7; x <= 7; x += 3) b.p(x, 0, 'rust', .8);
  refaz(b, z => lavadeira(z, t, 'atordoado', 0), (x, y, m, br, i) => {
    const tor = a * (y / -60) * 9 * Math.sin(y * .25 + t * 4); const h = H(i, 23), vira = c > h * .8;
    if (!vira) { b.p(x + tor, y, m, br); return; }
    const u = lim((c - h * .8) * 3), ny = y + u * u * (-y), nx = (x + tor) * (1 - u * .8); if (ny < -.5) b.p(nx, ny, 'water', 2.6);
  });
  const poça = c * (1 - ralo); if (poça > 0) b.ell(0, -1, 4 + poça * 18, 1 + poça * 3, 'water', 2.2);
  if (ralo > 0) for (let i = 0; i < 8; i++) { const g = t * 6 + i * .8, r = (1 - ralo) * 16 + 2; b.p(Math.cos(g) * r, -1 + Math.sin(g) * r * .2, 'water', 3); }
  if (k > .7) lencol(b, fase(k, .7, .95));
}
/** O lençol torcido, no chão: a peça que fica. */
function lencol(b, a = 1) { for (let i = 0; i <= 9; i++) { const u = i / 9, x = -14 + u * 24, y = -2 - Math.sin(u * 6) * 1.5 - (1 - a) * 4; b.ell(x, y, 2.3, 1.6, 'cloth', 2 - (i % 2) * .7); } b.p(10, -3, 'water', 3); }

// ---------- Estrada do sal ----------
/** Espantalho de sal: cruz de madeira, trapos e cabeça de saco; pula e atira punhados de sal. */
function espantalho(b, t, e, k) { // espantalho de sal: cruz de madeira, trapos, chapéu torto e cabeça de saco costurada, com brasa nos furos
  const pula = e === 'persegue' ? Math.abs(Math.sin(t * 5)) * 5 : 0, ergue = e === 'prepara' ? k : 0, joga = e === 'golpe', tonto = e === 'atordoado', y0 = -pula, br = tonto ? 'ink' : ergue > .5 ? 'hot' : 'ember';
  b.line(0, y0, 0, y0 - 40, 3, 'wood', .4); b.line(0, y0, 0, y0 - 40, 1, 'wood', -.6); for (const y of [-14, -26]) b.p(1, y0 + y, 'stone', 1.6); // estaca com pregos
  b.poly([[-7, y0 - 10], [7, y0 - 10], [6, y0 - 30], [-6, y0 - 30]], 'cloth', (x, y) => .2 - x * .05 + (H(x | 0, y | 0, 24) > .75 ? -1 : 0)); b.rect(-3, y0 - 24, 4, 5, 'mud', .4); b.p(-3, y0 - 24, 'bone', 1); // remendo
  b.line(-7, y0 - 16, 7, y0 - 15, 1, 'wood', 1); // cinto de corda
  for (let i = -6; i < 7; i += 2) b.line(i, y0 - 10, i + H(i, 25) * 2 - 1 + Math.sin(t * 4 + i) * .8, y0 - 3 - H(i, 26) * 4, 1, 'cloth', -.5);
  for (let i = 0; i < 4; i++) b.line(-5 + i * 3, y0 - 10, -6 + i * 3.4, y0 - 6, 1, 'mud', 1.4); // palha escapando
  const ba = joga ? -.8 : ergue * -1.2, l1 = [-16, y0 - 28 + ba * 10], l2 = [16, y0 - 28 - ba * 4];
  b.line(-2, y0 - 28, ...l1, 2, 'wood', 1); b.line(2, y0 - 28, ...l2, 2, 'wood', .6);
  for (const [x, y] of [l1, l2]) for (let i = 0; i < 5; i++) b.line(x, y, x + (i - 2) * 1.5, y + 4 + H(i, x | 0) * 4, 1, 'mud', 1.5 - i * .1); // palha
  for (const [x, y] of [l1, l2]) b.line(x * .6, y - 1, x * .6 + 1, y + 6 + Math.sin(t * 3 + x) * 1.5, 2, 'cloth', -.4); // trapos nas mangas
  const hy = y0 - 37 + (tonto ? 3 : 0);
  b.ell(-1, hy, 6.5, 6.5, 'mud', .7); for (let i = 0; i < 6; i++) b.p(-5 + H(i, 31) * 8, hy - 4 + H(i, 32) * 8, 'mud', -.4); // saco de estopa
  for (const [x, y] of [[-4, hy - 1], [1, hy - 1]]) { b.ell(x, y, 1.6, 1.6, 'ink'); b.p(x, y, br, 2); b.line(x - 2, y - 2, x + 2, y + 2, 1, 'bone', -.2); } // olhos de furo, costurados em X
  for (let x = -6; x <= 4; x += 2) { b.p(x, hy + 4 - (Math.abs(x + 1) < 3 ? 1 : 0), 'ink'); b.p(x, hy + 3, 'bone', .4); } // sorriso costurado
  b.line(-1, hy + 6, -1, hy + 8, 1, 'wood', .6);
  b.poly([[-10, hy - 4], [8, hy - 6], [5, hy - 8], [-7, hy - 7]], 'cloth', -.3); b.poly([[-5, hy - 7], [3, hy - 8], [1, hy - 14], [-4, hy - 13]], 'cloth', .1); b.line(-5, hy - 8, 3, hy - 9, 1, 'rust', .4); // chapéu torto
  if (ergue > 0) for (let i = 0; i < 6; i++) b.p(l1[0] + (H(i, 27) - .5) * 4, l1[1] - 2 - H(i, 28) * 3, 'sal', 2.6);
  if (joga) for (let i = 0; i < 26; i++) { const u = H(i, 29), x = l1[0] - 4 - u * 40, y = l1[1] + (H(i, 30) - .5) * 12 * u; b.p(x, y, 'sal', 3 - u); }
}

/** O Moleiro: corcunda e enorme, com uma mó de pedra amarrada às costas. */
function moleiro(b, t, e, k) {
  const s = Math.sin(t * 1.3), anda = e === 'persegue' ? Math.sin(t * 4) * 3 : 0, ergue = e === 'prepara' ? k : 0, golpe = e === 'golpe', tonto = e === 'atordoado';
  b.line(-6, -18, -8 + anda, 0, 6, 'mud', -.5); b.line(6, -18, 7 - anda, 0, 6, 'mud', -.7); b.rect(-12 + anda, -2, 8, 2, 'ink'); b.rect(3 - anda, -2, 8, 2, 'ink');
  // a mó nas costas
  const mx = 12, my = -44;
  b.ell(mx, my, 15, 15, 'stone', 1.2); for (const r of [6, 10]) for (let a = 0; a < 6.28; a += .15) b.p(mx + Math.cos(a) * r, my + Math.sin(a) * r, 'stone', .2); b.ell(mx, my, 3, 3, 'ink');
  for (let i = 0; i < 6; i++) { const g = i * 1.05; b.line(mx + Math.cos(g) * 4, my + Math.sin(g) * 4, mx + Math.cos(g) * 13, my + Math.sin(g) * 13, 1, 'stone', -.2); }
  b.line(-6, -54, mx + 6, my + 12, 2, 'wood', 1); b.line(-8, -36, mx + 2, my - 14, 2, 'wood', .8); // as cordas
  b.poly([[-15, -16], [10, -16], [12, -40], [2, -56], [-10, -54], [-16, -38]], 'sal', (x, y) => .2 - x * .05 + (H(x | 0, y | 0, 31) > .9 ? -.9 : 0));
  for (let i = 0; i < 18; i++) b.p(-14 + H(i, 32) * 24, -50 + H(i, 33) * 34, 'bone', 2); // farinha e sal no avental
  const hy = -50 + s * .5 + (tonto ? 3 : 0), hx = -14;
  b.ell(hx, hy, 6.5, 6, 'flesh', .2); b.poly([[hx - 7, hy - 3], [hx + 5, hy - 5], [hx + 2, hy - 10], [hx - 5, hy - 9]], 'sal', 1); // gorro
  b.p(hx - 3, hy, tonto ? 'ink' : 'eye'); b.p(hx - 6, hy + 3, 'ink'); for (let i = 0; i < 5; i++) b.line(hx - 6 + i * 2, hy + 3, hx - 7 + i * 2, hy + 8 + H(i, 34) * 3, 1, 'bone', 1.4); // barba branca de sal
  // os braços: no preparo erguem um pilão; no golpe, batem no chão
  const p1 = golpe ? [-34, -6] : [-22 - ergue * 4, -30 - ergue * 34];
  b.line(-10, -44, p1[0], p1[1], 5, 'flesh', .4); b.line(-4, -44, p1[0] + 5, p1[1] + 2, 5, 'flesh', 0);
  const [dx, dy] = golpe ? [0, 1] : [0, -1]; b.line(p1[0], p1[1] - dy * 4, p1[0] + dx * 18, p1[1] + dy * 16, 3, 'wood', .8); b.ell(p1[0], p1[1] + dy * 18, 5, 4, 'stone', 1.4);
  if (golpe) for (let i = 0; i < 16; i++) { const g = H(i, 35) * 3.1, r = 6 + H(i, 36) * 18; b.p(p1[0] + Math.cos(g) * r * (i % 2 ? 1 : -1), -2 - Math.sin(g) * r * .5, 'sal', 2.8); }
}
/** A morte do Moleiro: a mó se solta e rola por cima dele; o corpo vira sal e o vento leva; fica a mó partida. */
function moleiroMorre(b, t, k) {
  const a = fase(k, 0, .3), c = fase(k, .25, .9);
  refaz(b, z => moleiro(z, t, 'atordoado', 0), (x, y, m, br, i) => {
    if (m === 'stone' && x > -2 && y < -26) return; // a mó já saiu
    const h = H(i, 37), vai = c > (y + 60) / 70 * .7 + h * .3; // de cima para baixo
    if (!vai) { b.p(x, y + a * a * 6, c > h * .5 ? 'sal' : m, br); return; }
    const u = lim((c - h * .3) * 2), nx = x - u * 70 - Math.sin(t * 3 + i) * 3 * u, ny = y + u * (-y) * .7 - u * 10; if (u < .95) b.p(nx, ny, 'sal', 3 - u * 2);
  });
  const r = fase(k, .05, .55), rx = 12 - r * 26, ry = -44 + r * r * 30; // a mó rola por cima e para, partida
  if (k < .55) { b.ell(rx, ry, 15, 15, 'stone', .8); b.ell(rx, ry, 3, 3, 'ink'); const g = r * 8; b.line(rx + Math.cos(g) * 4, ry + Math.sin(g) * 4, rx + Math.cos(g) * 13, ry + Math.sin(g) * 13, 1, 'stone', -.4); }
  else moPartida(b);
}
/** A mó partida, no chão: a peça que fica. */
function moPartida(b) { b.poly([[-26, 0], [-20, -12], [-12, -15], [-10, 0]], 'stone', 1); b.poly([[-8, 0], [-8, -14], [0, -12], [4, 0]], 'stone', .6); b.ell(-9, -6, 2, 2, 'ink'); for (let i = 0; i < 5; i++) b.p(-24 + i * 6, -1, 'sal', 2.6); }

// ---------- Fundo do mar ----------
/** Pescador abissal: peixe que anda, com uma isca acesa na testa; a luz chama e a boca morde. */
function abissal(b, t, e, k) { // pescador abissal: peixe de pernas humanas, pele cheia de pontos de luz, dentes de vidro e a isca acesa
  const anda = e === 'persegue' ? Math.sin(t * 6) * 2 : 0, abre = e === 'prepara' ? k : e === 'golpe' ? 1 : .15, tonto = e === 'atordoado';
  b.line(-3, -9, -5 + anda, -1, 3, 'afogado', -.3); b.line(5, -9, 6 - anda, -1, 3, 'afogado', -.7); b.rect(-8 + anda, -1, 4, 1, 'afogado', 0); b.rect(5 - anda, -1, 4, 1, 'afogado', -.4); // pernas de gente
  b.ell(2, -18, 13, 11, 'abismo', .9); b.ell(1, -13, 10, 5, 'abismo', 1.6); // corpo e papo
  for (let i = 0; i < 22; i++) { const x = -6 + H(i, 7) * 18, y = -27 + H(i, 8) * 16; b.p(x, y, 'abismo', -.4); if (i % 4 === 0) b.p(x + 1, y, 'win', 1 + Math.sin(t * 2 + i) * .8); } // pele e pontos de luz
  for (let i = 0; i < 5; i++) b.line(13, -22 + i * 2, 21 - Math.abs(i - 2), -30 + i * 4, 1, 'abismo', .5 - i * .1); b.poly([[13, -22], [22, -30], [20, -14]], 'abismo', -.4); // cauda com raios
  b.poly([[4, -29], [10, -35], [12, -26]], 'abismo', .2); for (let i = 0; i < 3; i++) b.line(5 + i * 2, -29, 8 + i * 1.5, -34 + i, 1, 'bone', .2); // barbatana de espinhos
  b.poly([[3, -14], [9, -10], [4, -9]], 'abismo', -.2); // nadadeira
  const by = -16, ab = 2 + abre * 9;
  b.poly([[-13, by - ab * .5], [0, by - 2], [0, by + 2], [-13, by + ab * .5]], 'ink'); b.ell(-6, by, 4, ab * .3, 'sangue', -1.2);
  for (let i = 0; i < 6; i++) { const L = 2.5 + H(i, 3) * 2.5; b.line(-12 + i * 2.1, by - ab * .5 + i * .2, -11.5 + i * 2.1, by - ab * .5 + L, 1, 'nacar', 2.8); b.line(-12 + i * 2.1, by + ab * .5, -11.5 + i * 2.1, by + ab * .5 - L * .8, 1, 'nacar', 2.4); } // dentes de vidro
  b.ell(-4, -24, 2, 2, 'nacar', 1.2); b.p(-4, -24, tonto ? 'ink' : 'eye', 1); b.p(-5, -25, 'bone', 2.4); // olho pequeno e leitoso
  const ix = -14 - abre * 4 + Math.sin(t * 2) * 2, iy = -36 + Math.cos(t * 2.3) * 2;
  b.line(-2, -28, -6, -38, 1, 'abismo', 1); b.line(-6, -38, ix, iy, 1, 'abismo', 1);
  b.ell(ix, iy, 2.6, 2.6, tonto ? 'stone' : abre > .6 ? 'hot' : 'win', 1); b.p(ix, iy, tonto ? 'stone' : 'fire', 2);
  if (!tonto) for (let i = 0; i < 3; i++) b.line(ix, iy + 2, ix - 1 + i, iy + 5 + Math.sin(t * 4 + i), 1, 'win', .6); // filamentos da isca
}

/** A Mãe-coral: uma mulher de coral vermelho, com ovos nos galhos; as crias descem quando ela se ergue. */
function maeCoral(b, t, e, k) {
  const s = Math.sin(t * 1.1), anda = e === 'persegue' ? Math.sin(t * 3) * 2 : 0, ergue = e === 'prepara' ? k : 0, golpe = e === 'golpe', tonto = e === 'atordoado';
  const cor = 'sangue';
  b.poly([[-13 + anda, 0], [13 - anda, 0], [8, -30], [4, -48], [-4, -48], [-8, -30]], cor, (x, y) => .4 - x * .05 + ((Math.round(x * 2 + y) + 99) % 6 === 0 ? -.9 : 0) + (H(x | 0, y | 0, 41) > .9 ? .9 : 0));
  for (let i = 0; i < 14; i++) b.ell(-10 + H(i, 42) * 20, -4 - H(i, 43) * 40, 1, 1, 'nacar', 1.2); // os pólipos
  // os galhos da cabeça, com ovos pálidos
  const hy = -54 + s * .6 + (tonto ? 3 : 0); b.ell(-2, hy, 5.5, 6, cor, .8); b.p(-4, hy, tonto ? 'ink' : 'eye'); b.p(-1, hy, tonto ? 'ink' : 'eye');
  const galho = (x0, y0, g, n, d) => { let x = x0, y = y0; for (let i = 0; i < n; i++) { const nx = x + Math.cos(g) * 3, ny = y + Math.sin(g) * 3; b.line(x, y, nx, ny, 1, cor, 1.2); x = nx; y = ny; g += Math.sin(i * 1.7 + d) * .35 + Math.sin(t * 1.4 + d) * .05; if (i === n - 2 && d > 0) { b.ell(x, y - 2, 2, 2.2, 'nacar', 2); b.p(x, y - 2, ergue > .5 ? 'eye' : 'abismo'); } } };
  for (const [g, n, d] of [[-2.2, 6, 1], [-1.7, 8, 2], [-1.3, 7, 3], [-1, 6, 0], [-.7, 5, 4]]) galho(-2, hy - 4, g, n, d);
  const m1 = golpe ? [-34, -18] : [-16, -32 - ergue * 16], m2 = [14, -30 + s];
  b.line(-6, -44, ...m1, 3, cor, .6); b.line(6, -44, ...m2, 3, cor, .2);
  for (let i = 0; i < 4; i++) b.line(...m1, m1[0] - 5 + i * 1.5, m1[1] + (golpe ? 3 : -5), 1, cor, 1.2); // dedos em ramos
  if (golpe) for (let i = 0; i < 4; i++) { const x = m1[0] - 6 - i * 7, y = -2; b.poly([[x - 3, y], [x, y - 8 - i * 2], [x + 3, y]], cor, 1.4); } // espinhos de coral brotam do chão
  if (ergue > .3) for (let i = 0; i < 3; i++) { const u = lim(ergue * 1.5 - .5 + i * .1), x = -10 + i * 6, y = hy - 8 + u * 50; b.ell(x, y, 2, 2.2, 'nacar', 2); }
}
/** A morte da Mãe-coral: o coral perde a cor de cima a baixo, racha em blocos que despencam; fica um ramo branco. */
function maeCoralMorre(b, t, k) {
  const a = fase(k, 0, .45), c = fase(k, .45, .95);
  refaz(b, z => maeCoral(z, 0, 'atordoado', 0), (x, y, m, br) => {
    const cor = (-y / 70) > 1 - a * 1.2 ? 'bone' : m;
    const bx = Math.floor((x + 40) / 7), by = Math.floor((y + 80) / 7), q = H(bx, by, 44), cai = lim((c - q * .6) * 2.2);
    const ny = y + cai * cai * Math.max(0, -y) * 1.0, nx = x + (H(bx, by, 45) - .5) * cai * 20;
    if (ny < -.5 || cai < 1) b.p(nx, Math.min(-1, ny), cai > 0 ? 'bone' : cor, br + (cai > 0 ? .4 : 0) + (cor === 'bone' ? .6 : 0));
  });
  if (c > .9) ramo(b, fase(k, .9, 1));
}
/** O ramo de coral branco: a peça que fica. */
function ramo(b, a = 1) { const y = -(1 - a) * 4; b.line(0, y, 0, y - 12, 1, 'bone', 2); b.line(0, y - 6, -5, y - 11, 1, 'bone', 2); b.line(0, y - 9, 4, y - 14, 1, 'bone', 2.2); b.line(-5, y - 11, -7, y - 15, 1, 'bone', 1.8); b.ell(0, y, 4, 1.2, 'stone', 1); }

export const bicho2 = { arpoador, calafate, enguia, espantalho, abissal };
export const miniChefe = { peixeiro, contramestre, lavadeira, moleiro, maeCoral };
export const morteMini = { peixeiro: peixeiroMorre, contramestre: contramestreMorre, lavadeira: lavadeiraMorre, moleiro: moleiroMorre, maeCoral: maeCoralMorre };
export const pecaMini = { peixeiro: cutelo, contramestre: apito, lavadeira: lencol, moleiro: moPartida, maeCoral: ramo };
