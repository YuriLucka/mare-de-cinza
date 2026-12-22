// Tudo o que se carrega: equipamento, consumíveis, materiais e o que a oficina melhora.
import type { Arma } from './regras';
import { PREPARO as P } from './regras';
import { EFEITO, type Amuleto } from './amuletos';

export type Lanterna = 'latao' | 'lente' | 'cega';
export type Oleo = 'peixe' | 'salgado' | 'ambar';
export type Chapeu = 'sueste' | 'capuz' | 'elmo';
export type Casaco = 'oleado' | 'rede' | 'cracas';
export type Botas = 'couro' | 'feltro' | 'chumbo';
export type Consumivel = 'sino' | 'grosso' | 'sinal' | 'atadura';
export type Material = 'ferro' | 'craca' | 'caco' | 'corda';
export type Espaco = 'arma' | 'lanterna' | 'oleo' | 'chapeu' | 'casaco' | 'botas';
export type Peca = Arma | Lanterna | Oleo | Chapeu | Casaco | Botas;
/** O que se acha nos esconderijos: uma peça ou um amuleto, uma única vez. */
export type Item = Peca | Extract<Amuleto, 'dente' | 'no' | 'mudo' | 'vidro' | 'cutelo' | 'apito' | 'lencol' | 'mo' | 'ramo'>;

interface Texto { nome: string; efeito: string; nota: string }
export const PECAS: Record<Peca, Texto & { espaco: Espaco }> = {
  arpao: { espaco: 'arma', nome: 'Arpão do faroleiro', efeito: 'Estocada longa. Forma: corrente que puxa.', nota: 'Feito para puxar náufragos. Ainda puxa.' },
  gancho: { espaco: 'arma', nome: 'Ganchos de estiva', efeito: 'Golpes rápidos e curtos. Forma: salto em hélice até as costas.', nota: 'Você precisa encostar no perigo.' },
  remo: { espaco: 'arma', nome: 'Remo-serra', efeito: 'Golpe largo, acerta todos à frente. Forma: serra que corta quatro vezes.', nota: 'Um lado rema, o outro corta.' },
  ancora: { espaco: 'arma', nome: 'Âncora curta', efeito: 'Lenta, derruba quase tudo. Forma: crava no chão e acerta em volta.', nota: 'Quebra casco, osso e silêncio.' },
  croque: { espaco: 'arma', nome: 'Croque de acendedor', efeito: 'Alcance longo, dano baixo. Forma: ponta acesa que queima por um tempo.', nota: 'Acendeu cada farolete desta cidade.' },
  matraca: { espaco: 'arma', nome: 'Matraca de nevoeiro', efeito: 'Baque que desequilibra. Forma: aberta, o estrondo atordoa todos à frente.', nota: 'Avisava os barcos na neblina. Agora avisa todo o resto.' },
  latao: { espaco: 'lanterna', nome: 'Lanterna de latão', efeito: 'Luz redonda, sem surpresas.', nota: 'Ilumina todos os lados por igual.' },
  lente: { espaco: 'lanterna', nome: 'Lente de farol', efeito: 'Facho longo à frente. Golpes ferem 8% mais.', nota: 'Um caco da lente do farol.' },
  cega: { espaco: 'lanterna', nome: 'Lanterna cega', efeito: 'Luz menor. Inimigos só veem você mais de perto.', nota: 'A portinhola esconde a chama.' },
  peixe: { espaco: 'oleo', nome: 'Óleo de peixe', efeito: 'Queima devagar, sem efeito extra.', nota: 'Fedorento e barato.' },
  salgado: { espaco: 'oleo', nome: 'Óleo salgado', efeito: 'Golpes ferem 20% mais as criaturas do lodo. Não vale para chefes.', nota: 'A chama estala em verde quando elas chegam.' },
  ambar: { espaco: 'oleo', nome: 'Óleo de âmbar', efeito: 'O revide devolve 35% mais chama.', nota: 'Brilha mais forte quando você está ferido.' },
  sueste: { espaco: 'chapeu', nome: 'Chapéu sueste', efeito: 'Proteção normal, sem penalidade.', nota: 'Aba longa atrás, para a água escorrer.' },
  capuz: { espaco: 'chapeu', nome: 'Capuz de feltro', efeito: 'Menos barulho, e inimigos demoram mais a notar você.', nota: 'Costurado por alguém que viveu bastante.' },
  elmo: { espaco: 'chapeu', nome: 'Elmo de escafandro', efeito: 'Golpes tiram 15% menos. A esquiva cansa mais.', nota: 'Dá para ouvir o próprio coração lá dentro.' },
  oleado: { espaco: 'casaco', nome: 'Oleado ocre', efeito: 'Proteção normal, esquiva normal.', nota: 'O casaco de ofício do faroleiro.' },
  rede: { espaco: 'casaco', nome: 'Colete de rede', efeito: 'Esquiva mais longa. Golpes tiram 15% mais.', nota: 'Não segura muita coisa além de frio.' },
  cracas: { espaco: 'casaco', nome: 'Casaca de cracas', efeito: 'Golpes tiram 20% menos, e quem fere você se corta. Esquiva curta.', nota: 'Ninguém costurou isto. Cresceu.' },
  couro: { espaco: 'botas', nome: 'Botas de couro', efeito: 'Passo normal.', nota: 'Gastas no calcanhar, boas no resto.' },
  feltro: { espaco: 'botas', nome: 'Solas de feltro', efeito: 'Correr faz metade do barulho.', nota: 'Contra quem ouve melhor do que enxerga.' },
  chumbo: { espaco: 'botas', nome: 'Botas de chumbo', efeito: 'Golpes tiram 8% menos e atrapalham menos. Passo mais lento.', nota: 'Cada passo é uma decisão.' },
};
export const CONSUMIVEIS: Record<Consumivel, Texto> = {
  sino: { nome: 'Sino de mão', efeito: 'Cai à frente e atrai quem caça, por alguns segundos.', nota: 'Arremesse longe de você.' },
  grosso: { nome: 'Punhado de sal', efeito: 'Atordoa quem estiver perto, à frente.', nota: 'Arde nelas como brasa em nós.' },
  sinal: { nome: 'Foguete de sinal', efeito: 'Ilumina tudo, derruba aves e tira os afogados da água.', nota: 'Feito para pedir socorro. Ninguém vem.' },
  atadura: { nome: 'Atadura alcatroada', efeito: 'Devolve na hora a chama que ainda dava para revidar, e mais um pouco.', nota: 'Cola na pele. É para colar.' },
};
export const MATERIAIS: Record<Material, { nome: string; melhora: string }> = {
  ferro: { nome: 'Ferro de naufrágio', melhora: 'armas' }, craca: { nome: 'Craca viva', melhora: 'casaco' }, caco: { nome: 'Caco de lente', melhora: 'lanterna' }, corda: { nome: 'Corda de cânhamo', melhora: 'cinto' },
};

export type Melhoria = 'armas' | 'casaco' | 'lanterna' | 'cinto';
export const OFICINA: Record<Melhoria, { nome: string; efeito: string; gasta: Material }> = {
  armas: { nome: 'Afiar as armas', efeito: '8% mais dano por nível', gasta: 'ferro' },
  casaco: { nome: 'Reforçar o casaco', efeito: '4% menos dano por nível', gasta: 'craca' },
  lanterna: { nome: 'Polir a lanterna', efeito: 'mais luz e mais tempo de revide', gasta: 'caco' },
  cinto: { nome: 'Alongar o cinto', efeito: 'um frasco a mais por nível', gasta: 'corda' },
};
export const NIVEL_MAX = 3;
export const custo = (nivel: number) => 2 + nivel * 2;

export interface Mochila {
  tem: Item[]; armas: [Arma, Arma]; lanterna: Lanterna; oleo: Oleo; chapeu: Chapeu; casaco: Casaco; botas: Botas;
  cinto: Record<Consumivel, number>; usa: Consumivel; mat: Record<Material, number>; nivel: Record<Melhoria, number>;
  /** Faroletes acesos e páginas lidas, pelo nome do bairro. */
  farois: string[]; paginas: string[];
  /** Travas já abertas, pelo id. */
  travas: string[];
  /** Travas cujo prêmio já foi pego do chão, pelo id. */
  pegou: string[];
  /** O que entrou na bolsa e ainda não foi visto nela. */
  novos: string[];
}
export const DE_INICIO: Peca[] = ['arpao', 'gancho', 'latao', 'peixe', 'sueste', 'oleado', 'couro'];
export const novaMochila = (): Mochila => ({
  tem: [], armas: ['arpao', 'gancho'], lanterna: 'latao', oleo: 'peixe', chapeu: 'sueste', casaco: 'oleado', botas: 'couro',
  cinto: { sino: 1, grosso: 2, sinal: 0, atadura: 1 }, usa: 'grosso', mat: { ferro: 0, craca: 0, caco: 0, corda: 0 }, nivel: { armas: 0, casaco: 0, lanterna: 0, cinto: 0 }, farois: [], paginas: [], travas: [], pegou: [], novos: [],
});
export const temPeca = (m: Mochila, p: Peca) => DE_INICIO.includes(p) || (m.tem as string[]).includes(p);

/** Põe uma peça no lugar. Arma já na outra mão troca de mão. Devolve false se você não a tem. */
export function poe(m: Mochila, p: Peca, mao: 0 | 1 = 0) {
  if (!temPeca(m, p)) return false;
  const e = PECAS[p].espaco;
  if (e === 'arma') { const a = p as Arma; if (m.armas[1 - mao] === a) m.armas[1 - mao] = m.armas[mao]; m.armas[mao] = a; } else (m as unknown as Record<string, string>)[e] = p;
  return true;
}
export const podeMelhorar = (m: Mochila, q: Melhoria) => m.nivel[q] < NIVEL_MAX && m.mat[OFICINA[q].gasta] >= custo(m.nivel[q]);
export function melhora(m: Mochila, q: Melhoria) { if (!podeMelhorar(m, q)) return false; m.mat[OFICINA[q].gasta] -= custo(m.nivel[q]); m.nivel[q]++; return true; }

/** Lê do navegador aceitando só o que existe; o resto volta ao padrão. */
export function leMochila(d: unknown): Mochila {
  const m = novaMochila(), q = d as Partial<Mochila> | null; if (!q || typeof q !== 'object') return m;
  const num = <K extends string>(para: Record<K, number>, de?: Partial<Record<K, number>>, max = 99) => { for (const k of Object.keys(para) as K[]) { const v = de?.[k]; if (Number.isInteger(v) && v! >= 0) para[k] = Math.min(max, v!); } };
  const listas = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [];
  m.tem = listas(q.tem).filter(i => Object.hasOwn(PECAS, i) || ['dente', 'no', 'mudo', 'vidro', 'cutelo', 'apito', 'lencol', 'mo', 'ramo'].includes(i)) as Item[];
  num(m.cinto, q.cinto); num(m.mat, q.mat); num(m.nivel, q.nivel, NIVEL_MAX);
  const peca = (v: unknown, e: Espaco) => typeof v === 'string' && Object.hasOwn(PECAS, v) && PECAS[v as Peca].espaco === e && poe(m, v as Peca);
  for (const e of ['lanterna', 'oleo', 'chapeu', 'casaco', 'botas'] as const) peca(q[e], e);
  if (Array.isArray(q.armas) && q.armas[0] !== q.armas[1]) q.armas.slice(0, 2).forEach((a, i) => { if (typeof a === 'string' && Object.hasOwn(PECAS, a) && PECAS[a].espaco === 'arma') poe(m, a, i as 0 | 1); });
  if (typeof q.usa === 'string' && Object.hasOwn(CONSUMIVEIS, q.usa)) m.usa = q.usa;
  m.farois = listas(q.farois); m.paginas = listas(q.paginas); m.travas = listas(q.travas);
  // jogo salvo antes dos achados no chão: cada trava aberta já tinha posto o prêmio na bolsa
  m.pegou = Array.isArray(q.pegou) ? listas(q.pegou) : [...m.travas]; m.novos = listas(q.novos);
  return m;
}

/** Soma os efeitos do que está vestido. */
export function efeitos(m: Mochila, arma: Arma, amuletos: readonly Amuleto[]) {
  return {
    dano: (1 + 0.08 * m.nivel.armas) * (m.lanterna === 'lente' ? 1.08 : 1) * (amuletos.includes('cutelo') ? EFEITO.cutelo : 1), lodo: m.oleo === 'salgado' ? 1.2 : 1, costas: amuletos.includes('dente') ? 1.25 : 1,
    sofre: (1 - 0.04 * m.nivel.casaco) * (m.chapeu === 'elmo' ? 0.85 : 1) * (m.botas === 'chumbo' ? 0.92 : 1) * (amuletos.includes('lencol') ? EFEITO.lencol : 1), dor: (m.botas === 'chumbo' ? 0.6 : 1) * (amuletos.includes('mo') ? EFEITO.mo : 1),
    revide: m.oleo === 'ambar' ? 1.35 : 1, janela: 1 + 0.12 * m.nivel.lanterna, passo: m.botas === 'chumbo' ? 0.86 : 1, esquiva: m.chapeu === 'elmo' ? 1.2 : 1, folego: amuletos.includes('no') ? 1.3 : 1,
    barulho: (m.botas === 'feltro' ? P.feltro : 1) * (m.chapeu === 'capuz' ? 0.85 : 1) * (amuletos.includes('mudo') ? P.mudo : 1) * (arma === 'ancora' ? 1.3 : 1), visto: (m.chapeu === 'capuz' ? P.capuz : 1) * (m.lanterna === 'cega' ? P.cega : 1) * (amuletos.includes('apito') ? EFEITO.apito : 1),
    cheiro: m.oleo === 'peixe' ? P.peixe : m.oleo === 'ambar' ? P.ambar : 1, pisada: m.botas === 'chumbo' ? P.chumbo : 1, olhar: m.lanterna === 'lente' ? P.lente : 1,
    luz: (m.lanterna === 'cega' ? 0.8 : 1) * (1 + 0.07 * m.nivel.lanterna) * (amuletos.includes('ramo') ? EFEITO.ramo : 1),
  };
}
