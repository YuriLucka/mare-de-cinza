// Desenho de cada item (centro em 0,0), dos esconderijos e das armas novas na mão.
import { coroa, lanternaFalsa, mascara, alianca, lasca } from './mortes.js';
import { R, M, names, Buf, H } from './pixel.js';
import { arca } from './figuras.js';

const garrafa = (m, n) => b => { b.ell(0, 3, 5, 5, m, .8); b.rect(-2, -6, 4, 5, m, .6); b.rect(-2, -8, 4, 2, 'wood', 1.5); b.rect(-3, 2, 6, 3, n, 1.4); };
const casaco = (b, m) => { b.poly([[-4, -8], [4, -8], [7, 8], [-7, 8]], m, x => 1 - Math.abs(x + 2) * .2); b.line(-5, -6, -8, 3, 3, m, .8); b.line(5, -6, 8, 3, 3, m, .2); b.line(0, -6, 0, 8, 1, m, -1); b.rect(-3, -8, 6, 2, 'rust', 1); };
const bota = (b, m) => { b.rect(-4, -8, 6, 12, m, 1.1); b.rect(-4, 2, 11, 5, m, .9); b.rect(-4, -8, 6, 2, m, 2); };
const cordao = b => { b.line(-5, -8, 0, -1, 1, 'wood', 2); b.line(5, -8, 0, -1, 1, 'wood', 2); };
const lampada = (b, m) => { b.rect(-5, -6, 11, 2, m, 1.4); b.rect(-4, -4, 9, 10, 'ember'); b.ell(0, 1, 3, 4, 'fire'); b.rect(0, 0, 1, 4, 'hot'); for (const x of [-5, 5]) b.rect(x, -4, 1, 10, m, 1); b.rect(-5, 6, 11, 2, m, .9); b.line(-3, -8, 4, -8, 1, m, 1.4); b.p(-4, -7, m, 1); b.p(5, -7, m, 1); };
/** Desenho de chão (pés no zero) centrado no quadro do item. */
const centro = (f, dy) => b => { const o = b.oy; b.oy += dy; f(b); b.oy = o; };
export const ITENS = {
  arpao: b => { b.line(-7, 7, 3, -3, 2, 'wood', 1.8); b.poly([[1, -5], [8, -8], [5, -1]], 'bone', 1.2); b.chain([[-7, 7], [-2, 8], [3, 5]], 'bone'); },
  gancho: b => { for (const x of [-4, 4]) { b.rect(x - 2, 5, 5, 3, 'wood', 1.4); b.line(x, 5, x, -4, 1, 'stone', 2); b.line(x, -5, x + 3, -7, 1, 'stone', 2); b.line(x + 3, -7, x + 4, -3, 1, 'bone', 2); } },
  remo: b => { b.line(-7, 7, 1, -1, 2, 'wood', 1.5); b.poly([[-1, -3], [5, -9], [8, -6], [3, 1]], 'wood', 2); for (let i = 0; i < 4; i++) b.p(3 + i * 1.6, 1 - i * 2, 'bone', 2); },
  ancora: b => { b.line(0, 7, 0, -6, 2, 'rust', 1); b.line(-4, -4, 4, -4, 2, 'wood', 1.4); b.line(-7, 2, 0, 7, 2, 'rust', .8); b.line(7, 2, 0, 7, 2, 'rust', .4); b.ell(0, -7, 2, 2, 'rust', 1); },
  croque: b => { b.line(-7, 8, 4, -5, 2, 'wood', 1.8); b.line(4, -5, 5, -9, 1, 'bronze', 2); b.line(5, -9, 9, -7, 1, 'bronze', 2); b.rect(2, -4, 3, 3, 'ember'); },
  matraca: b => { b.line(-7, 8, -1, 1, 2, 'wood', 1.4); b.poly([[-3, -2], [4, -9], [9, -4], [2, 3]], 'wood', 2); b.line(-1, -4, 4, 1, 1, 'rust', 1.5); b.line(3, -8, 8, -3, 1, 'rust', 1.5); },
  latao: b => lampada(b, 'bronze'), lente: b => { lampada(b, 'rust'); b.ell(4, 1, 3, 5, 'water', 1.8); }, cega: b => { lampada(b, 'wood'); b.rect(0, -4, 5, 10, 'wood', .6); },
  peixe: garrafa('oil', 'bone'), salgado: garrafa('water', 'bone'), ambar: garrafa('rust', 'oil'),
  sueste: b => { b.ell(0, -1, 6, 5, 'oil', .9); b.line(-9, 4, 7, 3, 3, 'oil', 1.2); }, capuz: b => { b.ell(0, 0, 6, 8, 'cloth', 1.1); b.ell(2, 2, 3, 4, 'ink'); }, elmo: b => { b.ell(0, -1, 7, 7, 'bronze', 1); b.ell(1, -1, 3, 3, 'ink'); b.ell(1, -1, 2, 2, 'water', 1); b.rect(-7, 5, 14, 3, 'bronze', 1.4); },
  oleado: b => casaco(b, 'oil'), rede: b => { casaco(b, 'cloth'); for (let i = -5; i < 6; i += 3) for (let j = -5; j < 7; j += 3) b.p(i, j, 'bone', 1); }, cracas: b => { casaco(b, 'stone'); for (const [x, y] of [[-3, -3], [3, 0], [-2, 4], [4, 5], [0, -1]]) b.ell(x, y, 1, 1, 'bone', 1.2); },
  couro: b => bota(b, 'wood'), feltro: b => { bota(b, 'cloth'); b.rect(-5, 6, 12, 2, 'bone', .5); }, chumbo: b => { bota(b, 'stone'); b.rect(-5, 5, 12, 3, 'bronze', 1); },
  // o que os mini-chefes deixam
  cutelo: b => { b.poly([[-8, -5], [5, -5], [5, 4], [-6, 3]], 'stone', 2); b.line(-6, 3, 5, 4, 1, 'bone', 3); b.p(-5, -2, 'ink'); b.line(5, -1, 10, -1, 2, 'wood', 1); },
  apito: b => { b.ell(-2, 0, 5, 3, 'bronze', 1.8); b.rect(2, -2, 7, 3, 'bronze', 1.4); b.ell(-3, 0, 1.6, 1.2, 'ink'); b.line(-7, -1, -9, -6, 1, 'rust', 1); },
  lencol: b => { for (let i = 0; i <= 8; i++) { const u = i / 8; b.ell(-8 + u * 16, Math.sin(u * 6) * 2, 2.4, 2, 'cloth', 2 - (i % 2) * .7); } b.p(8, 3, 'water', 3); },
  mo: b => { b.poly([[-9, 6], [-7, -4], [-1, -7], [0, 6]], 'stone', 1.2); b.poly([[2, 6], [2, -7], [8, -4], [9, 6]], 'stone', .7); b.ell(1, 0, 1.5, 1.5, 'ink'); for (let i = 0; i < 4; i++) b.p(-8 + i * 5, 7, 'sal', 2.6); },
  ramo: b => { b.line(0, 8, 0, -6, 1, 'bone', 2); b.line(0, 1, -5, -4, 1, 'bone', 2); b.line(0, -2, 5, -7, 1, 'bone', 2.2); b.line(-5, -4, -7, -8, 1, 'bone', 1.8); b.line(0, 4, 4, 1, 1, 'bone', 1.8); },
  dente: b => { cordao(b); b.poly([[-3, 0], [4, 0], [0, 9]], 'bone', 1.3); }, no: b => { cordao(b); b.ell(0, 3, 5, 4, 'bone', .8); b.ell(0, 3, 2, 1.5, 'ink'); b.line(-4, 6, 4, 0, 1, 'bone', -.3); }, mudo: b => { cordao(b); b.poly([[-2, -1], [2, -1], [5, 7], [-5, 7]], 'bronze', x => 1.4 - Math.abs(x + 1) * .3); }, vidro: b => { cordao(b); b.poly([[-4, 0], [2, -1], [5, 4], [0, 9], [-4, 6]], 'water', x => 2 - x * .2); },
  badalo: centro(coroa, 4), lanterna: centro(lanternaFalsa, 3), odre: centro(mascara, 4), alianca: centro(alianca, 2), concha: centro(lasca, 3),
  querosene: garrafa('bronze', 'rust'), sino: b => { b.rect(-1, -8, 3, 6, 'wood', 1.5); b.poly([[-3, -2], [3, -2], [6, 6], [-6, 6]], 'bronze', x => 1.6 - Math.abs(x + 1) * .25); b.ell(0, 7, 1, 1, 'rust', 1); }, grosso: b => { b.ell(0, 3, 7, 5, 'wood', 1.2); b.ell(0, 0, 5, 2, 'bone', 2); for (const x of [-3, 0, 3]) b.p(x, -3, 'bone', 2); },
  sinal: b => { b.rect(-2, -4, 5, 10, 'rust', 1.2); b.poly([[-3, -4], [4, -4], [0, -9]], 'bone', 1); b.line(0, 6, 0, 9, 1, 'wood', 2); b.p(1, 9, 'fire'); }, atadura: b => { b.ell(0, 0, 7, 6, 'bone', .7); b.ell(0, 0, 3, 2, 'ink'); b.rect(3, 3, 5, 4, 'bone', .8); },
  ferro: b => { b.poly([[-7, 4], [-3, -5], [6, -3], [7, 5]], 'rust', x => .9 - x * .08); b.p(-1, -1, 'ink'); b.p(4, 1, 'ink'); }, craca: b => { for (const [x, y] of [[-4, 2], [3, 3], [0, -4]]) { b.ell(x, y, 4, 4, 'bone', .7); b.ell(x, y, 1, 1, 'ink'); } }, caco: b => b.poly([[-5, 6], [-2, -8], [5, -2], [4, 7]], 'water', x => 1.8 - x * .25), corda: b => { for (const y of [-4, 0, 4]) b.ell(0, y, 7, 3, 'oil', .6); b.ell(0, -4, 3, 1, 'ink'); },
  pagina: b => { b.poly([[-6, -8], [5, -7], [6, 8], [-5, 7]], 'bone', .9); for (let y = -4; y < 6; y += 3) b.line(-3, y, 3, y + .4, 1, 'stone', .6); },
};

const prontos = {};
/** O item como tela de 22x22, com contorno. Serve para a página e para o painel do jogo. */
export const tela = id => prontos[id] ??= quadro(22, 22, 11, 11, ITENS[id]);
/** Pinta um desenho solto, com luz igual em toda parte. */
export function quadro(n, h, x, y, f, fundo) {
  const b = new Buf(n, h); fundo?.(b); b.spr(x, y, f); const c = document.createElement('canvas'); c.width = n; c.height = h; const g = c.getContext('2d');
  for (let i = 0; i < n * h; i++) if (b.m[i]) { const t = Math.max(0, Math.min(5, Math.round(2.6 + b.b[i]))), nome = names[b.m[i] - 1]; g.fillStyle = '#' + R[nome].split(' ')[t]; g.fillRect(i % n, i / n | 0, 1, 1); }
  return c;
}
export const imagem = id => tela(id).toDataURL();

// --- esconderijos. o: aberto
const covo = o => b => {
  const y = o ? -5 : 5; b.ell(0, y - 9, 20, 12, 'ink'); for (let i = -18; i < 19; i += 6) b.line(i, y - 9 - Math.sqrt(1 - (i / 20) ** 2) * 12, i * .95, y - 9 + Math.sqrt(1 - (i / 20) ** 2) * 11, 1, 'wood', 1.3);
  for (const k of [-7, 0, 7]) b.line(-19 + Math.abs(k), y - 9 + k, 19 - Math.abs(k), y - 9 + k, 1, 'wood', 1); b.ell(-17, y - 9, 3, 6, 'rust', .6); b.ell(-17, y - 9, 1, 3, 'ink'); b.chain([[0, y - 21], [12, y - 30], [26, -20], [30, -2]], 'bone'); if (!o) b.ell(0, 3, 24, 5, 'mud', .5);
};
const cofre = o => b => {
  b.rect(-17, -36, 35, 36, 'stone', .1); b.rect(-17, -36, 35, 2, 'stone', 1.2); for (const [x, y] of [[-15, -33], [15, -33], [-15, -3], [15, -3]]) b.p(x, y, 'bronze', 2); b.rect(-13, -31, 27, 27, o ? 'ink' : 'stone', .7);
  if (o) { b.poly([[14, -32], [27, -37], [27, -1], [14, -4]], 'stone', .5); b.ell(22, -19, 2, 3, 'bronze', .6); } else { b.ell(0, -18, 7, 7, 'bronze', .6); b.ell(0, -18, 3, 3, 'ink'); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .8; b.line(Math.cos(a) * 3, -18 + Math.sin(a) * 3, Math.cos(a) * 9, -18 + Math.sin(a) * 9, 1, 'bronze', 1.6); } } b.rect(-19, -2, 39, 4, 'rust', .2);
};
const emPe = o => b => {
  b.rect(-6, -6, 5, 7, 'cloth', .2); b.rect(2, -6, 5, 7, 'cloth', -.2); b.poly([[-9, -5], [9, -5], [7, -34], [-7, -34]], 'cloth', (x, y) => .6 - x * .1 + (y % 7 === 0 ? -.7 : 0)); b.ell(0, -39, 5, 6, 'flesh', .2); b.rect(-3, -40, 2, 2, o ? 'eye' : 'ink'); b.rect(2, -40, 2, 2, o ? 'eye' : 'ink'); b.line(-1, -35, 2, -35, 1, 'ink');
  for (let i = -5; i < 6; i += 2) b.line(i, -45 + Math.abs(i) * .5, i * 1.3, -38 + H(i + 9) * 8, 1, 'water', .5); b.line(-7, -31, -11, -13, 3, 'cloth', .4); b.line(7, -31, o ? 12 : 17, o ? -13 : -22, 3, 'cloth', .1); b.ell(o ? 12 : 18, o ? -11 : -22, 2, 2, 'flesh', .5); b.ell(0, 1, 17, 3, 'mud', .4);
};
const nicho = o => b => { b.poly([[-11, 0], [-11, -20], [0, -30], [11, -20], [11, 0]], 'bronze', 1.2); b.poly([[-8, -1], [-8, -18], [0, -26], [8, -18], [8, -1]], 'ink'); if (!o) { b.ell(0, -10, 3, 4, 'ember'); b.ell(0, -9, 1.5, 2.5, 'hot'); } };
/** O nicho ainda escondido: contorno falhado na parede, com brasa vazando e ar frio saindo. */
export const fresta = t => b => {
  const V = [[-11, 0], [-11, -20], [0, -30], [11, -20], [11, 0]];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 20; k++) {
    if (H(i * 20 + k, 5) < 0.3) continue; const [a, c] = V[i], [d, e] = V[i + 1], x = a + (d - a) * k / 20, y = c + (e - c) * k / 20;
    b.p(x, y, 'ink'); if (H(i * 20 + k, 9) > 0.72) b.p(x + (x < 0 ? 1 : -1), y, 'ember', Math.sin(t * 3 + k) * 0.8);
  }
  for (let i = 0; i < 7; i++) { const k = (t * 0.45 + H(i, 3)) % 1, x = (H(i, 4) - 0.5) * 20 + Math.sin(t * 2 + i) * 3, y = -24 + H(i, 6) * 18 + k * 26; if (k < 0.85) b.rect(x, y, 1, 3, 'bone', 0.6 - k); }
};
export const esconderijo = { arca, covo, cofre, emPe, nicho };

// --- armas novas na mão do faroleiro. f: faroleiro da simulação
const em = (x, y, a) => (d, o = 0) => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o];
export function armaNova(b, f, coat, t) {
  const g = f.golpe, ataca = f.estado === 'ataque' && g, fase = (a, d) => ataca ? Math.max(0, Math.min(1, (f.t - a) / d)) : 0, ini = ataca ? fase(0, g.prepara) : 0, act = ataca ? fase(g.prepara, g.ativo) : 0, vol = ataca ? fase(g.prepara + g.ativo, g.volta) : 0;
  const braco = (x, y) => { b.line(4, -16, x, y, 3, coat, .5); b.ell(x, y, 1.5, 1.5, 'bone', .6); };
  // repouso, ergue atrás, desce à frente, volta
  let a = -.35 - ini * 1.8 + act * 2.5 - vol * .35; if (f.estado === 'troca') a = -2.2 + Math.min(1, f.t / .14) * 2.4;
  const rasto = r => { if (act > 0 && vol < .3) for (let q = -1.9; q < a; q += .05) for (const k of [0, 2, 4]) if (H(q * 40 | 0, k) > .3) b.p(9 + Math.cos(q) * (r - k), -15 + Math.sin(q) * (r - k), k ? 'bone' : 'hot', 1.5); };
  if (f.arma === 'remo') {
    if (f.forma && ataca) { const s = act > 0 && act < 1 ? Math.sin(t * 70) * 2 : 0, e = act ? 8 : -ini * 3; braco(10 + e * .4, -13); b.line(4 + e + s, -13, 22 + e + s, -13, 2, 'wood', 1.4); b.poly([[20 + e + s, -17], [42 + e + s, -16], [44 + e + s, -12], [20 + e + s, -9]], 'stone', 1.2); for (let i = 0; i < 6; i++) b.poly([[22 + i * 3.6 + e + s, -9], [25 + i * 3.6 + e + s, -9], [23 + i * 3.6 + e + s, -6]], 'bone', 1.4); return; }
    const q = em(9, -15, a); rasto(36); braco(9, -15); b.line(...q(-6), ...q(17), 2, 'wood', 1.5); b.poly([q(16, -4), q(30, -5), q(34, 0), q(30, 5), q(16, 4)], f.forma ? 'stone' : 'wood', 1.6); if (f.forma) for (let i = 0; i < 4; i++) b.p(...q(18 + i * 4, 6), 'bone', 2); return;
  }
  if (f.arma === 'ancora') {
    const x = f.forma ? a * 1.1 : a, q = em(9, -15, x); rasto(26); braco(9, -15); b.line(...q(-3), ...q(21), 3, 'rust', .9); b.line(...q(5, -5), ...q(5, 5), 2, 'wood', 1.4); b.line(...q(22), ...q(14, -11), 3, 'rust', .6); b.line(...q(22), ...q(14, 11), 3, 'rust', .4); b.ell(...q(-4), 2, 2, 'rust', 1);
    if (f.forma && act > 0) { const r = 14 + (act + vol) * 34; for (let z = 0; z < 6.28; z += .06) if (H(z * 40 | 0, r | 0) > .3) b.p(Math.cos(z) * r, Math.sin(z) * r * .42, 'stone', 1.8); } return;
  }
  if (f.arma === 'croque') { const e = -ini * 6 + act * 18 - vol * 12; braco(10 + e * .4, -14); b.line(-2 + e, -13, 34 + e, -15, 1, 'wood', 1.8); b.line(34 + e, -15, 40 + e, -15, 1, 'bronze', 2); b.line(35 + e, -15, 37 + e, -20, 1, 'bronze', 2); b.line(37 + e, -20, 41 + e, -18, 1, 'bronze', 2); if (f.forma) { const s = Math.round(Math.sin(t * 12)); b.ell(39 + e, -16, 4, 4, 'ember'); b.ell(39 + e, -17, 2.5, 3, 'fire'); b.p(39 + e, -16, 'hot'); b.p(39 + e + s, -22, 'fire'); } return; }
  const abre = f.forma ? .5 : 0, q = em(9, -14, f.forma && ataca ? -.1 + Math.sin(t * 40) * .12 * (act > 0 ? 1 : 0) : a); if (!f.forma) rasto(27); braco(9, -14); b.line(...q(-4), ...q(12), 2, 'wood', 1.4);
  for (const s of abre ? [-1, 1] : [0]) { const o = s * 7; b.poly([q(11, -4 + o), q(24, -5 + o * 1.3), q(24, 5 + o * 1.3), q(11, 4 + o)], 'wood', 1.8 - Math.abs(s) * .4); b.line(...q(14, -4 + o), ...q(14, 4 + o), 1, 'rust', 1.4); b.line(...q(21, -5 + o), ...q(21, 5 + o), 1, 'rust', 1.4); }
  if (f.forma && act > 0) for (let k = 0; k < 4; k++) { const r = 22 + k * 16 + act * 14; for (let z = -.42; z < .42; z += .05) b.p(9 + Math.cos(z) * r, -14 + Math.sin(z) * r, 'bone', 1.8 - k * .4); }
}
void M;

// --- travas: passagens que só uma arma abre. o: aberta
/** Ponte levadiça de tábuas, erguida contra a parede; o arpão em corrente a puxa e ela cai sobre o vão. */
const ponte = o => b => {
  b.rect(-20, -3, 41, 5, 'ink'); for (let i = -18; i < 19; i += 4) b.p(i, -1, 'water', H(i, 2) - .3); // o vão
  if (o) {
    b.rect(-19, -44, 39, 42, 'ink'); for (let y = -40; y < -4; y += 6) b.rect(-15 + (y % 12 ? 2 : 0), y, 31, 1, 'stone', -1.1); b.ell(6, -18, 1.5, 2, 'ember'); // a passagem aberta: degraus no escuro e uma brasa longe
    b.poly([[-20, -4], [20, -4], [26, 10], [-26, 10]], 'wood', (x, y) => .9 + (y + 4) * .05 + (Math.round(x + 40) % 7 < 1 ? -.9 : 0)); // tábuas baixadas sobre o vão
    b.line(-26, 10, 26, 10, 1, 'wood', 1.2); b.chain([[-21, -44], [-24, -20], [-24, 8]], 'bone'); b.chain([[21, -44], [24, -20], [24, 8]], 'bone');
  } else {
    for (let x = -18; x < 19; x += 6) b.rect(x, -44, 6, 42, 'wood', .2 + H(x, 3) * .5 + (x % 12 ? -.3 : 0));
    for (const y of [-38, -22, -8]) b.rect(-19, y, 39, 2, 'rust', .7);
    b.chain([[-17, -44], [-24, -52], [-30, -60]], 'bone'); b.chain([[17, -44], [24, -52], [30, -60]], 'bone');
  }
  b.rect(-24, -50, 4, 52, 'stone', .4); b.rect(21, -50, 4, 52, 'stone', .2);
};
/** Parede de pedra rachada; a âncora a derruba e deixa um rombo com o entulho no chão. */
const parede = o => b => {
  if (o) {
    b.poly([[-16, 0], [-17, -22], [-9, -36], [4, -38], [14, -30], [17, -12], [16, 0]], 'ink');
    for (let i = 0; i < 9; i++) b.rect(-20 + H(i, 3) * 40, -3 - H(i, 5) * 4, 3 + H(i, 7) * 4, 3, 'stone', .2 + H(i, 9) * .6);
    return;
  }
  for (let y = -40; y < 0; y += 8) for (let x = -20 + ((y / 8) % 2 ? 0 : 6); x < 20; x += 12) b.rect(x, y, 11, 7, 'stone', .15 + H(x, y) * .5);
  for (const [x0, y0, x1, y1] of [[-2, -40, 3, -28], [3, -28, -4, -18], [-4, -18, 5, -8], [5, -8, 1, 0], [3, -28, 12, -24]]) b.line(x0, y0, x1, y1, 1, 'ink');
};
export const trava = { ponte, parede };
