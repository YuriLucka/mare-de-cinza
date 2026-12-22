// Mock da tela de título (Fase 1): farol girando, menu com Continuar, Novo jogo, Opções e Créditos,
// e a pausa nova do computador. Gera mock/titulo.js:
// npx rolldown mock/titulo.ts --file mock/titulo.js --format iife
import { Buf, paint, H } from '../src/arte/pixel.js';
import { rain } from '../src/arte/hud.js';
import { titulo, quadroDoTitulo, FAROL } from '../src/arte/titulo.js';
import { desenha } from '../src/desenho';
import { RuaDoPorto } from '../src/jogo/rua';
import { vista, ajustaVista } from '../src/vista';

const fundo = titulo(), b = new Buf(320, 180), largo = { b: new Buf(390, 180) };

/** O facho gira: de lado ele corta o céu; de frente, ofusca. */
function facho(g: CanvasRenderingContext2D, t: number, dx: number) {
  const a = t * 0.75, lado = Math.sin(a), frente = Math.cos(a), x = FAROL.x + dx, y = FAROL.y;
  if (frente < 0.97) {
    const ponta = x + lado * 420, abre = 10 + Math.abs(frente) * 26, k = 0.46 * (1 - Math.abs(frente) * 0.5) * (frente < 0 ? 0.5 : 1);
    const gr = g.createLinearGradient(x, y, ponta, y); gr.addColorStop(0, `rgba(255,230,160,${k})`); gr.addColorStop(1, 'rgba(255,230,160,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(ponta, y - abre - 10); g.lineTo(ponta, y + abre - 4); g.lineTo(x, y + 2); g.fill();
  }
  return Math.max(0, (frente - 0.9) / 0.1); // de frente: clarão
}
/** Um quadro da tela de título; m: margem de cada lado na tela larga. */
function quadro(g: CanvasRenderingContext2D, t: number, m = 0) {
  const ofusca = Math.max(0, (Math.cos(t * 0.75) - 0.9) / 0.1), raio = H(Math.floor(t * 8), 3) > 0.985 ? 1 : 0;
  const luzes = quadroDoTitulo(b, fundo, t, ofusca);
  let alvo = b; if (m) { alvo = largo.b; alvo.cola(b, m); alvo.estende(m); for (const l of luzes) l[0] += m; }
  paint(g, alvo, 0.2 + raio * 0.6, luzes);
  facho(g, t, m);
  if (ofusca) { g.fillStyle = `rgba(255,236,190,${ofusca * 0.35})`; g.fillRect(0, 0, g.canvas.width, 180); }
  rain(g, t, 70, g.canvas.width, 180);
}

// --- telas vivas
const vivas: [HTMLCanvasElement, number][] = [];
for (const c of document.querySelectorAll<HTMLCanvasElement>('canvas.titulo')) { const m = Number(c.dataset.m ?? 0); c.width = 320 + m * 2; c.height = 180; vivas.push([c, m]); }
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anda = (ms: number) => { const t = calma ? 3 : ms / 1000; for (const [c, m] of vivas) quadro(c.getContext('2d')!, t, m); if (!calma) requestAnimationFrame(anda); };
requestAnimationFrame(anda);

// --- o menu
const SALVO = { lugar: 'Doca seca', lugares: 3, tempo: '1h 12min' };
for (const menu of document.querySelectorAll<HTMLElement>('.menu')) {
  const tela = menu.closest<HTMLElement>('.tela')!, itens = () => [...menu.querySelectorAll<HTMLButtonElement>('button:not([hidden])')];
  const marca = (i: number) => { const l = itens(); l.forEach((x, k) => x.classList.toggle('sel', k === i)); };
  const abre = (id: string) => { for (const p of tela.querySelectorAll<HTMLElement>('.painel')) p.hidden = p.dataset.id !== id; tela.classList.toggle('aberto', !!id); };
  menu.addEventListener('click', e => { const bt = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!bt) return; marca(itens().indexOf(bt)); abre(bt.dataset.abre ?? ''); });
  menu.addEventListener('pointerover', e => { const bt = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (bt) marca(itens().indexOf(bt)); });
  tela.addEventListener('click', e => { const v = (e.target as HTMLElement).closest('[data-volta]'); if (v) abre(''); });
  tela.addEventListener('keydown', e => {
    const l = itens(), i = l.findIndex(x => x.classList.contains('sel'));
    if (tela.classList.contains('aberto')) { if (e.key === 'Escape') { abre(''); e.preventDefault(); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; marca(n); l[n].focus(); e.preventDefault(); }
  });
  marca(0);
}
// com jogo salvo ou primeira vez
for (const r of document.querySelectorAll<HTMLInputElement>('input[name=salvo]')) r.addEventListener('change', () => {
  const tem = (document.querySelector<HTMLInputElement>('input[name=salvo]:checked')!).value === 'sim';
  for (const c of document.querySelectorAll<HTMLElement>('.continuar')) c.hidden = !tem;
  for (const m of document.querySelectorAll<HTMLElement>('.menu')) m.querySelectorAll('button').forEach((x, k, l) => x.classList.toggle('sel', x === [...l].find(y => !y.hidden)));
});
for (const s of document.querySelectorAll<HTMLElement>('.onde')) s.textContent = `${SALVO.lugar} · ${SALVO.lugares} de 10 lugares · ${SALVO.tempo}`;

// --- a pausa nova, sobre a rua de verdade
ajustaVista(16 / 9);
const p = document.querySelector<HTMLCanvasElement>('#pausa')!; p.width = 320; p.height = 180;
const rua = new RuaDoPorto(); Object.defineProperty(rua, 'invencivel', { get: () => true }); rua.f.x = 120; rua.f.y = 132;
const pausa = (ms: number) => { desenha(p.getContext('2d')!, rua, calma ? 3 : ms / 1000, 1 / 60, { semPainel: false }); if (!calma) requestAnimationFrame(pausa); };
requestAnimationFrame(pausa);
void vista;
