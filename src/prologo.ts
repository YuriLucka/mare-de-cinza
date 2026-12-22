// Abertura cinematográfica do jogo (proposta). As cenas são as da Introducao; aqui entram os planos e cortes,
// a câmera, a luz volumétrica, a legenda de cinema e a cartela com o nome do jogo.
import { vista } from './vista';
import { H } from './arte/pixel.js';
import { Introducao, FRASES } from './introducao';
import { letra } from './apresentacao';

const BARRA = 22;
type Plano = { ate: number; z: number; x0: number; y0: number; x1?: number; y1?: number; corte?: 'sangue' | 'branco' };
/** Planos de cada quadro da história: até que segundo vai, ampliação inteira, ponto da cena no centro (de x0,y0 a x1,y1). */
const PLANOS: Plano[][] = [
  [{ ate: 3.4, z: 1, x0: 160, y0: 100, y1: 88 }, { ate: 9, z: 2, x0: 230, y0: 52, x1: 252, y1: 40 }],
  [{ ate: 1.9, z: 3, x0: 262, y0: 30, x1: 262, y1: 26 }, { ate: 3.9, z: 1, x0: 160, y0: 90, corte: 'branco' }, { ate: 4.7, z: 3, x0: 104, y0: 106, corte: 'sangue' }, { ate: 9, z: 1, x0: 160, y0: 90 }],
  [{ ate: 3.6, z: 2, x0: 70, y0: 112, x1: 150, y1: 118 }, { ate: 9, z: 1, x0: 160, y0: 90 }],
  [{ ate: 1.9, z: 2, x0: 40, y0: 72, y1: 64 }, { ate: 3.2, z: 2, x0: 118, y0: 72, y1: 64, corte: 'sangue' }, { ate: 4.5, z: 2, x0: 206, y0: 72, y1: 64, corte: 'sangue' }, { ate: 5.8, z: 2, x0: 284, y0: 72, y1: 64, corte: 'sangue' }, { ate: 9, z: 1, x0: 160, y0: 90, corte: 'branco' }],
  [{ ate: 9, z: 1, x0: 160, y0: 90 }],
];

const entre = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (v: number) => { const k = entre(v); return k * k * (3 - 2 * k); };
let quadro: HTMLCanvasElement | undefined;

export class Prologo extends Introducao {
  private ini(k: number) { const l = PLANOS[this.quadro]; let a = 0; for (const p of l) { if (k < p.ate) return { p, a }; a = p.ate; } return { p: l[l.length - 1], a }; }

  desenha(g: CanvasRenderingContext2D, t: number, dt: number) {
    const q0 = this.quadro;
    if (this.calma) { super.desenha(g, t, dt); return; } // sem animação: os quadros parados de antes
    if (q0 >= FRASES.length) { super.desenha(g, t, dt); this.acabamento(g, t, entre((this.dura - this.k) / 0.8), false, true); return; }
    quadro ??= Object.assign(document.createElement('canvas'), { width: 320, height: 180 });
    this.preparaArte(); const q = quadro.getContext('2d')!, k = this.k;
    (this as any)[['vivo', 'apaga', 'lodo', 'sombras', 'chama'][q0]](q, k, t);
    this.luz(q, q0, k, t);
    const { p, a } = this.ini(k), u = suave((k - a) / (p.ate - a)), cx = p.x0 + ((p.x1 ?? p.x0) - p.x0) * u, cy = p.y0 + ((p.y1 ?? p.y0) - p.y0) * u;
    const w = 320 / p.z, h = 180 / p.z, tremor = q0 === 1 && k > 2.2 && k < 3.9 ? (1 - (k - 2.2) / 1.7) * 3 : 0;
    g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, 320, 180);
    g.drawImage(quadro, entre(cx - w / 2, 0, 320 - w), entre(cy - h / 2, 0, 180 - h), w, h, Math.round((H(t * 50, 1) - 0.5) * tremor), Math.round((H(t * 50, 2) - 0.5) * tremor), 320, 180);
    if (q0 === 4) this.nomeDoJogo(g, k, t);
    // corte: clarão ou véu de sangue no primeiro instante do plano
    const dk = k - a; if (p.corte && dk < 0.2) { g.fillStyle = p.corte === 'branco' ? `rgba(235,240,255,${(0.2 - dk) * 4})` : `rgba(140,10,18,${(0.2 - dk) * 4})`; g.fillRect(0, 0, 320, 180); }
    this.acabamento(g, t, 1, true);
    // a frase fica em texto da página (main.ts), nítida em qualquer tela, na faixa de baixo
    // entra e sai do preto, e pisca entre os planos
    const some = Math.max(1 - k * 1.4, (k - this.dura + 0.7) * 1.6, a > 0 ? 1 - dk * 7 : 0);
    if (some > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, some)})`; g.fillRect(0, 0, 320, 180); }
  }

  /** Luz que a cena sozinha não tem: o facho do farol, fumaça da lâmpada, relâmpagos, névoa, brasas. */
  private luz(q: CanvasRenderingContext2D, n: number, k: number, t: number) {
    q.globalCompositeOperation = 'lighter';
    if (n === 0 || (n === 1 && k < 1.7 && H(k * 14 | 0, 5) > 0.45)) { // o facho do farol
      const a = Math.PI + 0.12 + Math.sin(t * 0.5) * 0.16;
      const gr = q.createLinearGradient(262, 26, 262 + Math.cos(a) * 300, 26 - Math.sin(a) * 300); gr.addColorStop(0, 'rgba(255,225,160,0.42)'); gr.addColorStop(1, 'rgba(255,225,160,0)');
      q.fillStyle = gr; q.beginPath(); q.moveTo(262, 26); q.lineTo(262 + Math.cos(a - 0.09) * 340, 26 - Math.sin(a - 0.09) * 340); q.lineTo(262 + Math.cos(a + 0.09) * 340, 26 - Math.sin(a + 0.09) * 340); q.fill();
      const h = q.createRadialGradient(262, 26, 1, 262, 26, 40); h.addColorStop(0, 'rgba(255,240,200,0.55)'); h.addColorStop(1, 'rgba(255,200,140,0)'); q.fillStyle = h; q.fillRect(220, 0, 90, 70);
      q.fillStyle = 'rgba(255,230,190,0.35)'; q.fillRect(150, 26, 224, 1); // risco de lente
    }
    if (n === 0) for (let i = 0; i < 40; i++) { const x = (H(i, 1) * 320 + t * 6) % 320, y = 112 + H(i, 2) * 66; if (Math.sin(t * 3 + i * 7) > 0.85) { q.fillStyle = 'rgba(255,220,170,0.5)'; q.fillRect(x | 0, y | 0, 2, 1); } } // brilho no mar
    q.globalCompositeOperation = 'source-over';
    if (n === 1 && k > 1.5 && k < 4) for (let i = 0; i < 26; i++) { const s = ((k - 1.5) * 0.5 + H(i, 3)) % 1, x = 262 + Math.sin(i + s * 6) * 4 + s * 20, y = 24 - s * 30; q.fillStyle = `rgba(60,62,66,${0.5 * (1 - s)})`; q.fillRect(x - 2, y - 2, 4 + s * 6, 3 + s * 4); } // a lâmpada fumega
    if (n === 1 && ((k > 2.15 && k < 2.27) || (k > 2.4 && k < 2.46) || (k > 5.6 && k < 5.7))) { q.fillStyle = 'rgba(210,225,255,0.5)'; q.fillRect(0, 0, 320, 180); }
    if (n === 2) for (let i = 0; i < 6; i++) { const x = ((t * (6 + i * 2) + i * 80) % 440) - 60, y = 120 + i * 9, gr = q.createRadialGradient(x, y, 3, x, y, 64); gr.addColorStop(0, 'rgba(130,150,145,0.2)'); gr.addColorStop(1, 'rgba(130,150,145,0)'); q.fillStyle = gr; q.fillRect(x - 64, y - 30, 128, 60); }
    if (n === 3) { const gr = q.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, 'rgba(90,10,18,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgb(210,170,175)'; q.fillRect(0, 0, 320, 180); q.globalCompositeOperation = 'source-over'; q.fillStyle = gr; q.fillRect(0, 0, 320, 180);
      q.globalCompositeOperation = 'lighter'; for (const [i, x] of [40, 118, 206, 284].entries()) { const a = entre((k - 0.6 - i * 1.3) / 0.8); if (a <= 0) continue; const c = q.createRadialGradient(x, 80, 4, x, 80, 70); c.addColorStop(0, `rgba(170,30,30,${0.4 * a})`); c.addColorStop(1, 'rgba(60,8,12,0)'); q.fillStyle = c; q.fillRect(x - 70, 10, 140, 150); } q.globalCompositeOperation = 'source-over'; }
    if (n === 4) for (let i = 0; i < 30; i++) { const s = (t * (0.08 + H(i, 4) * 0.1) + H(i, 5)) % 1, x = 150 + (H(i, 6) - 0.5) * 120 + Math.sin(t + i) * 8, y = 130 - s * 140; q.fillStyle = `rgba(255,${150 + (i % 3) * 30},80,${0.8 * Math.sin(s * Math.PI) * entre((k - 2.1) / 1.4)})`; q.fillRect(x | 0, y | 0, 1, 1); } // brasas sobem da lanterna
  }

  /** O nome do jogo nasce da chama no fim do último quadro. */
  private nomeDoJogo(g: CanvasRenderingContext2D, k: number, t: number) {
    const a = (k - 4.4) / 1.2; if (a <= 0) return;
    const nome = 'MARÉ DE CINZA', z = 2, x0 = Math.round(160 - (nome.length * 9 * z) / 2) + 4;
    g.fillStyle = `rgba(0,0,0,${entre(a) * 0.55})`; g.fillRect(0, 22, 320, 40);
    [...nome].forEach((l, i) => { const p = a * 2 - Math.abs(i - 6) * 0.12; if (l !== ' ') letra(g, l, x0 + i * 9 * z + (p < 1 && H(i, Math.floor(t * 30)) > 0.8 ? 1 : 0), 30, z, p); });
    g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(160, 54, 4, 160, 54, 130); gr.addColorStop(0, `rgba(255,140,60,${0.18 * entre(a) * (0.85 + Math.sin(t * 9) * 0.15)})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 320, 120); g.globalCompositeOperation = 'source-over';
  }

  /** Grão de filme, cinza passando na frente, borda escura e as faixas. */
  /** Grão, cinza, vinheta e faixas. largo: a cena ocupa a tela larga inteira (a chegada à rua), e o acabamento também. */
  private acabamento(g: CanvasRenderingContext2D, t: number, faixa: number, cinza: boolean, largo = false) {
    const X0 = largo ? -vista.m : 0, W = largo ? vista.w : 320;
    for (let i = 0; i < 280 * W / 320; i++) { const x = X0 + H(i, Math.floor(t * 24), 1) * W | 0, y = H(i, Math.floor(t * 24), 2) * 180 | 0; g.fillStyle = i % 5 ? 'rgba(6,10,15,0.3)' : 'rgba(239,228,191,0.1)'; g.fillRect(x, y, 1, 1); }
    if (cinza) for (let i = 0; i < 8; i++) { const s = H(i, 21), x = ((H(i, 22) * 360 + t * (8 + s * 14)) % 380) - 30, y = (H(i, 23) * 200 + t * (5 + s * 6)) % 200 - 10, r = 2 + s * 4, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(200,190,170,${0.1 + s * 0.12})`); gr.addColorStop(1, 'rgba(200,190,170,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    const v = g.createRadialGradient(160, 90, 70, 160, 90, 200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)'); g.fillStyle = v; g.fillRect(X0, 0, W, 180);
    const f = Math.round(BARRA * faixa); if (f > 0) { g.fillStyle = '#000'; g.fillRect(X0, 0, W, f); g.fillRect(X0, 180 - f, W, f); }
  }
}
