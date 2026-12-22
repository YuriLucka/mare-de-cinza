// Mock da segunda metade da luta da Sineira, feito com o código do jogo. Gera mock/fase2.js: npx rolldown mock/fase2.ts --file mock/fase2.js --format iife
import { Arena } from '../src/jogo/arena';
import { SINEIRA } from '../src/jogo/regras';
import { desenha } from '../src/desenho';

const TEMPOS = [0, 0.5, 4, 12];
const raiz = document.getElementById('quadros')!;
for (const [i, d] of TEMPOS.entries()) {
  const m = new Arena(); m.s.pausa = 99; m.f.x = 70; m.f.y = 150; m.f.lado = 1;
  if (i > 0) m.s.vida = SINEIRA.vida / 2 - 1;
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180;
  const fig = document.createElement('figure'); fig.append(cv); const c = document.createElement('figcaption');
  c.textContent = i === 0 ? 'Primeira metade' : `Segunda metade, ${d} s depois`; fig.append(c); raiz.append(fig);
  const g = cv.getContext('2d')!;
  if (i > 0) desenha(g, m, 100, 1 / 60); // marca o começo do sangue
  desenha(g, m, 100 + d, 1 / 60);
}
