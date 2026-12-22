// Mock da introdução cinematográfica: quadros-chave e as versões atual e nova rodando lado a lado.
// Gera mock/intro.js: npx rolldown mock/intro.ts --file mock/intro.js --format iife
import { Apresentacao, type FaseChefe } from '../src/apresentacao';
import { Cinematica } from '../src/cinematica';

const NOMES: Record<FaseChefe, string> = { 2: 'A Sineira', 3: 'O Naufragador', 4: 'O Aguadeiro', 5: 'A Viúva do Sal', 6: 'Cthulhu' };
const tela = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; return c; };
const raiz = document.getElementById('intros')!, vivos: [HTMLCanvasElement, HTMLCanvasElement, FaseChefe][] = [];
for (const f of [2, 3, 4, 5, 6] as FaseChefe[]) {
  const s = document.createElement('section'); s.id = 'c' + f; s.innerHTML = `<h2>${NOMES[f]}</h2><div class="quadros"></div><div class="par"></div>`;
  const m = new Cinematica(f), r = m.revela, d = (r - 2.4) / m.n;
  const chaves: [number, string][] = [[1.6, 'O lugar, com o presságio'], [2.4 + 0.12, 'Close: o foco puxa'], [2.4 + d * 0.6, 'Close'], [r - d * 0.4, 'Segundo close'], [r + 0.03, 'O clarão'], [r + 0.09, 'O tranco em 2x'], [r + 0.5, 'O nome nasce rasgado'], [r + 2.6, 'A cartela']];
  for (const [t, rot] of chaves) {
    const cv = tela(), fig = document.createElement('figure'), q = new Cinematica(f), g = cv.getContext('2d')!;
    for (let i = 0; i < 4; i++) { q.t = t - (3 - i) / 60; q.desenha(g); }
    fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption>`); s.querySelector('.quadros')!.append(fig);
  }
  const a = tela(), b = tela(), par = s.querySelector('.par')!;
  for (const [cv, rot] of [[a, 'Como está hoje'], [b, 'Proposta nova']] as const) { const fig = document.createElement('figure'); fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot} (em loop)</figcaption>`); par.append(fig); }
  raiz.append(s); vivos.push([a, b, f]);
}
const rodando = new Map<FaseChefe, { velha: Apresentacao; nova: Cinematica }>(); let antes = performance.now();
function roda(agora: number) {
  const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
  for (const [a, b, f] of vivos) {
    let q = rodando.get(f); if (!q || q.nova.t > q.nova.revela + 4.5) { q = { velha: new Apresentacao(f), nova: new Cinematica(f) }; rodando.set(f, q); }
    q.velha.passo(dt); q.nova.passo(dt); q.velha.desenha(a.getContext('2d')!); q.nova.desenha(b.getContext('2d')!);
  }
  requestAnimationFrame(roda);
}
requestAnimationFrame(roda);
