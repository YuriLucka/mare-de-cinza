// Prévia do corte de itens: o que fica, o que sai e onde mudam os prêmios. Gera mock/corte.js: ENTRADA=mock/corte.ts npx rolldown -c mock/semcss.mjs
import { tela } from '../src/arte/itens.js';
import { PECAS, CONSUMIVEIS, MATERIAIS, OFICINA } from '../src/jogo/itens';
import { AMULETOS } from '../src/jogo/amuletos';

const nome = (id: string): [string, string] => {
  const p = (PECAS as any)[id] ?? (CONSUMIVEIS as any)[id]; if (p) return [p.nome, p.efeito];
  const a = (AMULETOS as any)[id]; if (a) return [a.nome, a.efeito[0].toUpperCase() + a.efeito.slice(1) + '.'];
  const m = (MATERIAIS as any)[id]; return [m.nome, `Melhora ${m.melhora === 'cinto' ? 'o cinto' : m.melhora === 'armas' ? 'as armas' : m.melhora === 'casaco' ? 'o casaco' : 'a lanterna'} na oficina.`];
};
const GRUPOS: [string, string[], [string, string][]][] = [
  ['Armas: 6 para 4', ['arpao', 'gancho', 'ancora', 'matraca'], [['remo', 'Faz quase o mesmo que a âncora.'], ['croque', 'Faz quase o mesmo que o arpão.']]],
  ['Equipamento: 15 para 10, sem a vaga de chapéu', ['latao', 'cega', 'lente', 'peixe', 'ambar', 'oleado', 'cracas', 'couro', 'feltro', 'chumbo'],
    [['sueste', 'A vaga de chapéu sai inteira.'], ['capuz', 'Repete as solas de feltro e a lanterna cega.'], ['elmo', 'A vaga de chapéu sai inteira.'], ['salgado', 'Não vale contra chefes.'], ['rede', 'Troca ruim: ninguém usa.']]],
  ['Consumíveis: 4 para 3', ['grosso', 'atadura', 'sino'], [['sinal', 'Só serve contra aves e afogados.']]],
  ['Materiais: 4 para 3', ['ferro', 'craca', 'corda'], [['caco', 'Polir a lanterna quase não se nota.']]],
  ['Amuletos: 14 para 7', ['badalo', 'lanterna', 'odre', 'alianca', 'dente', 'cutelo', 'lencol'],
    [['no', 'Efeito pequeno demais.'], ['mudo', 'Efeito pequeno demais.'], ['vidro', 'Só conveniência.'], ['apito', 'Efeito pequeno demais.'], ['mo', 'Efeito pequeno demais.'], ['ramo', 'Efeito pequeno demais.'], ['concha', 'Só conveniência.']]],
];
const cartao = (id: string, nota?: string) => {
  const [n, e] = nome(id), d = document.createElement('figure'); d.className = nota ? 'sai' : 'fica';
  const c = tela(id), g = document.createElement('canvas'); g.width = 22; g.height = 22; g.getContext('2d')!.drawImage(c, 0, 0);
  d.append(g); const t = document.createElement('figcaption'); t.innerHTML = `<b>${n}</b><span>${nota ?? e}</span>`; d.append(t); return d;
};
const raiz = document.getElementById('grupos')!;
for (const [titulo, fica, sai] of GRUPOS) {
  const s = document.createElement('section'); s.innerHTML = `<h2>${titulo}</h2><h3>Fica</h3><div class="grade f"></div><h3>Sai</h3><div class="grade s"></div>`;
  s.querySelector('.f')!.append(...fica.map(i => cartao(i))); s.querySelector('.s')!.append(...sai.map(([i, n]) => cartao(i, n))); raiz.append(s);
}
const of = document.getElementById('oficina')!;
for (const k of ['armas', 'casaco', 'cinto'] as const) { const li = document.createElement('li'); li.innerHTML = `<b>${OFICINA[k].nome}</b>: ${OFICINA[k].efeito}`; of.append(li); }
