// Prévia do menu inicial caprichado. Gera mock/menu.js: ENTRADA=mock/menu.ts npx rolldown -c mock/semcss.mjs
import { Buf, paint, H } from '../src/arte/pixel.js';
import { rain } from '../src/arte/hud.js';
import { titulo, quadroDoTitulo, FAROL } from '../src/arte/titulo.js';

const LUA = 214, q = new URLSearchParams(location.search), PARADO = q.has('t');
const fundo = titulo(LUA), b = new Buf(320, 180);
const tela = document.getElementById('cena') as HTMLCanvasElement, g = tela.getContext('2d')!;
const CICLO = 9; // a cada 9 s um relâmpago
/** Relâmpago: dois clarões curtos e o resto do céu apagando. 0 a 1. */
const clarao = (t: number) => { const k = t % CICLO; return k < 0.08 ? 1 : k < 0.16 ? 0.25 : k < 0.24 ? 0.85 : k < 0.7 ? Math.max(0, 0.6 - (k - 0.24) * 1.3) : 0; };
/** O farol engasga: às vezes a chama quase some e o facho não sai. */
const engasga = (t: number) => H(Math.floor(t * 5), 17) > 0.9 || (t % 13 > 6 && t % 13 < 6.5);

function facho(t: number) {
  const a = t * 0.75, lado = Math.sin(a), frente = Math.cos(a), x = FAROL.x, y = FAROL.y;
  if (frente >= 0.97) return;
  const ponta = x + lado * 420, abre = 10 + Math.abs(frente) * 26, k = 0.46 * (1 - Math.abs(frente) * 0.5) * (frente < 0 ? 0.5 : 1);
  const gr = g.createLinearGradient(x, y, ponta, y); gr.addColorStop(0, `rgba(255,230,160,${k})`); gr.addColorStop(1, 'rgba(255,230,160,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(ponta, y - abre - 10); g.lineTo(ponta, y + abre - 4); g.lineTo(x, y + 2); g.fill();
}
/** O que dorme no fundo, de pé atrás da cidade afogada: só o relâmpago mostra. Pinta só onde é céu. */
const mascara = (() => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const m = c.getContext('2d')!; m.fillStyle = '#fff'; m.beginPath();
  const cx = 160, topo = 40, base = 112;
  m.moveTo(cx - 46, base); m.lineTo(cx - 44, 74); m.lineTo(cx - 36, 56); m.lineTo(cx - 28, 66); m.lineTo(cx - 20, 78); // asa esquerda
  m.quadraticCurveTo(cx - 17, topo, cx, topo - 3); m.quadraticCurveTo(cx + 17, topo, cx + 20, 78); // cabeça
  m.lineTo(cx + 28, 64); m.lineTo(cx + 38, 54); m.lineTo(cx + 45, 72); m.lineTo(cx + 48, base); m.closePath(); m.fill();
  const d = m.getImageData(0, 0, 320, 180).data, out: number[] = []; for (let k = 0; k < 320 * 180; k++) if (d[k * 4 + 3] > 127) out.push(k); return out;
})();
const CEU = fundo.m[5 * 320 + 5];
function silhueta(k: number) {
  if (k <= 0) return;
  for (const i of mascara) if (b.m[i] === CEU) b.b[i] = -3; // mais escuro que o céu, mesmo no clarão
}
/** Os olhos acendem um instante depois do clarão. */
function olhos(k: number) { if (k > 0.2) { g.fillStyle = `rgba(210,40,30,${Math.min(1, (k - 0.2) * 1.6)})`; g.fillRect(153, 52, 2, 1); g.fillRect(165, 52, 2, 1); } }
/** Neblina rente ao mar, andando devagar. */
function neblina(t: number) {
  for (let i = 0; i < 5; i++) {
    const y = 100 + i * 7, x = ((t * (3 + i) + i * 90) % 480) - 160, w = 220;
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(150,175,170,0)'); gr.addColorStop(0.5, `rgba(150,175,170,${0.07 + i * 0.012})`); gr.addColorStop(1, 'rgba(150,175,170,0)');
    g.fillStyle = gr; const h = 6 + i; for (let r = 0; r < h; r++) { g.globalAlpha = Math.sin((r + 0.5) / h * Math.PI); g.fillRect(x, y + r, w, 1); } g.globalAlpha = 1;
  }
}
function quadro(t: number) {
  const ofusca = Math.max(0, (Math.cos(t * 0.75) - 0.9) / 0.1), c = clarao(t), morre = engasga(t);
  const luzes = quadroDoTitulo(b, fundo, t, morre ? 0 : ofusca, LUA);
  if (morre) { b.rect(FAROL.x - 6, 24, 13, 12, 'fire', -1.6); luzes[0][3] = 0.12; luzes[0][2] = 22; }
  silhueta(c);
  g.setTransform(1, 0, 0, 1, 0, 0); paint(g, b, 0.2 + c * 0.5, luzes);
  olhos(c); if (!morre) facho(t); neblina(t);
  if (ofusca && !morre) { g.fillStyle = `rgba(255,236,190,${ofusca * 0.3})`; g.fillRect(0, 0, 320, 180); }
  if (c) { g.fillStyle = `rgba(200,215,230,${c * 0.06})`; g.fillRect(0, 0, 320, 180); }
  rain(g, t, 70, 320, 180);
}
// a chama que marca a escolha: 7x10, tremendo
const chama = document.createElement('canvas'); chama.width = 7; chama.height = 10; const gc = chama.getContext('2d')!;
function chamaQuadro(t: number) {
  gc.clearRect(0, 0, 7, 10); const s = Math.round(Math.sin(t * 13) + Math.sin(t * 7.3));
  const px = (x: number, y: number, c: string) => { gc.fillStyle = c; gc.fillRect(x, y, 1, 1); };
  for (const [x, y] of [[3, 1 + (s > 0 ? 0 : 1)], [2, 3], [3, 3], [4, 3], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [2, 7], [3, 7], [4, 7]]) px(x + (y < 4 ? s * 0.5 : 0) | 0, y, '#e8742a');
  for (const [x, y] of [[3, 4], [2, 5], [3, 5], [4, 5], [3, 6]]) px(x, y, '#ffd36a'); px(3, 6, '#fff3c4');
  gc.fillStyle = '#5a3a24'; gc.fillRect(2, 8, 3, 2);
}
const marcas = [...document.querySelectorAll<HTMLCanvasElement>('canvas.chama')];
const nav = document.querySelector('nav')!, itens = [...nav.querySelectorAll('button')];
const marca = (i: number) => itens.forEach((x, j) => x.classList.toggle('sel', j === i));
addEventListener('keydown', e => {
  const i = itens.findIndex(x => x.classList.contains('sel'));
  if (e.key === 'ArrowDown' || e.key === 's') { marca((i + 1) % itens.length); e.preventDefault(); }
  if (e.key === 'ArrowUp' || e.key === 'w') { marca((i - 1 + itens.length) % itens.length); e.preventDefault(); }
});
document.getElementById('sem-salvo')!.addEventListener('change', e => { const sem = (e.target as HTMLInputElement).checked; itens[0].hidden = sem; marca(sem ? 1 : 0); });
document.getElementById('entra')!.addEventListener('click', () => { const r = document.getElementById('titulo')!; r.classList.remove('entra'); void r.offsetWidth; r.classList.add('entra'); });
const t0 = performance.now();
function laco() {
  const t = PARADO ? Number(q.get('t')) : (performance.now() - t0) / 1000;
  quadro(t); chamaQuadro(t); for (const m of marcas) { const x = m.getContext('2d')!; x.clearRect(0, 0, 7, 10); x.drawImage(chama, 0, 0); }
  document.documentElement.style.setProperty('--facho', String(((t * 0.75) / (Math.PI * 2)) % 1));
  if (!PARADO) requestAnimationFrame(laco);
}
if (PARADO) document.getElementById('titulo')!.classList.remove('entra');
laco();
