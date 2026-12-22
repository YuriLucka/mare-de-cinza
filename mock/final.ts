// Mock da Fase 6: o final inteiro, tocando, com o texto em HTML; e um quadro de cada cena. Gera mock/final.js: ENTRADA=mock/final.ts npx rolldown -c mock/semcss.mjs
import { Final, CENAS, CREDITOS, EXTRA } from '../src/final';
import { liga, toca, trilha } from '../src/sons';

const q = new URLSearchParams(location.search), fixo = q.has('cena');
const $ = (id: string) => document.getElementById(id)!;
const NOMES = ['O mar volta', 'O farol acende', 'Amanhece', 'A Sineira', 'O Naufragador', 'O Aguadeiro', 'A Viúva do Sal', 'O faroleiro', 'Créditos', 'Depois dos créditos'];
const CHAVE = [4.5, 4, 3.6, 2.2, 4.6, 2.4, 4.6, 4, 12, 10.8];

// um quadro de cada cena
const grade = $('grade');
CENAS.forEach((c, i) => {
  const cv = Object.assign(document.createElement('canvas'), { width: 320, height: 180 }), f = new Final(); f.irPara(i); f.s = CHAVE[i];
  f.desenha(cv.getContext('2d')!, 3 + i); const fig = document.createElement('figure'), txt = c.frases.map(x => x[2]).join(' ');
  fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption><b>${i + 1}. ${NOMES[i]}</b> <span class="dur">${c.dura} s</span>${txt ? `<br>${txt}` : i === CREDITOS ? '<br>Os nomes sobem devagar sobre o mar calmo, com a música dos créditos.' : ''}</figcaption>`);
  grade.append(fig);
});

// o tocador
const cv = $('tela') as HTMLCanvasElement; cv.width = 320; cv.height = 180;
let f = new Final(), parado = false, comSom = false, ultimo = performance.now() / 1000;
if (fixo) { f.irPara(Number(q.get('cena'))); f.s = Number(q.get('s') ?? 3); }
const lista = $('cenas');
NOMES.forEach((n, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}. ${n}`; b.addEventListener('click', () => { f.irPara(i); f.fim = f.acabou = false; }); lista.append(b); });
const frase = $('frase'), rolo = $('rolo'), creditos = $('creditos');
function roda() {
  const agora = performance.now() / 1000, dt = Math.min(0.05, agora - ultimo); ultimo = agora;
  if (!parado && !fixo) { const sons = f.passo(dt); if (comSom) { for (const s of sons) toca(s); trilha(f.cena === CREDITOS ? 11 : f.cena === EXTRA ? 12 : -1, 0); } }
  if (f.acabou) { f = new Final(); }
  f.desenha(cv.getContext('2d')!, fixo ? 3 : agora);
  const t = f.texto; if (t) frase.textContent = t; frase.classList.toggle('some', !t);
  const r = f.rolagem; creditos.hidden = r < 0; if (r >= 0) rolo.style.transform = `translateY(${(1 - r) * creditos.clientHeight - r * rolo.offsetHeight}px)`;
  for (const [i, b] of [...lista.children].entries()) b.setAttribute('aria-pressed', String(i === f.cena));
  if (!fixo) requestAnimationFrame(roda);
}
roda();
$('pausa').addEventListener('click', e => { parado = !parado; (e.target as HTMLElement).textContent = parado ? 'Continuar' : 'Pausar'; });
$('som').addEventListener('click', e => { liga(); comSom = !comSom; if (!comSom) trilha(-1, 0); (e.target as HTMLElement).setAttribute('aria-pressed', String(comSom)); });
