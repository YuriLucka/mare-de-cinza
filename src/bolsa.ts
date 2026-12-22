// A bolsa: vestir, escolher o item do cinto, ver a carta e o diário. No farolete aceso, também descansar e melhorar.
import { falta } from './jogo/falta';
import { CONTRA, chefeDaFase, contraDe } from './jogo/preparo';
import { imagem, quadro } from './arte/itens.js';
import { carta } from './arte/carta.js';
import { faroleiroVestido } from './desenho';
import { AMULETOS, CABEM, alterna, type Amuleto } from './jogo/amuletos';
import { BAIRROS, NOMES, ORDEM, type Fase, type NomeBairro } from './jogo/bairros';
import { CONSUMIVEIS, MATERIAIS, NIVEL_MAX, OFICINA, PECAS, custo, efeitos, melhora, podeMelhorar, poe, temPeca, type Consumivel, type Espaco, type Material, type Melhoria, type Peca } from './jogo/itens';
import { liberada, relogio, tem, type Jornada } from './jogo/jornada';
import { FAROLEIRO } from './jogo/regras';
import type { Mundo } from './jogo/mundo';
import './bolsa.css';

export const DISTRITO: Partial<Record<Fase, NomeBairro>> = { 1: 'rua', 7: 'doca', 8: 'aqueduto', 9: 'estrada', 10: 'fundo' };
const PONTO = '<i class="ponto" aria-label="tem coisa nova"></i>', ehMaterial = (k: string) => Object.hasOwn(MATERIAIS, k);
export type Aba = 'vestir' | 'itens' | 'carta' | 'diario' | 'farolete';
const ABAS: Record<Aba, string> = { farolete: 'Farolete', vestir: 'Equipamento', itens: 'Itens', carta: 'Carta', diario: 'Diário' };
type Lugar = 'arma0' | 'arma1' | Exclude<Espaco, 'arma'> | 'amuletos';
const LUGARES: Record<Lugar, string> = { arma0: 'Arma 1', arma1: 'Arma 2', lanterna: 'Lanterna', oleo: 'Óleo', chapeu: 'Chapéu', casaco: 'Casaco', botas: 'Botas', amuletos: 'Amuletos' };
const MAX = { passo: 1, esquiva: 1 };
const foto = (id: string, resto = '') => `<img alt="" src="${imagem(id)}"${resto}>`;

export interface Ligacao { jornada: () => Jornada; mundo: () => Mundo; fase: () => Fase; noFarolete: () => boolean; mudou: () => void; viaja: (f: Fase) => void; descansa: () => void; fecha: () => void }

export class Bolsa {
  aberta = false; private aba: Aba = 'vestir'; private lugar: Lugar = 'arma0';
  private caixa = document.getElementById('bolsa')!;

  constructor(private q: Ligacao) {
    this.caixa.addEventListener('click', e => { const b = (e.target as HTMLElement).closest('button'); if (b && b.getAttribute('aria-disabled') !== 'true') this.faz(b.dataset.faz ?? '', b.dataset.v ?? ''); });
  }
  abre(aba?: Aba) {
    this.aba = aba ?? (this.aba === 'farolete' ? 'vestir' : this.aba); this.aberta = true; this.caixa.hidden = false; this.mostra();
    this.caixa.querySelector<HTMLElement>('[role=tab][aria-selected=true]')?.focus({ preventScroll: true });
  }
  esconde() { this.aberta = false; this.caixa.hidden = true; this.caixa.innerHTML = ''; }

  /** Controle: anda pelos botões, vira as abas, escolhe e fecha. */
  comando(c: 'antes' | 'depois' | 'abaAntes' | 'abaDepois' | 'escolhe') {
    if (c === 'abaAntes' || c === 'abaDepois') { const l = this.abas(), i = l.indexOf(this.aba); return this.faz('aba', l[(i + (c === 'abaDepois' ? 1 : l.length - 1)) % l.length]); }
    const bs = [...this.caixa.querySelectorAll<HTMLElement>('button')], i = bs.indexOf(document.activeElement as HTMLElement);
    if (c === 'escolhe') return bs[i]?.click();
    const alvo = bs[(i + (c === 'depois' ? 1 : bs.length - 1)) % bs.length]; alvo?.focus(); alvo?.scrollIntoView({ block: 'nearest' });
  }

  private abas(): Aba[] { return (Object.keys(ABAS) as Aba[]).filter(a => a !== 'farolete' || this.q.noFarolete()); }
  private faz(o: string, v: string) {
    const j = this.q.jornada(), m = j.mochila;
    if (o === 'fecha') return this.q.fecha();
    if (o === 'viaja') return this.q.viaja(Number(v) as Fase);
    if (o === 'descansa') return this.q.descansa();
    if (o === 'aba') this.aba = v as Aba;
    else if (o === 'lugar') this.lugar = v as Lugar;
    else if (o === 'poe') poe(m, v as Peca, this.lugar === 'arma1' ? 1 : 0);
    else if (o === 'amuleto') j.uso = alterna(j.uso, v as Amuleto);
    else if (o === 'usa') m.usa = v as Consumivel;
    else if (o === 'melhora') melhora(m, v as Melhoria);
    if (!['aba', 'lugar'].includes(o)) this.q.mudou();
    this.mostra(`[data-faz="${o}"][data-v="${v}"]`);
  }

  private mostra(foco = '') {
    const rola = this.caixa.querySelector('.corpo')?.scrollTop ?? 0, mesma = this.caixa.dataset.aba === this.aba; this.caixa.dataset.aba = this.aba;
    const nv = this.q.jornada().mochila.novos, temNovo = (a: Aba) => a === 'itens' ? nv.some(ehMaterial) : a === 'vestir' && nv.some(k => !ehMaterial(k));
    const abas = this.abas().map(a => `<button type="button" role="tab" aria-selected="${a === this.aba}" data-faz="aba" data-v="${a}">${ABAS[a]}${temNovo(a) ? PONTO : ''}</button>`).join('');
    this.vistos = [];
    this.caixa.innerHTML = `<header><div role="tablist" aria-label="Bolsa">${abas}</div><button type="button" class="fecha" data-faz="fecha" aria-label="Voltar ao jogo">Voltar<i> ao jogo</i></button></header><div class="corpo" role="tabpanel">${this[this.aba]()}</div>`;
    const tela = this.caixa.querySelector<HTMLElement>('.retrato'); if (tela) tela.append(faroleiroVestido(this.q.jornada().mochila, quadro));
    this.caixa.querySelector('.mapa')?.append(this.mapa());
    if (mesma) this.caixa.querySelector('.corpo')!.scrollTop = rola;
    if (foco) this.caixa.querySelector<HTMLElement>(foco)?.focus({ preventScroll: true });
    // o que apareceu marcado nesta tela já foi visto: a marca some na próxima
    const m = this.q.jornada().mochila; if (this.vistos.length) { m.novos = m.novos.filter(k => !this.vistos.includes(k)); this.q.mudou(); }
  }
  private vistos: string[] = [];
  /** A marca de novo, para o que entrou na bolsa e ainda não foi olhado. */
  private novo(k: string) { if (!this.q.jornada().mochila.novos.includes(k)) return ''; this.vistos.push(k); return '<mark class="novo">novo</mark>'; }

  private vestir() {
    const chefe = chefeDaFase(this.q.fase()), contra = (p: Peca) => chefe && contraDe(p).includes(chefe) ? ` <i class="contra">contra ${CONTRA[chefe].nome}</i>` : '';
    const j = this.q.jornada(), m = j.mochila, agora = (l: Lugar) => l === 'arma0' ? m.armas[0] : l === 'arma1' ? m.armas[1] : l === 'amuletos' ? '' : m[l];
    const espacos = (Object.keys(LUGARES) as Lugar[]).map(l => {
      const p = agora(l) as Peca, nome = l === 'amuletos' ? (j.uso.map(a => AMULETOS[a].nome).join(', ') || 'nenhum') : PECAS[p].nome;
      const aqui = m.novos.some(k => l === 'amuletos' ? Object.hasOwn(AMULETOS, k) : Object.hasOwn(PECAS, k) && PECAS[k as Peca].espaco === (l.startsWith('arma') ? 'arma' : l));
      return `<button type="button" aria-pressed="${l === this.lugar}" data-faz="lugar" data-v="${l}">${aqui ? PONTO : ''}${l === 'amuletos' ? (j.uso.length ? foto(j.uso[0]) : '<i class="vazio"></i>') : foto(p)}<small>${LUGARES[l]}</small><b>${nome}</b></button>`;
    }).join('');
    let opcoes: string;
    if (this.lugar === 'amuletos') {
      const todos = Object.keys(AMULETOS) as Amuleto[], meus = todos.filter(a => tem(j, a));
      opcoes = meus.map(a => `<button type="button" aria-pressed="${j.uso.includes(a)}" data-faz="amuleto" data-v="${a}">${foto(a)}<b>${this.novo(a)}${AMULETOS[a].nome}</b><span>${AMULETOS[a].efeito}</span></button>`).join('') + `<p>Cabem ${CABEM} por vez. ${this.falta(todos.length - meus.length, 'Os chefes guardam alguns; outros estão em esconderijos.')}</p>`;
    } else {
      const e = this.lugar.startsWith('arma') ? 'arma' : this.lugar, todas = (Object.keys(PECAS) as Peca[]).filter(p => PECAS[p].espaco === e), minhas = todas.filter(p => temPeca(m, p));
      opcoes = minhas.map(p => `<button type="button" aria-pressed="${agora(this.lugar) === p}" data-faz="poe" data-v="${p}">${foto(p)}<b>${this.novo(p)}${PECAS[p].nome}${contra(p)}</b><span>${PECAS[p].efeito}</span><em>${PECAS[p].nota}</em></button>`).join('') + `<p>${this.falta(todas.length - minhas.length, 'Procure nos esconderijos dos bairros.')}</p>`;
    }
    const E = efeitos(m, this.q.mundo().f.arma, j.uso), C = FAROLEIRO.casacos[m.casaco], pct = (n: number) => Math.round(n * 100) + '%';
    const conta = [['Dano que causa', pct(E.dano)], ['Dano que sofre', pct(C.dano * E.sofre)], ['Esquiva', pct(C.esquiva * MAX.esquiva)], ['Passo', pct(E.passo * MAX.passo)], ['Barulho', pct(E.barulho)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    return `<div class="vestir"><div class="dele"><div class="retrato"></div><dl>${conta}</dl></div><div class="espacos">${espacos}</div><section class="opcoes"><h2>${LUGARES[this.lugar]}</h2>${opcoes}</section></div>`;
  }
  private falta(n: number, onde: string) { return n ? `${n === 1 ? 'Falta 1' : `Faltam ${n}`} por achar. ${onde}` : 'Você achou tudo daqui.'; }

  private itens() {
    const m = this.q.jornada().mochila, f = this.q.mundo().f;
    const cinto = (Object.keys(CONSUMIVEIS) as Consumivel[]).map(c => `<button type="button" aria-pressed="${m.usa === c}" data-faz="usa" data-v="${c}" class="${m.cinto[c] ? '' : 'acabou'}">${foto(c)}<b>${CONSUMIVEIS[c].nome} <i>x${m.cinto[c]}</i></b><span>${CONSUMIVEIS[c].efeito}</span><em>${CONSUMIVEIS[c].nota}</em></button>`).join('');
    const mats = (Object.keys(MATERIAIS) as Material[]).map(q => `<li>${foto(q)}<b>${this.novo(q)}${MATERIAIS[q].nome} <i>x${m.mat[q]}</i></b><span>melhora: ${MATERIAIS[q].melhora}</span></li>`).join('');
    return `<h2>No cinto</h2><p>O escolhido é o que você usa na luta.</p><div class="cartoes"><div class="fixo">${foto('querosene')}<b>Querosene <i>x${f.frascos}</i></b><span>Reacende a chama. Tem botão próprio e enche de novo no farolete.</span></div>${cinto}</div><h2>Materiais</h2><p>Caem dos inimigos. Gaste em um farolete aceso.</p><ul class="cartoes">${mats}</ul>`;
  }

  private carta() {
    const j = this.q.jornada(), m = j.mochila, pode = this.q.noFarolete() && j.recordes[2] !== undefined;
    const paradas = ORDEM.filter(f => DISTRITO[f]).map(f => {
      const id = DISTRITO[f]!, D = BAIRROS[id], chefe = ORDEM[ORDEM.indexOf(f) + 1], visto = liberada(j, f), aceso = m.farois.includes(id);
      if (!visto) return '<li class="escuro"><b>Ainda no escuro</b><span>O caminho se mostra quando o chefe anterior cair.</span></li>';
      const achou = D.esconde.filter(([, , i]) => (m.tem as string[]).includes(i)).length, r = j.recordes[chefe];
      const total = D.esconde.length + D.travas.length + 1, pegos = achou + D.travas.filter(t => m.travas.includes(t.id) && (t.premio === 'atalho' || m.pegou.includes(t.id))).length + Number(m.pegou.includes(`${id}-mini`)); // + a peça do mini-chefe
      const barra = `<div class="conta" role="img" aria-label="Achados: ${pegos} de ${total}"><span style="width:${Math.round(pegos / total * 100)}%"></span></div><small class="achados">Achados: ${pegos} de ${total}</small>`;
      return `<li class="${aceso ? 'aceso' : ''}"><b>${D.nome}</b>${barra}<span>Farolete ${aceso ? 'aceso' : 'apagado'}. Esconderijos: ${achou} de ${D.esconde.length}. Passagens abertas: ${D.travas.filter(t => m.travas.includes(t.id)).length} de ${D.travas.length}.${D.esconde.some(([q, , i]) => q === 'nicho' && !(m.tem as string[]).includes(i)) ? ' Um deles só aparece no escuro, onde a parede sopra frio.' : ''} ${m.paginas.includes(id) ? 'Página lida.' : 'Falta uma página do diário.'}${j.uso.includes('concha') && falta(D, m) ? ' ' + falta(D, m) : ''}</span><span>${r !== undefined ? `${NOMES[chefe]}: caiu em ${relogio(r)}.` : liberada(j, chefe) ? `${NOMES[chefe]} espera.` : 'Algo espera no fim do caminho.'}</span>${pode && aceso ? `<button type="button" data-faz="viaja" data-v="${f}">Viajar para cá</button>` : ''}</li>`;
    }).join('');
    const nota = j.recordes[2] === undefined ? 'A coroa do sino da Sineira liga um farolete ao outro. Ela ainda a usa.' : pode ? 'A coroa do sino ressoa, e a chama leva você a qualquer farolete aceso.' : 'Para viajar, pare junto a um farolete aceso.';
    return `<h2>Carta náutica</h2><p>${nota}</p><div class="mapa"></div><ol class="rota">${paradas}</ol>`;
  }

  private mapa() {
    const j = this.q.jornada(), ds = ORDEM.filter(f => DISTRITO[f]), aqui = ds.findIndex(f => f === this.q.fase() || ORDEM[ORDEM.indexOf(f) + 1] === this.q.fase());
    return carta(ds.map(f => ({ visto: liberada(j, f), aceso: j.mochila.farois.includes(DISTRITO[f]!), chefe: j.recordes[ORDEM[ORDEM.indexOf(f) + 1]] !== undefined, travas: liberada(j, f) ? BAIRROS[DISTRITO[f]!].travas.map(t => j.mochila.travas.includes(t.id)) : [] })), aqui);
  }

  private diario() {
    const m = this.q.jornada().mochila, ids = Object.keys(BAIRROS) as NomeBairro[], lidas = ids.filter(i => m.paginas.includes(i));
    return `<h2>Diário do farol</h2><p>${lidas.length} de ${ids.length} páginas.</p>` + ids.map(i => { const t = BAIRROS[i].pagina.texto, [quando, ...fala] = t.split(': '); return lidas.includes(i) ? `<blockquote><b>${quando}</b>${fala.join(': ').replace(/^"|"$/g, '')}</blockquote>` : '<blockquote class="perdida">Página perdida</blockquote>'; }).join('');
  }

  private farolete() {
    const m = this.q.jornada().mochila;
    const oficina = (Object.keys(OFICINA) as Melhoria[]).map(k => {
      const o = OFICINA[k], n = m.nivel[k], cheio = n >= NIVEL_MAX, da = podeMelhorar(m, k);
      return `<button type="button" aria-disabled="${!da}" data-faz="melhora" data-v="${k}">${foto(o.gasta)}<b>${o.nome} <i>nível ${n} de ${NIVEL_MAX}</i></b><span>${o.efeito}</span><em>${cheio ? 'No máximo.' : `Custa ${custo(n)}. Você tem ${m.mat[o.gasta]}: ${MATERIAIS[o.gasta].nome.toLowerCase()}.`}</em></button>`;
    }).join('');
    return `<button type="button" class="descansa" data-faz="descansa">Descansar</button><p>Enche a chama e os frascos. Os inimigos daqui até a porta voltam.</p><h2>Oficina</h2><div class="cartoes">${oficina}</div>`;
  }
}
