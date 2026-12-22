// Desenho da luta final.
import { Buf, H, BAY } from './arte/pixel.js';
import { cabeca, membro, mao, afogado, manivela, caisFinal, BOCA_REL } from './arte/vazante.js';
import { anel } from './desenhoArena';
import { BOCA, type Vazante } from './jogo/vazante';
import { VAZANTE as R } from './jogo/regras';

type Coisa = [number, () => void];
export const fundoVazante: any = caisFinal(new Buf(320, 180), 0);
const fundoAmanhece: any = caisFinal(new Buf(320, 180), 1);
export const ALTO = { x: BOCA.x - BOCA_REL[0], y: 27 }; // centro da concha com a cabeça erguida
let baixa = 0, abre = 0.5;

/** Ombros e pescoço: massa escura que sobe do fundo do mar. */
export function ombros(b: any, t: number, dy = 0) {
  for (let x = 84; x < 268; x++) {
    const k = (x - 176) / 92, topo = 88 - Math.sqrt(1 - k * k) * 26 + dy + Math.sin(x * 0.4) * 1.2;
    for (let y = Math.round(topo); y < 88; y++) b.p(x, y, y - topo < 1.5 ? 'ink' : 'afogado', -0.9 - k * 0.5 + (H(x >> 1, y >> 2, 4) > 0.75 ? 0.6 : 0));
    if (x % 5 === 0) for (let q = 0; q < 6 + H(x) * 12 && topo + q < 88; q++) b.p(x + Math.sin(q * 0.4 + t + x), topo + q, 'water', 0.2);
  }
}
/** Braço do ombro até a mão, arqueado por cima do cais. */
export const braco = (b: any, casa: number, x: number, y: number) => membro(b, [[176 + casa * 70, 96], [x + casa * 16 + (176 + casa * 74 - x) * 0.45, Math.min(56, y - 34)], [x, y]], 10, 7);

export function raioDoFarol(b: any, X: number, Y: number, t: number) {
  for (let i = 0; i <= 1; i += 0.004) { const x = 294 + (X - 294) * i, y = 19 + (Y - 19) * i, l = 2 + i * 11; for (let k = -l; k <= l; k++) if (H(Math.round(x), Math.round(y + k), Math.floor(t * 12)) > Math.abs(k) / l * 0.9 + 0.05) b.p(x, y + k, Math.abs(k) < l * 0.4 ? 'hot' : 'fire'); }
}

/** Fim da luta: o mar e o dia voltam, pontilhados. */
function amanhece(b: any, k: number) {
  for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (BAY[(y & 3) * 4 + (x & 3)] + 0.5 < k * 1.6 - Math.abs(x - 96) / 320 * 0.6) { const i = y * 320 + x; b.m[i] = fundoAmanhece.m[i]; b.b[i] = fundoAmanhece.b[i]; }
}

/** Devolve a luz ambiente e o brilho da lanterna. */
export function desenhaVazante(w: Vazante, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const z = w.z, e = z.estado, morto = e === 'morto', caida = e === 'tomba' || e === 'agonia';
  baixa += ((caida ? 1 : 0) - baixa) * (caida ? 0.14 : 0.06);
  const sorve = e === 'sorve' ? Math.min(1, z.t / R.sorve.prepara) : 0;
  abre += ((sorve || caida || e === 'mare' || e === 'ruge' ? 1 : 0.45) - abre) * 0.1;
  const treme = e === 'ruge' || sorve ? Math.round(Math.sin(t * 50)) : 0, X = ALTO.x + treme, Y = ALTO.y + Math.sin(t * 0.7) * 2 * (1 - baixa) + baixa * (BOCA.y - BOCA_REL[1] - ALTO.y) + (morto ? z.t * z.t * 5 : 0);
  if (morto) amanhece(b, Math.max(0, z.t - 0.8) / 4);

  const visivel = !morto || z.t < 4, p = { racha: w.fase - 1, abre, acesas: w.fase === 1 ? 0.45 : w.fase === 2 ? 0.75 : 1, claro: z.flash > 0 ? 1.2 : 0, falha: morto ? z.t / 4 : 0, morre: morto, corte: caida || baixa > 0.15 ? 999 : 87 };
  if (visivel) { if (!morto) ombros(b, t); if (p.corte === 87 || morto) cabeca(b, X, Y, t, { ...p, corte: 87 }); else coisas.push([BOCA.y - 1, () => { b.shade(BOCA.x + 12, 112, 58, 12, -1.2 * baixa); cabeca(b, X, Y, t, p); }]); }
  const bx = X + BOCA_REL[0], by = Y + BOCA_REL[1];
  if (visivel) luzes.push([X, Math.max(0, Y - 10), 112, w.fase === 3 ? 0.36 : 0.44], [bx, by, 40 + abre * 14, caida ? 0.34 : 0.3]);

  // manivela do farol
  const q = w.farol, pronto = w.farolPronto;
  coisas.push([q.y, () => { b.shade(q.x, q.y, 12, 4); b.spr(q.x, q.y, manivela(pronto, t)); }]);
  if (pronto) { luzes.push([q.x, q.y - 22, 44 + Math.sin(t * 5) * 4, 0.7], [294, 19, 34, 0.6]); coisas.push([-1, () => { b.rect(289, 14, 11, 10, 'fire'); anel(b, q.x, q.y, 14 + Math.sin(t * 5) * 2, 'fire', 0.2, t); }]); }
  if (q.aceso > 0 || (morto && z.t < 3)) { coisas.push([300, () => raioDoFarol(b, bx, by, t)]); luzes.push([bx, by, 130, 0.9], [294, 19, 60, 1]); }

  if (sorve) coisas.push([-1, () => { // o ar corre para a boca
    anel(b, BOCA.x, 92, R.sorve.raio, 'ember', 0.5 - sorve * 0.35, t);
    for (let i = 0; i < 46; i++) { const a = H(i, 1) * 3.14, k = 1 - ((t * 1.3 + H(i, 2)) % 1), r = 20 + k * 150, x = BOCA.x + Math.cos(a) * r, y = 92 + Math.sin(a) * r / 1.8; for (let l = 0; l < 6; l++) b.p(x + Math.cos(a) * l, y + Math.sin(a) * l / 1.8, 'eye'); }
  }]);
  for (const o of w.marés) {
    if (o.t < 0 && o.t > -R.mare.aviso) coisas.push([-1, () => { for (let x = 4; x < 316; x += 3) for (const s of [-1, 1]) b.p((x + t * 40 * o.rumo + 320) % 320, o.vao + s * (R.mare.vao + 3), 'eye'); for (let y = 92; y < 170; y += 2) if (Math.abs(y - o.vao) > R.mare.vao) b.rect(o.rumo === 1 ? 1 : 313, y, 5 + Math.sin(t * 9 + y) * 2, 1, 'ember'); }]);
    else if (o.t >= 0) { luzes.push([o.x, 130, 60, 0.3]);
      // uma faixa por profundidade, para passar na frente e atrás das figuras
      for (let y = 90; y < 178; y += 3) if (Math.abs(y - o.vao) > R.mare.vao) coisas.push([y, () => { const h = 24 + Math.sin(y * 0.3 + t * 8) * 4; for (let j = 0; j < h; j++) { const k = j / h, c = o.x + o.rumo * (k * k * 11) + Math.sin(y * 0.2 + t * 6) * 2, l = 10 * (1 - k * 0.7); for (let i = -l; i <= l; i++) { const f = i * o.rumo / l; b.p(c + i - o.rumo * (1 - k) * 4, y - j, k > 0.86 || f > 0.8 ? 'hot' : f > 0.45 ? 'eye' : 'mar', 1.1 + f - k * 0.3 + ((i + j * 2 + y) % 7 === 0 ? 0.8 : 0)); } } }]); }
  }
  for (const a of w.afogados) {
    if (a.x < 0) continue;
    if (!a.saiu) coisas.push([-1, () => { b.shade(a.x, a.y, 14, 7, -1); anel(b, a.x, a.y, R.afogado.raio, 'ember', 0.5 + a.t / R.afogado.aviso * -0.4 - 0.4, t); }]);
    else { coisas.push([a.y, () => b.spr(a.x, a.y, afogado(a.t))]); luzes.push([a.x, a.y - 8, 30, 0.3]); }
  }

  const some = morto ? z.t * 70 : 0;
  if (visivel) for (const m of w.maos) {
    const s = m.estado, chao = s === 'pousada', anda = s === 'longe' ? Math.sin(t * 1.1 + m.casa) * 4 : 0, x = m.x, y = m.y - m.altura + anda + some, varre = s === 'avisaVarre' || s === 'varre';
    if (s === 'mira' || s === 'cai') { const k = s === 'cai' ? 1 : m.t / R.mao.mira; coisas.push([-1, () => { b.shade(x, m.y, 14 + Math.round(k * 12), 7 + Math.round(k * 7), -1.1); anel(b, x, m.y, R.mao.raio, 'ember', 0.55 - k * 0.5, t); }]); }
    if (s === 'avisaVarre') coisas.push([-1, () => { for (let i = 4; i < 316; i += 3) for (const l of [-1, 1]) b.p(i, m.y + l * R.mao.faixa, 'ember'); }]);
    coisas.push([s === 'longe' || s === 'sobe' ? 89 : m.y, () => {
      if (chao || varre) b.shade(x, m.y + 1, 30, 8);
      braco(b, m.casa, x - (varre ? m.rumo * 8 : 0), y - (chao ? 16 : varre ? 26 : 30));
      b.spr(x, y + 2, mao(chao ? 1 : varre ? 2 : 0, t + m.casa), { flip: varre && m.rumo === -1, claro: z.flash > 0 && chao ? 1.8 : s === 'cai' ? 0.8 : 0 });
      if (s === 'varre') for (let i = 0; i < 26; i++) b.p(x - m.rumo * (14 + H(i, Math.floor(t * 20)) * 34), m.y - H(i, 3) * 26, i % 3 ? 'stone' : 'hot', 2);
    }]);
    luzes.push([x, y - 14, 48, chao ? 0.4 : 0.26]);
  }
  const raio = !morto && H(Math.floor(t * 9), 77) > 0.975 ? 0.35 : 0; // relâmpago curto
  return { ambiente: morto ? 1 + Math.min(1, z.t / 4) * 1.3 : [1.1, 0.85, 0.35][w.fase - 1] + (e === 'agonia' ? -0.15 : 0) + raio, brilho: w.fase === 3 && !morto ? 0.8 : 1 };
}
