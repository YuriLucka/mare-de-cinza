// Vida nos bairros: fumaça nas chaminés, aves que fogem do faroleiro, ratos, sombras nas janelas,
// espuma na mureta, morcegos e gotas no aqueduto, bolhas e caranguejos no fundo do mar,
// e o faroleiro soltando o ar frio, ou tossindo quando a chama está no fim.
// Tudo em posição de mundo, desenhado no quadro de pixels (a luz da cena ilumina junto).
import { H, M } from './arte/pixel.js';
import { CASAS_DA_RUA } from './arte/cenario.js';
import { CASAS_DA_DOCA } from './arte/bairros.js';
import { vista } from './vista';
import { FAROLEIRO } from './jogo/regras';
import type { Bairro } from './jogo/bairro';

type Coisa = [number, () => void];
type Ave = { x: number; y: number; telhado: boolean; foi: number };
interface Estado { aves: Ave[] }
const estados = new WeakMap<Bairro, Estado>();

/** Chaminé no telhado de duas águas: x da chaminé e a altura do telhado ali. */
const chamines = (casas: number[][]) => casas.filter((_, i) => H(i, 41) < 0.7).map(([x, w, top]) => {
  const cx = Math.round(x + w * 0.74), meio = x + w / 2; return [cx, Math.round(top + 20 * (cx - meio) / (w / 2 + 3))];
});
const CHAMINES: Partial<Record<string, number[][]>> = { rua: chamines(CASAS_DA_RUA), doca: chamines(CASAS_DA_DOCA) };
/** Aves: gaivotas nos telhados e nas estacas da mureta; corvos e gaivotas no chão nos outros bairros. */
function aves(id: string): Ave[] {
  const telhados = (casas: number[][]) => casas.filter((_, i) => H(i, 43) < 0.55).map(([x, w, top]) => ({ x: x + w / 2 + 2, y: top, telhado: true, foi: -1 }));
  const chao = (n: number, x0: number, x1: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + H(i, 44) * (x1 - x0), y: 112 + H(i, 45) * 44, telhado: false, foi: -1 }));
  if (id === 'rua') return [...telhados(CASAS_DA_RUA), ...[640, 770, 840].map(x => ({ x, y: 57, telhado: true, foi: -1 })), ...chao(3, 420, 900)];
  if (id === 'doca') return [...telhados(CASAS_DA_DOCA), ...chao(5, 300, 1300)];
  if (id === 'estrada') return chao(7, 100, 1300);
  return [];
}
const DE_CHAO: Record<string, number> = { rua: 95, doca: 96, aqueduto: 100, estrada: 0, fundo: 0 }; // linha por onde os ratos correm

export function vidaDoBairro(w: Bairro, b: any, coisas: Coisa[], luzes: number[][], t: number) {
  const id = w.def.id, cam = w.cam, f = w.f, longe = (x: number, m = 40) => x - cam < -m - vista.m || x - cam > 320 + vista.m + m;
  let e = estados.get(w); if (!e) { e = { aves: aves(id) }; estados.set(w, e); }

  // sombras nas janelas acesas: de vez em quando alguém passa lá dentro
  const W = b.w, win = (M as Record<string, number>).win;
  if (id === 'rua' || id === 'doca') for (let y = 0; y < 100; y++) for (let X = 0; X < W; X++) { // só onde há casas com janela acesa
    const i = y * W + X; if (b.m[i] !== win) continue;
    const x = X - b.ox, cx = Math.floor(x / 12), cy = Math.floor(y / 14), P = 7 + H(cx, cy, 5) * 9, u = ((t + H(cx, cy, 6) * P) % P) / 2.4;
    if (u > 1) continue;
    const c = cx * 12 + u * 16 - 2; if (x >= c && x < c + 3) b.b[i] -= 2.2; // um vulto atravessa
  }

  // fumaça: sobe e o vento leva para a direita
  for (const [x, y] of CHAMINES[id] ?? []) {
    if (longe(x, 60)) continue;
    coisas.push([0, () => {
      b.rect(x - 2, y - 7, 4, 8, 'stone', 1.6); b.rect(x - 3, y - 8, 6, 2, 'stone', 2.4); b.rect(x + 1, y - 7, 1, 8, 'stone', 0.8);
      for (let i = 0; i < 10; i++) {
        const k = (t * 0.22 + i / 10) % 1, px = x + k * 34 + Math.sin(t * 1.3 + i) * 2, py = Math.max(2 + k * 4, y - 9 - k * 12), r = 1.2 + k * 3.4; // o vento do mar deita a fumaça
        for (let j = 0; j < r * r * 2; j++) { const a = H(i, j, 7) * 6.28, d = Math.sqrt(H(i, j, 8)) * r; if (H(i, j, 9) < 0.9 - k * 0.7) b.p(px + Math.cos(a) * d, py + Math.sin(a) * d * 0.8, 'stone', 3.6 - k * 1.4); }
      }
    }]);
  }

  // aves: pousadas balançam a cabeça; com o faroleiro perto, voam para longe e só voltam quando ele some
  for (const a of e.aves) {
    if (a.foi < 0 && Math.abs(f.x - a.x) < (a.telhado ? 46 : 60) && Math.abs(f.y - a.y) < (a.telhado ? 200 : 50)) a.foi = t;
    if (a.foi >= 0 && t - a.foi > 9 && Math.abs(f.x - a.x) > 260) a.foi = -1;
    const k = a.foi < 0 ? 0 : t - a.foi; if (k > 5) continue;
    const lado = a.x > f.x ? 1 : -1, x = a.x + lado * k * 46, y = a.y - k * 34 - (k ? Math.sin(k * 3) * 3 : 0);
    if (longe(x)) continue;
    const corvo = id === 'estrada', m = corvo ? 'ink' : 'bone', L = corvo ? 0 : 2.8, bate = k ? Math.round(Math.sin(t * 22 + a.x)) : 0, bica = !k && Math.sin(t * 1.7 + a.x) > 0.8 ? 1 : 0;
    coisas.push([a.telhado ? 1 : a.y, () => {
      if (!a.telhado && !k) b.shade(a.x, a.y + 1, 3, 1, -0.8);
      if (!k) { // pousada: corpo, asa escura, cabeça que bica, bico e cauda
        b.ell(x, y - 3, 3.5, 2, m, L); b.rect(x - 2 * lado - 1, y - 4, 4, 2, corvo ? 'ink' : 'stone', corvo ? 0.6 : 1.6);
        b.rect(x + 3 * lado - (lado < 0 ? 1 : 0), y - 6 + bica, 2, 2, m, L + 0.4); b.p(x + 5 * lado, y - 5 + bica, corvo ? 'bone' : 'oil', 2.8); b.p(x + 3 * lado, y - 6 + bica, 'ink');
        b.p(x - 4 * lado, y - 3, m, L - 0.8); b.p(x - 5 * lado, y - 2, m, L - 1.2); b.p(x - 1, y - 1, 'oil', 1.6); b.p(x + 1, y - 1, 'oil', 1.6); return;
      }
      b.ell(x, y - 1, 2.5, 1.4, m, L); b.rect(x + 2 * lado, y - 2, 2, 2, m, L + 0.3); // em voo: asas longas que batem
      for (const s of [-1, 1]) for (let i = 1; i <= 5; i++) b.p(x + s * i, y - 1 - bate * Math.min(i, 3) + (i > 3 ? bate : 0), m, L - i * 0.25);
    }]);
  }

  // ratos: de tempos em tempos um atravessa rente à parede
  const rato = DE_CHAO[id];
  if (rato) for (let s = 0; s < 2; s++) {
    const P = 6 + s * 2.5, n = Math.floor((t + s * 3) / P), u = ((t + s * 3) % P) / 1.5; if (u > 1) continue;
    const dir = H(n, s, 11) > 0.5 ? 1 : -1, x0 = cam - vista.m + 20 + H(n, s, 12) * (280 + vista.m * 2), x = x0 + dir * u * 100, y = rato + s * 2;
    coisas.push([y, () => { b.rect(x - 2, y - 2, 5, 2, 'stone', 1); b.rect(x - 2, y - 2, 5, 1, 'stone', 1.6); b.p(x + 3 * dir, y - 2, 'stone', 1.6); b.p(x + 3 * dir, y - 3, 'eye', 0); const p = Math.round(Math.sin(t * 30)); b.p(x - 1, y, 'ink'); b.p(x + 1 + p, y, 'ink'); b.line(x - 3 * dir, y - 1, x - 7 * dir, y - 2 + p, 1, 'flesh', 1.4); }]);
  }

  // Rua: o mar bate na mureta e joga espuma por cima
  if (id === 'rua') for (let s = 0; s < 3; s++) {
    const P = 3.4 + s * 0.9, n = Math.floor((t + s) / P), u = ((t + s) % P) / 1.1, x = 630 + H(n, s, 13) * 300; if (u > 1 || longe(x)) continue;
    coisas.push([0, () => { for (let i = 0; i < 14; i++) { const vx = (H(i, n, 14) - 0.5) * 24, vy = 22 + H(i, n, 15) * 20, px = x + vx * u, py = 74 - vy * u + 30 * u * u; b.p(px, py, i % 3 ? 'mar' : 'bone', 3.6 - u * 1.8); } }]);
  }

  // Aqueduto: gotas que caem dos arcos e morcegos que saem em bando
  if (id === 'aqueduto') {
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 150 + H(i, 16) * 60, P = 1.6 + H(i, 17) * 1.4, u = ((t + H(i, 18) * P) % P) / P, y = 18 + u * u * 160; if (longe(x)) continue;
      const chao = 96 + H(i, 19) * 4;
      coisas.push([0, () => { if (y < chao) { b.rect(x, y - 3, 1, 4, 'water', 2.4); b.p(x, y + 1, 'water', 3.8); } else { const r = Math.min(5, (y - chao) / 10), a = y - chao < 40 ? 3.6 : 0; for (const s of [-1, 1]) { b.p(x + s * r, chao - 1 - Math.round(2 - r / 2.5), 'water', a); b.p(x + s * (r + 1), chao - 1, 'water', a - 0.8); } } }]);
    }
    const P = 12, n = Math.floor(t / P), u = (t % P) / 3.4;
    if (u < 1) for (let i = 0; i < 9; i++) {
      const x = cam - vista.m - 20 + u * (360 + vista.m * 2) + (H(i, n, 20) - 0.5) * 50, y = 26 + H(i, n, 21) * 30 + Math.sin(t * 7 + i) * 4, bate = Math.round(Math.sin(t * 26 + i * 2));
      coisas.push([0, () => { b.rect(x, y, 3, 2, 'ink'); b.p(x, y - 1, 'ink'); b.p(x + 2, y - 1, 'ink'); for (const s of [-1, 1]) for (let i = 1; i <= 4; i++) b.p(x + 1 + s * (i + 1), y - bate * Math.min(i, 2) + (i === 4 ? 1 : 0), 'ink'); }]);
    }
  }

  // Fundo do mar: bolhas sobem das rachaduras; caranguejos miúdos correm de lado
  if (id === 'fundo') {
    for (let i = 0; i < 12; i++) {
      const x = 40 + i * 110 + H(i, 22) * 70, P = 3 + H(i, 23) * 3, u = ((t + H(i, 24) * P) % P) / P, y0 = 110 + H(i, 25) * 50; if (longe(x)) continue;
      coisas.push([0, () => { for (let j = 0; j < 3; j++) { const v = (u + j * 0.13) % 1, py = y0 - v * (y0 - 10), px = x + Math.sin(v * 9 + i + j) * 2; const r = j === 0 ? 2 : 1; if (r > 1) { b.p(px - 1, py, 'mar', 3.2 - v); b.p(px + 1, py, 'mar', 3.2 - v); b.p(px, py - 1, 'mar', 3.6 - v); b.p(px, py + 1, 'mar', 2.4 - v); } else b.p(px, py, 'mar', 3.4 - v); } }]);
    }
    for (let s = 0; s < 3; s++) {
      const P = 5 + s, n = Math.floor((t + s * 2) / P), u = ((t + s * 2) % P) / 2.2; if (u > 1) continue;
      const dir = H(n, s, 26) > 0.5 ? 1 : -1, x = cam - vista.m + 30 + H(n, s, 27) * (260 + vista.m * 2) + dir * u * 60, y = 118 + H(n, s, 28) * 50, p = Math.round(Math.sin(t * 34));
      coisas.push([y, () => { b.rect(x - 2, y - 2, 4, 2, 'rust', 2.2); b.p(x - 3, y - 3 + p, 'rust', 2.8); b.p(x + 2, y - 3 - p, 'rust', 2.8); for (const q of [-2, 0, 1]) b.p(x + q, y, 'rust', 1.2); }]);
    }
  }

  // o faroleiro: o ar frio sai da boca quando ele está parado; com a chama no fim, ele tosse
  if (f.estado === 'livre' || f.estado === 'ataque') {
    const boca = { x: f.x + f.lado * 6, y: f.y - 19 }, fraco = f.chama < FAROLEIRO.chama * 0.25;
    const ciclo = t % 3.2, tosse = fraco && ciclo < 0.6 ? ciclo / 0.6 : -1, sopro = f.andando ? -1 : ((t + 0.3) % 2.6) / 1.2;
    // uma nuvem que cresce e se desfaz: pontos espalhados num círculo, cada vez mais raros
    const nuvem = (k: number, raio: number, longe: number, mat: string, forte: number) => coisas.push([f.y + 1, () => {
      const cx = boca.x + f.lado * (2 + k * longe), cy = boca.y - k * 4, r = 1 + k * raio;
      for (let j = 0; j < r * r * 3; j++) { const a = H(j, 61) * 6.28, d = Math.sqrt(H(j, 62)) * r; if (H(j, 63) < 0.95 - k * 0.8) b.p(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, mat, forte - k * 0.8); }
    }]);
    if (tosse >= 0) { nuvem(tosse, 4, 12, 'stone', 3.6); if (tosse > 0.25) nuvem(tosse - 0.25, 3, 9, 'stone', 3.4); } // tosse em dois golpes
    else if (sopro >= 0 && sopro <= 1) nuvem(sopro, 2.4, 7, 'bone', 3);
  }
  void luzes;
}
