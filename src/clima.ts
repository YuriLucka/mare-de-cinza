// O ar de cada bairro: neblina que corre em camadas e, onde há tempestade, relâmpagos com o trovão logo depois.
import { H, BAY } from './arte/pixel.js';
import type { NomeBairro } from './jogo/bairros';

/** cor da neblina; de: altura onde ela começa a engrossar (0 = céu, 180 = chão); forca: densidade máxima; vel: quanto corre; raios: se há tempestade. */
interface Ceu { cor: [number, number, number]; de: number; forca: number; vel: number; grao: number; raios: boolean }
export const CEUS: Record<NomeBairro, Ceu> = {
  rua: { cor: [150, 172, 178], de: 95, forca: 0.6, vel: 7, grao: 1, raios: true }, // névoa do mar, baixa, entrando pela mureta
  doca: { cor: [120, 112, 104], de: 70, forca: 0.55, vel: 5, grao: 1, raios: true }, // fumaça das oficinas misturada à chuva
  aqueduto: { cor: [150, 196, 192], de: 120, forca: 0.62, vel: 3, grao: 1, raios: false }, // vapor rente à água
  estrada: { cor: [236, 230, 218], de: 60, forca: 0.45, vel: 26, grao: 2, raios: true }, // sal levantado pelo vento, tempestade seca
  fundo: { cor: [70, 54, 110], de: 40, forca: 0.6, vel: 2, grao: 1, raios: false }, // turvo do fundo
};
/** De quanto em quanto tempo pode cair um raio, e quanto o trovão demora. */
export const RAIO = { ciclo: 9, chance: 0.55, trovao: 1.1 };

/** Instante do raio do ciclo n (ou -1 se esse ciclo passa sem raio). */
const inicio = (n: number) => H(n, 92) < RAIO.chance ? n * RAIO.ciclo + 1 + H(n, 91) * (RAIO.ciclo - 3) : -1;
/** Clarão do relâmpago no instante t: 0 sem raio, 1 no pico. Dois estalos, depois a luz morre. */
export function relampago(id: NomeBairro, t: number) {
  if (!CEUS[id].raios) return 0;
  const n = Math.floor(t / RAIO.ciclo), u = t - inicio(n); if (inicio(n) < 0 || u < 0 || u > 0.6) return 0;
  return u < 0.05 ? 1 : u < 0.11 ? 0.15 : u < 0.16 ? 0.85 : Math.max(0, 1 - (u - 0.16) / 0.44) * 0.35;
}
/** Se o trovão de algum raio soa entre t0 e t1. */
export function trovoou(id: NomeBairro, t0: number, t1: number) {
  if (!CEUS[id].raios) return false;
  for (let n = Math.floor((t0 - RAIO.trovao) / RAIO.ciclo); n <= Math.floor((t1 - RAIO.trovao) / RAIO.ciclo); n++) { const s = inicio(n); if (s >= 0 && s + RAIO.trovao > t0 && s + RAIO.trovao <= t1) return true; }
  return false;
}

// a neblina é pintada em meia resolução e ampliada sem suavizar: fica em blocos, como o resto do jogo
let tela: HTMLCanvasElement | null = null, img: ImageData, feita = -1, de = '';
/** Neblina sobre a cena. cam: onde a câmera está, para a neblina ficar presa ao mundo e correr com o vento. */
export function neblina(g: CanvasRenderingContext2D, id: NomeBairro, t: number, cam: number, mais = 1) {
  const C = CEUS[id], W = 160, A = 90;
  if (!tela) { tela = document.createElement('canvas'); tela.width = W; tela.height = A; img = tela.getContext('2d')!.createImageData(W, A); }
  const quem = id + Math.round(cam / 8); if (Math.abs(t - feita) >= 1 / 30 || quem !== de) { feita = t; de = quem; pinta(C, t, cam, mais); } // a neblina anda devagar: basta refazer a 30 quadros por segundo
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(tela, 0, 0, 320, 180); g.restore();
}
function pinta(C: Ceu, t: number, cam: number, mais: number) {
  const W = 160, A = 90, d = img.data, [r, gg, bb] = C.cor;
  for (let y = 0; y < A; y++) {
    const fundo = Math.max(0, Math.min(1, (y * 2 - C.de) / 60)); // engrossa para baixo
    for (let x = 0; x < W; x++) {
      const wx = x + cam / 2 - t * C.vel, i = (y * W + x) * 4;
      const n = Math.sin(wx * 0.045 + y * 0.11) + Math.sin(wx * 0.021 - t * 0.3 + y * 0.05) * 1.3 + Math.sin(wx * 0.09 + t * 0.7) * 0.4; // faixas que se misturam
      let a = Math.max(0, n * 0.4 + 0.35) * fundo * C.forca * mais;
      if (C.grao > 1 && H(Math.floor(wx), y, Math.floor(t * 10)) > 0.97) a += 0.25; // grãos de sal soltos
      a = a + BAY[(y & 3) * 4 + (x & 3)] * 0.08; // pontilhado, para não virar degradê liso
      d[i] = r; d[i + 1] = gg; d[i + 2] = bb; d[i + 3] = Math.max(0, Math.min(1, a)) * 255;
    }
  }
  tela!.getContext('2d')!.putImageData(img, 0, 0);
}
/** O raio no céu e o clarão. Chamado depois da cena pintada. */
export function desenhaRaio(g: CanvasRenderingContext2D, id: NomeBairro, t: number) {
  const k = relampago(id, t); if (!k) return;
  g.fillStyle = `rgba(214,228,255,${k * 0.28})`; g.fillRect(0, 0, 320, 180);
  if (k < 0.5) return;
  const n = Math.floor(t / RAIO.ciclo); let x = 40 + H(n, 93) * 240, y = 0;
  g.fillStyle = '#eef4ff';
  while (y < 70) { const nx = x + (H(n, y, 94) - 0.5) * 14, ny = y + 4 + H(n, y, 95) * 6; for (let i = 0; i <= 8; i++) g.fillRect(Math.round(x + (nx - x) * i / 8), Math.round(y + (ny - y) * i / 8), 1, 1); if (H(n, y, 96) > 0.8) for (let j = 1; j < 9; j++) g.fillRect(Math.round(nx + j * (H(n, y, 97) > 0.5 ? 1 : -1)), Math.round(ny + j * 1.4), 1, 1); x = nx; y = ny; }
}
/** Quando cai o próximo raio a partir de t (para o mock poder chamar um na hora). */
export function proximoRaio(t: number) { for (let n = Math.floor(t / RAIO.ciclo); ; n++) { const s = inicio(n); if (s >= t) return s; } }
