// Música composta e tocada na hora, sem arquivo: instrumentos sintetizados e uma faixa por lugar,
// cada uma com melodia, acordes e percussão. Camadas entram com a tensão (0 calma, 1 tensa, 2 desespero).

type Inst = 'drone' | 'agudo' | 'piano' | 'sinoGrave' | 'sussurro' | 'rangido' | 'grito' | 'rumor' | 'pad' | 'coro' | 'coroO' | 'coroU' | 'orgao' | 'orgaoSujo' | 'sino' | 'harpa' | 'caixinha' | 'cordas' | 'tremolo' | 'metal' | 'baixo' | 'voz' | 'alaude' | 'sanfona'
  | 'bumbo' | 'taiko' | 'caixa' | 'chimbal' | 'ferro' | 'madeira' | 'gota' | 'baleia';
export interface Camada {
  inst: Inst; vol: number; nivel?: number; ate?: number; // toca quando nivel <= tensão <= ate
  notas?: string; // graus da escala (".": pausa, "_": segura), um por passo
  ritmo?: string; // percussão: x, X (forte), "."
  acorde?: boolean; // os graus contam a partir do acorde do compasso
  oitava?: number;
  triade?: boolean; // cada nota vira tríade do acorde
}
export interface Faixa { nome: string; raiz: number; modo: number[]; passo: number; compasso: number; acordes: number[]; camadas: Camada[]; eco: number; tensa?: { raiz?: number; modo?: number[]; passo?: number } }

const EOLIO = [0, 2, 3, 5, 7, 8, 10], DORICO = [0, 2, 3, 5, 7, 9, 10], FRIGIO = [0, 1, 3, 5, 7, 8, 10], HARM = [0, 2, 3, 5, 7, 8, 11], FRIGDOM = [0, 1, 4, 5, 7, 8, 10], LOCRIO = [0, 1, 3, 5, 6, 8, 10];

/** O tema do jogo: volta na abertura e na rua, sempre no modo frígio, que soa como lamento. */
const JONIO = [0, 2, 4, 5, 7, 9, 11];
const TEMA = '4 _ _ 3 _ _ 1 _ _ _ _ _ 0 _ _ 1 _ _ 3 _ _ _ _ _ 4 _ _ 5 _ _ 4 _ _ 1 _ _ 0 _ _ _ _ _ _ _ _ . . .';
const DRONE = '0 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _';

export const FAIXAS: Record<number, Faixa> = {
  0: { nome: 'Abertura: o farol', raiz: 38, modo: FRIGIO, passo: 0.3, compasso: 16, acordes: [0, 1, 0, 4], eco: 0.8, camadas: [
    { inst: 'drone', vol: 0.06, notas: DRONE, acorde: true },
    { inst: 'piano', vol: 0.08, notas: TEMA, oitava: 2 },
    { inst: 'agudo', vol: 0.025, notas: '. . . . . . . . 11 _ _ _ _ _ _ _ . . . . . . . . . . . . . . . .', oitava: 2 },
    { inst: 'sinoGrave', vol: 0.06, ritmo: 'x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .' },
    { inst: 'sussurro', vol: 0.05, ritmo: '. . . . . . . . . . . . x . . . . . . . . . . . . . . . . x . .' },
  ] },
  /** Créditos: o mesmo tema, agora em modo maior, devagar, sobre o mar calmo. */
  11: { nome: 'Créditos: o mar calmo', raiz: 43, modo: JONIO, passo: 0.34, compasso: 16, acordes: [0, 5, 3, 4], eco: 0.9, camadas: [
    { inst: 'drone', vol: 0.05, notas: DRONE, acorde: true },
    { inst: 'piano', vol: 0.08, notas: TEMA, oitava: 1 },
    { inst: 'baixo', vol: 0.06, notas: '0 _ _ _ _ _ _ _ 4 _ _ _ _ _ _ _', acorde: true, oitava: -1 },
    { inst: 'agudo', vol: 0.025, notas: '. . . . . . . . . . . . 7 _ _ _ . . . . . . . . . . . . 9 _ _ _', oitava: 2 },
    { inst: 'sinoGrave', vol: 0.04, ritmo: 'x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .' },
  ] },
  /** Depois dos créditos: grave, lento, um coração enorme batendo lá embaixo. */
  12: { nome: 'Depois dos créditos: o que dorme', raiz: 33, modo: LOCRIO, passo: 0.4, compasso: 16, acordes: [0, 1], eco: 1, camadas: [
    { inst: 'drone', vol: 0.07, notas: DRONE, acorde: true },
    { inst: 'rumor', vol: 0.09, ritmo: 'x . . . . . . . . . . . . . . .' },
    { inst: 'taiko', vol: 0.22, ritmo: 'X . x . . . . . X . x . . . . .' },
    { inst: 'coroU', vol: 0.045, notas: '0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _', oitava: 0 },
    { inst: 'baleia', vol: 0.06, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . .' },
    { inst: 'sussurro', vol: 0.05, ritmo: '. . . . . . x . . . . . . . . . . . . . . . . . . . . . . x . .' },
  ] },
  1: { nome: 'Cais dos Afogados', raiz: 40, modo: FRIGIO, passo: 0.26, compasso: 16, acordes: [0, 0, 1, 0], eco: 0.6, camadas: [
    { inst: 'drone', vol: 0.05, notas: DRONE, acorde: true },
    { inst: 'piano', vol: 0.06, notas: TEMA, oitava: 1 },
    { inst: 'rangido', vol: 0.05, ritmo: '. . . . . . x . . . . . . . . . . . . . . . . . . . . . . . . .' },
    { inst: 'sussurro', vol: 0.04, ritmo: '. . . . . . . . . . . . . . . . . . . . x . . . . . . . . . . .' },
    { inst: 'baixo', vol: 0.08, notas: '0 _ _ _ . . . . . . . . . . . .', acorde: true, oitava: -1 },
    { inst: 'tremolo', vol: 0.05, nivel: 1, notas: '0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _', oitava: 0 },
    { inst: 'agudo', vol: 0.03, nivel: 1, notas: '4 _ _ _ _ _ _ _ . . . . . . . .', oitava: 2 },
    { inst: 'taiko', vol: 0.3, nivel: 1, ritmo: 'X . . . . . . . X . . x . . . .' },
  ], tensa: { passo: 0.2 } },
  7: { nome: 'Estaleiro dos Ossos', raiz: 40, modo: FRIGIO, passo: 0.22, compasso: 16, acordes: [0, 0, 1, 0, 0, 4, 1, 0], eco: 0.6, camadas: [
    { inst: 'drone', vol: 0.06, notas: DRONE, acorde: true },
    { inst: 'rangido', vol: 0.06, ritmo: 'x . . . . . . . . . . . x . . . . . . . . . . . . . . . . . . .' },
    { inst: 'cordas', vol: 0.05, notas: '0 _ _ _ 1 _ _ _ 0 _ _ _ . . . . 3 _ _ 1 _ _ 0 _ _ _ _ _ . . . . . . . .', oitava: 0 },
    { inst: 'sinoGrave', vol: 0.05, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . .' },
    { inst: 'taiko', vol: 0.32, nivel: 1, ritmo: 'X . . . . . . . X . . x . . . .' },
    { inst: 'tremolo', vol: 0.05, nivel: 1, notas: '0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _', acorde: true },
    { inst: 'agudo', vol: 0.03, nivel: 1, notas: '. . . . . . . . 8 _ _ _ _ _ _ _', oitava: 1 },
  ], tensa: { passo: 0.17 } },
  8: { nome: 'Os Arcos que Choram', raiz: 43, modo: HARM, passo: 0.24, compasso: 16, acordes: [0, 5, 0, 4], eco: 0.85, camadas: [
    { inst: 'caixinha', vol: 0.05, notas: '4 . . 3 . . 2 . . 1 . . 0 . . . 6 . . 5 . . 4 . . . . . . . . .', oitava: 2 },
    { inst: 'drone', vol: 0.05, notas: DRONE, acorde: true },
    { inst: 'gota', vol: 0.06, ritmo: '. . . x . . . . . . x . . . . . . x . . . . . . . . . . . x . .' },
    { inst: 'sussurro', vol: 0.04, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . .' },
    { inst: 'cordas', vol: 0.05, nivel: 1, notas: '0 . 0 . 1 . 0 . 0 . 0 . 4 . 1 .', acorde: true, oitava: -1 },
    { inst: 'bumbo', vol: 0.28, nivel: 1, ritmo: 'X . . X . . . . . . . . . . . .' },
  ], tensa: { modo: LOCRIO, passo: 0.19 } },
  9: { nome: 'Estrada do sal', raiz: 40, modo: FRIGDOM, passo: 0.24, compasso: 16, acordes: [0, 0, 1, 0, 6, 1, 0, 0], eco: 0.7, camadas: [
    { inst: 'drone', vol: 0.05, notas: DRONE, acorde: true },
    { inst: 'coroU', vol: 0.05, notas: '0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _ 0 _ _ _ _ _ _ _ 6 _ _ _ 5 _ _ _', oitava: 0 },
    { inst: 'alaude', vol: 0.06, notas: '0 . . 1 . . . . 2 . 1 . . . . . . . . . . . . . 4 . 3 . 1 . . .', oitava: 1 },
    { inst: 'sussurro', vol: 0.05, ritmo: '. . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . .' },
    { inst: 'grito', vol: 0.03, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . .' },
    { inst: 'madeira', vol: 0.08, nivel: 1, ritmo: 'X . . x . . . . X . . . . x . .' },
    { inst: 'taiko', vol: 0.3, nivel: 1, ritmo: 'X . . . . . . . X . . . . . . .' },
  ], tensa: { passo: 0.19 } },
  10: { nome: 'Onde o Mar Dormia', raiz: 40, modo: LOCRIO, passo: 0.3, compasso: 16, acordes: [0, 0, 4, 1], eco: 0.9, camadas: [
    { inst: 'drone', vol: 0.07, notas: DRONE, acorde: true },
    { inst: 'rumor', vol: 0.08, ritmo: 'x . . . . . . . . . . . . . . .' },
    { inst: 'baleia', vol: 0.05, ritmo: '. . . . . . . . . . . . . . . . . . . . . . x . . . . . . . . .' },
    { inst: 'sinoGrave', vol: 0.05, ritmo: '. . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . .' },
    { inst: 'agudo', vol: 0.025, notas: '. . . . 4 _ _ _ _ _ _ _ . . . . . . . . . . . . . . . . . . . .', oitava: 2 },
    { inst: 'bumbo', vol: 0.25, nivel: 1, ritmo: 'X . . x . . . . . . . . . . . .' },
    { inst: 'tremolo', vol: 0.05, nivel: 1, notas: '0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _', oitava: 0 },
  ], tensa: { passo: 0.24 } },
  2: { nome: 'A Sineira', raiz: 40, modo: FRIGIO, passo: 0.18, compasso: 16, acordes: [0, 1, 0, 4], eco: 0.85, camadas: [
    { inst: 'orgao', vol: 0.045, ate: 0, notas: DRONE, acorde: true, triade: true, oitava: -1 },
    { inst: 'orgaoSujo', vol: 0.04, nivel: 1, notas: DRONE, acorde: true, triade: true, oitava: -1 },
    { inst: 'drone', vol: 0.04, notas: DRONE, acorde: true },
    { inst: 'sinoGrave', vol: 0.07, ritmo: 'x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . .' },
    { inst: 'coro', vol: 0.045, notas: '0 _ _ _ _ _ _ _ 1 _ _ _ 0 _ _ _ 4 _ _ _ _ _ _ _ 3 _ _ _ 1 _ _ _', oitava: 0 },
    { inst: 'taiko', vol: 0.3, ritmo: 'X . . . . . . . x . . . . . . .' },
    { inst: 'agudo', vol: 0.03, nivel: 1, notas: '8 _ _ _ _ _ _ _ 7 _ _ _ _ _ _ _', oitava: 2 },
    { inst: 'caixa', vol: 0.07, nivel: 1, ritmo: '. . . . x . . . . . . x . . x .' },
    { inst: 'bumbo', vol: 0.25, nivel: 1, ritmo: 'X . . X . . . . X . . X . . . .' },
    { inst: 'grito', vol: 0.03, nivel: 1, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x .' },
  ], tensa: { modo: LOCRIO, passo: 0.15 } },
  3: { nome: 'O Naufragador', raiz: 40, modo: HARM, passo: 0.17, compasso: 16, acordes: [0, 0, 5, 4], eco: 0.7, camadas: [
    { inst: 'coroO', vol: 0.055, notas: '0 _ _ _ _ _ 1 _ 0 _ _ _ _ _ _ _ 4 _ _ _ 3 _ 1 _ 0 _ _ _ _ _ _ _', oitava: 0 },
    { inst: 'drone', vol: 0.05, notas: DRONE, acorde: true },
    { inst: 'rangido', vol: 0.06, ritmo: '. . . . . . . . x . . . . . . . . . . . . . . . . . . . x . . .' },
    { inst: 'baixo', vol: 0.09, notas: '0 _ . . . . 0 _ . . . . 1 _ 0 _', acorde: true, oitava: -1 },
    { inst: 'taiko', vol: 0.32, ritmo: 'X . . . . . X . . . . . . . . .' },
    { inst: 'metal', vol: 0.045, nivel: 1, notas: '0 _ _ . 0 _ . . 1 _ _ _ 0 _ . . 4 _ _ . 4 _ . . 5 _ _ _ 4 _ . .', oitava: 0 },
    { inst: 'tremolo', vol: 0.05, nivel: 1, notas: DRONE, acorde: true, triade: true },
    { inst: 'caixa', vol: 0.07, nivel: 1, ritmo: '. . x . . . x . . . x . x . x .' },
  ], tensa: { passo: 0.14 } },
  4: { nome: 'O Encharcado', raiz: 41, modo: FRIGDOM, passo: 0.19, compasso: 7, acordes: [0, 0, 1, 0, 6, 1], eco: 0.8, camadas: [
    { inst: 'metal', vol: 0.05, notas: '0 _ 0 1 _ 0 .', acorde: true, oitava: -1 },
    { inst: 'drone', vol: 0.05, notas: '0 _ _ _ _ _ _', acorde: true },
    { inst: 'gota', vol: 0.06, ritmo: '. x . . . . . . . . x . . .' },
    { inst: 'bumbo', vol: 0.3, ritmo: 'X . . X . x .' },
    { inst: 'coroU', vol: 0.045, notas: '1 _ _ _ _ _ _ 0 _ _ _ _ _ _ 1 _ _ _ _ _ _ 4 _ _ _ _ _ _', oitava: 0 },
    { inst: 'cordas', vol: 0.045, nivel: 1, notas: '0 0 1 0 0 4 1', acorde: true, oitava: 1 },
    { inst: 'caixa', vol: 0.07, nivel: 1, ritmo: '. . x . x . x' },
    { inst: 'sussurro', vol: 0.05, nivel: 1, ritmo: 'x . . . . . . . . . . . . .' },
  ], tensa: { passo: 0.155 } },
  5: { nome: 'A Viúva do Sal', raiz: 40, modo: HARM, passo: 0.24, compasso: 16, acordes: [0, 5, 3, 4], eco: 0.8, camadas: [
    { inst: 'voz', vol: 0.065, notas: '4 _ _ _ 5 _ 4 _ 3 _ _ _ 1 _ _ _ 2 _ 1 _ 0 _ _ _ _ _ _ _ . . . . 7 _ _ _ 6 _ 5 _ 4 _ _ _ 1 _ _ _ 0 _ _ _ _ _ _ _ _ _ _ _ . . . .', oitava: 1 },
    { inst: 'caixinha', vol: 0.04, notas: '0 . . 2 . . 4 . . 2 . . 0 . . .', acorde: true, oitava: 2 },
    { inst: 'drone', vol: 0.045, notas: DRONE, acorde: true },
    { inst: 'cordas', vol: 0.04, notas: DRONE, acorde: true, triade: true, oitava: -1 },
    { inst: 'madeira', vol: 0.08, nivel: 1, ritmo: 'X . . x . . x . X . . x . . . .' },
    { inst: 'taiko', vol: 0.28, nivel: 1, ritmo: 'X . . . . . . . . . X . . . . .' },
    { inst: 'agudo', vol: 0.03, nivel: 1, notas: '11 _ _ _ _ _ _ _ . . . . . . . .', oitava: 1 },
    { inst: 'grito', vol: 0.03, nivel: 1, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . .' },
  ], tensa: { modo: FRIGIO, passo: 0.2 } },
  6: { nome: 'Cthulhu', raiz: 40, modo: LOCRIO, passo: 0.16, compasso: 16, acordes: [0, 0, 1, 0, 4, 4, 1, 0], eco: 0.85, camadas: [
    { inst: 'drone', vol: 0.07, notas: DRONE, acorde: true },
    { inst: 'rumor', vol: 0.08, ritmo: 'x . . . . . . . . . . . . . . .' },
    { inst: 'coroU', vol: 0.06, notas: '0 _ _ _ _ _ _ _ 0 _ _ _ 1 _ _ _ 0 _ _ _ _ _ _ _ 4 _ _ _ 3 _ _ _', oitava: -1 },
    { inst: 'taiko', vol: 0.34, ritmo: 'X . . . . . . . X . . . . . x .' },
    { inst: 'baixo', vol: 0.09, notas: '0 _ _ 0 _ _ 0 _ 0 _ _ 0 _ _ 1 _', acorde: true, oitava: -1 },
    { inst: 'tremolo', vol: 0.05, nivel: 1, notas: DRONE, acorde: true, triade: true },
    { inst: 'metal', vol: 0.045, nivel: 1, notas: '0 _ _ . 0 _ _ . 1 _ _ _ 0 _ . .', acorde: true },
    { inst: 'bumbo', vol: 0.28, nivel: 1, ritmo: 'X . . . X . . . X . . . X . X .' },
    { inst: 'coro', vol: 0.05, nivel: 2, notas: '7 _ _ _ 8 _ _ _ 7 _ _ _ 4 _ _ _ 5 _ _ _ 4 _ _ _ 1 _ _ _ _ _ _ _', oitava: 0 },
    { inst: 'caixa', vol: 0.08, nivel: 2, ritmo: 'x . x x . x x . x . x x . x x x' },
    { inst: 'agudo', vol: 0.03, nivel: 2, notas: '11 _ _ _ _ _ _ _ 12 _ _ _ _ _ _ _', oitava: 2 },
    { inst: 'grito', vol: 0.03, nivel: 2, ritmo: '. . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . .' },
  ], tensa: { passo: 0.135 } },
};

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const fichas = (s: string) => s.trim().split(/\s+/);

export class Musica {
  private faixa: Faixa | null = null; private id = -99; private passo = 0; private proxima = 0;
  private bus: GainNode | null = null; private tensao = 0;
  private sujo: WaveShaperNode;
  constructor(private ac: AudioContext, private saida: AudioNode, private eco: AudioNode, private ruido: AudioBuffer) {
    this.sujo = ac.createWaveShaper(); const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 4); } this.sujo.curve = c;
  }
  /** Chamada a cada quadro. id: faixa; tensao: 0 calma, 1 tensa, 2 desespero, -1 só o fundo. */
  toca(id: number, tensao: number) {
    const ac = this.ac, t = ac.currentTime;
    if (id !== this.id) { this.troca(id); this.proxima = t + 0.08; }
    this.tensao = tensao; const f = this.faixa; if (!f) return;
    const T = tensao >= 1 && f.tensa ? { ...f, ...f.tensa } : f;
    while (this.proxima < t + 0.2) { this.tique(T, this.passo, this.proxima); this.passo++; this.proxima += T.passo; }
  }
  /** Agenda já os próximos segundos (para gravar sem tocar). */
  adianta(id: number, tensao: number, segundos: number) {
    if (id !== this.id) { this.troca(id); this.proxima = this.ac.currentTime + 0.05; }
    this.tensao = tensao; const f = this.faixa!, T = tensao >= 1 && f.tensa ? { ...f, ...f.tensa } : f;
    while (this.proxima < segundos) { this.tique(T, this.passo, this.proxima); this.passo++; this.proxima += T.passo; }
  }
  /** Esmaece a faixa atual. */
  cala() { this.troca(-99); }

  private troca(id: number) {
    const ac = this.ac, t = ac.currentTime;
    if (this.bus) { const b = this.bus; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + 1.4); setTimeout(() => b.disconnect(), 1800); }
    this.id = id; this.faixa = FAIXAS[id] ?? null; this.passo = 0; this.bus = null;
    if (!this.faixa) return;
    const b = ac.createGain(); b.gain.setValueAtTime(0, t); b.gain.linearRampToValueAtTime(1, t + 1.2); b.connect(this.saida);
    const e = ac.createGain(); e.gain.value = this.faixa.eco; b.connect(e).connect(this.eco); this.bus = b;
  }

  private tique(f: Faixa, n: number, w: number) {
    const acorde = f.acordes[Math.floor(n / f.compasso) % f.acordes.length], nota = (g: number, o: number) => { const L = f.modo.length, oi = Math.floor(g / L); return f.raiz + o * 12 + oi * 12 + f.modo[((g % L) + L) % L]; };
    for (const c of f.camadas) {
      if ((c.nivel ?? 0) > this.tensao || (c.ate !== undefined && this.tensao > c.ate)) continue;
      if (c.ritmo) { const r = fichas(c.ritmo), x = r[n % r.length]; if (x === 'x' || x === 'X') this.bate(c.inst, w, c.vol * (x === 'X' ? 1.3 : 0.85)); continue; }
      const p = fichas(c.notas!), i = n % p.length, x = p[i]; if (x === '.' || x === '_') continue;
      let d = 1; while (p[(i + d) % p.length] === '_' && d < p.length) d++;
      const g = Number(x) + (c.acorde ? acorde : 0), o = c.oitava ?? 0, dura = d * f.passo;
      for (const k of c.triade ? [0, 2, 4] : [0]) this.som(c.inst, hz(nota(g + k, o)), w, dura, c.vol * (c.triade ? 0.6 : 1));
    }
  }

  private env(w: number, at: number, dura: number, vol: number, sol = 0.3) {
    const g = this.ac.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(vol, w + at);
    g.gain.setValueAtTime(vol, w + Math.max(at, dura - sol)); g.gain.exponentialRampToValueAtTime(0.0001, w + dura + sol); g.connect(this.bus!); return g;
  }
  private osc(tipo: OscillatorType, freq: number, w: number, fim: number, destino: AudioNode, cents = 0) {
    const o = this.ac.createOscillator(); o.type = tipo; o.frequency.value = freq; o.detune.value = cents; o.connect(destino); o.start(w); o.stop(fim + 0.05); return o;
  }
  private filtro(tipo: BiquadFilterType, freq: number, q: number, destino: AudioNode) { const f = this.ac.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q; f.connect(destino); return f; }
  private vibrato(o: OscillatorNode, w: number, fim: number, taxa: number, prof: number) { const l = this.ac.createOscillator(), g = this.ac.createGain(); l.frequency.value = taxa; g.gain.value = prof; l.connect(g).connect(o.frequency); l.start(w); l.stop(fim + 0.05); }

  private som(inst: Inst, f: number, w: number, d: number, v: number) {
    if (!this.bus) return;
    const fim = w + d + 0.6;
    switch (inst) {
      case 'drone': { // segunda menor batendo devagar: o chão do terror
        const g = this.env(w, Math.min(2, d * 0.5), d, v, 1.5), lp = this.filtro('lowpass', 380, 3, g), l = this.ac.createOscillator(), lg = this.ac.createGain();
        l.frequency.value = 0.13; lg.gain.value = 220; l.connect(lg).connect(lp.frequency); l.start(w); l.stop(fim + 1.5);
        for (const [k, c] of [[1, -7], [1, 7], [2 ** (1 / 12), 0], [0.5, 0]]) this.osc('sawtooth', f * k, w, fim + 1.5, lp, c);
        break;
      }
      case 'agudo': { // violino em harmônico que escorrega para baixo
        const g = this.env(w, Math.min(1.5, d * 0.5), d, v, 1), o = this.osc('sine', f, w, fim + 1, g); o.detune.setValueAtTime(0, w); o.detune.linearRampToValueAtTime(-80, w + d + 1);
        this.vibrato(o, w, fim + 1, 6.5, f * 0.008); const h = this.ac.createGain(); h.gain.value = 0.3; h.connect(g); const o2 = this.osc('sine', f * 1.5, w, fim + 1, h, 16); o2.detune.linearRampToValueAtTime(-60, w + d + 1);
        break;
      }
      case 'piano': { // piano velho e desafinado
        const dur = 2.4, g = this.ac.createGain(); g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); g.connect(this.bus);
        const lp = this.filtro('lowpass', 1800, 0.5, g); lp.frequency.setValueAtTime(2200, w); lp.frequency.exponentialRampToValueAtTime(500, w + 1);
        const tort = (Math.random() - 0.5) * 30; for (const c of [-14 + tort, 14 + tort]) this.osc('triangle', f, w, w + dur, lp, c);
        const h = this.ac.createGain(); h.gain.value = 0.15; h.connect(lp); this.osc('sine', f * 3.01, w, w + dur * 0.4, h);
        break;
      }
      case 'pad': { const g = this.env(w, Math.min(1.2, d * 0.4), d, v, 0.9), lp = this.filtro('lowpass', 700, 0.6, g); for (const c of [-8, 0, 8]) this.osc('sawtooth', f, w, fim + 0.5, lp, c); this.osc('sine', f / 2, w, fim + 0.5, g); break; }
      case 'coro': case 'coroO': case 'coroU': {
        const [a, b] = inst === 'coro' ? [800, 1150] : inst === 'coroO' ? [450, 800] : [325, 700], g = this.env(w, Math.min(0.5, d * 0.3), d, v * 1.6, 0.5);
        const f1 = this.filtro('bandpass', a, 6, g), f2 = this.filtro('bandpass', b, 7, g), m = this.ac.createGain(); m.connect(f1); m.connect(f2);
        for (const c of [-14, -5, 5, 14]) { const o = this.osc('sawtooth', f, w, fim, m, c); this.vibrato(o, w, fim, 4.6 + c * 0.03, f * 0.006); }
        break;
      }
      case 'orgao': case 'orgaoSujo': {
        const g = this.env(w, 0.05, d, v, 0.25); let alvo: AudioNode = g;
        if (inst === 'orgaoSujo') { const s = this.ac.createWaveShaper(); s.curve = this.sujo.curve; const lp = this.filtro('lowpass', 1800, 0.7, g); s.connect(lp); alvo = s; }
        for (const [k, a] of [[0.5, 0.5], [1, 1], [2, 0.5], [3, 0.25], [4, 0.2]]) { const gg = this.ac.createGain(); gg.gain.value = a; gg.connect(alvo); this.osc(k === 3 ? 'triangle' : 'sine', f * k, w, fim, gg); }
        break;
      }
      case 'sino': for (const [k, a, dur] of [[0.5, 0.5, 4], [1, 1, 3.5], [1.19, 0.4, 2], [1.5, 0.35, 2.4], [2, 0.5, 2.2], [2.76, 0.25, 1.4], [4.07, 0.15, 0.8]]) { const g = this.ac.createGain(); g.gain.setValueAtTime(v * a, w); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); g.connect(this.bus); this.osc('sine', f * k, w, w + dur, g); } break;
      case 'harpa': case 'caixinha': { const dur = inst === 'harpa' ? 1.6 : 0.9, g = this.ac.createGain(); g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); g.connect(this.bus); this.osc(inst === 'harpa' ? 'triangle' : 'sine', f, w, w + dur, g, inst === 'caixinha' ? (Math.random() - 0.5) * 50 : 0); const h = this.ac.createGain(); h.gain.value = 0.3; h.connect(g); this.osc('sine', f * (inst === 'harpa' ? 2 : 4), w, w + dur, h); break; }
      case 'cordas': case 'tremolo': {
        const g = this.env(w, inst === 'cordas' ? Math.min(0.12, d * 0.3) : 0.2, d, v, 0.3), lp = this.filtro('lowpass', 1600, 0.5, g);
        let alvo: AudioNode = lp; if (inst === 'tremolo') { const t = this.ac.createGain(); t.gain.value = 0.5; t.connect(lp); const l = this.ac.createOscillator(), lg = this.ac.createGain(); l.frequency.value = 11; lg.gain.value = 0.5; l.connect(lg).connect(t.gain); l.start(w); l.stop(fim); alvo = t; }
        for (const c of [-6, 6]) { const o = this.osc('sawtooth', f, w, fim, alvo, c); this.vibrato(o, w, fim, 5, f * 0.004); }
        break;
      }
      case 'metal': { const g = this.env(w, 0.04, d, v, 0.2), lp = this.filtro('lowpass', 300, 2, g); lp.frequency.setValueAtTime(300, w); lp.frequency.linearRampToValueAtTime(1800, w + 0.08); lp.frequency.exponentialRampToValueAtTime(600, w + d); for (const c of [-5, 5]) this.osc('sawtooth', f, w, fim, lp, c); break; }
      case 'baixo': { const g = this.env(w, 0.02, d, v, 0.2); this.osc('sine', f, w, fim, g); const t = this.ac.createGain(); t.gain.value = 0.3; t.connect(g); this.osc('triangle', f * 2, w, fim, t); break; }
      case 'voz': { const g = this.env(w, 0.12, d, v, 0.4), lp = this.filtro('lowpass', 2400, 0.5, g), o = this.osc('sine', f, w, fim, lp); this.vibrato(o, w + 0.15, fim, 5.5, f * 0.012); const h = this.ac.createGain(); h.gain.value = 0.25; h.connect(lp); this.osc('triangle', f, w, fim, h); break; }
      case 'alaude': { const g = this.ac.createGain(); g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(0.0001, w + 0.9); g.connect(this.bus); const lp = this.filtro('lowpass', 3000, 3, g); lp.frequency.setValueAtTime(3000, w); lp.frequency.exponentialRampToValueAtTime(400, w + 0.4); this.osc('sawtooth', f, w, w + 0.9, lp); break; }
      case 'sanfona': { const g = this.env(w, 0.05, d, v, 0.15), lp = this.filtro('lowpass', 1400, 1, g); for (const c of [-9, 9]) { const o = this.osc('square', f, w, fim, lp, c); this.vibrato(o, w, fim, 6, f * 0.005); } break; }
      default: this.bate(inst, w, v);
    }
  }

  /** Percussão e ruídos. */
  bate(inst: Inst, w: number, v: number) {
    const ac = this.ac, alvo = this.bus; if (!alvo) return;
    const env = (dur: number, vol = v) => { const g = ac.createGain(); g.gain.setValueAtTime(vol, w); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); g.connect(alvo); return g; };
    const ruido = (dur: number, destino: AudioNode) => { const s = ac.createBufferSource(); s.buffer = this.ruido; s.loop = true; s.connect(destino); s.start(w, Math.random()); s.stop(w + dur); };
    const queda = (tipo: OscillatorType, a: number, b: number, dur: number, destino: AudioNode) => { const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(a, w); o.frequency.exponentialRampToValueAtTime(b, w + dur); o.connect(destino); o.start(w); o.stop(w + dur); };
    switch (inst) {
      case 'sinoGrave': { const t = 2 ** ((this.faixa?.raiz ?? 40) / 12 - 69 / 12) * 440; for (const [k, a, dur] of [[1, 1, 6], [2.0, 0.4, 4], [2.38, 0.35, 3.5], [2.83, 0.3, 3], [4.2, 0.15, 1.5]]) queda('sine', t * k, t * k * 0.997, dur, env(dur, v * a)); break; }
      case 'sussurro': { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(v, w + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, w + 2.6); g.connect(alvo);
        const p = ac.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; p.connect(g);
        for (const [a, b] of [[700, 1200], [1800, 2600]]) { const bp = this.filtro('bandpass', a, 9, p); bp.frequency.setValueAtTime(a, w); bp.frequency.linearRampToValueAtTime(b * (0.7 + Math.random() * 0.5), w + 1.2); bp.frequency.linearRampToValueAtTime(a * 0.8, w + 2.6); ruido(2.6, bp); }
        break; }
      case 'rangido': { const g = env(0.9), bp = this.filtro('bandpass', 700, 6, g), o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(28, w); o.frequency.linearRampToValueAtTime(52, w + 0.45); o.frequency.linearRampToValueAtTime(22, w + 0.9); o.connect(bp); o.start(w); o.stop(w + 0.9); break; }
      case 'grito': { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(v, w + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, w + 2.4); g.connect(alvo);
        const lp = this.filtro('lowpass', 2400, 1, g), o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, w); o.frequency.linearRampToValueAtTime(880, w + 0.7); o.frequency.exponentialRampToValueAtTime(300, w + 2.4); this.vibrato(o, w, w + 2.4, 7, 14);
        const bp = this.filtro('bandpass', 1100, 4, lp); o.connect(bp); o.start(w); o.stop(w + 2.4); break; }
      case 'rumor': { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(v, w + 1.5); g.gain.exponentialRampToValueAtTime(0.0001, w + 5); g.connect(alvo); ruido(5, this.filtro('lowpass', 110, 1, g)); break; }
      case 'bumbo': queda('sine', 130, 42, 0.32, env(0.32)); break;
      case 'taiko': queda('sine', 95, 44, 0.7, env(0.7)); ruido(0.25, this.filtro('lowpass', 500, 1, env(0.25, v * 0.6))); break;
      case 'caixa': ruido(0.16, this.filtro('highpass', 1500, 0.7, env(0.16))); queda('triangle', 200, 160, 0.08, env(0.08, v * 0.5)); break;
      case 'chimbal': ruido(0.05, this.filtro('highpass', 7000, 0.7, env(0.05))); break;
      case 'ferro': { const g = env(0.6); for (const k of [1, 2.41, 3.73, 5.2]) queda('square', 420 * k, 410 * k, 0.6, this.filtro('bandpass', 420 * k, 9, g)); break; }
      case 'madeira': queda('sine', 900, 700, 0.06, env(0.06)); ruido(0.03, this.filtro('bandpass', 2400, 4, env(0.03, v * 0.6))); break;
      case 'gota': queda('sine', 1700 + Math.random() * 500, 500, 0.12, env(0.12)); break;
      case 'baleia': { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(v, w + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, w + 3.2); g.connect(alvo); const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(180, w); o.frequency.linearRampToValueAtTime(320, w + 1.4); o.frequency.linearRampToValueAtTime(140, w + 3.2); this.vibrato(o, w, w + 3.2, 7, 6); o.connect(g); o.start(w); o.stop(w + 3.3); break; }
      default: break;
    }
  }
}
