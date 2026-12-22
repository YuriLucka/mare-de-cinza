// O final: o mar volta, o farol acende, amanhece; o que ficou de cada chefe; os créditos sobre o mar calmo; e o que ainda dorme no fundo.
import { paint, H, BAY } from './arte/pixel.js';
import { vista } from './vista';
import { keeper, sineira } from './arte/figuras.js';
import { naufragador } from './arte/naufragador.js';
import { aguadeiro } from './arte/aguadeiro.js';
import { viuva } from './arte/viuva.js';
import { ITENS } from './arte/itens.js';
import { fundoArena } from './desenhoArena';
import { fundoCemiterio } from './desenhoNaufragador';
import { fundoCisterna } from './desenhoAguadeiro';
import { fundoSalina } from './desenhoSalina';
import { Introducao } from './introducao';
import { cabeca } from './arte/cthulhu.js';
import type { Som } from './jogo/mundo';

type Cena = { dura: number; frases: [number, number, string][]; sons: [number, Som][] };
/** Cada cena: quanto dura, as frases (de, até, texto) e os sons (segundo, som). */
export const CENAS: Cena[] = [
  { dura: 7, frases: [[0.6, 6.6, 'Ele afundou, e o mar voltou de uma vez, como quem volta para casa.']], sons: [[0.2, 'ondas'], [1.4, 'agua'], [3, 'ondas'], [4.6, 'jato']] },
  { dura: 6.5, frases: [[0.6, 6.1, 'No alto, sem que ninguém subisse, o farol acendeu.']], sons: [[1.2, 'lente'], [2.1, 'querosene'], [3.4, 'ondas']] },
  { dura: 7, frases: [[0.6, 6.6, 'E, pela primeira vez em muito tempo, amanheceu sobre o porto.']], sons: [[0.4, 'vento'], [3.2, 'ondas']] },
  { dura: 6.5, frases: [[0.6, 6.1, 'O sino da Sineira rachou e ficou mudo. No Cais dos Afogados, as janelas voltaram a acender.']], sons: [[0.5, 'sino'], [2.2, 'vento']] },
  { dura: 6.5, frases: [[0.6, 6.1, 'O farol falso do Naufragador apagou de vez. Os barcos da Doca voltaram a sair à noite.']], sons: [[0.5, 'corrente'], [2.4, 'ondas']] },
  { dura: 6.5, frases: [[0.6, 6.1, 'A água que o Encharcado guardava voltou ao aqueduto, e as bicas da cidade correram.']], sons: [[0.5, 'agua'], [2.6, 'jato']] },
  { dura: 6.5, frases: [[0.6, 6.1, 'O sal que cobria a Viúva voltou ao mar. Na Estrada, os moinhos giram com o vento novo.']], sons: [[0.5, 'vento'], [3, 'vento']] },
  { dura: 7.5, frases: [[0.8, 7, 'O faroleiro apagou a lanterna. Já não precisava dela.']], sons: [[0.3, 'vento'], [3.4, 'troca']] },
  { dura: 36, frases: [], sons: [] },
  { dura: 15, frases: [[1.4, 5.4, 'Bem longe, no fundo, alguma coisa ainda sonha.'], [6.2, 9.4, 'Ele nunca foi o pior. Só guardava a porta.'], [10, 14.2, 'Não está morto o que pode dormir para sempre.']], sons: [[0.4, 'ondas'], [3.8, 'aviso'], [7.4, 'pranto'], [12.8, 'aviso']] },
];
export const CREDITOS = 8, EXTRA = 9;
const OUTROS: [number, number, number][] = [[40, 40, 26], [286, 52, 22], [70, 150, 18], [258, 150, 24], [118, 28, 14], [206, 30, 16]];
const entre = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (v: number) => { const k = entre(v); return k * k * (3 - 2 * k); };
const CHEFES: [any, (q: any, t: number) => void, string][] = [
  [fundoArena, (q, t) => sineira(q, t), 'badalo'], [fundoCemiterio, (q, t) => naufragador(q, t, { cab: [45, -86], luz: 'eye' }), 'lanterna'],
  [fundoCisterna, (q, t) => aguadeiro(q, t, { viga: -1.45, furos: 0 }), 'odre'], [fundoSalina, (q, t) => viuva(q, t, { vento: -0.5 }), 'alianca'],
];

export class Final extends Introducao {
  cena = 0; s = 0; acabou = false; private soou = 0; private perto?: HTMLCanvasElement;
  constructor(calma = false) { super(calma); }
  override get texto() { const f = CENAS[this.cena]?.frases.find(([a, b]) => this.s > a && this.s < b); return f ? f[2] : ''; }
  override get titulo() { return false; }
  /** Quanto dos créditos já passou, de 0 a 1; -1 fora deles. */
  get rolagem() { return this.cena === CREDITOS ? entre((this.s - 1.5) / (CENAS[CREDITOS].dura - 3)) : -1; }
  override avanca() { if (this.s < 0.25) return; if (this.cena === EXTRA) this.acabou = this.fim = true; else this.irPara(this.cena + 1); }
  irPara(c: number) { this.cena = c; this.s = 0; this.soou = 0; }
  override passo(dt: number): Som[] {
    this.s += dt; const c = CENAS[this.cena];
    if (this.s >= c.dura) { if (this.cena === EXTRA) { this.acabou = this.fim = true; this.s = c.dura; } else this.irPara(this.cena + 1); }
    const s: Som[] = [], l = CENAS[this.cena].sons;
    while (this.soou < l.length && this.s >= l[this.soou][0]) s.push(l[this.soou++][1]);
    return s;
  }

  override desenha(g: CanvasRenderingContext2D, t: number) {
    this.preparaArte(); const c = this.cena, k = this.calma ? CENAS[c].dura * 0.7 : this.s, tv = this.calma ? 1 : t;
    if (c === 0) this.volta(g, k, tv); else if (c === 1) this.acende(g, k, tv); else if (c === 2) this.amanhece(g, k, tv);
    else if (c < 7) this.epilogo(g, c - 3, k, tv); else if (c === 7) this.descansa(g, k, tv); else if (c === CREDITOS) this.calmo(g, k, tv); else this.sonha(g, k, tv);
    const d = CENAS[c].dura, some = c === EXTRA ? Math.max(1 - (k - 0.2) * 0.8, (k - d + 1.2) * 1) : Math.max(1 - k * 1.8, (k - d + 0.55) * 1.9);
    if (some > 0) { g.fillStyle = `rgba(6,10,15,${Math.min(1, some)})`; g.fillRect(-vista.m, 0, vista.w, 180); }
    if (c !== CREDITOS) for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(6,10,15,0.22)'; g.fillRect(0, 136 + i * 4, 320, 44); }
    g.fillStyle = '#060a0f'; g.fillRect(-vista.m, 0, vista.w, 14); g.fillRect(-vista.m, 166, vista.w, 14);
  }
  /** O mar sobe do lodo e os barcos voltam a boiar. */
  private volta(g: CanvasRenderingContext2D, k: number, t: number) {
    const b = this.tela, sobe = suave((k - 0.6) / 4.6); b.copy(this.noite); this.agua(t, 112 + sobe * 78, -0.4); this.barcos(t, 1 - sobe);
    paint(g, b, 0.2, [[96, 24, 90, 0.3], [160, 112 + sobe * 40, 120, 0.12 * (1 - sobe)]]);
  }
  /** Pisca, falha e firma. */
  private acende(g: CanvasRenderingContext2D, k: number, t: number) {
    const b = this.tela, l: number[][] = [], luz = k < 1.2 ? 0 : k < 2.3 ? Number(H(k * 12 | 0, 9) > 0.5) * 0.7 : suave((k - 2.3) / 1.2);
    b.copy(this.noite); this.agua(t, 190, -0.35 + luz * 0.2); this.barcos(t, 0); this.farol(t, luz, l);
    paint(g, b, 0.2 + luz * 0.06, [[96, 24, 90, 0.3], ...l]);
  }
  /** A noite vira dia em pontilhado, da esquerda para a direita. */
  private amanhece(g: CanvasRenderingContext2D, k: number, t: number) {
    const b = this.tela, l: number[][] = [], a = suave((k - 0.4) / 5); b.copy(this.noite);
    const dia = this.dia; for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (BAY[(y & 3) * 4 + (x & 3)] + 0.5 < a * 1.7 - (320 - x) / 320 * 0.7) { const i = y * 320 + x; b.m[i] = dia.m[i]; b.b[i] = dia.b[i]; }
    this.agua(t, 190, -0.4 + a * 0.5); this.barcos(t, 0); this.farol(t, 1 - a * 0.6, l); this.aves(t, a);
    paint(g, b, 0.2 + a * 0.26, [[60, 60, 150, 0.24 * a], ...l]);
  }
  private aves(t: number, quantas: number) {
    const b = this.tela; for (let i = 0; i < 5 * quantas; i++) { const x = (i * 53 + t * (5 + i)) % 340 - 10, y = 34 + i * 7 + Math.sin(t + i) * 3, a = Math.sin(t * 6 + i) > 0 ? 1 : -1; b.p(x, y, 'bone', 1); for (const d of [-1, 1]) b.p(x + d, y - a, 'bone', 1); }
  }
  /** O lugar do chefe, já claro; a figura se desfaz e sobra o que ela deixou. */
  private epilogo(g: CanvasRenderingContext2D, i: number, k: number, t: number) {
    const b = this.tela, [fundo, figura, peca] = CHEFES[i], some = suave((k - 0.8) / 3.2); b.copy(fundo);
    if (some < 1) { b.shade(160, 155, 30 * (1 - some), 5); b.spr(160, 154, (q: any) => figura(q, t * 0.4), { grande: true, flip: i > 1, claro: -some * 4, falha: some }); }
    for (let j = 0; j < 40 * some * (1 - some) * 4; j++) { const u = H(j, i), sobe = (k * 18 + j * 7) % 90; b.p(130 + u * 60 + Math.sin(t + j) * 4, 150 - sobe, j % 3 ? 'bone' : 'hot', 2.4 - sobe / 50); } // poeira que sobe
    if (some > 0.5) { b.shade(160, 155, 10, 2); b.spr(160, 150, (ITENS as Record<string, (q: any) => void>)[peca], {}); const r = 2 + Math.round(Math.sin(t * 3) * 1.5 + 1.5); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let j = 1; j <= r; j++) b.p(168 + dx * j, 141 + dy * j, 'hot', 3 - j * 0.5); } // um brilho na peça
    paint(g, b, 0.36 + some * 0.12, [[60, 10, 200, 0.28], [160, 110, 110, 0.4 * (1 - some)], [160, 146, 40, 0.45 * suave((k - 2.6) / 1.4)]]);
  }
  /** A lanterna se apaga devagar enquanto o dia clareia a rua. */
  private descansa(g: CanvasRenderingContext2D, k: number, t: number) {
    const b = this.tela, apaga = suave((k - 2.6) / 2.4), l: number[][] = [];
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) b.p(x, y, y < 96 ? 'aurora' : 'cobble', y < 96 ? -0.3 + y / 96 * 2 : (y - 96) % 6 === 5 || (x + ((y - 96) / 6 | 0) % 2 * 5) % 10 === 9 ? -1.2 : (H(x / 10 | 0, y / 6 | 0) - 0.5) * 0.9);
    b.ell(196, 82, 9, 9, 'hot'); b.shade(160, 121, 13, 4); b.spr(160, 120, (q: any) => keeper(q, 'idle', 1, t));
    if (apaga < 1) l.push([172, 112, 10 + 60 * (1 - apaga) + Math.sin(t * 7) * 2 * (1 - apaga), 0.95 * (1 - apaga)]);
    if (apaga > 0.2 && apaga < 1) for (let j = 0; j < 6; j++) { const s = (k * 10 + j * 5) % 26; b.p(172 + Math.sin(j + k * 2) * 2, 108 - s, 'bone', 1.4 - s / 26); } // fumaça do pavio
    const z = 2.5, w = 320 / z, h = 180 / z; this.perto ??= Object.assign(document.createElement('canvas'), { width: 320, height: 180 });
    paint(this.perto.getContext('2d')!, b, 0.18 + apaga * 0.3, [[196, 82, 140, 0.3 * apaga], ...l]); // de perto, como a chama da introdução
    g.imageSmoothingEnabled = false; g.drawImage(this.perto, Math.round(166 - w / 2), Math.round(102 - h / 2), w, h, 0, 0, 320, 180);
  }
  /** O mar calmo, de dia, com o farol baixinho: fundo dos créditos. */
  private calmo(g: CanvasRenderingContext2D, _k: number, t: number) {
    const b = this.tela, l: number[][] = []; b.copy(this.dia); this.agua(t * 0.6, 190, 0.1); this.barcos(t * 0.6, 0); this.farol(t, 0.4, l); this.aves(t, 1);
    paint(g, b, 0.42, [[60, 60, 150, 0.22], ...l]);
    const v = g.createLinearGradient(40, 0, 280, 0); for (const [p, a] of [[0, 0], [0.25, 0.5], [0.75, 0.5], [1, 0]]) v.addColorStop(p, `rgba(6,10,15,${a})`);
    g.fillStyle = v; g.fillRect(40, 0, 240, 180); // escurece o meio, onde os nomes passam
  }
  /** O fundo. O corpo de Cthulhu afunda, pequeno, na frente de um olho de predador do tamanho do mar; depois abrem-se outros, e todos olham para cima, para o farol. */
  private sonha(g: CanvasRenderingContext2D, k: number, t: number) {
    const b = this.tela, bate = Math.max(0, Math.sin((k % 1.6) / 1.6 * Math.PI * 2)) ** 6; // um coração enorme, lá embaixo
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
      const n = Math.sin(x * 0.03 + t * 0.15 + Math.sin(y * 0.05) * 2) * Math.sin(y * 0.04 - t * 0.1);
      const membro = Math.abs(Math.sin(x * 0.012 + y * 0.02 - t * 0.07) * 60 + Math.sin(x * 0.03 - t * 0.2) * 14 - (y - 90)) < 10; // coisas imensas passando no escuro
      b.p(x, y, 'abismo', -0.6 + n * 0.6 - (membro ? 0.9 : 0) + bate * 0.35 + (y > 150 ? -0.6 : 0));
    }
    for (let j = 0; j < 30; j++) { const x = H(j, 3) * 320, y = (H(j, 4) * 180 - t * (3 + H(j, 5) * 4)) % 180; b.p(x, y < 0 ? y + 180 : y, 'nacar', 1.2); } // o que sobe do fundo
    const facho = suave((k - 8.6) / 1.6) * (k > 14.3 && k < 14.5 ? 0.2 : 1); // a luz do farol, lá em cima, chega até aqui
    if (facho > 0) for (let y = 0; y < 150; y++) { const w = 6 + y * 0.18, c = 160 + Math.sin(y * 0.05 + t * 0.4) * 4; for (let x = Math.floor(c - w); x <= c + w; x++) if (BAY[(y & 3) * 4 + (x & 3)] + 0.5 < facho * (1 - y / 150) * (1 - Math.abs(x - c) / w) * 1.4) b.p(x, y, 'nacar', 1.4 - y / 150); }
    const fecha = (a: number) => 1 - suave((k - a) / 0.5), sobe = suave((k - 9.6) / 1.4); // as pupilas sobem: olham o farol
    const segue = Math.sin(k * 0.45) * 0.25 * (1 - sobe); // o grande acompanha o corpo que afunda
    const passa = (k - 7.8) / 0.9; // a membrana passa uma vez
    this.olho(160, 104, 150, 44, Math.min(suave((k - 3.6) / 1.8), fecha(13.4)), sobe, t, true, segue, bate, facho, passa >= 0 && passa <= 1 ? passa : -1);
    OUTROS.forEach(([x, y, r], i) => this.olho(x, y, r, r * 0.34, Math.min(suave((k - 7 - i * 0.35) / 0.5), fecha(12.6 + i * 0.1)), sobe, t + i, false, (H(Math.floor(k * 1.7 + i * 0.3), i) - 0.5) * 0.7 * (1 - sobe), bate, facho)); // os pequenos espiam aos trancos
    const desce = (k - 0.2) / 8.4; // o corpo dele passa na frente, pequeno perto do olho
    for (let j = 0; j < 14 && desce < 1.1; j++) { const sob = ((k * 22 + j * 13) % 70), x = 160 + Math.sin(j * 2.3 + k) * 26 + Math.sin(sob * 0.2 + j) * 2, y = -40 + desce * 270 - 30 - sob; b.p(x, y, 'nacar', 2 - sob / 50); if (j % 3 === 0) { b.p(x + 1, y, 'nacar', 1.6 - sob / 50); b.p(x, y - 1, 'nacar', 1.6 - sob / 50); } } // bolhas do corpo
    if (desce < 1) cabeca(b, 160 + Math.sin(k * 0.7) * 6, -40 + desce * 270, t * 0.2, { fase: 1, olhos: 0, mira: 0, claro: -5.5, falha: 0, espalha: 0 });
    const abre = suave((k - 3.6) / 1.8) * fecha(13.4);
    paint(g, b, 0.1 + bate * 0.04, [[160, 104, 150, 0.4 * abre], [160, 180, 160, 0.06], [160, 0, 120, 0.25 * facho]]);
  }
  /** Dentro da fenda: um poço preto com fundo, não um buraco chapado. u vai de -1 a 1 na largura; v, de -1 a 1 na altura. */
  private pupila(x: number, y: number, u: number, v: number, luz: number, t: number, grande: boolean) {
    const b = this.tela, au = Math.abs(u), ruido = H(x, y, 11) * 0.3;
    const reflexo = grande && Math.abs(u + 0.38 + v * 0.1) < 0.14 && v > -0.75 && v < -0.05 && H(Math.floor(v * 30), 12) > 0.25; // a luz do farol, refletida e quebrada pela água
    const fundo = grande ? Math.max(0, 1 - Math.hypot(u * 1.4, (v - 0.3) * 2.2)) : 0; // o brilho de bicho, lá dentro
    if (reflexo) b.p(x, y, 'nacar', 0.4 + luz * 1.1 - Math.abs(v + 0.4) * 1.8 + ruido);
    else if (fundo > 0 && BAY[(y & 3) * 4 + (x & 3)] + 0.5 < fundo * (0.55 + Math.sin(t * 1.3) * 0.15)) b.p(x, y, 'afogado', -0.4 + fundo * 1.2);
    else if (au > 0.62) b.p(x, y, 'abismo', -0.9 + (au - 0.62) * 2.4 + ruido); // a beira puxa o violeta da íris
    else b.p(x, y, 'ink', -1.4 + au * 0.8 + ruido + Math.abs(v) * 0.3); // o meio, mais fundo
  }
  /** Um olho de predador: só íris, violeta e fibrosa, com a pupila em fenda; a fenda abre a cada batida e fecha na luz. Uma membrana passa por cima, de lado. */
  private olho(cx: number, cy: number, L: number, A0: number, abre: number, sobe: number, t: number, grande: boolean, olha = 0, bate = 0, luz = 0, membrana = -1) {
    if (abre <= 0) return; const b = this.tela, A = A0 * abre, py = -sobe * A0 * 0.3, px = olha * L * 0.3;
    const fenda = L * (grande ? 0.09 : 0.05) * (1 + bate * 0.5) * (1 - luz * 0.35) + 0.6, frente = -L + membrana * L * 2.8;
    for (let y = -Math.ceil(A0); y <= A0; y++) for (let x = -L; x <= L; x++) {
      const borda = A * (1 - (x / L) ** 2); if (Math.abs(y) > borda || cx + x < 0 || cx + x >= 320 || cy + y < 0 || cy + y >= 180) continue;
      const dx = x - px, dy = y - py, e = Math.hypot(dx / L, dy / A0), ang = Math.atan2(dy / A0, dx / L), palpebra = Math.abs(y) > borda - (grande ? 3 : 1.5);
      const torta = 1 + (H(Math.floor(dy / 2), 7) - 0.5) * 0.3, largura = fenda * torta * Math.max(0, 1 - (dy / (A0 * 0.98)) ** 2), naFenda = Math.abs(dx) < largura; // a borda da fenda não é lisa
      const franja = !naFenda && Math.abs(dx) < largura + (grande ? 2.2 + H(Math.floor(dy), 8) * 1.6 : 1), colar = grande && Math.abs(dy) < A0 * 0.7 && Math.abs(Math.abs(dx) - largura - 7 - Math.sin(dy * 0.5) * 2) < 1;
      const fibra = Math.sin(ang * (grande ? 60 : 30) + Math.sin(e * 9) * 1.5) * 0.5 + H(Math.floor(ang * 40), Math.floor(e * 6)) * 0.6;
      const brilho = grande && Math.hypot(dx + L * 0.22, dy + A0 * 0.5) < 2.6;
      if (palpebra) b.p(cx + x, cy + y, 'flesh', 0.3 - Math.abs(x) / L);
      else if (brilho) b.p(cx + x, cy + y, 'bone', 3.4);
      else if (naFenda) this.pupila(cx + x, cy + y, dx / Math.max(1, largura), dy / A0, luz, t, grande);
      else if (franja) b.p(cx + x, cy + y, H(x, y, 9) > 0.5 ? 'flesh' : 'abismo', 0.2 + H(Math.floor(dy), 10) * 1.1); // franjas de carne na beira da pupila
      else if (colar) b.p(cx + x, cy + y, 'abismo', 4.4); // o anel claro em zigue-zague
      else b.p(cx + x, cy + y, 'abismo', 2.5 - Math.abs(e - 0.3) * 2.6 + fibra * 1.1 + Math.sin(e * 14 - t * 1.2) * 0.25 - (Math.abs(y) > borda - (grande ? 8 : 3) ? 1.1 : 0)); // mais clara no meio da íris, escura na pupila e na borda
      const fr = frente - (dy / A0) ** 2 * L * 0.35, atras = (fr - x) / (L * 1.2); // a borda da membrana é curva
      if (membrana >= 0 && atras > 0 && atras < 1 && BAY[((cy + y) & 3) * 4 + ((cx + x) & 3)] + 0.5 < 0.32 * Math.min(1, atras * 6) * (1 - atras)) b.p(cx + x, cy + y, 'afogado', 1.4 - atras); // a membrana, translúcida
    }
  }

}
