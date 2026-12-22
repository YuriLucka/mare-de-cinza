// Mock dos bairros refeitos: antes (prints guardados) e depois (desenhado com o código do jogo), em quatro trechos de cada um.
// Gera mock/bairros.js: npx rolldown mock/bairros.ts --file mock/bairros.js --format iife
import { Bairro } from '../src/jogo/bairro';
import { desenha } from '../src/desenho';

const TRECHOS = [0, 380, 760, 1120];
const BAIRROS: [string, string, string][] = [
  ['aqueduto', 'Aqueduto', 'Onde o Aguadeiro guardava a água do porto. Os arcos deixam entrar a lua, a nora quebrada ainda pinga, baldes pendem das correntes e olhos brilham nas poças.'],
  ['estrada', 'Estrada do sal', 'O caminho da salina, onde os que esperavam viraram sal. Montes de sal, moinhos parados, varais com roupa de quem não voltou, cruzes de beira de estrada e poças rasas que refletem o céu.'],
  ['fundo', 'Fundo do mar', 'O chão do mar secou e virou areia rachada. Cascos afundados, a corrente da tranca enterrada na areia e as velas dos devotos acesas no caminho até o limiar.'],
];
const antes = new URLSearchParams(location.search).has('antes');
const raiz = document.getElementById('bairros')!;
for (const [id, nome, texto] of BAIRROS) {
  const s = document.createElement('section'); s.id = 'bairro-' + id;
  s.innerHTML = `<h2>${nome}</h2><p class="txt">${texto}</p>`;
  for (const x of TRECHOS) {
    const w: any = new Bairro(id as any); w.f.x = x + 100; w.f.y = 140; w.cam = x; w.bichos = []; w.redeiros = [];
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; cv.dataset.nome = `${id}-${x}`;
    desenha(cv.getContext('2d')!, w, 3, 1 / 60);
    const par = document.createElement('div'); par.className = 'par';
    par.innerHTML = antes ? '' : `<figure><img alt="" src="antes-${id}-${x}.png"><figcaption>Antes</figcaption></figure>`;
    const fig = document.createElement('figure'); fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${antes ? 'Antes' : 'Depois'}, trecho ${TRECHOS.indexOf(x) + 1} de 4</figcaption>`); par.append(fig);
    s.append(par);
  }
  raiz.append(s);
}
