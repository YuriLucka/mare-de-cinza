// Introdução cinematográfica dos chefes (proposta): o lugar com um presságio, dois closes com foco que puxa,
// a revelação com tranco e clarão, e a cartela do nome com aberração de lente. Usa os mesmos dados de CHEFES.
import { Buf, paint, H } from './arte/pixel.js';
import { rain } from './arte/hud.js';
import { CHEFES, letra, X, Y, type FaseChefe } from './apresentacao';
import type { Som } from './jogo/mundo';

const LUGAR = 2.4, CLOSE = 1.55, BARRA = 22; // segundos do plano do lugar; de cada close; altura das faixas (2.39:1)
type Luz = [number, number, number, number];

/** Presságio de cada lugar, desenhado por cima da cena (coordenadas da cena). p: -1 no lugar, 0.. closes, 99 revelação. */
const AR: Record<FaseChefe, (q: CanvasRenderingContext2D, t: number, p: number, k: number) => void> = {
  2: (q, t) => { // feixes de luz dos vitrais, com poeira dançando
    q.globalCompositeOperation = 'lighter';
    for (const [i, x] of [34, 106, 214, 286].entries()) {
      const a = 0.17 + Math.sin(t * 0.7 + i) * 0.05, gr = q.createLinearGradient(x, 20, x + 40, 170);
      gr.addColorStop(0, `rgba(255,196,130,${a})`); gr.addColorStop(1, 'rgba(255,150,90,0)');
      q.fillStyle = gr; q.beginPath(); q.moveTo(x - 12, 24); q.lineTo(x + 12, 24); q.lineTo(x + 62, 175); q.lineTo(x + 14, 175); q.fill();
      for (let j = 0; j < 14; j++) { const s = (H(j, i, 3) + t * 0.04 * (1 + H(j, i))) % 1, px = x - 8 + s * 50 + Math.sin(t + j) * 3 + H(j, i, 5) * 16, py = 26 + s * 145; q.fillStyle = `rgba(255,230,180,${0.6 * Math.sin(s * Math.PI)})`; q.fillRect(px | 0, py | 0, 1, 1); }
    }
    q.globalCompositeOperation = 'source-over';
  },
  3: (q, t, p, k) => { // névoa baixa que corre, e um raio que recorta o casco
    for (let i = 0; i < 7; i++) { const x = ((t * (8 + i * 3) + i * 70) % 460) - 70, y = 118 + i * 7, gr = q.createRadialGradient(x, y, 4, x, y, 70); gr.addColorStop(0, 'rgba(150,175,165,0.22)'); gr.addColorStop(1, 'rgba(150,175,165,0)'); q.fillStyle = gr; q.fillRect(x - 70, y - 30, 140, 60); }
    const raio = (p === -1 && k > 1.3 && k < 1.42) || (p === 99 && k < 0.1);
    if (raio) { q.fillStyle = 'rgba(220,235,255,0.55)'; q.fillRect(0, 0, 320, 180); q.strokeStyle = '#f4f8ff'; q.lineWidth = 1; q.beginPath(); let x = 70 + H(Math.floor(t), 9) * 60; q.moveTo(x, 0); for (let y = 0; y < 70; y += 6) { x += (H(y, Math.floor(t), 4) - 0.5) * 14; q.lineTo(x, y); } q.stroke(); }
  },
  4: (q, t) => { // reflexo da água nas paredes, tremendo
    q.globalCompositeOperation = 'lighter';
    for (let y = 8; y < 100; y += 3) for (let x = 0; x < 320; x += 4) { const v = Math.sin(x * 0.09 + t * 1.7 + Math.sin(y * 0.13 + t)) + Math.sin(y * 0.21 - t * 1.3 + x * 0.03); if (v > 1.35) { q.fillStyle = `rgba(120,210,225,${(v - 1.35) * 0.45 * (1 - y / 110)})`; q.fillRect(x, y, 4, 2); } }
    q.globalCompositeOperation = 'source-over';
  },
  5: (q, t) => { // sol rasante: névoa quente em faixas e o brilho dele
    q.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { const y = 70 + i * 16 + Math.sin(t * 0.3 + i) * 3; q.fillStyle = `rgba(255,170,110,${0.035 + i * 0.006})`; q.fillRect(0, y, 320, 5 + i); }
    const gr = q.createRadialGradient(70, 74, 2, 70, 74, 90); gr.addColorStop(0, 'rgba(255,210,150,0.28)'); gr.addColorStop(1, 'rgba(255,160,100,0)'); q.fillStyle = gr; q.fillRect(0, 0, 320, 180);
    q.globalCompositeOperation = 'source-over';
  },
  6: (q, t, p) => { // o farol ainda gira, varrendo a chuva
    if (p >= 1 && p !== 99) return;
    const a = t * 0.9, x0 = 294, y0 = 24;
    q.globalCompositeOperation = 'lighter';
    for (const s of [0, Math.PI]) { const c = a + s, gr = q.createLinearGradient(x0, y0, x0 + Math.cos(c) * 300, y0 + Math.sin(c) * 60); gr.addColorStop(0, 'rgba(255,235,170,0.6)'); gr.addColorStop(1, 'rgba(255,235,170,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x0 + Math.cos(c - 0.08) * 340, y0 + Math.sin(c - 0.08) * 70); q.lineTo(x0 + Math.cos(c + 0.08) * 340, y0 + Math.sin(c + 0.08) * 70); q.fill(); }
    q.globalCompositeOperation = 'source-over';
  },
};

let cena: any, quadro: HTMLCanvasElement, tmp: HTMLCanvasElement;
const tela = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; return c; };

export class Cinematica {
  t = 0; private tocados = -1; private saindo = -1; private batida = 0.5;
  readonly c; readonly n: number;
  constructor(readonly fase: FaseChefe, calma = false) { this.c = CHEFES[fase]; this.n = this.c.closes.length; if (calma) this.pula(); }
  get chefe() { return this.c; }
  private pula() { this.t = this.revela; this.tocados = Math.max(this.tocados, this.n - 1); this.batida = Infinity; }
  /** Primeiro toque pula para o nome; o seguinte começa a luta. */
  avanca() { if (this.t < this.revela) this.pula(); else if (this.saindo < 0 && this.t > this.revela + 0.25) this.saindo = 0; }
  /** O título e a história entram depois do nome. */
  get mostraTexto() { return this.t > this.revela + 1.6 && this.saindo < 0; }
  get fim() { return this.saindo >= 0.45; }
  private get dura() { return this.n > 2 ? 1.1 : CLOSE; }
  /** Começo da revelação. */
  get revela() { return LUGAR + this.n * this.dura; }
  /** -1 lugar, 0..n-1 closes, n revelação; k: segundos dentro do plano. */
  onde(t = this.t): [number, number] { if (t < LUGAR) return [-1, t]; const i = Math.floor((t - LUGAR) / this.dura); return i >= this.n ? [this.n, t - this.revela] : [i, t - LUGAR - i * this.dura]; }

  passo(dt: number): Som[] {
    this.t += dt; if (this.saindo >= 0) this.saindo += dt; const [p] = this.onde(), sons: Som[] = [];
    if (this.t >= this.batida && this.batida < this.revela) { sons.push('coracao'); this.batida += 0.9 - 0.5 * Math.min(1, this.t / this.revela); } // o coração acelera até o nome
    while (this.tocados < p) { this.tocados++; if (this.tocados >= 0) { if (this.tocados === this.n) sons.push('profana'); sons.push(this.c.sons[this.tocados]); } }
    return sons;
  }

  desenha(g: CanvasRenderingContext2D) {
    const { c, n, t } = this, [p, k] = this.onde();
    cena ??= new Buf(320, 180); quadro ??= tela(); tmp ??= tela();
    const q = quadro.getContext('2d')!, plano = p < 0 ? n : p, revela = p === n;
    cena.copy(c.fundo); c.chao?.(cena, t, plano, revela ? k : 0.3);
    if (c.cena) c.cena(cena, t, p < 0 ? 0 : plano, revela ? k : p < 0 ? 0 : k);
    else { cena.shade(c.x ?? X, Y + 1, 38, 8, -1.1); cena.spr(c.x ?? X, Y, (b: any) => c.corpo!(b, t), { grande: true, flip: true, claro: c.claro ?? 0 }); }
    // no plano do lugar, o chefe é só uma silhueta: a luz da revelação, bem fraca
    const l = c.luz(plano, revela ? k : p < 0 ? 2 : k, t), luzes: Luz[] = p < 0 ? l.luzes.map(([x, y, r, f]) => [x, y, r, f * 0.45] as Luz) : l.luzes;
    paint(q, cena, p < 0 ? l.base * 0.6 + 0.07 : l.base, luzes, p < 0 ? undefined : l.feixe);
    rain(q, t, c.chuva, 320, 180); c.ar?.(q, t); AR[this.fase](q, t, revela ? 99 : p, k);

    g.imageSmoothingEnabled = false; g.fillStyle = '#060a0f'; g.fillRect(0, 0, 320, 180);
    let foco = 0, aberra = 0;
    if (p >= 0 && p < n) { // close: ampliação inteira, deslize lento e o foco que puxa no começo
      const z = 3, [px, py] = c.closes[p], [x, y] = c.cena ? [px, py] : [(c.x ?? X) - px, Y + py], w = 320 / z, h = 180 / z, d = (p % 2 ? -1 : 1) * (k - this.dura / 2) * 5;
      foco = Math.max(0, 3 - k * 9); aberra = Math.max(0, 2 - k * 10);
      g.filter = foco > 0.1 ? `blur(${foco.toFixed(1)}px)` : 'none';
      g.drawImage(quadro, Math.round(Math.max(0, Math.min(320 - w, x - w / 2 + d))), Math.round(Math.max(0, Math.min(180 - h, y - h / 2 + d * 0.3))), w, h, 0, 0, 320, 180);
      g.filter = 'none';
    } else if (revela) { // tranco: um instante em 2x no peito, e solta para o quadro inteiro tremendo
      const s = Math.round(Math.max(0, 6 - k * 10)), dx = Math.round((H(t * 60, 1) - 0.5) * s), dy = Math.round((H(t * 60, 2) - 0.5) * s);
      if (k < 0.14) { const [cx, cy] = c.cena ? [160, 80] : [(c.x ?? X) - 4, Y - 60]; g.drawImage(quadro, Math.max(0, Math.min(160, cx - 80)), Math.max(0, Math.min(90, cy - 45)), 160, 90, dx, dy, 320, 180); }
      else g.drawImage(quadro, dx, dy);
      aberra = Math.max(0, 4 - k * 6);
    } else { // o lugar: entra do preto, com uma descida lenta
      const dy = Math.round(Math.max(0, (1 - k / LUGAR) * 10)); g.drawImage(quadro, 0, -10 + dy);
    }
    if (aberra > 0.3) this.aberracao(g, Math.round(aberra));
    this.flares(g, luzes, p, k);
    this.particulas(g, t);
    if (revela && k < 0.22) { g.fillStyle = k < 0.05 ? 'rgba(255,240,220,0.9)' : `rgba(150,12,20,${(0.22 - k) / 0.17 * 0.8})`; g.fillRect(0, 0, 320, 180); }
    if (revela) this.nome(g, k);
    // grão, borda escura e faixas de cinema
    for (let i = 0; i < 300; i++) { const x = H(i, Math.floor(t * 24), 1) * 320 | 0, y = H(i, Math.floor(t * 24), 2) * 180 | 0; g.fillStyle = i % 5 ? 'rgba(6,10,15,0.35)' : 'rgba(239,228,191,0.12)'; g.fillRect(x, y, 1, 1); }
    const v = g.createRadialGradient(160, 90, 60, 160, 90, 195); v.addColorStop(0, 'rgba(6,2,4,0)'); v.addColorStop(1, 'rgba(6,2,4,0.78)'); g.fillStyle = v; g.fillRect(0, 0, 320, 180);
    const f = Math.round(BARRA * Math.min(1, t * 2)); g.fillStyle = '#000'; g.fillRect(0, 0, 320, f); g.fillRect(0, 180 - f, 320, f);
    // entre os planos, a tela pisca no preto
    const corte = p >= 0 && p < n ? Math.max(1 - k * 5, (k - this.dura + 0.12) * 8) : p < 0 ? Math.max(1 - k * 1.5, (k - LUGAR + 0.15) * 7) : 0;
    const fecha = Math.max(corte, this.saindo >= 0 ? this.saindo / 0.45 * 1.2 : 0);
    if (fecha > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, fecha)})`; g.fillRect(0, 0, 320, 180); }
  }

  /** Separa o vermelho do resto, como lente velha no tranco. */
  private aberracao(g: CanvasRenderingContext2D, d: number) {
    const m = tmp.getContext('2d')!; m.globalCompositeOperation = 'copy'; m.drawImage(g.canvas, 0, 0, 320, 180, 0, 0, 320, 180);
    m.globalCompositeOperation = 'multiply'; m.fillStyle = '#ff0000'; m.fillRect(0, 0, 320, 180); m.globalCompositeOperation = 'source-over';
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#00ffff'; g.fillRect(0, 0, 320, 180);
    g.globalCompositeOperation = 'lighter'; g.drawImage(tmp, d, 0); g.globalCompositeOperation = 'source-over';
  }

  /** Riscos horizontais de lente anamórfica nas luzes fortes. */
  private flares(g: CanvasRenderingContext2D, luzes: Luz[], p: number, k: number) {
    if (p >= 0 && p < this.n) return;
    g.globalCompositeOperation = 'lighter';
    for (const [x, y0, , f] of luzes) {
      if (f < 0.35) continue; const y = y0 - (p < 0 ? 10 - Math.max(0, (1 - k / LUGAR) * 10) : 0), a = Math.min(0.5, (f - 0.3) * 0.6);
      const gr = g.createLinearGradient(x - 160, 0, x + 160, 0); gr.addColorStop(0, 'rgba(120,170,255,0)'); gr.addColorStop(0.5, `rgba(200,220,255,${a})`); gr.addColorStop(1, 'rgba(120,170,255,0)');
      g.fillStyle = gr; g.fillRect(x - 160, y, 320, 1); g.fillStyle = `rgba(255,240,210,${a * 0.6})`; g.fillRect(x - 3, y - 1, 7, 3);
    }
    g.globalCompositeOperation = 'source-over';
  }

  /** Cinza grande e desfocada passando na frente da câmera. */
  private particulas(g: CanvasRenderingContext2D, t: number) {
    for (let i = 0; i < 9; i++) {
      const s = H(i, 11), x = ((H(i, 12) * 360 + t * (10 + s * 18)) % 380) - 30, y = (H(i, 13) * 200 + t * (6 + s * 8) + Math.sin(t + i) * 6) % 200 - 10, r = 2 + s * 4;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(200,190,170,${0.12 + s * 0.12})`); gr.addColorStop(1, 'rgba(200,190,170,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  /** Nome em osso e sangue, com a lente rasgando no começo, e o título por baixo. */
  private nome(g: CanvasRenderingContext2D, k: number) {
    const c = this.c, k2 = k - 0.35; if (k2 < 0) return;
    const e = Math.min(1, k2 * 2), gr = g.createLinearGradient(0, 0, 230, 0); gr.addColorStop(0, `rgba(0,0,0,${0.75 * e})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 70, 230, 90);
    if (c.artigo) letra(g, c.artigo, 15, 80, 1, (k2 - 0.1) * 3);
    [...c.nome].forEach((l, i) => letra(g, l, 14 + i * 18, 102, 2, (k2 - 0.15 - i * 0.04) * 2.6));
    if (k2 < 0.6) for (let j = 0; j < 4; j++) { // fatias deslocadas: o nome nasce rasgado
      const y = 102 + Math.floor(H(j, Math.floor(k * 40)) * 26), h = 1 + Math.floor(H(j, 3) * 3), d = Math.round((H(j, Math.floor(k * 40), 2) - 0.5) * 14 * (1 - k2 / 0.6));
      g.drawImage(g.canvas, 0, y, 230, h, d, y, 230, h);
    }
    const r = Math.max(0, Math.min(1, (k2 - 0.6) * 2)), w = c.nome.length * 18 - 2;
    g.fillStyle = '#8c1018'; g.fillRect(14, 132, Math.round(w * r), 1); g.fillStyle = '#d8302c'; g.fillRect(14, 132, Math.round(w * r * 0.3), 1);
    // título e história entram em texto da página (main.ts), legíveis em qualquer tela
  }
}
