// Dicas: cada ação se ensina na primeira vez que faz falta, sem tela de texto.
// No celular, o botão da ação só aparece depois da dica dela.

export type Acao = 'andar' | 'leve' | 'atacar' | 'transformar' | 'esquivar' | 'abrir' | 'querosene' | 'trocarArma' | 'usar' | 'bolsa' | 'casaco';
export interface Dica { tecla: string; nome: string; texto: string; toque?: string; precisa?: Acao[] }

export const DICAS: Record<Acao, Dica> = {
  andar: { tecla: 'WASD', nome: 'Andar', texto: 'Siga a rua até a igreja.', toque: 'Encoste o polegar à esquerda e arraste.' },
  leve: { tecla: 'Shift', nome: 'Passo leve', texto: 'Segure para andar sem barulho. Quem dorme não acorda.', toque: 'Empurre o analógico só um pouco para andar sem barulho.' },
  atacar: { tecla: 'J', nome: 'Atacar', texto: 'O arpão alcança longe. Golpeie antes que ele chegue.' },
  transformar: { tecla: 'K', nome: 'Forma', texto: 'Cada arma tem duas formas. O arpão vira corrente e puxa de longe.', precisa: ['atacar'] },
  esquivar: { tecla: 'Espaço', nome: 'Esquivar', texto: 'Quando ele erguer a rede, saia da frente.', precisa: ['atacar'] },
  abrir: { tecla: 'E', nome: 'Abrir', texto: 'Abre esconderijos, pega o que brilha, lê páginas e acende faroletes.' },
  querosene: { tecla: 'F', nome: 'Querosene', texto: 'A chama está baixa. Um frasco a enche de novo.' },
  trocarArma: { tecla: 'Q', nome: 'Trocar arma', texto: 'Os ganchos são curtos e rápidos. Troque quando quiser.', precisa: ['atacar'] },
  usar: { tecla: 'G', nome: 'Usar item', texto: 'Usa o item do cinto. T escolhe outro.', toque: 'Toque em Usar. Segure para escolher outro item.' },
  bolsa: { tecla: 'I', nome: 'Bolsa', texto: 'Veja o que pegou e vista o que achou.' },
  casaco: { tecla: 'C', nome: 'Casaco', texto: 'Troca o casaco que você veste.', toque: 'Troque de casaco na Bolsa.' },
};

/** O que está acontecendo agora, do jeito que as dicas precisam saber. */
export interface Situacao { dormindo: boolean; acordado: boolean; ponte: boolean; prepara: boolean; abrir: boolean; derrubou: boolean; chamaBaixa: boolean; apanhou: boolean; pegou: boolean; casacos: boolean }
export const NADA: Situacao = { dormindo: false, acordado: false, ponte: false, prepara: false, abrir: false, derrubou: false, chamaBaixa: false, apanhou: false, pegou: false, casacos: false };
/** A ordem em que as dicas se oferecem, e quando cada uma faz falta. */
const QUANDO: [Acao, (s: Situacao) => boolean][] = [
  // a ponte vem antes do primeiro Redeiro da Rua: atacar e forma primeiro, depois o passo leve
  ['andar', () => true], ['atacar', s => s.acordado || s.ponte], ['transformar', s => s.ponte], ['leve', s => s.dormindo], ['esquivar', s => s.prepara],
  ['abrir', s => s.abrir], ['trocarArma', s => s.derrubou], ['querosene', s => s.chamaBaixa], ['usar', s => s.apanhou], ['bolsa', s => s.pegou], ['casaco', s => s.casacos],
];
export const TODAS = QUANDO.map(([a]) => a);
/** Segundos de uma dica na tela, e de folga entre uma e outra. */
export const DURA = 8, FOLGA = 1.2;

/** Decide qual dica mostrar. sabe: o que já foi ensinado ou usado; nasce: botões que acabaram de aparecer e piscam até o primeiro toque. */
export class Professor {
  sabe: Set<Acao>; nasce = new Set<Acao>(); atual: Acao | null = null; private ha = 0; private folga = 0;
  constructor(sabe: Iterable<Acao>) { this.sabe = new Set(sabe); }
  /** Devolve a dica nova, quando chega a hora de uma. */
  passo(s: Situacao, dt: number): Acao | null {
    if (this.atual) { if ((this.ha += dt) > DURA) { this.atual = null; this.folga = FOLGA; } return null; }
    if ((this.folga -= dt) > 0) return null;
    const a = QUANDO.find(([q, quando]) => !this.sabe.has(q) && (DICAS[q].precisa ?? []).every(p => this.sabe.has(p)) && quando(s))?.[0];
    if (!a) return null;
    this.atual = a; this.ha = 0; this.sabe.add(a); this.nasce.add(a); return a;
  }
  /** O jogador fez a ação: conta como aprendida, e a dica dela sai da tela. */
  usou(a: Acao) { this.sabe.add(a); this.nasce.delete(a); if (this.atual === a) { this.atual = null; this.folga = FOLGA; } }
}
