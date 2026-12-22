// Introdução do jogo: cinco quadros contam o que houve, e o faroleiro chega à rua sem corte até o controle.
import { Buf, paint, H } from './arte/pixel.js';
import { vista } from './vista';
import { keeper, sineira } from './arte/figuras.js';
import { naufragador } from './arte/naufragador.js';
import { aguadeiro } from './arte/aguadeiro.js';
import { viuva } from './arte/viuva.js';
import { porto, veleiro, gente, portaFarol } from './arte/historia.js';
import { rain } from './arte/hud.js';
import { fundoCemiterio } from './desenhoNaufragador';
import { desenha } from './desenho';
import { RuaDoPorto } from './jogo/rua';
import type { Som } from './jogo/mundo';

export const FRASES = [
  'Por cem anos, o farol nunca dormiu.',
  'Numa noite ele se apagou. E o mar foi embora.',
  'Os que desceram ao lodo para procurá-lo voltaram diferentes.',
  'Alguns tentaram trazer o mar de volta. Nenhum conseguiu.',
  'Resta uma chama. E quem cuidava dela.',
];
const DURA = [6, 7.5, 7, 7.5, 7], CHEGADA = FRASES.length;
const PORTA = -168, INICIO = 60, VEL = 46; // de onde ele sai e onde o jogo começa
const SAI = 1.5, ANDA = (INICIO - PORTA) / VEL, TITULO = SAI + ANDA - 1.6;
const DURA_CHEGADA = TITULO + 4.2;
// [segundo dentro do quadro, som]
const SONS: [number, Som][][] = [
  [[0.1, 'ondas'], [2.9, 'ondas']],
  [[0.1, 'ondas'], [1.7, 'lente'], [2.4, 'agua'], [3.6, 'jato'], [5.2, 'vento']],
  [[0.2, 'vento'], [3.2, 'vento'], [5, 'aviso']],
  [[0.7, 'sino'], [2, 'corrente'], [3.3, 'agua'], [4.6, 'pranto']],
  [[0.3, 'vento'], [1.6, 'troca'], [2.1, 'querosene']],
  [[0.4, 'arca'], [SAI + 1.6, 'estaca'], [2.6, 'vento'], [DURA_CHEGADA - 1.4, 'sino']],
];
const entre = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (v: number) => { const k = entre(v); return k * k * (3 - 2 * k); };
let dia: any, noite: any, b: any, quadro: HTMLCanvasElement | undefined;

export class Introducao {
  quadro = 0; k = 0; fim = false; mundo = new RuaDoPorto();
  private tocados = 0;
  constructor(protected calma = false) { this.poe(); }

  get texto() { return this.quadro < CHEGADA && this.k > 0.5 && this.k < DURA[this.quadro] - 0.35 ? FRASES[this.quadro] : ''; }
  get titulo() { return this.quadro === CHEGADA && this.k > this.t0(TITULO) && this.k < this.dura - 0.9; }
  private t0(v: number) { return this.calma ? 0.2 : v; }
  protected get dura() { return this.quadro < CHEGADA ? DURA[this.quadro] : this.calma ? 4 : DURA_CHEGADA; }

  avanca() { if (this.k < 0.25) return; if (this.quadro === CHEGADA) this.fim = true; else this.vai(this.quadro + 1); }
  private vai(q: number) { this.quadro = q; this.k = 0; this.tocados = 0; }

  passo(dt: number): Som[] {
    this.k += dt;
    if (this.k >= this.dura) { if (this.quadro === CHEGADA) { this.fim = true; this.k = this.dura; } else this.vai(this.quadro + 1); }
    if (this.quadro === CHEGADA) this.poe();
    const s: Som[] = [], l = SONS[this.quadro];
    while (this.tocados < l.length && this.k >= l[this.tocados][0]) s.push(l[this.tocados++][1]);
    return s;
  }
  /** Coloca o faroleiro e a câmera no ponto certo da chegada. No fim, é o mesmo lugar em que a rua começa. */
  private poe() {
    const f = this.mundo.f, a = this.calma ? 1 : entre((this.k - SAI) / ANDA);
    f.x = PORTA + (INICIO - PORTA) * a; f.y = 92 + 48 * suave(a * 1.5); f.andando = a > 0 && a < 1;
    this.mundo.cam = -320 * (1 - suave(a * 1.05 - 0.05));
  }

  /** O quadro de pixels em que todas as cenas pintam. */
  protected get tela() { return b; }
  protected get noite() { return noite; }
  protected get dia() { return dia; }
  protected preparaArte() { dia ??= porto(false); noite ??= porto(true); b ??= new Buf(320, 180); }
  desenha(g: CanvasRenderingContext2D, t: number, dt: number) {
    this.preparaArte();
    // sem animação, cada quadro mostra direto o seu instante final
    const { quadro: q } = this, k = this.calma ? 5.6 : this.k, tv = this.calma ? 1 : t;
    if (q === CHEGADA) this.chegada(g, t, dt);
    else [this.vivo, this.apaga, this.lodo, this.sombras, this.chama][q].call(this, g, k, tv);
    const some = q === CHEGADA ? 1 - this.k * 1.6 : Math.max(1 - this.k * 1.8, (this.k - this.dura + 0.55) * 1.9);
    if (some > 0) { g.fillStyle = `rgba(6,10,15,${Math.min(1, some)})`; g.fillRect(-vista.m, 0, vista.w, 180); }
    // faixas de cinema, que se abrem quando o controle passa para você
    const f = Math.round(14 * (q === CHEGADA ? entre((this.dura - this.k) / 0.8) : 1));
    if (q < CHEGADA) for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(6,10,15,0.22)'; g.fillRect(0, 136 + i * 4, 320, 44); } // fundo escuro em degraus para a frase
    g.fillStyle = '#060a0f'; g.fillRect(-vista.m, 0, vista.w, f); g.fillRect(-vista.m, 180 - f, vista.w, f); // cobre também as margens da tela larga
  }

  protected agua(t: number, ate: number, tom: number) { // mar da linha do horizonte até a beira; abaixo dela, lodo
    for (let y = 104; y < 180; y++) for (let x = 0; x < 320; x++) {
      if (b.m[y * 320 + x] && y < 112 && x > 204) continue; // pedras do farol
      const beira = ate + Math.sin(x * 0.05) * 3 + H(x >> 2, 4) * 2;
      if (y > beira) { const s = Math.sin(x * 0.04 + y * 0.5) + Math.sin(x * 0.013 - y * 0.21); b.p(x, y, s > 1.1 ? 'water' : 'mud', s > 1.1 ? 0.6 : H(x >> 2, y, 2) * 0.7 - 0.1); continue; }
      const p = (y - 100) / 80, o = Math.sin(x * 0.09 / (0.4 + p) + t * 1.4 + y * 0.9) + Math.sin(x * 0.03 - t * 0.8 + y * 0.37);
      b.p(x, y, 'mar', tom + (o > 1.25 ? 1.5 : o > 0.7 ? 0.5 : 0) + (y > beira - 2 && ate < 178 ? 1.6 : 0));
    }
  }
  protected farol(t: number, forca: number, luzes: number[][]) {
    if (forca <= 0) return;
    b.rect(257, 22, 11, 9, 'fire'); b.rect(260, 24, 5, 6, 'hot'); for (const x of [256, 262, 268]) b.rect(x, 21, 1, 11, 'bronze', 0.8);
    luzes.push([262, 26, 70, 0.8 * forca]);
    const a = Math.PI + 0.12 + Math.sin(t * 0.5) * 0.16; for (let i = 1; i < 9; i++) luzes.push([262 + Math.cos(a) * i * 26, 26 - Math.sin(a) * i * 26, 18 + i * 3, 0.3 * forca * (1 - i / 11)]);
  }
  protected barcos(t: number, seco: number) {
    for (const [x, y, v] of [[60, 128, 1], [148, 146, -1], [206, 126, 1]]) {
      const caido = entre(seco * 2 - (170 - y) / 45), X = x + (this.calma ? 0 : Math.sin(t * 0.14 + x) * 10 * (1 - caido));
      b.shade(X, y + 1, 17, 3); b.spr(X, y + Math.sin(t * 1.5 + x) * 1.5 * (1 - caido) + caido * 3, (q: any) => {
        if (caido < 0.5) return veleiro(q);
        q.poly([[-15, -8], [14, -2], [10, 1], [-12, -1]], 'wood', 0.2); q.line(0, -5, 17, -22, 1, 'wood', 0.6); q.poly([[4, -8], [17, -21], [19, -6]], 'bone', -0.6);
      }, { flip: v < 0 });
    }
  }
  protected vivo(g: CanvasRenderingContext2D, _k: number, t: number) {
    const l: number[][] = []; b.copy(dia); this.agua(t, 190, 0.1); this.barcos(t, 0); this.farol(t, 1, l);
    for (let i = 0; i < 5; i++) { const x = (i * 53 + t * (5 + i)) % 340 - 10, y = 34 + i * 7 + Math.sin(t + i) * 3, a = Math.sin(t * 6 + i) > 0 ? 1 : -1; b.p(x, y, 'bone', 1); b.p(x - 1, y - a, 'bone', 1); b.p(x + 1, y - a, 'bone', 1); b.p(x - 2, y - a, 'bone', 0.6); b.p(x + 2, y - a, 'bone', 0.6); }
    paint(g, b, 0.46, [[60, 60, 150, 0.24], ...l]);
  }
  protected apaga(g: CanvasRenderingContext2D, k: number, t: number) {
    const l: number[][] = [], luz = k < 1 ? 1 : k < 1.7 ? Number(H(k * 14 | 0, 5) > 0.45) * 0.8 : 0, foi = suave((k - 2.2) / 3.4);
    b.copy(noite); this.agua(t, 190 - foi * 78, -0.4); this.barcos(t, foi); this.farol(t, luz, l);
    const olho = Math.max(0, 1 - Math.abs(k - 4.2) / 0.7); // algo brilha no fundo, por um instante
    if (olho > 0 && !this.calma) { for (const x of [96, 112]) for (let i = -4; i < 5; i++) if (Math.abs(i) < 5 * olho) b.p(x + i, 107 + (Math.abs(i) < 3 ? 0 : 1), 'win'); l.push([104, 108, 46, 0.5 * olho]); }
    paint(g, b, 0.2, [[96, 24, 90, 0.3], ...l]);
  }
  protected lodo(g: CanvasRenderingContext2D, k: number, t: number) {
    const l: number[][] = [[232, 18, 74, 0.4]]; b.copy(fundoCemiterio);
    for (let i = 0; i < 6; i++) { // descem em fila; as lanternas se apagam uma a uma
      const x = -24 + i * 34 + k * 17, y = 112 + i * 8 + Math.sin(i * 2) * 5, torto = k > 3 + i * 0.55;
      b.shade(x, y + 1, 8, 2); b.spr(x, y, gente(torto, torto ? 0 : t + i)); if (!torto) l.push([x + 8, y - 9, 34, 0.75]); else l.push([x, y - 10, 16, 0.18]);
    }
    paint(g, b, 0.13, l); rain(g, t, 50, 320, 180);
  }
  protected sombras(g: CanvasRenderingContext2D, k: number, t: number) {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const n = Math.sin(x * 0.02 + t * 0.2 + Math.sin(y * 0.07) * 1.6) * Math.sin(y * 0.06 - t * 0.12); b.p(x, y, y > 150 ? 'mud' : 'sky', y > 150 ? -1.2 : 0.3 + n * 0.8 + y * 0.008); }
    const corpos: [number, (q: any) => void][] = [[40, q => sineira(q, t)], [118, q => naufragador(q, t, { cab: [45, -86], luz: 'eye' })], [206, q => aguadeiro(q, t, { viga: -1.45, furos: 0 })], [284, q => viuva(q, t, { vento: -0.5 })]];
    corpos.forEach(([x, f], i) => { const a = entre((k - 0.6 - i * 1.3) / 0.8); if (a > 0) b.spr(x, 154, f, { grande: true, flip: i > 1, claro: -7, falha: 1 - a }); });
    paint(g, b, 0.34, corpos.map(([x], i) => [x, 70, 90, 0.36 * entre((k - 0.6 - i * 1.3) / 0.8)]));
  }
  protected chama(g: CanvasRenderingContext2D, k: number, t: number) {
    b.rect(0, 0, 320, 180, 'ink'); const acesa = entre((k - 2.1) / 1.4), l: number[][] = [];
    if (acesa > 0) {
      for (let y = 100; y < 180; y++) for (let x = 60; x < 260; x++) b.p(x, y, 'cobble', (y - 100) % 6 === 5 || (x + ((y - 100) / 6 | 0) % 2 * 5) % 10 === 9 ? -1.2 : (H(x / 10 | 0, y / 6 | 0) - 0.5) * 0.9);
      b.shade(160, 121, 13, 4); b.spr(160, 120, (q: any) => keeper(q, 'idle', 1, t)); l.push([172, 112, 8 + suave(acesa) * 74 + Math.sin(t * 7) * 2, 0.95]);
    } else for (const s of [1.6, 1.85]) if (k > s && k < s + 0.12) for (let i = 0; i < 7; i++) b.p(172 + (H(i, s * 99) - 0.5) * 9, 112 + (H(i, s * 77) - 0.5) * 9, i % 2 ? 'hot' : 'fire'); // faíscas
    quadro ??= Object.assign(document.createElement('canvas'), { width: 320, height: 180 }); const q = quadro.getContext('2d')!; paint(q, b, 0, l);
    const z = k < 4 ? 5 : 3, w = 320 / z, h = 180 / z, x = k < 4 ? 172 : 162, y = k < 4 ? 110 : 104; g.imageSmoothingEnabled = false; // da mão na lanterna para o corpo inteiro
    g.drawImage(quadro, Math.round(x - w / 2), Math.round(y - h / 2), w, h, 0, 0, 320, 180);
  }
  protected chegada(g: CanvasRenderingContext2D, t: number, dt: number) {
    const k = this.calma ? 99 : this.k, abre = entre((k - 0.4) / 0.6) * (1 - entre((k - SAI - 1) / 0.6));
    desenha(g, this.mundo, t, dt, {
      semPainel: this.dura - this.k > 0.5, oculto: k < 1 ? 1 : 1 - entre((k - 1) / 0.4),
      extra: (b, coisas, luzes) => { coisas.push([0, () => b.spr(PORTA, 88, portaFarol(abre))]); if (abre > 0) luzes.push([PORTA, 74, 50, 0.8 * abre]); luzes.push([PORTA, 10, 90, 0.2]); },
    });
  }
}
