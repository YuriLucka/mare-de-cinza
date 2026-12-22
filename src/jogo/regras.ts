// Números do combate. Para ajustar a sensação do jogo, mexa só aqui.
export const SALA = { x0: 14, x1: 306, y0: 94, y1: 172 };

// Rua do porto: posições em pixels de mundo; a tela mostra 320 deles por vez
export const RUA = {
  largura: 1280, sala: { x0: 14, x1: 1266, y0: 98, y1: 172 },
  adiante: 30, suave: 3.2, // quanto a câmera olha à frente e a pressa com que chega
  lugares: [[0, 'Casario'], [390, 'Mercado de peixe'], [620, 'Mureta da doca'], [950, 'Adro da igreja']] as [number, string][],
  redeiros: [[250, 130], [455, 118], [560, 156], [1050, 124], [1130, 158]] as [number, number][],
  farolete: { x: 650, y: 112 }, moreias: 760, arca: 870, adro: 945, porta: 1180,
};

export const FAROLEIRO = {
  chama: 100, folego: 100, passo: 62,
  folegoPorSeg: 40, esperaFolego: 0.4,
  esquiva: { custo: 22, dura: 0.34, invencivel: 0.24, vel: 175 },
  // a Casaca de cracas protege mais, mas encurta a esquiva
  casacos: { oleado: { dano: 1, esquiva: 1 }, cracas: { dano: 0.8, esquiva: 0.85 } },
  dor: 0.28, querosene: 34, beber: 0.7, abrirArca: 1.3,
};

// parte do dano fica recuperável por um tempo; acertar golpes a devolve
export const REVIDE = { fracao: 0.75, janela: 2.4, perdaPorSeg: 45, porDano: 0.9, bonusTroca: 1.7 };

export type Arma = 'arpao' | 'gancho' | 'ancora' | 'matraca';
export interface Golpe { custo: number; dano: number; alcance: number; prepara: number; ativo: number; volta: number; impacto: number;
  /** todos: acerta todos no alcance; roda: também atrás; vezes: cortes por golpe; fogo: segundos queimando; estrondo: atordoa e faz barulho */
  todos?: boolean; roda?: boolean; vezes?: number; fogo?: number; estrondo?: boolean }
export const GOLPES: Record<Arma, [Golpe, Golpe]> = {
  arpao: [
    { custo: 16, dano: 14, alcance: 46, prepara: 0.16, ativo: 0.08, volta: 0.22, impacto: 12 },
    { custo: 24, dano: 8, alcance: 78, prepara: 0.2, ativo: 0.16, volta: 0.34, impacto: 20 },
  ],
  gancho: [
    { custo: 9, dano: 7, alcance: 29, prepara: 0.07, ativo: 0.06, volta: 0.12, impacto: 6 },
    { custo: 30, dano: 16, alcance: 50, prepara: 0.1, ativo: 0.4, volta: 0.16, impacto: 14 },
  ],
  ancora: [
    { custo: 34, dano: 27, alcance: 39, prepara: 0.38, ativo: 0.1, volta: 0.42, impacto: 36, todos: true },
    { custo: 42, dano: 22, alcance: 56, prepara: 0.5, ativo: 0.12, volta: 0.48, impacto: 42, todos: true, roda: true },
  ],
  matraca: [
    { custo: 18, dano: 15, alcance: 35, prepara: 0.2, ativo: 0.1, volta: 0.23, impacto: 24 },
    { custo: 30, dano: 4, alcance: 82, prepara: 0.32, ativo: 0.18, volta: 0.38, impacto: 30, todos: true, estrondo: true },
  ],
};
export const TROCA = { custo: 12, dano: 13, alcance: 40, dura: 0.26, acerta: 0.1, janela: 0.35, impacto: 16 };
export const COSTAS = 1.5;
export const QUEIMA = 5; // vida por segundo
export const CINTO = { isca: 3.2, longe: 105, sal: 74, impactoSal: 28, atadura: 12 };

export const REDEIRO = {
  vida: 78, passo: 27, visao: 92, equilibrio: 34, atordoado: 0.95,
  garra: { prepara: 0.58, ativo: 0.14, volta: 0.75, alcance: 32, dano: 24 },
  bote: { prepara: 0.72, ativo: 0.3, volta: 0.95, alcance: 24, dano: 30, vel: 190 },
};

// Moreia de lodo: caça em dupla, ronda fora da luz forte e perde o medo quando a chama baixa
export const MOREIA = {
  vida: 36, passo: 58, equilibrio: 16, atordoada: 0.9, medo: 50, // chama acima disso a mantém longe
  longe: 82, perto: 48, espera: 2.1, ousada: 0.9, prepara: 0.55, bote: 0.34, vel: 235, volta: 0.8, raio: 13, dano: 15,
};

export const ARENA = { x0: 16, x1: 304, y0: 90, y1: 163 };
export const SINO = { isca: 2.6, recarga: 14 };
export const SINEIRA = {
  vida: 520, raio: 26, passo: 24, pausa: 0.75, equilibrio: 130, atordoada: 2.8,
  audicao: 420, silencio: 3.2, // alcance de um barulho de força 1; segundos calado até ela soltar o eco
  danoTonta: 1.5, danoRachadura: 1.35,
  varrida: { prepara: 0.8, ativo: 0.55, volta: 0.9, alcance: 92, largura: 16, dano: 24 },
  salto: { prepara: 0.6, ar: 0.6, volta: 1.1, alcance: 36, dano: 32, onda: 14 },
  dobre: { prepara: 0.9, vezes: 3, intervalo: 0.7, volta: 1, dano: 14 },
};
/** Morte de chefe: segundos da animação até a peça ficar no chão; raio para pegar. */
export const MORTE = { dura: 3.4, raio: 24 };
// quanto a peça certa engana o sentido de cada chefe (multiplica o alcance; o óleo de peixe fede)
export const PREPARO = { feltro: 0.35, cega: 0.45, chumbo: 0.3, peixe: 1.6, ambar: 0.4, lente: 0.55 };
// quanto cada ação se faz ouvir
export const BARULHO = { passo: 0.4, ataque: 0.55, acerto: 0.7, esquiva: 0.9, querosene: 0.3 };

export const LENTE = { aberta: 7, recarga: 13 };
export const NAUFRAGADOR = {
  vida: 560, raio: 24, passo: 22, pausa: 0.7, equilibrio: 140, cego: 2.8, danoCego: 1.6,
  quebra: 1.5, faro: 190, // segunda fase: sem facho, segue a sua lanterna até esta distância
  facho: 260, // alcance do facho com lanterna comum; a cega encurta
  abertura: 0.34, foco: 0.7, perto: 44, paciencia: 5.5, // facho em radianos; segundos iluminado até atacar; segundos procurando
  estaca: { intervalo: 0.48, cai: 0.62, raio: 16, volta: 0.95, dano: 20 },
  clarao: { prepara: 1.05, trava: 0.7, ativo: 0.5, largura: 13, volta: 1.05, dano: 28 },
  garra: { prepara: 0.7, frente: 34, raio: 32, dano: 22, volta: 0.95 },
  bote: { prepara: 0.75, trava: 0.5, ativo: 0.5, vel: 260, dano: 26, volta: 1.1 },
  fogos: { prepara: 0.8, vel: 46, vida: 7, volta: 1, dano: 13 },
};

export const RALO = { aberto: 8, recarga: 18, isca: 7, seca: 40, prende: 22 };
export const AGUADEIRO = {
  vida: 600, raio: 24, passo: 24, pausa: 0.7, equilibrio: 150, preso: 2.8, danoPreso: 1.6, estoura: 1.3,
  perto: 40, paciencia: 4.5, // sente sempre a esta distância; segundos sem sentir nada até alagar a sua pedra
  sente: { leve: 64, passo: 210, ataque: 120, esquiva: 400 }, // alcance de cada ondulação
  isca: { longe: 110, dura: 2 },
  canga: { prepara: 0.85, trava: 0.6, raio: 30, dano: 26, volta: 1.1, onda: 130, velOnda: 120, danoOnda: 12 },
  jato: { prepara: 0.9, trava: 0.6, ativo: 0.4, largura: 11, volta: 0.95, dano: 10, apaga: 5 },
  barril: { prepara: 0.7, vel: 105, devolve: 210, dano: 18, danoNele: 30, impacto: 55, volta: 0.9 },
  inunda: { prepara: 1.1, dura: 7 },
  investida: { prepara: 0.7, trava: 0.45, ativo: 0.5, vel: 270, volta: 1, dano: 22 },
};

export const BRASEIRO = { aceso: 7, recarga: 17, alcance: 130, racha: 30 };
export const VIUVA = {
  vida: 620, raio: 25, raioMagra: 16, passo: 22, pausa: 0.7, equilibrio: 150, rachada: 2.8, danoRachada: 1.6, desmorona: 1.5,
  perto: 40, paciencia: 5.5, // fareja sempre a esta distância; segundos sem cheiro até ela chamar o vento
  fumo: { vel: 52, dura: 3.4 },
  salgado: 3, lento: 0.55, // segundos e fração do passo depois do abraço
  cauda: { prepara: 0.75, raio: 54, raioMagra: 40, dano: 22, volta: 1 },
  cristais: { prepara: 0.8, trava: 0.55, quantos: 13, passo: 0.055, raio: 12, dano: 20, volta: 1.1 },
  abraco: { prepara: 0.75, trava: 0.5, ativo: 0.5, vel: 250, dano: 18, volta: 1.1 },
  pranto: { prepara: 0.8, maximo: 6, dano: 12, volta: 0.9 },
  some: { dura: 1.15, raio: 30, dano: 20 },
};

export const CTHULHU = {
  vida: 960, tomba: 4.4, danoTomba: 1.6, ruge: 2, lance: 0.9,
  tentaculo: { vida: 40, corta: 34, avisa: 0.9, raio: 22, danoErgue: 16, prepara: 0.8, trava: 0.3, alcance: 92, largura: 12, dano: 20, preso: 1.1 },
  garra: { altura: 30, mira: 1.05, trava: 0.25, cai: 0.14, raio: 32, dano: 26, fica: 1.7 },
  mar: { aviso: 1.1, entre: 1.25, vel: 130, vao: 14, dano: 20 }, // vao: meia altura da passagem
  eco: { aviso: 1.3, vel: 235, faixa: 11, dano: 22 },
  olhar: { prepara: 0.9, dura: 2.6, abre: 0.2, enche: 1.3, passa: 0.07, dano: 22 }, // ângulos em radianos; loucura de 0 a 1
  clava: { avisa: 1.15, dura: 0.6, faixa: 18, dano: 30 },
};

/** Segunda metade: pausa multiplica o descanso entre golpes; aviso, o tempo de preparo que você vê antes do golpe. Cthulhu: descanso por parte da luta. */
export const FURIA = {
  sineira: { pausa: 0.6, aviso: 0.82 },
  naufragador: { pausa: 0.62, aviso: 0.84 },
  aguadeiro: { pausa: 0.6, aviso: 0.82 },
  salina: { pausa: 0.62, aviso: 0.84 },
  cthulhu: [0.9, 0.6, 0.45],
};
/** Habilidades novas da segunda fase de cada chefe. */
export const HABILIDADE = {
  olhar: { prepara: 1, faixa: 7, dano: 18, cada: 3 }, // Sineira: a entidade do vitral risca o chão de vermelho
  maos: { prepara: 0.9, raio: 16, agarra: 1, cada: 4.5 }, // Naufragador: os afogados agarram os pés
  ralo: { prepara: 1, raio: 34, dano: 10, cada: 5, forca: 160 }, // Aguadeiro: as mãos dos ralos puxam
  estatuas: { vel: 9, toque: 11, lento: 1.5, fator: 0.5 }, // Viúva: as estátuas andam quando você dá as costas
  olho: { prepara: 1.2, raio: 14, dano: 16, cada: 4 }, // Cthulhu: o olho na poça marca onde o tentáculo sai
};

/** Quanto a tela para quando um golpe acerta, em segundos: leve, pesado (âncora, remo ou pelas costas) e o que mata. */
export const IMPACTO = { leve: 0.05, pesado: 0.09, morte: 0.12 };

/** O medo nas lutas contra os chefes. coracao: intervalo entre batidas em segundos, calmo e no pior momento; perto: a que distância o chefe já assusta.
 *  apagao: na segunda metade a luz morre (primeiro: espera depois da virada; cada: de quanto em quanto; dura: quanto fica escuro; entra: quanto leva para apagar e voltar).
 *  grito: quanto a luta congela na virada, com o rosto do chefe em close. */
export const PAVOR = {
  coracao: { calmo: 1.05, nervoso: 0.36, perto: 150 },
  apagao: { primeiro: 7, cada: 17, dura: 3.2, entra: 0.45 },
  grito: 1.5,
};
