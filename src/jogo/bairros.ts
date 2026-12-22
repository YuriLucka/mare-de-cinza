// Os bairros: o que existe em cada um e onde. Posições em pixels de mundo.
import { RUA } from './regras';
import type { Item, Material, Mochila } from './itens';
import type { Amuleto } from './amuletos';

export type Tipo = 'lampadeiro' | 'caranguejo' | 'afogado' | 'sanguessuga' | 'salgado' | 'ave' | 'devoto' | 'cria'
  | 'arpoador' | 'calafate' | 'enguia' | 'espantalho' | 'abissal' | Mini;
/** O mini-chefe no meio de cada bairro. */
export type Mini = 'peixeiro' | 'contramestre' | 'lavadeira' | 'moleiro' | 'maeCoral';
export type NomeBairro = 'rua' | 'doca' | 'aqueduto' | 'estrada' | 'fundo';
/** Onde o mar deixou coisas. cofre: precisa da chave que um inimigo carrega; nicho: só aparece com a chama baixa; emPe: pode reagir. */
export type Esconderijo = 'arca' | 'covo' | 'cofre' | 'nicho' | 'emPe';
/** Passagem que só uma arma abre. ponte: o arpão em corrente puxa; parede: a âncora quebra; farolete: a matraca destrava e vira ponto de volta. */
export interface Trava { id: string; tipo: 'ponte' | 'parede' | 'farolete'; x: number; y: number; arma: 'arpao' | 'ancora' | 'matraca'; premio: Item | Material | 'atalho'; pista: string }
export interface Bairro0 {
  id: NomeBairro; nome: string; largura: number; sala: { x0: number; x1: number; y0: number; y1: number };
  lugares: [number, string][]; bichos: [Tipo, number, number][];
  farolete: { x: number; y: number }; esconde: [Esconderijo, number, Item | Material][]; pagina: { x: number; y: number; texto: string };
  /** Os que estão depois do adro guardam a porta. */
  travas: Trava[];
  adro: number; porta: number; comeco: string; fechada: string; abriu: string;
}

/** Id de um esconderijo, guardado em mochila.pegou quando o que estava nele é pego. */
export const idEsconde = (b: NomeBairro, [tipo, x]: [Esconderijo, number, Item | Material]) => `${b}-${tipo}-${x}`;
/** Já pegou o que o esconderijo guardava? Jogo salvo antigo: valia ter a peça na bolsa. */
export const achouEsconde = (b: NomeBairro, e: [Esconderijo, number, Item | Material], m: Mochila) => m.pegou.includes(idEsconde(b, e)) || (m.tem as string[]).includes(e[2]);

const sala = { x0: 14, x1: 1426, y0: 98, y1: 172 };
export const BAIRROS: Record<NomeBairro, Bairro0> = {
  rua: {
    id: 'rua', nome: 'Cais dos Afogados', largura: RUA.largura, sala: RUA.sala, lugares: RUA.lugares, bichos: [['peixeiro', 380, 140], ['arpoador', 870, 120], ['arpoador', 920, 152]], farolete: RUA.farolete, esconde: [['covo', 530, 'craca'], ['arca', RUA.arca, 'ferro'], ['nicho', 965, 'feltro'], ['cofre', 1250, 'matraca']],
    travas: [{ id: 'rua-ponte-1', tipo: 'ponte', x: 180, y: 106, arma: 'arpao', premio: 'corda', pista: 'Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria.' }, { id: 'rua-parede-1', tipo: 'parede', x: 420, y: 106, arma: 'ancora', premio: 'ferro', pista: 'A parede está rachada. Algo pesado a derrubaria.' }, { id: 'rua-farolete-1', tipo: 'farolete', x: 800, y: 106, arma: 'matraca', premio: 'atalho', pista: 'Um farolete emperrado. Só um baque forte destrava a portinhola.' }],
    pagina: { x: 345, y: 104, texto: 'Diário do farol, noite 1: "O mar veio até a porta e falou o meu nome."' }, adro: RUA.adro, porta: RUA.porta,
    comeco: 'Siga a rua até a igreja. Algo respira debaixo das redes.', fechada: 'A porta não abre enquanto houver Redeiros no adro.', abriu: 'A porta da igreja cedeu. Lá dentro, um sino.',
  },
  doca: {
    id: 'doca', nome: 'Estaleiro dos Ossos', largura: 1440, sala, lugares: [[0, 'Rampa do estaleiro'], [420, 'O casco inacabado'], [760, 'Doca rachada'], [1110, 'Casco do galeão']],
    bichos: [['contramestre', 420, 142], ['calafate', 600, 150], ['calafate', 940, 126], ['caranguejo', 270, 136], ['lampadeiro', 470, 120], ['caranguejo', 560, 150], ['lampadeiro', 660, 160], ['caranguejo', 880, 118], ['caranguejo', 980, 158], ['lampadeiro', 1040, 130], ['lampadeiro', 1240, 116], ['caranguejo', 1290, 150], ['lampadeiro', 1370, 160]],
    farolete: { x: 735, y: 112 }, esconde: [['covo', 620, 'cega'], ['nicho', 1060, 'dente'], ['cofre', 1400, 'ancora']], pagina: { x: 350, y: 104, texto: 'Diário do farol, noite 3: "Quando a luz acende, os barcos não voltam. Ela chama outra coisa."' },
    travas: [{ id: 'doca-ponte-1', tipo: 'ponte', x: 200, y: 106, arma: 'arpao', premio: 'chumbo', pista: 'Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria.' }, { id: 'doca-parede-1', tipo: 'parede', x: 830, y: 106, arma: 'ancora', premio: 'ferro', pista: 'A parede está rachada. Algo pesado a derrubaria.' }, { id: 'doca-farolete-1', tipo: 'farolete', x: 1100, y: 106, arma: 'matraca', premio: 'atalho', pista: 'Um farolete emperrado. Só um baque forte destrava a portinhola.' }],
    adro: 1140, porta: 1330, comeco: 'Luzes falsas na doca. Quem as carrega mira onde você está.', fechada: 'O casco está pregado por dentro. Alguém ainda guarda a passagem.', abriu: 'As tábuas cederam. Uma luz fria gira lá dentro.',
  },
  aqueduto: {
    id: 'aqueduto', nome: 'Os Arcos que Choram', largura: 1440, sala, lugares: [[0, 'Escada da cripta'], [400, 'Galeria dos arcos'], [780, 'Tanque partido'], [1110, 'A comporta']],
    bichos: [['lavadeira', 660, 140], ['enguia', 380, 152], ['enguia', 960, 142], ['enguia', 1180, 128], ['afogado', 260, 132], ['sanguessuga', 440, 116], ['sanguessuga', 470, 156], ['afogado', 560, 128], ['sanguessuga', 850, 120], ['sanguessuga', 880, 160], ['sanguessuga', 910, 138], ['afogado', 1010, 130], ['afogado', 1220, 120], ['afogado', 1300, 152], ['sanguessuga', 1350, 130], ['sanguessuga', 1380, 160]],
    farolete: { x: 745, y: 112 }, esconde: [['emPe', 520, 'ferro'], ['covo', 860, 'craca'], ['cofre', 1400, 'ferro']], pagina: { x: 370, y: 104, texto: 'Diário do farol, noite 6: "A água das cisternas se mexe quando ninguém anda."' },
    travas: [{ id: 'aqueduto-parede-1', tipo: 'parede', x: 230, y: 106, arma: 'ancora', premio: 'corda', pista: 'A parede está rachada. Algo pesado a derrubaria.' }, { id: 'aqueduto-farolete-1', tipo: 'farolete', x: 1100, y: 106, arma: 'matraca', premio: 'atalho', pista: 'Um farolete emperrado. Só um baque forte destrava a portinhola.' }],
    adro: 1140, porta: 1330, comeco: 'Há olhos debaixo da água. Ande devagar perto das poças e eles não sentem você.', fechada: 'A comporta só sobe quando a água se acalmar.', abriu: 'A comporta subiu. Algo pesado se arrasta do outro lado.',
  },
  estrada: {
    id: 'estrada', nome: 'Estrada do sal', largura: 1440, sala, lugares: [[0, 'Dunas brancas'], [400, 'Moinhos parados'], [770, 'A procissão'], [1110, 'Casa da viúva']],
    bichos: [['moleiro', 420, 140], ['espantalho', 560, 150], ['espantalho', 1000, 128], ['salgado', 280, 128], ['ave', 440, 120], ['ave', 520, 150], ['salgado', 620, 140], ['salgado', 840, 122], ['salgado', 920, 154], ['ave', 980, 130], ['salgado', 1050, 136], ['salgado', 1210, 122], ['ave', 1270, 150], ['salgado', 1320, 156], ['ave', 1360, 120]],
    farolete: { x: 725, y: 112 }, esconde: [['covo', 560, 'craca'], ['nicho', 640, 'ambar'], ['arca', 1000, 'cracas'], ['cofre', 1400, 'ferro']], pagina: { x: 360, y: 104, texto: 'Diário do farol, noite 9: "Se é a luz que o guia até aqui, alguém precisa apagá-la."' },
    travas: [{ id: 'estrada-ponte-1', tipo: 'ponte', x: 200, y: 106, arma: 'arpao', premio: 'craca', pista: 'Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria.' }, { id: 'estrada-parede-1', tipo: 'parede', x: 860, y: 106, arma: 'ancora', premio: 'ferro', pista: 'A parede está rachada. Algo pesado a derrubaria.' }],
    adro: 1140, porta: 1330, comeco: 'Nem toda estátua é estátua. As que caem ainda explodem: afaste-se.', fechada: 'O véu não se abre enquanto alguém vela a casa.', abriu: 'O véu se abriu. Ela sentiu o cheiro da sua lanterna.',
  },
  fundo: {
    id: 'fundo', nome: 'Onde o Mar Dormia', largura: 1440, sala, lugares: [[0, 'O talude'], [400, 'Jardim de ossos'], [780, 'Cidade afundada'], [1110, 'O limiar']],
    bichos: [['maeCoral', 340, 140], ['abissal', 960, 150], ['abissal', 1200, 132], ['cria', 280, 140], ['cria', 450, 116], ['devoto', 540, 130], ['cria', 620, 156], ['cria', 860, 120], ['cria', 900, 158], ['devoto', 990, 124], ['devoto', 1040, 160], ['cria', 1200, 120], ['devoto', 1290, 118], ['cria', 1310, 156], ['devoto', 1380, 150]],
    farolete: { x: 745, y: 112 }, esconde: [['nicho', 480, 'lente'], ['covo', 940, 'ferro']], pagina: { x: 360, y: 104, texto: 'Diário do farol, noite 10: "Apaguei. Que o porto me perdoe. O mar foi embora atrás dele."' },
    travas: [{ id: 'fundo-ponte-1', tipo: 'ponte', x: 600, y: 106, arma: 'arpao', premio: 'ferro', pista: 'Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria.' }, { id: 'fundo-farolete-1', tipo: 'farolete', x: 1100, y: 106, arma: 'matraca', premio: 'atalho', pista: 'Um farolete emperrado. Só um baque forte destrava a portinhola.' }],
    adro: 1140, porta: 1330, comeco: 'Os Devotos rezam, e o chão responde sob os seus pés. Cale-os primeiro.', fechada: 'O limiar não se abre enquanto houver quem reze.', abriu: 'O limiar se abriu. Ele está acordando.',
  },
};

/** Números dos inimigos. modo: como escolhe a distância e o golpe. */
export interface Ficha { modo: 'perto' | 'investe' | 'longe' | 'voa'; vida: number; passo: number; visao: number; equilibrio: number; raio: number; alcance: number; prepara: number; ativo: number; volta: number; espera: number; dano: number; vel: number }
export const BICHOS: Record<Tipo, Ficha> = {
  lampadeiro: { modo: 'longe', vida: 46, passo: 30, visao: 170, equilibrio: 18, raio: 3, alcance: 115, prepara: 0.85, ativo: 0.2, volta: 0.8, espera: 1.5, dano: 17, vel: 0 },
  caranguejo: { modo: 'investe', vida: 70, passo: 26, visao: 125, equilibrio: 40, raio: 10, alcance: 105, prepara: 0.65, ativo: 0.55, volta: 1.35, espera: 0.9, dano: 22, vel: 165 },
  afogado: { modo: 'perto', vida: 62, passo: 25, visao: 70, equilibrio: 28, raio: 0, alcance: 31, prepara: 0.6, ativo: 0.15, volta: 0.8, espera: 0.3, dano: 20, vel: 0 },
  sanguessuga: { modo: 'investe', vida: 13, passo: 44, visao: 105, equilibrio: 8, raio: 2, alcance: 62, prepara: 0.45, ativo: 0.36, volta: 1, espera: 0.8, dano: 6, vel: 190 }, // dano: chama por segundo enquanto presa
  salgado: { modo: 'perto', vida: 78, passo: 21, visao: 52, equilibrio: 36, raio: 2, alcance: 34, prepara: 0.7, ativo: 0.16, volta: 0.95, espera: 0.3, dano: 25, vel: 0 },
  ave: { modo: 'voa', vida: 22, passo: 64, visao: 160, equilibrio: 10, raio: 4, alcance: 100, prepara: 0.55, ativo: 0.62, volta: 1.2, espera: 2.2, dano: 15, vel: 190 },
  devoto: { modo: 'longe', vida: 48, passo: 24, visao: 185, equilibrio: 16, raio: 2, alcance: 125, prepara: 0.9, ativo: 1.1, volta: 1, espera: 1.6, dano: 16, vel: 0 },
  cria: { modo: 'investe', vida: 42, passo: 62, visao: 140, equilibrio: 18, raio: 6, alcance: 78, prepara: 0.5, ativo: 0.28, volta: 1.05, espera: 1.2, dano: 13, vel: 230 },
  arpoador: { modo: 'longe', vida: 44, passo: 26, visao: 175, equilibrio: 16, raio: 3, alcance: 110, prepara: 0.9, ativo: 0.45, volta: 0.9, espera: 1.8, dano: 12, vel: 0 }, // acerta em linha e puxa
  calafate: { modo: 'longe', vida: 50, passo: 24, visao: 160, equilibrio: 20, raio: 3, alcance: 105, prepara: 0.8, ativo: 0.3, volta: 0.9, espera: 1.6, dano: 15, vel: 0 },
  enguia: { modo: 'perto', vida: 30, passo: 0, visao: 60, equilibrio: 12, raio: 0, alcance: 34, prepara: 0.5, ativo: 0.15, volta: 1, espera: 0.6, dano: 14, vel: 0 }, // não sai do ralo
  espantalho: { modo: 'longe', vida: 40, passo: 40, visao: 170, equilibrio: 14, raio: 2, alcance: 100, prepara: 0.7, ativo: 0.3, volta: 0.8, espera: 1.4, dano: 11, vel: 0 }, // acerta em linha
  abissal: { modo: 'investe', vida: 48, passo: 30, visao: 150, equilibrio: 20, raio: 6, alcance: 90, prepara: 0.7, ativo: 0.4, volta: 1.1, espera: 1.3, dano: 18, vel: 200 },
  peixeiro: { modo: 'perto', vida: 160, passo: 20, visao: 150, equilibrio: 80, raio: 4, alcance: 42, prepara: 1, ativo: 0.2, volta: 1, espera: 0.6, dano: 18, vel: 0 },
  contramestre: { modo: 'perto', vida: 220, passo: 22, visao: 160, equilibrio: 95, raio: 4, alcance: 48, prepara: 1.2, ativo: 0.25, volta: 1.1, espera: 0.7, dano: 24, vel: 0 },
  lavadeira: { modo: 'perto', vida: 200, passo: 24, visao: 160, equilibrio: 80, raio: 3, alcance: 52, prepara: 0.9, ativo: 0.2, volta: 1, espera: 0.6, dano: 20, vel: 0 },
  moleiro: { modo: 'perto', vida: 260, passo: 18, visao: 150, equilibrio: 110, raio: 5, alcance: 44, prepara: 1.3, ativo: 0.25, volta: 1.3, espera: 0.8, dano: 28, vel: 0 },
  maeCoral: { modo: 'perto', vida: 240, passo: 20, visao: 160, equilibrio: 90, raio: 4, alcance: 50, prepara: 1, ativo: 0.25, volta: 1.1, espera: 0.7, dano: 24, vel: 0 },
};
/** O nome de cada mini-chefe, o que ele deixa e quanto dura a sua morte. */
export const MINI: Record<Mini, { nome: string; deixa: Extract<Amuleto, 'cutelo' | 'lencol'> | Material }> = {
  peixeiro: { nome: 'O Peixeiro', deixa: 'cutelo' }, contramestre: { nome: 'O Contramestre', deixa: 'ferro' }, lavadeira: { nome: 'A Lavadeira', deixa: 'lencol' },
  moleiro: { nome: 'O Moleiro', deixa: 'ferro' }, maeCoral: { nome: 'A Mãe-coral', deixa: 'ferro' },
};
export const MORTE_MINI = 2.6;
/** Do que é feito cada um: a cor do que espirra no golpe e dos restos no chão. */
export const MATERIA: Record<Tipo, string> = {
  lampadeiro: 'ember', caranguejo: 'rust', afogado: 'water', sanguessuga: 'sangue', salgado: 'sal', ave: 'sal', devoto: 'contra', cria: 'kraken',
  arpoador: 'sangue', calafate: 'oil', enguia: 'kraken', espantalho: 'sal', abissal: 'abismo', peixeiro: 'sangue', contramestre: 'rust', lavadeira: 'water', moleiro: 'sal', maeCoral: 'sangue',
};
/** O golpe pesado do mini-chefe só acerta depois deste instante do movimento: dá para ver e sair. */
export const PESADO = 0.12;
export const ehMini = (t: Tipo): t is Mini => Object.hasOwn(MINI, t);
/** Escondidos debaixo da água até alguém chegar perto. */
export const submersa = (t: Tipo) => t === 'afogado' || t === 'enguia';
/** Golpe que cai no chão: avisa, acerta e some. */
export const MARCAS = { piche: { cai: 0.8, raio: 18, dano: 15 }, fogo: { cai: 0.85, raio: 19, dano: 17 }, sal: { cai: 0.95, raio: 30, dano: 18 }, tentaculo: { cai: 0.72, raio: 16, dano: 16 } };
/** O material que cada um deixa. */
export const DEIXA: Record<Tipo, Material> = { lampadeiro: 'ferro', caranguejo: 'ferro', afogado: 'corda', sanguessuga: 'corda', salgado: 'craca', ave: 'craca', devoto: 'ferro', cria: 'ferro',
  arpoador: 'corda', calafate: 'ferro', enguia: 'corda', espantalho: 'craca', abissal: 'ferro', peixeiro: 'ferro', contramestre: 'ferro', lavadeira: 'corda', moleiro: 'craca', maeCoral: 'ferro' };
export const CASCO = 0.25; // quanto do dano passa pela frente do caranguejo
export const ALTURA = 44; // da ave em voo

/** A jornada, na ordem. Os números são os do progresso guardado: não mude os antigos. */
export const ORDEM = [1, 2, 7, 3, 8, 4, 9, 5, 10, 6] as const;
export type Fase = (typeof ORDEM)[number];
export const NOMES: Record<Fase, string> = { 1: 'Cais dos Afogados', 2: 'A Sineira', 7: 'Estaleiro dos Ossos', 3: 'O Naufragador', 8: 'Os Arcos que Choram', 4: 'O Encharcado', 9: 'Estrada do sal', 5: 'A Viúva do Sal', 10: 'Onde o Mar Dormia', 6: 'Cthulhu' };
/** O que liga um lugar ao próximo, dito quando o chefe cai. */
export const CAMINHO: Partial<Record<Fase, string>> = {
  2: 'Atrás do altar, uma escada desce até o estaleiro.', 3: 'Debaixo do casco, a água de um aqueduto ainda corre.', 4: 'O cano seco sobe até um clarão branco.', 5: 'Depois do sal não há mais praia. Só o fundo.',
};
