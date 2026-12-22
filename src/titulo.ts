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
/** Um quadro da cena do título, na largura atual da tela. */
export function desenhaTitulo(g: CanvasRenderingContext2D, t: number) {
  fundo ??= titulo(); b ??= new Buf(320, 180);
  const m = vista.m; if (!largo || largo.w !== vista.w) largo = new Buf(vista.w, 180);
  const ofusca = Math.max(0, (Math.cos(t * 0.75) - 0.9) / 0.1), raio = H(Math.floor(t * 8), 3) > 0.985 ? 1 : 0;
  const luzes = quadroDoTitulo(b, fundo, t, ofusca);
  largo.cola(b, m); largo.estende(m); for (const l of luzes) l[0] += m;
  g.setTransform(1, 0, 0, 1, 0, 0); paint(g, largo, 0.2 + raio * 0.6, luzes); facho(g, t, m);
  if (ofusca) { g.fillStyle = `rgba(255,236,190,${ofusca * 0.35})`; g.fillRect(0, 0, vista.w, 180); }
  rain(g, t, 70, vista.w, 180);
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
    const c = this.menu.querySelector<HTMLButtonElement>('[data-o=continuar]')!; c.hidden = !salvo;
    if (salvo) for (const s of this.raiz.querySelectorAll('.onde')) s.textContent = `${salvo.onde} · ${salvo.lugares} de 10 lugares · ${salvo.tempo}`;
    const primeiro = this.itens()[0]; this.marca(primeiro); primeiro.focus({ preventScroll: true });
  }
  fecha() { this.raiz.hidden = true; this.painel(''); (document.activeElement as HTMLElement | null)?.blur(); }
}
