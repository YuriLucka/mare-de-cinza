// A travessia entre dois lugares: o faroleiro anda até a passagem e some nela; depois, ou a porta
// fecha no escuro (do bairro para o chefe), ou a carta mostra o caminho (do chefe para o bairro seguinte);
// no fim ele sai da outra ponta da passagem, já no lugar novo.
import type { Entrada, Mundo } from './jogo/mundo';
import { desenha, type Cinema } from './desenho';
import { carta, PONTOS } from './arte/carta.js';

export interface Ponto { x: number; y: number }
export interface Lado { mundo: Mundo; alvo: Ponto; extra?: Cinema['extra'] }
export type Meio = { tipo: 'porta' } | { tipo: 'carta'; de: number; para: number; paradas: { visto: boolean; aceso: boolean; chefe: boolean }[] };
export interface Roteiro { sai: Lado; meio: Meio; chega?: Lado; frase: string }

export const TEMPO = { entra: 0.8, porta: 1.1, carta: 4.6, chega: 2.4, maxAnda: 5 };
const entre = (x: number) => Math.max(0, Math.min(1, x));

export class Travessia {
  etapa: 'anda' | 'entra' | 'meio' | 'chega' | 'fim' = 'anda'; t = 0; private papel: HTMLCanvasElement | null = null; private parado = 0;
  constructor(readonly r: Roteiro) {}
  /** O que o jogo mostra em texto, por cima da tela. */
  get texto() { return this.etapa === 'meio' && this.r.meio.tipo === 'carta' && this.t > 0.6 ? this.r.frase : ''; }
  get fim() { return this.etapa === 'fim'; }
  pula() { this.etapa = 'fim'; }

  passo(dt: number) {
    this.t += dt; const { sai, meio, chega } = this.r;
    if (this.etapa === 'anda') { if (this.anda(sai.mundo, sai.alvo, dt) || this.t > TEMPO.maxAnda) this.vai('entra'); }
    else if (this.etapa === 'entra') { this.anda(sai.mundo, sai.alvo, dt); if (this.t > TEMPO.entra) this.vai('meio'); }
    else if (this.etapa === 'meio') { if (this.t > (meio.tipo === 'carta' ? TEMPO.carta : TEMPO.porta)) this.vai(chega ? 'chega' : 'fim'); }
    else if (this.etapa === 'chega' && chega) { this.anda(chega.mundo, chega.alvo, dt); if (this.t > TEMPO.chega) this.vai('fim'); }
  }
  private vai(e: Travessia['etapa']) { this.etapa = e; this.t = 0; }
  /** Leva o faroleiro até o ponto, sem pressa. Verdadeiro quando chegou. */
  private anda(m: Mundo, p: Ponto, dt: number) {
    const dx = p.x - m.f.x, dy = p.y - m.f.y, d = Math.hypot(dx, dy), e: Entrada = d > 3 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 };
    const x = m.f.x, y = m.f.y; m.passo(e, dt);
    this.parado = Math.hypot(m.f.x - x, m.f.y - y) < 0.05 ? this.parado + dt : 0; // preso numa parede ou já na porta: segue assim mesmo
    return d <= 3 || this.parado > 0.35;
  }

  desenha(g: CanvasRenderingContext2D, agora: number, dt: number) {
    const { sai, meio, chega } = this.r, t = this.t;
    if (this.etapa === 'anda' || this.etapa === 'entra') {
      const k = this.etapa === 'entra' ? entre(t / TEMPO.entra) : 0;
      desenha(g, sai.mundo, agora, dt, { semPainel: true, oculto: k * 1.2, extra: sai.extra }); return this.escuro(g, k);
    }
    if (this.etapa === 'meio') {
      if (meio.tipo === 'porta') { g.fillStyle = '#000'; g.fillRect(0, 0, g.canvas.width, 180); return; }
      g.fillStyle = '#050608'; g.fillRect(0, 0, g.canvas.width, 180); // a carta é 16:9; as margens ficam no escuro
      g.setTransform(1, 0, 0, 1, (g.canvas.width - 320) / 2, 0); this.desenhaCarta(g, meio, t, agora); g.setTransform(1, 0, 0, 1, 0, 0); return;
    }
    if (this.etapa === 'chega' && chega) {
      desenha(g, chega.mundo, agora, dt, { semPainel: t > 1.6 ? false : true, oculto: Math.max(0, 1 - t / 0.9), extra: chega.extra });
      return this.escuro(g, 1 - entre(t / 0.7));
    }
  }
  private escuro(g: CanvasRenderingContext2D, k: number) { if (k > 0) { g.fillStyle = `rgba(0,0,0,${k})`; g.fillRect(0, 0, g.canvas.width, 180); } }

  private desenhaCarta(g: CanvasRenderingContext2D, m: Extract<Meio, { tipo: 'carta' }>, t: number, agora: number) {
    this.papel ??= carta(m.paradas, m.de);
    g.fillStyle = '#050608'; g.fillRect(0, 0, 320, 180);
    const X = -1, Y = 30, [x0, y0] = PONTOS[m.de], [x1, y1] = PONTOS[m.para], ida = entre((t - 0.7) / 2.8);
    g.drawImage(this.papel, X, Y);
    // a linha nova, desenhada a tinta enquanto a lanterna anda
    g.fillStyle = '#7a1d14';
    for (let k = 0; k <= 60; k++) { const u = k / 60; if (u > ida) break; if (k % 6 < 3) g.fillRect(Math.round(X + x0 + (x1 - x0) * u), Math.round(Y + y0 + 5 + (y1 - y0) * u + Math.sin(u * Math.PI) * -6), 1, 1); }
    const lx = X + x0 + (x1 - x0) * ida, ly = Y + y0 + 5 + (y1 - y0) * ida + Math.sin(ida * Math.PI) * -6, pulsa = 0.6 + Math.sin(agora * 6) * 0.15;
    const luz = g.createRadialGradient(lx, ly, 0, lx, ly, 14); luz.addColorStop(0, `rgba(255,190,90,${pulsa})`); luz.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = luz; g.fillRect(lx - 14, ly - 14, 28, 28); g.fillStyle = '#ffe3a1'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 2, 2, 3);
    // vinheta e entrada/saída no escuro
    const v = g.createRadialGradient(160, 90, 60, 160, 90, 200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = v; g.fillRect(0, 0, 320, 180);
    this.escuro(g, Math.max(1 - entre(t / 0.5), entre((t - (TEMPO.carta - 0.5)) / 0.5)));
  }
}
