import type { Som } from './jogo/mundo';
import { Musica } from './musica';

// Sons sintetizados na hora, sem arquivo de áudio: [tipo, frequência inicial, final, duração, volume, atraso?, ataque?]
type Nota = [OscillatorType | 'ruido', number, number, number, number, number?, number?];
export type Extra = 'passoPedra' | 'passoTabua' | 'passoAgua' | 'passoSal' | 'passoLodo' | 'trovao' | 'gaivota' | 'rangido' | 'bolha' | 'vitoria' | 'derrota' | 'reliquia' | 'golpeArpao' | 'golpeGancho' | 'golpeRemo' | 'golpeAncora' | 'golpeCroque' | 'golpeMatraca' | 'pesado';
const NOTAS: Record<Som | Extra, Nota[]> = {
  profana: [['sine', 330, 160, 4, 0.3], ['sine', 466, 233, 3.6, 0.16], ['sawtooth', 55, 41, 3.2, 0.12], ['ruido', 180, 60, 3, 0.35]], // o sino desafina: trítono que afunda
  gota: [['sine', 1500, 420, 0.09, 0.07], ['sine', 2400, 900, 0.05, 0.03, 0.02]],
  agarra: [['ruido', 300, 90, 0.35, 0.45], ['sawtooth', 70, 45, 0.4, 0.18], ['ruido', 900, 300, 0.25, 0.2, 0.12]], // mãos frias de lama
  olhar: [['sawtooth', 880, 1240, 0.9, 0.08, 0, 0.3], ['sine', 220, 110, 1, 0.2], ['sine', 1760, 2480, 0.9, 0.04, 0, 0.4]], // o vitral abre o olho
  engole: [['ruido', 120, 40, 0.8, 0.5], ['sine', 90, 50, 0.8, 0.22], ['ruido', 600, 150, 0.5, 0.2, 0.3]], // o ralo engole
  arrasta: [['ruido', 900, 400, 0.25, 0.16], ['ruido', 2200, 1200, 0.15, 0.06, 0.08]], // pedra de sal raspando
  corte: [['ruido', 2600, 700, 0.12, 0.16]],
  golpeArpao: [['ruido', 3400, 900, 0.13, 0.2], ['triangle', 2200, 1800, 0.08, 0.035, 0.05]], // estocada fina
  golpeGancho: [['ruido', 4200, 1600, 0.07, 0.16], ['ruido', 4600, 1800, 0.07, 0.14, 0.08], ['square', 1600, 1500, 0.04, 0.03, 0.04]], // dois cortes curtos
  golpeRemo: [['ruido', 500, 1700, 0.3, 0.3], ['triangle', 160, 120, 0.2, 0.06]], // golpe largo, madeira
  golpeAncora: [['ruido', 220, 760, 0.42, 0.4, 0, 0.12], ['ruido', 3600, 2400, 0.25, 0.08, 0.1], ['sine', 70, 50, 0.4, 0.12, 0, 0.1]], // peso que corta o ar, corrente que chocalha
  golpeCroque: [['ruido', 1800, 700, 0.18, 0.22], ['triangle', 1300, 1250, 0.1, 0.05, 0.12]],
  golpeMatraca: [['square', 900, 800, 0.03, 0.08], ['square', 1000, 900, 0.03, 0.07, 0.05], ['square', 860, 760, 0.03, 0.07, 0.1], ['ruido', 2000, 900, 0.15, 0.12]],
  acerto: [['ruido', 900, 200, 0.13, 0.4], ['square', 150, 55, 0.12, 0.18], ['sine', 110, 45, 0.18, 0.25]],
  pesado: [['sine', 70, 30, 0.45, 0.45], ['ruido', 400, 60, 0.4, 0.4]], // âncora e remo acertando: o corpo afunda
  revide: [['sine', 420, 880, 0.22, 0.16], ['triangle', 840, 1760, 0.18, 0.06, 0.04]],
  dor: [['sawtooth', 190, 60, 0.25, 0.22], ['ruido', 600, 150, 0.2, 0.3], ['sine', 80, 40, 0.25, 0.3]],
  esquiva: [['ruido', 500, 1500, 0.16, 0.14], ['ruido', 300, 120, 0.12, 0.1, 0.12]],
  troca: [['square', 900, 500, 0.05, 0.1], ['triangle', 1500, 1100, 0.14, 0.13]],
  corrente: [['ruido', 3200, 2200, 0.2, 0.14], ['square', 700, 1100, 0.14, 0.05], ['ruido', 4200, 3000, 0.12, 0.1, 0.1], ['ruido', 3800, 2600, 0.1, 0.08, 0.2]],
  arca: [['sawtooth', 70, 110, 1.1, 0.12], ['ruido', 300, 900, 0.9, 0.08]],
  achado: [['triangle', 523, 523, 0.3, 0.16], ['triangle', 659, 659, 0.3, 0.14, 0.09], ['triangle', 784, 784, 0.5, 0.14, 0.18], ['sine', 1568, 1568, 0.6, 0.05, 0.18]],
  reliquia: [['sine', 392, 392, 2.4, 0.16], ['sine', 494, 494, 2.2, 0.12, 0.15], ['sine', 587, 587, 2, 0.12, 0.3], ['sine', 784, 784, 1.8, 0.1, 0.45], ['triangle', 1568, 1568, 1.4, 0.04, 0.45]], // o acorde de quem pega a peça
  querosene: [['sine', 260, 640, 0.35, 0.18], ['ruido', 400, 1800, 0.35, 0.1], ['ruido', 200, 900, 0.6, 0.12, 0.25, 0.1]],
  aviso: [['sawtooth', 95, 150, 0.35, 0.12], ['sine', 190, 300, 0.3, 0.05]],
  morte: [['sawtooth', 160, 35, 1.3, 0.25], ['sine', 110, 30, 2, 0.3], ['ruido', 600, 80, 1.6, 0.2]],
  sino: [['sine', 330, 326, 2.2, 0.26], ['sine', 792, 788, 1.4, 0.12], ['triangle', 1310, 1300, 0.7, 0.06], ['sine', 165, 164, 3, 0.12]],
  onda: [['sine', 180, 520, 0.7, 0.14], ['ruido', 600, 1400, 0.7, 0.1]],
  pancada: [['ruido', 260, 60, 0.5, 0.6], ['sine', 90, 34, 0.6, 0.45], ['ruido', 1200, 300, 0.2, 0.2]],
  ouviu: [['triangle', 620, 930, 0.16, 0.1]],
  varre: [['ruido', 350, 1300, 0.5, 0.35], ['sine', 120, 90, 0.5, 0.15]],
  lente: [['sine', 1400, 2100, 0.5, 0.14], ['triangle', 2100, 2800, 0.3, 0.07]],
  clarao: [['sawtooth', 1200, 180, 0.55, 0.16], ['ruido', 5000, 900, 0.5, 0.35], ['sine', 60, 40, 0.6, 0.2]],
  estaca: [['ruido', 420, 90, 0.22, 0.5], ['square', 120, 48, 0.14, 0.2]],
  agua: [['ruido', 1400, 260, 0.55, 0.4], ['ruido', 400, 120, 0.6, 0.2, 0.08]],
  jato: [['ruido', 3400, 1500, 0.6, 0.4], ['sine', 240, 120, 0.4, 0.12]],
  barril: [['ruido', 240, 150, 0.7, 0.45], ['square', 85, 60, 0.5, 0.1], ['triangle', 140, 110, 0.4, 0.08, 0.05]],
  ralo: [['square', 520, 180, 0.12, 0.14], ['ruido', 900, 120, 1.1, 0.4]],
  cristal: [['triangle', 2300, 1500, 0.12, 0.08], ['ruido', 3800, 1600, 0.16, 0.22], ['sine', 3100, 3000, 0.4, 0.03, 0.05]],
  vento: [['ruido', 420, 1100, 1.3, 0.3, 0, 0.4]],
  pranto: [['sine', 620, 380, 1.1, 0.13, 0, 0.1], ['sine', 655, 400, 1.2, 0.08, 0, 0.1]],
  rugido: [['sawtooth', 62, 34, 1.8, 0.3], ['square', 47, 29, 1.6, 0.12], ['ruido', 300, 90, 1.7, 0.45], ['sawtooth', 93, 50, 1.6, 0.1, 0.1]],
  ondas: [['ruido', 300, 900, 1.6, 0.3, 0, 0.5], ['ruido', 1500, 420, 3, 0.2, 0.4, 0.6]],
  coracao: [['sine', 62, 40, 0.16, 0.4], ['sine', 54, 36, 0.3, 0.2, 0.18]],
  mordida: [['ruido', 1800, 500, 0.14, 0.3], ['sawtooth', 210, 90, 0.16, 0.12]],
  caiu: [['sawtooth', 130, 40, 0.6, 0.2], ['ruido', 500, 90, 0.6, 0.3], ['sine', 50, 28, 1.6, 0.4], ['ruido', 200, 50, 2, 0.25, 0.2, 0.2]],
  // passos: baixos, para soar por baixo de tudo; cada chão com a sua cor
  passoPedra: [['ruido', 1600, 500, 0.06, 0.09], ['sine', 120, 70, 0.05, 0.05]],
  passoTabua: [['ruido', 700, 260, 0.08, 0.1], ['triangle', 180, 120, 0.07, 0.06], ['triangle', 240, 230, 0.12, 0.012, 0.03]], // a tábua range de leve
  passoAgua: [['ruido', 2400, 700, 0.12, 0.08], ['ruido', 900, 300, 0.16, 0.05, 0.04], ['sine', 900, 400, 0.05, 0.02, 0.06]],
  passoSal: [['ruido', 4200, 2600, 0.09, 0.07], ['ruido', 3000, 1800, 0.07, 0.04, 0.05]], // sal que estala
  passoLodo: [['ruido', 300, 90, 0.16, 0.12], ['sine', 90, 50, 0.12, 0.05]],
  trovao: [['ruido', 160, 40, 2.6, 0.55, 0, 0.08], ['ruido', 500, 90, 0.5, 0.3], ['sine', 48, 30, 2.4, 0.25, 0.1, 0.2], ['ruido', 220, 50, 1.6, 0.3, 0.6, 0.3]],
  gaivota: [['sine', 1500, 1100, 0.22, 0.04], ['sine', 1700, 1150, 0.3, 0.035, 0.28], ['sine', 1600, 1000, 0.4, 0.03, 0.62]],
  rangido: [['sawtooth', 110, 135, 0.6, 0.03, 0, 0.2], ['sawtooth', 160, 140, 0.5, 0.02, 0.3, 0.2]], // madeira velha cedendo
  bolha: [['sine', 300, 900, 0.07, 0.05], ['sine', 400, 1200, 0.06, 0.03, 0.1]],
  vitoria: [['sine', 196, 196, 3, 0.12, 0, 0.3], ['sine', 294, 294, 3, 0.1, 0.1, 0.3], ['sine', 392, 392, 3, 0.09, 0.2, 0.3], ['sine', 466, 440, 3.2, 0.08, 0.4, 0.6], ['sine', 330, 326, 3.5, 0.14, 0.9]], // acorde que se resolve e um sino ao longe
  derrota: [['sawtooth', 110, 55, 2.6, 0.08, 0, 0.2], ['sine', 220, 104, 2.4, 0.1, 0.1], ['sine', 165, 78, 2.8, 0.08, 0.25]],
};
/** Golpe de cada arma: quem chama passa a arma junto com 'corte'. */
const GOLPE: Record<string, Extra> = { arpao: 'golpeArpao', gancho: 'golpeGancho', remo: 'golpeRemo', ancora: 'golpeAncora', croque: 'golpeCroque', matraca: 'golpeMatraca' };

let ctx: AudioContext | null = null, ruido: AudioBuffer, geral: GainNode, musica: GainNode, efeitos: GainNode, eco: GainNode, ecoMusica: GainNode, mudo = false, semMusica = false;
let volMusica = 0.7, volEfeitos = 0.8; // das opções, de 0 a 1

/** O navegador só libera áudio depois de uma tecla ou clique. */
export function liga() {
  if (ctx) { if (ctx.state !== 'running') void ctx.resume(); return; }
  ctx = new AudioContext(); geral = ctx.createGain(); geral.gain.value = mudo ? 0 : 0.7; geral.connect(ctx.destination);
  musica = ctx.createGain(); musica.connect(geral); efeitos = ctx.createGain(); efeitos.connect(geral);
  // eco de pedra: cada efeito ganha uma cauda de sala grande, feita de ruído que se apaga
  const sala = ctx.createConvolver(), ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
  sala.buffer = ir; sala.connect(geral);
  eco = ctx.createGain(); ecoMusica = ctx.createGain(); eco.connect(sala); ecoMusica.connect(sala); poeVolumes(); // a sala é uma só; cada lado manda o seu eco
  ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const chuva = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  chuva.buffer = ruido; chuva.loop = true; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.035;
  chuva.connect(f).connect(g).connect(efeitos); chuva.start();
}
/** Para os sons compostos (sustos.ts): o contexto, a saída dos efeitos, o eco e o ruído. Nulo antes do primeiro clique. */
export function audio() { return ctx ? { ctx, saida: efeitos, eco, ruido } : null; }
/** Cala tudo quando o jogo sai da tela, no celular. */
export function dorme(sim: boolean) { if (ctx) void (sim ? ctx.suspend() : ctx.resume()); }
export function alternaSom() { mudo = !mudo; if (ctx) geral.gain.value = mudo ? 0 : 0.7; }

export function alternaMusica() { semMusica = !semMusica; poeVolumes(); }
/** Volumes das opções (0 a 1). 0.7 e 0.8 são o padrão, que soa como antes das opções existirem. */
export function volumes(m: number, e: number) { volMusica = m; volEfeitos = e; poeVolumes(); }
function poeVolumes() {
  if (!ctx) return; const m = semMusica ? 0 : volMusica / 0.7, e = volEfeitos / 0.8;
  musica.gain.value = m; efeitos.gain.value = e; ecoMusica.gain.value = 0.28 * m; eco.gain.value = 0.28 * e;
}

// Ambiente: um fundo contínuo por lugar, feito do mesmo ruído, que muda de cor e respira devagar.
/** filtro, frequência, volume, respiração por segundo, quanto respira. */
type Fundo = [BiquadFilterType, number, number, number, number];
const FUNDOS: Record<string, Fundo[]> = {
  rua: [['lowpass', 380, 0.12, 0.09, 0.85], ['bandpass', 1400, 0.02, 0.13, 0.6]], // o mar batendo na mureta, e a espuma
  doca: [['lowpass', 220, 0.08, 0.05, 0.4], ['bandpass', 700, 0.025, 0.21, 0.7]], // casco grande, vento passando pelas frestas
  aqueduto: [['lowpass', 140, 0.11, 0.03, 0.3], ['bandpass', 2600, 0.008, 0.4, 0.9]], // água correndo longe, o túnel zumbindo
  estrada: [['bandpass', 800, 0.07, 0.17, 0.9], ['highpass', 3000, 0.015, 0.23, 0.8]], // vento cortando o sal
  fundo: [['lowpass', 90, 0.16, 0.04, 0.5]], // a pressão do fundo do mar
};
let fundoAtual = '', fundoNos: { src: AudioBufferSourceNode; g: GainNode; o: OscillatorNode }[] = [];
/** Troca o ambiente com um cruzamento de dois segundos; vazio cala. */
export function ambiente(lugar: string) {
  if (!ctx || lugar === fundoAtual) return; fundoAtual = lugar; const t = ctx.currentTime;
  for (const n of fundoNos) { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + 2); n.src.stop(t + 2.1); n.o.stop(t + 2.1); }
  fundoNos = [];
  for (const [tipo, freq, vol, resp, fundo] of FUNDOS[lugar] ?? []) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain();
    src.buffer = ruido; src.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = tipo === 'bandpass' ? 0.8 : 0.5;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 2);
    o.frequency.value = resp; og.gain.value = vol * fundo; o.connect(og).connect(g.gain); // a respiração sobe e desce o volume
    src.connect(f).connect(g).connect(efeitos); src.start(t, Math.random() * 2); o.start(t);
    fundoNos.push({ src, g, o });
  }
}

// Música: uma faixa composta por lugar (musica.ts). tensao: 0 calma, 1 tensa, 2 desespero, -1 só o fundo.
let banda: Musica | null = null;
export function trilha(fase: number, tensao: number | boolean) { if (!ctx) return; banda ??= new Musica(ctx, musica, ecoMusica, ruido); banda.toca(fase, typeof tensao === 'boolean' ? Number(tensao) : tensao); }
export function calaTrilha() { banda?.cala(); }

/** Toca um efeito. x: onde ele acontece na tela (0 a 320), para vir do lado certo; arma: qual golpe soa em 'corte'. */
export function toca(som: Som | Extra, x = 160, arma?: string) {
  if (!ctx) return;
  if (som === 'corte' && arma && GOLPE[arma]) som = GOLPE[arma];
  const t = ctx.currentTime, varia = 1 + (Math.random() - 0.5) * 0.08, lado = ctx.createStereoPanner();
  lado.pan.value = Math.max(-0.8, Math.min(0.8, (x - 160) / 200)); lado.connect(efeitos); lado.connect(eco);
  for (const [tipo, a0, b0, dur, vol, atraso = 0, ataque = 0] of NOTAS[som]) {
    const w = t + atraso, a = a0 * varia, b = b0 * varia, g = ctx.createGain();
    g.gain.setValueAtTime(ataque ? 0.0001 : vol, w); if (ataque) g.gain.linearRampToValueAtTime(vol, w + ataque); g.gain.exponentialRampToValueAtTime(0.001, w + dur); g.connect(lado);
    if (tipo === 'ruido') {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      s.buffer = ruido; f.type = 'bandpass'; f.frequency.setValueAtTime(a, w); f.frequency.exponentialRampToValueAtTime(b, w + dur);
      s.connect(f).connect(g); s.start(w, Math.random()); s.stop(w + dur);
    } else {
      const o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(a, w); o.frequency.exponentialRampToValueAtTime(b, w + dur);
      o.connect(g); o.start(w); o.stop(w + dur);
    }
  }
}
