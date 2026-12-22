// Apresentação dos chefes: dois detalhes em close, depois o corpo inteiro com nome e história.
import { Buf, paint, H } from './arte/pixel.js';
import { sineira } from './arte/figuras.js';
import { naufragador } from './arte/naufragador.js';
import { aguadeiro, pedra } from './arte/aguadeiro.js';
import { viuva } from './arte/viuva.js';
import { cabeca, mao } from './arte/vazante.js';
import { keeper } from './arte/figuras.js';
import { rain } from './arte/hud.js';
import { fundoArena, anel } from './desenhoArena';
import { fundoCemiterio } from './desenhoNaufragador';
import { fundoCisterna } from './desenhoAguadeiro';
import { fundoSalina, graos } from './desenhoSalina';
import { fundoVazante, ombros, braco, ALTO, raioDoFarol } from './desenhoVazante';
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
const X = 240, Y = 150;
const em = (x: number, y: number): [number, number] => [X - x, Y + y];
const luz = (x: number, y: number, r: number, f: number): Luz => [...em(x, y), r, f];
const pulso = (k: number) => Math.exp(-k * 2.4);

export const CHEFES: Record<FaseChefe, Chefe> = {
  2: {
    artigo: 'A', nome: 'SINEIRA', titulo: 'A última voz do porto',
    texto: 'Tocou o sino até o mar ir embora, e o sino a engoliu. Cega, ainda responde a cada som.',
    closes: [[6, -18], [-2, -100]], sons: ['onda', 'ouviu', 'sino'], chuva: 40, fundo: fundoArena,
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
    artigo: 'O', nome: 'AGUADEIRO', titulo: 'O que carrega o mar',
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
    artigo: 'A', nome: 'VAZANTE', titulo: 'Aquilo que bebeu o mar',
    texto: 'Bebeu as águas, os navios e quem rezava neles. Falta uma luz na costa: a sua.',
    closes: [[84, 124], [246, 96], [150, 72]], sons: ['vento', 'pancada', 'pranto', 'clarao'], chuva: 120, fundo: fundoVazante,
    cena: (b, t, p, k) => {
      const sobe = p === 3 ? Math.max(0, 1 - k * 2.2) ** 2 * 60 : 0;
      if (p > 0) { ombros(b, t, sobe); cabeca(b, ALTO.x, ALTO.y + sobe, t, { racha: 0, abre: p === 2 ? Math.min(1, k) : 0.6 + pulso(k % 3) * 0.4, acesas: p === 2 ? k * 0.6 : 1, corte: 87 }); }
      if (p > 0) for (const c of [-1, 1]) { const x = 160 + c * 98, y = p === 1 ? 104 - Math.max(0, 0.35 - k) * 220 : 104; braco(b, c, x, y - 16); b.spr(x, y, mao(1, t)); }
      b.shade(84, 141, 13, 4); b.spr(84, 140, (q: any) => keeper(q, 'bare', 1, t));
      if (p === 3 && k < 0.7) raioDoFarol(b, 150, 73, t);
    },
    // um homem e uma lanterna; depois, o tamanho do que está na frente dele
    luz: (p, k, t) => ({ base: p < 3 ? 0.03 : 0.16 + pulso(k) * 0.6, luzes: p === 0 ? [[72, 131, 60 + Math.sin(t * 7) * 2, 0.9]] : p === 1 ? [[246, 92, 60, 0.6]] : p === 2 ? [[150, 72, 44, Math.min(0.6, k * 0.7)]] : [[ALTO.x, 24, 130, 0.5 + pulso(k) * 0.5], [150, 73, 60, 0.45], [62, 92, 50, 0.4], [258, 92, 50, 0.4], [72, 131, 54, 0.6]] }),
  },
};

// Letras do nome, 8 por 13, uma linha por byte. Só as que os chefes usam.
const LETRAS: Record<string, string> = {
  A: '18183c24246666 7e42c3c3c3e7', S: '3e66c2c0e07c3e 070343c3667c', I: '7e3c1818181818 18181818 3c7e', N: 'e7e2f2f2dadace cec6c6c2c2e2',
  E: 'ff636160647c7c 6460606163ff', R: 'fc66636363667c 786c6c6666f3', O: '3c66c3c3c3c3c3 c3c3c3c3663c', U: 'f7626262626262 62626262361c',
  F: 'ff636160647c7c 6460606060f0', G: '3e63c1c0c0c0cf c6c6c6c6663a', D: 'fc666363636363 63636363 66fc',
  Z: 'ffc38306060c18 183060c1c3ff', T: 'ffdb9918181818 18181818183c',
  V: 'e7c3c3c3c36666 6666243c1818', L: 'f0606060606060 6060606163ff', ' ': '00000000000000 000000000000',
};
const linhas = (c: string) => LETRAS[c === 'Ú' ? 'U' : c].replace(/ /g, '').match(/../g)!.map(h => parseInt(h, 16));
/** k: 0 a 1, quanto da letra já apareceu, de baixo para cima e pontilhada. */
function letra(g: CanvasRenderingContext2D, c: string, x: number, y: number, z: number, k: number) {
  linhas(c).forEach((l, j) => { for (let i = 0; i < 8; i++) {
    if (!(l >> (7 - i) & 1) || (12 - j) / 13 + H(i, j, 7) * 0.5 > k * 1.5) continue;
    g.fillStyle = '#060a0f'; g.fillRect(x + i * z + 1, y + j * z + 1, z + 1, z + 1);
    g.fillStyle = j < 2 ? '#fff3c0' : j < 7 ? '#efe4bf' : j < 10 ? '#dcb95a' : '#b34f26'; g.fillRect(x + i * z, y + j * z, z, z);
  } });
  if (c === 'Ú' && k > 0.9) for (let i = 0; i < 3; i++) { g.fillStyle = '#060a0f'; g.fillRect(x + (3 + i) * z + 1, y - (2 + i) * z + 1, z + 1, z + 1); g.fillStyle = '#fff3c0'; g.fillRect(x + (3 + i) * z, y - (2 + i) * z, z, z); }
}

const INICIO = 0.5, DURA = 1.75; // respiro no preto; segundos de cada close
const SAIDA = 0.45;
let cena: any, quadro: HTMLCanvasElement | null = null;

export class Apresentacao {
  t = 0; private saindo = -1; private tocados = 0;
  readonly chefe: Chefe;
  constructor(readonly fase: FaseChefe, calma = false) { this.chefe = CHEFES[fase]; if (calma) this.pula(); }
  /** O último plano, com o nome. */
  get final() { return this.chefe.closes.length; }
  private corte(i: number) { return INICIO + i * DURA; }
  private pula() { this.t = this.corte(this.final); this.tocados = this.final; }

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
    while (this.tocados <= this.final && this.t >= this.corte(this.tocados)) sons.push(this.chefe.sons[this.tocados++]);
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
      if (close) { // close: ampliação inteira, para o pixel não deformar, com deslize lento
        const z = 4, [px, py] = c.closes[plano], [x, y] = c.cena ? [px, py] : [x0 - px, Y + py], w = 320 / z, h = 180 / z, d = (plano ? -1 : 1) * (k - 0.8) * 3;
        g.drawImage(quadro, Math.round(Math.max(0, Math.min(320 - w, x - w / 2 + d))), Math.round(Math.max(0, Math.min(180 - h, y - h / 2))), w, h, 0, 0, 320, 180);
      } else {
        const s = Math.round(Math.max(0, 5 - k * 12)); // o corte chega com um tranco
        g.drawImage(quadro, Math.round((H(t * 60, 1) - 0.5) * s), Math.round((H(t * 60, 2) - 0.5) * s));
        this.nome(g, k);
      }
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
    letra(g, c.artigo, 15, 92, 1, (k - 0.15) * 3);
    [...c.nome].forEach((l, i) => letra(g, l, 14 + i * 18, 108, 2, (k - 0.25 - i * 0.05) * 2.6));
    const r = Math.max(0, Math.min(1, (k - 0.7) * 2)), w = c.nome.length * 18 - 2;
    g.fillStyle = '#b34f26'; g.fillRect(27, 98, Math.round((w - 13) * r), 1); g.fillStyle = '#dcb95a'; g.fillRect(27, 98, Math.round((w - 13) * r * 0.3), 1);
  }
}
