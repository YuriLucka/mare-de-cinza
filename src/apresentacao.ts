// Apresentação dos chefes: dois detalhes em close, depois o corpo inteiro com nome e história.
import { Buf, paint, H } from './arte/pixel.js';
import { sineira } from './arte/figuras.js';
import { naufragador } from './arte/naufragador.js';
import { aguadeiro, pedra } from './arte/aguadeiro.js';
import { viuva } from './arte/viuva.js';
import { cabeca, tronco, asas, garra } from './arte/cthulhu.js';
import { keeper } from './arte/figuras.js';
import { rain, poeira } from './arte/hud.js';
import { fundoArena, anel } from './desenhoArena';
import { fundoCemiterio } from './desenhoNaufragador';
import { fundoCisterna } from './desenhoAguadeiro';
import { fundoSalina, graos } from './desenhoSalina';
import { fundoCthulhu, braco, ALTO } from './desenhoCthulhu';
import type { Som } from './jogo/mundo';

export type FaseChefe = 2 | 3 | 4 | 5 | 6;
type Luz = [number, number, number, number];
interface Chefe {
  artigo: string; nome: string; titulo: string; texto: string;
  /** Pontos do corpo mostrados em close, relativos aos pés. */
  closes: [number, number][]; sons: Som[]; /** posição dos pés, se não for a padrão */ x?: number; chuva: number; claro?: number;
  fundo: any; corpo?: (q: any, t: number) => void;
  /** Desenha a cena toda no lugar do corpo; aí os closes são pontos da tela. */
  cena?: (b: any, t: number, plano: number, k: number) => void;
  /** plano: 0 e 1 são os closes, 2 é o corpo inteiro; k: segundos dentro do plano. */
  luz: (plano: number, k: number, t: number) => { base: number; luzes: Luz[]; feixe?: object };
  ar?: (g: CanvasRenderingContext2D, t: number) => void;
  chao?: (b: any, t: number, plano: number, k: number) => void;
}

// posição dos pés; todos olham para a esquerda, de frente para o texto
export const X = 240, Y = 150;
const em = (x: number, y: number): [number, number] => [X - x, Y + y];
const luz = (x: number, y: number, r: number, f: number): Luz => [...em(x, y), r, f];
const pulso = (k: number) => Math.exp(-k * 2.4);

export const CHEFES: Record<FaseChefe, Chefe> = {
  2: {
    artigo: 'A', nome: 'SINEIRA', titulo: 'A última voz do porto',
    texto: 'Tocou o sino até o mar ir embora, e o sino a engoliu. Cega, ainda responde a cada som.',
    closes: [[6, -18], [-2, -100]], sons: ['onda', 'ouviu', 'sino'], chuva: 0, ar: poeira, fundo: fundoArena,
    corpo: (q, t) => sineira(q, t),
    // cada badalada acende a nave por um instante
    luz: (p, k, t) => ({ base: p < 2 ? 0.02 : 0.16 + pulso(k) * 0.3, luzes: p === 0 ? [luz(6, -16, 46, 0.35 + pulso(k % 0.8) * 0.4)] : p === 1 ? [luz(10, -104, 50, Math.min(0.75, k))] : [luz(4, -60, 125, 0.62 + pulso(k) * 0.4), luz(10, -20, 40, 0.3 + Math.sin(t * 3) * 0.05)] }),
    chao: (b, t, p, k) => { if (p === 2) for (const a of [0, 0.5, 1]) { const r = (k - a) * 70; if (r > 4 && r < 190) anel(b, X, Y, r, 'fire', 0.3 + r / 270, t); } },
  },
  3: {
    artigo: 'O', nome: 'NAUFRAGADOR', titulo: 'A luz que mente',
    texto: 'Acendia um farol falso para atrair navios. Na última noite, quem encalhou foi ele.',
    closes: [[45, -86], [8, -80]], sons: ['corrente', 'aviso', 'clarao'], chuva: 60, fundo: fundoCemiterio,
    corpo: (q, t) => naufragador(q, t, { cab: [45 + Math.sin(t * 1.3) * 2, -86], luz: 'eye' }),
    // primeiro só a lanterna no escuro; o clarão revela o resto
    luz: (p, k, t) => ({ base: p < 2 ? 0 : 0.12 + pulso(k) * 0.5, luzes: p === 0 ? [luz(45, -86, 30 + Math.sin(t * 5) * 3, 0.85)] : p === 1 ? [luz(16, -82, 46, Math.min(0.8, k * 0.9))] : [luz(45, -86, 66, 0.7), luz(0, -62, 110, 0.5 + pulso(k) * 0.4)], feixe: p === 2 ? { x: X - 45, y: Y, a: Math.PI - 0.05 + Math.sin(k * 0.7) * 0.25, w: 0.3, f: 0.55 } : undefined }),
  },
  4: {
    artigo: 'O', nome: 'ENCHARCADO', titulo: 'O que carrega o mar',
    texto: 'Quando a água partiu, guardou nas costas o que pôde. Sente cada passo dado nela.',
    closes: [[44, -10], [40, -62]], sons: ['agua', 'aviso', 'pancada'], chuva: 10, fundo: fundoCisterna,
    corpo: (q, t) => aguadeiro(q, t, { viga: -1.45, furos: 1 }),
    // a luz sobe da água até a máscara
    luz: (p, k, t) => ({ base: p < 2 ? 0.02 : 0.15 + pulso(k) * 0.25, luzes: p === 0 ? [luz(48, -4, 48, 0.6 + Math.sin(t * 6) * 0.06)] : p === 1 ? [luz(48, -44 - Math.min(20, k * 24), 46, Math.min(0.85, k * 1.2))] : [luz(40, -58, 70, 0.5), luz(-6, -66, 115, 0.55 + pulso(k) * 0.35), luz(50, 0, 60, 0.35)] }),
    chao: (b, t) => { pedra(b, 70, 112, 26); pedra(b, 150, 104, 20); for (let i = 0; i < 3; i++) { const r = (t * 16 + i * 15) % 45; anel(b, X - 52, Y, 2 + r, 'eye', 0.15 + r / 55, t); } },
  },
  5: {
    artigo: 'A', nome: 'VIÚVA DO SAL', titulo: 'A que ainda espera',
    texto: 'Esperou na salina até o sal cobri-la. Reconhece no vento o cheiro de qualquer lanterna.',
    x: 262, closes: [[6, -70], [2, -98]], sons: ['vento', 'pranto', 'cristal'], chuva: 0, claro: 0.7, fundo: fundoSalina,
    corpo: (q, t) => viuva(q, t, { vento: -0.9 + Math.sin(t * 0.8) * 0.1 }),
    // amanhece: do contorno escuro ao branco
    luz: (p, k) => ({ base: p < 2 ? 0.1 + Math.min(0.2, k * 0.14) : 0.4 + pulso(k) * 0.3, luzes: p === 0 ? [[254, 80, 44, 0.4]] : p === 1 ? [[256, 50, 50, 0.45]] : [[262, 90, 110, 0.36]] }),
    ar: (g, t) => graos(g, t * 110, t * 12, 0.1, 80),
  },
  6: {
    artigo: '', nome: 'CTHULHU', titulo: 'O que sonhava no fundo',
    texto: 'O mar nunca foi água: era a tranca. O porto secou, e ele abriu os olhos.',
    closes: [[84, 124], [250, 92], [160, 78], [160, 59]], sons: ['vento', 'pancada', 'pranto', 'aviso', 'rugido'], chuva: 130, fundo: fundoCthulhu,
    cena: (b, t, p, k) => {
      const sobe = p === 4 ? Math.max(0, 1 - k * 1.6) ** 2 * 50 : 0, abre = p === 4 ? Math.min(1, Math.max(0, k - 0.3) * 1.2) : 0.3;
      if (p > 0) { asas(b, 160, 44 + sobe, t, abre); tronco(b, 160, sobe); cabeca(b, ALTO.x, ALTO.y + sobe, t, { fase: 1, olhos: p < 3 ? 0 : p === 3 ? Math.max(0, k - 0.5) * 1.3 : 1, corte: 87, soltos: true }); }
      if (p > 0) for (const c of [-1, 1]) { const y = p === 1 ? 106 - Math.max(0, 0.35 - k) * 220 : 106 + sobe * 0.3; braco(b, c, 160 + c * 104, y - 17); b.spr(160 + c * 104, y, garra(1), { flip: c === 1 }); }
      b.shade(84, 141, 13, 4); b.spr(84, 140, (q: any) => keeper(q, 'bare', 1, t));
    },
    // um homem e uma lanterna; a garra; a barba se mexe; os olhos abrem; e então tudo
    luz: (p, k, t) => ({ base: p < 4 ? 0.03 : 0.16 + pulso(k) * 0.7, luzes: p === 0 ? [[72, 131, 60 + Math.sin(t * 7) * 2, 0.9]] : p === 1 ? [[254, 94, 62, 0.65]] : p === 2 ? [[160, 84, 50, Math.min(0.6, k * 0.6)]] : p === 3 ? [[160, 58, 56, 0.12 + Math.max(0, k - 0.5) * 0.45]] : [[160, 26, 150, 0.5 + pulso(k) * 0.6], [160, 62, 50, 0.25], [56, 94, 50, 0.4], [264, 94, 50, 0.4], [72, 131, 54, 0.6], [30, 30, 90, 0.2], [290, 30, 90, 0.2]] }),
  },
};

// Letras do nome, 8 por 13, uma linha por byte. Só as que os chefes usam.
const LETRAS: Record<string, string> = {
  A: '18183c24246666 7e42c3c3c3e7', S: '3e66c2c0e07c3e 070343c3667c', I: '7e3c1818181818 18181818 3c7e', N: 'e7e2f2f2dadace cec6c6c2c2e2',
  E: 'ff636160647c7c 6460606163ff', R: 'fc66636363667c 786c6c6666f3', O: '3c66c3c3c3c3c3 c3c3c3c3663c', U: 'f7626262626262 62626262361c',
  F: 'ff636160647c7c 6460606060f0', G: '3e63c1c0c0c0cf c6c6c6c6663a', D: 'fc666363636363 63636363 66fc',
  Z: 'ffc38306060c18 183060c1c3ff', T: 'ffdb9918181818 18181818183c', C: '3e63c1c0c0c0c0 c0c0c0c1633e', H: 'e7666666667e7e 6666666666e7',
  M: 'c3e7ffffdbdbc3 c3c3c3c3c3e7',
  V: 'e7c3c3c3c36666 6666243c1818', L: 'f0606060606060 6060606163ff', ' ': '00000000000000 000000000000',
};
const linhas = (c: string) => LETRAS[c === 'Ú' ? 'U' : c === 'É' ? 'E' : c].replace(/ /g, '').match(/../g)!.map(h => parseInt(h, 16));
/** k: 0 a 1, quanto da letra já apareceu, de baixo para cima e pontilhada. */
export function letra(g: CanvasRenderingContext2D, c: string, x: number, y: number, z: number, k: number) {
  linhas(c).forEach((l, j) => { for (let i = 0; i < 8; i++) {
    if (!(l >> (7 - i) & 1) || (12 - j) / 13 + H(i, j, 7) * 0.5 > k * 1.5) continue;
    g.fillStyle = '#060a0f'; g.fillRect(x + i * z + 1, y + j * z + 1, z + 1, z + 1);
    g.fillStyle = j < 2 ? '#efe4bf' : j < 6 ? '#c4bd9c' : j < 9 ? '#a3141f' : '#5a0a12'; g.fillRect(x + i * z, y + j * z, z, z); // osso em cima, sangue embaixo
  } });
  if ((c === 'Ú' || c === 'É') && k > 0.9) for (let i = 0; i < 3; i++) { g.fillStyle = '#060a0f'; g.fillRect(x + (3 + i) * z + 1, y - (2 + i) * z + 1, z + 1, z + 1); g.fillStyle = '#fff3c0'; g.fillRect(x + (3 + i) * z, y - (2 + i) * z, z, z); }
}

const INICIO = 0.5, DURA = 1.75; // respiro no preto; segundos de cada close
const SAIDA = 0.45;
let cena: any, quadro: HTMLCanvasElement | null = null;

export class Apresentacao {
  t = 0; private saindo = -1; private tocados = 0; private batida = INICIO;
  readonly chefe: Chefe;
  constructor(readonly fase: FaseChefe, calma = false) { this.chefe = CHEFES[fase]; if (calma) this.pula(); }
  /** O último plano, com o nome. */
  get final() { return this.chefe.closes.length; }
  private corte(i: number) { return INICIO + i * DURA; }
  private pula() { this.t = this.corte(this.final); this.tocados = this.final; this.batida = Infinity; }

  get plano() { return Math.max(0, Math.min(this.final, Math.floor((this.t - INICIO) / DURA + 1e-6))); }
  /** O texto entra depois do nome. */
  get mostraTexto() { return this.t > this.corte(this.final) + 1.1 && this.saindo < 0; }
  get fim() { return this.saindo >= SAIDA; }

  /** Primeiro toque pula para o nome; o seguinte começa a luta. */
  avanca() {
    if (this.plano < this.final) this.pula();
    else if (this.saindo < 0 && this.t > this.corte(this.final) + 0.25) this.saindo = 0;
  }
  passo(dt: number): Som[] {
    this.t += dt; if (this.saindo >= 0) this.saindo += dt;
    const sons: Som[] = [];
    while (this.tocados <= this.final && this.t >= this.corte(this.tocados)) { if (this.tocados === this.final) sons.push('profana'); sons.push(this.chefe.sons[this.tocados++]); }
    // o coração bate nos closes e acelera até o nome
    const nome = this.corte(this.final);
    if (this.t >= this.batida && this.batida < nome) { sons.push('coracao'); this.batida += 0.9 - 0.5 * Math.min(1, (this.t - INICIO) / (nome - INICIO)); }
    return sons;
  }

  desenha(g: CanvasRenderingContext2D) {
    const { t, chefe: c, plano } = this, k = t - this.corte(plano), x0 = c.x ?? X, close = plano < this.final;
    cena ??= new Buf(320, 180);
    if (!quadro) { quadro = document.createElement('canvas'); quadro.width = 320; quadro.height = 180; }
    const q = quadro.getContext('2d')!;
    g.imageSmoothingEnabled = false; g.fillStyle = '#060a0f'; g.fillRect(0, 0, 320, 180);
    if (k >= 0) {
      cena.copy(c.fundo); c.chao?.(cena, t, plano, k);
      if (c.cena) c.cena(cena, t, plano, k); else { cena.shade(x0, Y + 1, 38, 8, -1.1); cena.spr(x0, Y, (b: any) => c.corpo!(b, t), { grande: true, flip: true, claro: c.claro ?? 0 }); }
      const l = c.luz(plano, k, t); paint(q, cena, l.base, l.luzes, l.feixe); rain(q, t, c.chuva, 320, 180); c.ar?.(q, t);
      if (close && k > 1.02 && k < 1.1) { q.globalCompositeOperation = 'difference'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, 320, 180); q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgb(255,60,60)'; q.fillRect(0, 0, 320, 180); q.globalCompositeOperation = 'source-over'; } // um quadro do pesadelo, rápido demais para ter certeza
      if (close) { // close: ampliação inteira, para o pixel não deformar, com deslize lento
        const z = 4, [px, py] = c.closes[plano], [x, y] = c.cena ? [px, py] : [x0 - px, Y + py], w = 320 / z, h = 180 / z, d = (plano ? -1 : 1) * (k - 0.8) * 3;
        g.drawImage(quadro, Math.round(Math.max(0, Math.min(320 - w, x - w / 2 + d))), Math.round(Math.max(0, Math.min(180 - h, y - h / 2))), w, h, 0, 0, 320, 180);
      } else {
        const s = Math.round(Math.max(0, 5 - k * 12)); // o corte chega com um tranco
        g.drawImage(quadro, Math.round((H(t * 60, 1) - 0.5) * s), Math.round((H(t * 60, 2) - 0.5) * s));
        if (k < 0.18) { g.fillStyle = `rgba(150,12,20,${(0.18 - k) / 0.18 * 0.85})`; g.fillRect(0, 0, 320, 180); } // clarão de sangue no corte
        this.nome(g, k);
      }
      // granulado de filme velho e borda escura
      for (let i = 0; i < 260; i++) { const x = H(i, Math.floor(t * 24), 1) * 320 | 0, y = H(i, Math.floor(t * 24), 2) * 180 | 0; g.fillStyle = i % 5 ? 'rgba(6,10,15,0.35)' : 'rgba(239,228,191,0.12)'; g.fillRect(x, y, 1, 1); }
      const v = g.createRadialGradient(160, 90, 70, 160, 90, 200); v.addColorStop(0, 'rgba(6,2,4,0)'); v.addColorStop(1, 'rgba(6,2,4,0.7)'); g.fillStyle = v; g.fillRect(0, 0, 320, 180);
    }
    // faixas de cinema
    const f = Math.round(11 * Math.min(1, t * 3)); g.fillStyle = '#060a0f'; g.fillRect(0, 0, 320, f); g.fillRect(0, 180 - f, 320, f);
    // entre os planos e na saída, a tela apaga
    const some = this.saindo >= 0 ? this.saindo / SAIDA * 1.2 : close && k >= 0 ? Math.max(1 - k * 3, (k - DURA + 0.2) * 5) : 0;
    if (some > 0) { g.fillStyle = `rgba(6,10,15,${Math.min(1, some)})`; g.fillRect(0, 0, 320, 180); }
  }

  private nome(g: CanvasRenderingContext2D, k: number) {
    const c = this.chefe, e = Math.min(1, k * 2);
    for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(6,10,15,${0.085 * e})`; g.fillRect(0, 92 + i * 2, 252 - i * 3, 88); } // sombra sob o texto
    if (c.artigo) letra(g, c.artigo, 15, 92, 1, (k - 0.15) * 3);
    [...c.nome].forEach((l, i) => { const p = (k - 0.25 - i * 0.05) * 2.6, tr = p < 1.2 && H(i, Math.floor(k * 30)) > 0.7 ? 1 : 0; letra(g, l, 14 + i * 18 + tr * (H(i, Math.floor(k * 30), 3) > 0.5 ? 1 : -1), 108, 2, p); }); // as letras tremem ao nascer
    const r = Math.max(0, Math.min(1, (k - 0.7) * 2)), w = c.nome.length * 18 - 2, i = c.artigo ? 13 : 0;
    g.fillStyle = '#8c1018'; g.fillRect(14 + i, 98, Math.round((w - i) * r), 1); g.fillStyle = '#d8302c'; g.fillRect(14 + i, 98, Math.round((w - i) * r * 0.3), 1);
    if (r >= 1) for (let j = 0; j < 7; j++) { const x = 14 + i + Math.round(H(j, 5) * (w - i)), d = Math.min(5 + H(j, 6) * 9, Math.max(0, (k - 1.3 - H(j, 7)) * 6)); if (d > 0) { g.fillStyle = '#8c1018'; g.fillRect(x, 99, 1, Math.round(d)); g.fillRect(x, 99 + Math.round(d), 1, 1); } } // o traço pinga
  }
}
