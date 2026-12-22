// Tela de título: o farol girando, e o menu em HTML por cima (Continuar, Novo jogo, Opções, Créditos).
import { Buf, paint, H } from './arte/pixel.js';
import { rain } from './arte/hud.js';
import { titulo, quadroDoTitulo, FAROL } from './arte/titulo.js';
import { vista } from './vista';

let fundo: any = null, b: any = null, largo: any = null;

/** O facho gira: de lado corta o céu; de frente, ofusca. dx: margem da tela larga. */
function facho(g: CanvasRenderingContext2D, t: number, dx: number) {
  const a = t * 0.75, lado = Math.sin(a), frente = Math.cos(a), x = FAROL.x + dx, y = FAROL.y;
  if (frente >= 0.97) return;
  const ponta = x + lado * 420, abre = 10 + Math.abs(frente) * 26, k = 0.46 * (1 - Math.abs(frente) * 0.5) * (frente < 0 ? 0.5 : 1);
  const gr = g.createLinearGradient(x, y, ponta, y); gr.addColorStop(0, `rgba(255,230,160,${k})`); gr.addColorStop(1, 'rgba(255,230,160,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(ponta, y - abre - 10); g.lineTo(ponta, y + abre - 4); g.lineTo(x, y + 2); g.fill();
}
const LUA = 214; // longe do título
const CICLO = 9; // um relâmpago a cada 9 s
/** Relâmpago: dois clarões curtos e o céu apagando de novo. 0 a 1. */
const clarao = (t: number) => { const k = t % CICLO; return k < 0.08 ? 1 : k < 0.16 ? 0.25 : k < 0.24 ? 0.85 : k < 0.7 ? Math.max(0, 0.6 - (k - 0.24) * 1.3) : 0; };
/** O farol engasga: às vezes a chama quase some e o facho não sai. */
const engasga = (t: number) => H(Math.floor(t * 5), 17) > 0.9 || (t % 13 > 6 && t % 13 < 6.5);
/** O que dorme no fundo, de pé atrás dos mastros: os pixels de céu que o relâmpago escurece. */
let sombra: number[] | null = null, CEU = 0;
function mascara() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const m = c.getContext('2d')!; m.fillStyle = '#fff'; m.beginPath();
  const cx = 160, topo = 40, base = 112;
  m.moveTo(cx - 46, base); m.lineTo(cx - 44, 74); m.lineTo(cx - 36, 56); m.lineTo(cx - 28, 66); m.lineTo(cx - 20, 78); // asa esquerda
  m.quadraticCurveTo(cx - 17, topo, cx, topo - 3); m.quadraticCurveTo(cx + 17, topo, cx + 20, 78); // cabeça
  m.lineTo(cx + 28, 64); m.lineTo(cx + 38, 54); m.lineTo(cx + 45, 72); m.lineTo(cx + 48, base); m.closePath(); m.fill();
  const d = m.getImageData(0, 0, 320, 180).data, out: number[] = []; for (let k = 0; k < 320 * 180; k++) if (d[k * 4 + 3] > 127) out.push(k); return out;
}
/** Neblina rente ao mar, andando devagar, com bordas macias. */
function neblina(g: CanvasRenderingContext2D, t: number, w: number) {
  for (let i = 0; i < 5; i++) {
    const y = 100 + i * 7, largura = 220, x = ((t * (3 + i) + i * 90) % (w + 160)) - 160, h = 6 + i;
    const gr = g.createLinearGradient(x, 0, x + largura, 0); gr.addColorStop(0, 'rgba(150,175,170,0)'); gr.addColorStop(0.5, `rgba(150,175,170,${0.07 + i * 0.012})`); gr.addColorStop(1, 'rgba(150,175,170,0)');
    g.fillStyle = gr; for (let r = 0; r < h; r++) { g.globalAlpha = Math.sin((r + 0.5) / h * Math.PI); g.fillRect(x, y + r, largura, 1); } g.globalAlpha = 1;
  }
}
/** A chama que marca a escolha no menu: 7x10, tremendo. */
const chama = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 7, height: 10 });
function desenhaChama(t: number) {
  if (!chama) return; const g = chama.getContext('2d')!; g.clearRect(0, 0, 7, 10); const s = Math.round(Math.sin(t * 13) + Math.sin(t * 7.3));
  const px = (x: number, y: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  for (const [x, y] of [[3, s > 0 ? 1 : 2], [2, 3], [3, 3], [4, 3], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [2, 7], [3, 7], [4, 7]]) px(x + (y < 4 ? s * 0.5 : 0) | 0, y, '#e8742a');
  for (const [x, y] of [[3, 4], [2, 5], [3, 5], [4, 5], [3, 6]]) px(x, y, '#ffd36a'); px(3, 6, '#fff3c4');
  g.fillStyle = '#5a3a24'; g.fillRect(2, 8, 3, 2);
  for (const c of document.querySelectorAll<HTMLCanvasElement>('#titulo canvas.chama')) { const q = c.getContext('2d')!; q.clearRect(0, 0, 7, 10); q.drawImage(chama, 0, 0); }
}
/** Um quadro da cena do título, na largura atual da tela. */
export function desenhaTitulo(g: CanvasRenderingContext2D, t: number) {
  fundo ??= titulo(LUA); b ??= new Buf(320, 180); sombra ??= mascara(); CEU = fundo.m[5 * 320 + 5];
  const m = vista.m; if (!largo || largo.w !== vista.w) largo = new Buf(vista.w, 180);
  const c = clarao(t), morre = engasga(t), ofusca = morre ? 0 : Math.max(0, (Math.cos(t * 0.75) - 0.9) / 0.1);
  const luzes = quadroDoTitulo(b, fundo, t, ofusca, LUA);
  if (morre) { b.rect(FAROL.x - 6, 24, 13, 12, 'fire', -1.6); luzes[0][3] = 0.12; luzes[0][2] = 22; }
  if (c > 0) for (const i of sombra) if (b.m[i] === CEU) b.b[i] = -3; // mais escuro que o céu, mesmo no clarão
  largo.cola(b, m); largo.estende(m); for (const l of luzes) l[0] += m;
  g.setTransform(1, 0, 0, 1, 0, 0); paint(g, largo, 0.2 + c * 0.5, luzes);
  if (c > 0.2) { g.fillStyle = `rgba(210,40,30,${Math.min(1, (c - 0.2) * 1.6)})`; g.fillRect(m + 153, 52, 2, 1); g.fillRect(m + 165, 52, 2, 1); } // os olhos
  if (!morre) facho(g, t, m); neblina(g, t, vista.w);
  if (ofusca) { g.fillStyle = `rgba(255,236,190,${ofusca * 0.3})`; g.fillRect(0, 0, vista.w, 180); }
  if (c) { g.fillStyle = `rgba(200,215,230,${c * 0.06})`; g.fillRect(0, 0, vista.w, 180); }
  rain(g, t, 70, vista.w, 180);
  desenhaChama(t); document.documentElement.style.setProperty('--facho', String(((t * 0.75) / (Math.PI * 2)) % 1));
}

export interface Salvo { onde: string; lugares: number; tempo: string }
export interface Escolhas { continua: () => void; novo: () => void; opcoes: () => void }

/** O menu: setas e Enter, mouse ou toque. Novo jogo com jogo salvo pede confirmação. */
export class MenuTitulo {
  private raiz = document.getElementById('titulo')!;
  private menu = this.raiz.querySelector<HTMLElement>('nav')!;
  private salvo: Salvo | null = null;
  constructor(private e: Escolhas) {
    this.menu.addEventListener('click', ev => {
      const bt = (ev.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!bt) return; this.marca(bt);
      const o = bt.dataset.o;
      if (o === 'continuar') this.e.continua();
      else if (o === 'novo') this.salvo ? this.painel('novo') : this.e.novo();
      else if (o === 'opcoes') this.e.opcoes();
      else if (o === 'creditos') this.painel('creditos');
    });
    this.menu.addEventListener('focusin', ev => { const bt = (ev.target as HTMLElement).closest<HTMLButtonElement>('button'); if (bt) this.marca(bt); }); // Tab também move o quadradinho
    this.menu.addEventListener('pointerover', ev => { const bt = (ev.target as HTMLElement).closest<HTMLButtonElement>('button'); if (bt) this.marca(bt); });
    this.raiz.addEventListener('click', ev => {
      const a = (ev.target as HTMLElement).closest<HTMLElement>('[data-painel]'); if (!a) return;
      const o = a.dataset.painel; this.painel(''); if (o === 'apaga') this.e.novo();
    });
    addEventListener('keydown', ev => {
      if (this.raiz.hidden || ev.repeat) return;
      if (this.aberto()) { if (ev.key === 'Escape') { this.painel(''); ev.preventDefault(); } return; }
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp' && ev.key !== 'w' && ev.key !== 's') return;
      const l = this.itens(), i = Math.max(0, l.findIndex(x => x.classList.contains('sel'))), n = (i + (ev.key === 'ArrowDown' || ev.key === 's' ? 1 : -1) + l.length) % l.length;
      this.marca(l[n]); l[n].focus(); ev.preventDefault();
    });
  }
  get visivel() { return !this.raiz.hidden; }
  private itens() { return [...this.menu.querySelectorAll<HTMLButtonElement>('button')].filter(x => !x.hidden); }
  private marca(bt: HTMLButtonElement) { for (const x of this.itens()) x.classList.toggle('sel', x === bt); }
  private aberto() { return [...this.raiz.querySelectorAll<HTMLElement>('.painel')].some(p => !p.hidden); }
  private painel(id: string) {
    for (const p of this.raiz.querySelectorAll<HTMLElement>('.painel')) p.hidden = p.dataset.id !== id;
    const alvo = this.raiz.querySelector<HTMLButtonElement>(id ? `.painel[data-id=${id}] button` : 'nav button.sel'); alvo?.focus();
  }
  abre(salvo: Salvo | null) {
    this.salvo = salvo; this.raiz.hidden = false; this.painel('');
    this.raiz.classList.remove('entra'); void this.raiz.offsetWidth; this.raiz.classList.add('entra'); // a entrada roda de novo a cada vez
    const c = this.menu.querySelector<HTMLButtonElement>('[data-o=continuar]')!; c.hidden = !salvo;
    if (salvo) for (const s of this.raiz.querySelectorAll('.onde')) s.textContent = `${salvo.onde} · ${salvo.lugares} de 10 lugares · ${salvo.tempo}`;
    const primeiro = this.itens()[0]; this.marca(primeiro); primeiro.focus({ preventScroll: true });
  }
  fecha() { this.raiz.hidden = true; this.painel(''); (document.activeElement as HTMLElement | null)?.blur(); }
}
