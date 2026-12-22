// Mock da abertura do jogo: quadros-chave da proposta e as versões atual e nova lado a lado.
// Gera mock/abertura.js: npx rolldown mock/abertura.ts --file mock/abertura.js --format iife
import { Introducao, FRASES } from '../src/introducao';
import { Prologo } from '../src/prologo';

const tela = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; return c; };
const CHAVES: [number, number, string][][] = [
  [[0, 2.2, 'Plano aberto: o porto vivo, o facho do farol varrendo'], [0, 4.6, 'O farol de perto']],
  [[1, 1.2, 'Close na lâmpada: pisca e fumega'], [1, 2.2, 'O relâmpago e o tremor: o mar vai embora'], [1, 4.15, 'Corte em sangue: algo abre os olhos no fundo'], [1, 6.6, 'O fundo seco']],
  [[2, 2.4, 'A câmera segue a fila de lanternas na névoa'], [2, 6.2, 'As lanternas se apagam']],
  [[3, 1.4, 'A Sineira'], [3, 2.6, 'O Naufragador'], [3, 3.9, 'O Aguadeiro'], [3, 5.2, 'A Viúva'], [3, 7, 'Os quatro juntos']],
  [[4, 2.0, 'Faíscas no escuro'], [4, 3.4, 'A chama acende'], [4, 6.2, 'MARÉ DE CINZA nasce da chama']],
];
const raiz = document.getElementById('abertura')!;
CHAVES.forEach((l, i) => {
  const s = document.createElement('section'); s.innerHTML = `<h2>${i + 1}. ${FRASES[i]}</h2><div class="quadros"></div>`;
  for (const [q, k, rot] of l) {
    const cv = tela(), fig = document.createElement('figure'), p = new Prologo(), g = cv.getContext('2d')!;
    p.quadro = q; for (let j = 0; j < 3; j++) { p.k = k - (2 - j) / 60; p.desenha(g, 20 + p.k, 1 / 60); }
    fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption>`); s.querySelector('.quadros')!.append(fig);
  }
  raiz.append(s);
});
const a = tela(), b = tela(), par = document.getElementById('par')!;
for (const [cv, rot] of [[a, 'Como está hoje'], [b, 'Proposta nova']] as const) { const fig = document.createElement('figure'); fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption><p class="frase"></p>`); par.append(fig); }
let velha = new Introducao(), nova = new Prologo(), antes = performance.now();
const frase = par.querySelectorAll('.frase')[0] as HTMLElement;
function roda(agora: number) {
  const dt = Math.min(0.05, (agora - antes) / 1000), t = agora / 1000; antes = agora;
  if (nova.fim && velha.fim) { velha = new Introducao(); nova = new Prologo(); }
  if (!velha.fim) { velha.passo(dt); velha.desenha(a.getContext('2d')!, t, dt); }
  if (!nova.fim) { nova.passo(dt); nova.desenha(b.getContext('2d')!, t, dt); }
  frase.textContent = velha.texto || ' '; // no jogo, a frase de hoje fica em texto por cima da tela
  requestAnimationFrame(roda);
}
requestAnimationFrame(roda);
