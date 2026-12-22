// Mock da Fase 3: cada ação se ensina quando faz falta. No computador, um cartão com a tecla;
// no celular, o botão da ação nasce aceso na hora da dica, e os outros ainda não existem.
// Gera mock/dicas.js: ENTRADA=mock/dicas.ts npx rolldown -c mock/semcss.mjs
import { RuaDoPorto } from '../src/jogo/rua';
import { desenha } from '../src/desenho';
import { DICAS, type Acao } from '../src/jogo/dicas';
import { vista, ajustaVista } from '../src/vista';
import { Controles, type Botao } from '../src/toque';
import { icone } from '../src/icones';

const calma = new URLSearchParams(location.search).has('calma');
const cena = (x: number, prep?: (w: any) => void) => { const w: any = new RuaDoPorto(); Object.defineProperty(w, 'invencivel', { get: () => true }); w.f.x = x; w.f.y = 136; w.cam = Math.max(0, x - 140); w.msg = ''; prep?.(w); return w; };
const cartao = (a: Acao, toque = false) => {
  const d = DICAS[a], ic: Partial<Record<Acao, string>> = { atacar: 'arpao', esquivar: 'esquiva', transformar: 'forma', querosene: 'frasco', trocarArma: 'trocar', usar: 'frasco', abrir: 'abrir', bolsa: 'bolsa' };
  const chave = toque ? (ic[a] ? `<img alt="" src="${icone(ic[a] as any)}">` : '') : `<kbd>${d.tecla}</kbd>`;
  return `<div class="dica${toque ? ' no-toque' : ''}">${chave}<p><b>${d.nome}</b>${toque && d.toque ? d.toque : d.texto}</p></div>`;
};

// 1. três momentos da Rua, no computador
const MOMENTOS: [string, Acao, number, (w: any) => void][] = [
  ['O começo: só andar.', 'andar', 60, () => {}],
  ['A ponte erguida pede a outra forma do arpão. Antes, o jogo ensina o J.', 'transformar', 150, () => {}],
  ['O Redeiro ergueu a rede: hora de esquivar.', 'esquivar', 410, w => { const r = w.redeiros[1]; r.x = 452; r.y = 136; r.estado = 'prepara'; r.lado = -1; r.t = 0.2; }],
];
const lista = document.getElementById('momentos')!;
for (const [legenda, a, x, prep] of MOMENTOS) {
  const fig = document.createElement('figure'), tela = document.createElement('div'), cv = document.createElement('canvas'), w = cena(x, prep);
  tela.className = 'tela'; cv.width = 320; cv.height = 180; tela.append(cv); tela.insertAdjacentHTML('beforeend', cartao(a)); fig.append(tela);
  fig.insertAdjacentHTML('beforeend', `<figcaption>${legenda}</figcaption>`); lista.append(fig);
  const quadro = (ms: number) => { desenha(cv.getContext('2d')!, w, calma ? 2 : ms / 1000, 1 / 60); if (!calma) requestAnimationFrame(quadro); };
  requestAnimationFrame(quadro);
}

// 2. o celular: os botões aparecem conforme as dicas
ajustaVista(844 / 390);
const cv = document.getElementById('cel') as HTMLCanvasElement; cv.width = vista.w; cv.height = 180;
const wc = cena(410, MOMENTOS[2][4]);
const quadro = (ms: number) => { const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); desenha(g, wc, calma ? 2 : ms / 1000, 1 / 60); if (!calma) requestAnimationFrame(quadro); };
requestAnimationFrame(quadro);
const c = new Controles(() => {});
c.mostra({ arma: 'arpao', item: 'grosso', itens: 2, frascos: 2, pouca: false, abrir: '', lancar: false, jogando: true });
const ETAPAS: Record<string, [Botao[], Botao | null, Acao]> = {
  comeco: [['pausa'], null, 'andar'],
  ponte: [['pausa', 'atacar', 'transformar'], 'transformar', 'transformar'],
  redeiro: [['pausa', 'atacar', 'transformar', 'esquivar'], 'esquivar', 'esquivar'],
  tudo: [['pausa', 'bolsa', 'atacar', 'transformar', 'esquivar', 'querosene', 'trocarArma', 'usar'], null, 'usar'],
};
const tela = document.getElementById('telacel')!;
const etapa = (k: string) => {
  const [vale, novo, a] = ETAPAS[k];
  for (const b of c.caixa.querySelectorAll<HTMLElement>('.bt')) { const n = [...b.classList].find(x => x.startsWith('bt-'))!.slice(3) as Botao; b.hidden = !vale.includes(n) || n === 'abrir'; b.classList.toggle('nasce', n === novo); }
  tela.querySelector('.dica')?.remove(); if (k !== 'tudo') tela.insertAdjacentHTML('beforeend', cartao(a, true));
  document.getElementById('polegar')!.classList.toggle('usado', k !== 'comeco');
};
for (const r of document.querySelectorAll<HTMLInputElement>('[name=etapa]')) r.addEventListener('change', () => etapa(r.value));
etapa(new URLSearchParams(location.search).get('etapa') ?? 'redeiro');
(document.querySelector(`[name=etapa][value=${new URLSearchParams(location.search).get('etapa') ?? 'redeiro'}]`) as HTMLInputElement).checked = true;
