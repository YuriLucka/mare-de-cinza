// O medo na tela: o rosto do chefe no grito da virada, os olhos no apagão e a borda que fecha a cada batida do coração.
import { BAY, H } from './arte/pixel.js';
import { Arena } from './jogo/arena';
import { CemiterioDeNavios } from './jogo/naufragador';
import { Cisterna } from './jogo/aguadeiro';
import { Salina } from './jogo/salina';
import { FimDoMundo } from './jogo/cthulhu';
import { PAVOR } from './jogo/regras';
import type { Mundo } from './jogo/mundo';

/** Onde fica o rosto do chefe, em posição de mundo; os desenhos olham para a esquerda e viram com o lado. */
export function rosto(w: Mundo): [number, number] | null {
  if (w instanceof Arena) { const s = w.s; return [s.x - 2 * s.lado, s.y - s.altura - 100]; }
  if (w instanceof CemiterioDeNavios) { const n = w.n; return [n.x + 8 * n.lado, n.y - 80]; }
  if (w instanceof Cisterna) { const a = w.a; return [a.x + 36 * a.lado, a.y - 103]; }
  if (w instanceof Salina) { const v = w.v; return [v.x + 2 * v.lado, v.y - 98]; }
  if (w instanceof FimDoMundo) return [160, 59];
  return null;
}

/** O apagão na tela: tudo escurece menos em volta da lanterna, e só os olhos do chefe ficam acesos. g sem transformação; dx: deslocamento da câmera; (lx, ly): a lanterna na tela. */
export function apagaoNaTela(g: CanvasRenderingContext2D, w: Mundo, a: number, t: number, dx: number, lx: number, ly: number) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const W = g.canvas.width, v = g.createRadialGradient(lx, ly, 14, lx, ly, 70);
  v.addColorStop(0, 'rgba(3,4,8,0)'); v.addColorStop(1, `rgba(3,4,8,${0.62 * a})`); g.fillStyle = v; g.fillRect(0, 0, W, 180);
  const r = rosto(w); if (!r || a < 0.3) return g.restore();
  const pisca = Math.sin(t * 0.9) > 0.96 ? 0 : 1, k = (a - 0.3) / 0.7 * pisca, d = w instanceof FimDoMundo ? 7 : 3, x = Math.round(r[0] + dx), y = Math.round(r[1]);
  for (const s of [-1, 1]) { const ex = x + s * d; g.fillStyle = `rgba(200,40,24,${0.3 * k})`; g.fillRect(ex - 2, y - 2, 6, 5); g.fillStyle = `rgba(230,70,40,${0.8 * k})`; g.fillRect(ex - 1, y - 1, 4, 3); g.fillStyle = `rgba(255,190,110,${k})`; g.fillRect(ex, y, 2, 1); }
  g.restore();
}

/** A borda escura que aperta com o medo e fecha mais um pouco a cada batida. g em coordenadas de 320 por 180.
 *  Pintada ponto a ponto custava 6 ms por quadro; agora cada um dos 17 níveis é pintado uma vez e guardado. */
const BORDAS: HTMLCanvasElement[] = [];
function borda(n: number) {
  if (BORDAS[n]) return BORDAS[n];
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d')!, k = n / 16, L = Math.round(6 + 26 * k); g.fillStyle = '#16040a';
  const um = (x: number, y: number, d: number) => { if (BAY[(y & 3) * 4 + (x & 3)] + 0.5 < k * 1.15 * (1 - d / L) ** 1.6 * 1.6) g.fillRect(x, y, 1, 1); };
  for (let y = 0; y < 180; y++) {
    const dy = Math.min(y, 179 - y);
    if (dy < L) { for (let x = 0; x < 320; x++) um(x, y, Math.min(dy, x, 319 - x)); continue; }
    for (let x = 0; x < L; x++) { um(x, y, x); um(319 - x, y, x); }
  }
  return (BORDAS[n] = c);
}
export function coracaoNaTela(g: CanvasRenderingContext2D, medo: number, batida: number) {
  const n = Math.round(Math.min(1, medo * (0.55 + batida * 0.45)) * 16); if (n < 1) return;
  g.drawImage(borda(n), 0, 0);
}

let copia: HTMLCanvasElement | null = null;
/** O grito da virada: a câmera salta para o rosto do chefe, a tela inverte e sangra, e tudo treme. g na escala de 320 de largura; m: margem da tela larga. */
export function gritoNaTela(g: CanvasRenderingContext2D, w: Mundo, k: number, m: number) {
  const r = rosto(w); if (!r) return;
  const fim = PAVOR.grito, z = k < 0.06 ? 2 : k < fim - 0.25 ? 3 : 2;
  copia ??= document.createElement('canvas'); copia.width = g.canvas.width; copia.height = g.canvas.height;
  const c = copia.getContext('2d')!; c.drawImage(g.canvas, 0, 0);
  const sx = g.canvas.width / (320 + 2 * m), wq = 320 / z, hq = 180 / z, s = Math.round(Math.max(0, 6 - k * 5) * (H(k * 60, 7) - 0.5) * 2);
  const x0 = Math.max(0, Math.min(320 - wq, r[0] - wq / 2)) + m, y0 = Math.max(0, Math.min(180 - hq, r[1] - hq / 2 + 6));
  g.save(); g.setTransform(sx, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.drawImage(copia, (x0 + s / z) * sx, y0, wq * sx, hq, -4, -4 + Math.round(s * 0.6), 328 + 2 * m, 188);
  if (k < 0.09) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 320 + 2 * m, 180); g.globalCompositeOperation = 'source-over'; }
  const W = 320 + 2 * m, sangue = 0.35 + 0.25 * Math.max(0, 1 - k * 3) + 0.1 * Math.sin(k * 22) ** 2; // o centro fica nítido; o vermelho escuro fecha pelas bordas
  const v = g.createRadialGradient(W / 2, 90, 40, W / 2, 90, 190); v.addColorStop(0, 'rgba(120,8,16,0)'); v.addColorStop(0.55, `rgba(120,8,16,${sangue * 0.5})`); v.addColorStop(1, `rgba(40,2,6,${Math.min(1, sangue * 1.8)})`); g.fillStyle = v; g.fillRect(0, 0, W, 180);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,175,165)'; g.fillRect(0, 0, W, 180); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 300; i++) { const x = H(i, Math.floor(k * 30), 1) * (320 + 2 * m) | 0, y = H(i, Math.floor(k * 30), 2) * 180 | 0; g.fillStyle = i % 4 ? 'rgba(6,2,4,0.45)' : 'rgba(239,228,191,0.14)'; g.fillRect(x, y, 1, 1); }
  const f = Math.round(14 * Math.min(1, k * 8, (fim - k) * 8)); g.fillStyle = '#060a0f'; g.fillRect(0, 0, 320 + 2 * m, f); g.fillRect(0, 180 - f, 320 + 2 * m, f);
  g.restore();
}
