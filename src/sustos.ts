// Os sustos das lutas: pequenas trilhas compostas na hora, uma por chefe para o grito da virada, e uma para o apagão.
// Coro com formantes de voz, cordas em trêmolo, sino rachado, estrondo, rosnado e sussurros, em vez de notas soltas.
import { audio } from './sons';

export type Chefe = 'sineira' | 'naufragador' | 'aguadeiro' | 'viuva' | 'cthulhu';
type A = NonNullable<ReturnType<typeof audio>>;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12); // nota MIDI em hertz
/** Formantes (frequência, ganho) das vogais de um coro. */
const VOGAL = { a: [[800, 1], [1150, 0.5], [2900, 0.25]], e: [[400, 1], [1600, 0.35], [2700, 0.2]], i: [[300, 1], [2300, 0.3], [3000, 0.2]], o: [[450, 1], [800, 0.45], [2830, 0.12]], u: [[325, 1], [700, 0.3], [2530, 0.08]] } as const;
type Vogal = keyof typeof VOGAL;

function envelope(a: A, w: number, ataque: number, dur: number, vol: number, saida: AudioNode) {
  const g = a.ctx.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(vol, w + ataque);
  g.gain.setValueAtTime(vol, w + Math.max(ataque, dur * 0.45)); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); g.connect(saida); return g;
}
function lado(a: A, pan: number) { const p = a.ctx.createStereoPanner(); p.pan.value = pan; p.connect(a.saida); const e = a.ctx.createGain(); e.gain.value = 1.6; p.connect(e).connect(a.eco); return p; } // os sustos pedem mais sala
/** Banco de formantes: faz qualquer som soar como uma vogal cantada; de uma vogal para outra durante o som. */
function boca(a: A, w: number, dur: number, de: Vogal, para: Vogal, saida: AudioNode) {
  const ent = a.ctx.createGain();
  VOGAL[de].forEach(([f, g], i) => {
    const bp = a.ctx.createBiquadFilter(), gg = a.ctx.createGain(); bp.type = 'bandpass'; bp.Q.value = 9 + i * 3;
    bp.frequency.setValueAtTime(f, w); bp.frequency.linearRampToValueAtTime(VOGAL[para][i][0], w + dur * 0.8); gg.gain.value = g * 3;
    ent.connect(bp).connect(gg).connect(saida);
  });
  return ent;
}
/** Coro: cada nota é cantada por três vozes levemente desafinadas, com vibrato lento e desigual; desliza semitons até o fim. */
function coro(a: A, w: number, notas: number[], dur: number, vol: number, de: Vogal, para: Vogal, opc: { desliza?: number; ataque?: number; pan?: number; vib?: number } = {}) {
  const sai = envelope(a, w, opc.ataque ?? 0.25, dur, vol, lado(a, opc.pan ?? 0)), b = boca(a, w, dur, de, para, sai);
  for (const n of notas) for (let v = 0; v < 3; v++) {
    const o = a.ctx.createOscillator(), f = hz(n) * (1 + (v - 1) * 0.006), lfo = a.ctx.createOscillator(), lg = a.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, w); if (opc.desliza) o.frequency.exponentialRampToValueAtTime(f * 2 ** (opc.desliza / 12), w + dur);
    lfo.frequency.value = 4.5 + v * 0.7 + Math.random(); lg.gain.value = f * (opc.vib ?? 0.012); lfo.connect(lg).connect(o.frequency);
    const g = a.ctx.createGain(); g.gain.value = 1 / notas.length; o.connect(g).connect(b);
    o.start(w); o.stop(w + dur + 0.05); lfo.start(w); lfo.stop(w + dur + 0.05);
  }
}
/** Um grito de verdade: uma voz só, que sobe de repente, segura tremendo e cai rouca. */
function grito(a: A, w: number, base: number, pico: number, fim: number, dur: number, vol: number, vog: Vogal, pan = 0) {
  const sai = envelope(a, w, 0.04, dur, vol, lado(a, pan)), b = boca(a, w, dur, vog, 'e', sai);
  for (let v = 0; v < 2; v++) {
    const o = a.ctx.createOscillator(), lfo = a.ctx.createOscillator(), lg = a.ctx.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(base, w); o.frequency.exponentialRampToValueAtTime(pico * (1 + v * 0.01), w + 0.12); o.frequency.setValueAtTime(pico * (1 + v * 0.01), w + dur * 0.4); o.frequency.exponentialRampToValueAtTime(fim, w + dur);
    lfo.frequency.value = 7 + v; lg.gain.value = pico * 0.03; lfo.connect(lg).connect(o.frequency); o.connect(b); o.start(w); o.stop(w + dur); lfo.start(w); lfo.stop(w + dur);
  }
  const s = a.ctx.createBufferSource(), g = a.ctx.createGain(); s.buffer = a.ruido; g.gain.value = 0.35; s.connect(g).connect(b); s.start(w, Math.random()); s.stop(w + dur); // o ar rasgando a garganta
}
/** Cordas em trêmolo, num aglomerado dissonante: o arco tremendo rápido. */
function cordas(a: A, w: number, notas: number[], dur: number, vol: number, opc: { tremolo?: number; ataque?: number; pan?: number; corte?: number } = {}) {
  const sai = envelope(a, w, opc.ataque ?? 0.02, dur, vol, lado(a, opc.pan ?? 0)), lp = a.ctx.createBiquadFilter(), trem = a.ctx.createGain(), lfo = a.ctx.createOscillator(), lg = a.ctx.createGain();
  lp.type = 'lowpass'; lp.frequency.value = opc.corte ?? 2400; trem.gain.value = 0.6; lfo.frequency.value = opc.tremolo ?? 13; lg.gain.value = 0.4; lfo.connect(lg).connect(trem.gain); trem.connect(lp).connect(sai);
  for (const n of notas) for (const d of [-0.004, 0.004]) { const o = a.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n) * (1 + d); const g = a.ctx.createGain(); g.gain.value = 0.5 / notas.length; o.connect(g).connect(trem); o.start(w); o.stop(w + dur); }
  lfo.start(w); lfo.stop(w + dur);
}
/** O estrondo do corte: um baque grave que afunda, com o corpo de ruído. */
function estrondo(a: A, w: number, vol: number, grave = 55) {
  const o = a.ctx.createOscillator(), g = envelope(a, w, 0.005, 2.2, vol, lado(a, 0)); o.frequency.setValueAtTime(grave, w); o.frequency.exponentialRampToValueAtTime(grave * 0.45, w + 2); o.connect(g); o.start(w); o.stop(w + 2.2);
  const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), gn = envelope(a, w, 0.005, 0.9, vol * 0.9, lado(a, 0)); s.buffer = a.ruido; f.type = 'lowpass'; f.frequency.setValueAtTime(900, w); f.frequency.exponentialRampToValueAtTime(80, w + 0.8); s.connect(f).connect(gn); s.start(w, Math.random()); s.stop(w + 0.9);
}
/** Sino rachado: parciais fora da série harmônica, dois a dois, batendo entre si. */
function sino(a: A, w: number, f: number, dur: number, vol: number, pan = 0) {
  const p = lado(a, pan);
  for (const [r, g] of [[0.5, 0.5], [1, 1], [1.19, 0.6], [1.56, 0.4], [2, 0.5], [2.74, 0.3], [3.76, 0.2], [5.4, 0.12]]) for (const d of [0, 0.011]) {
    const o = a.ctx.createOscillator(), e = envelope(a, w, 0.004, dur * (1.2 - r * 0.12), vol * g * 0.5, p); o.frequency.value = f * r * (1 + d); o.connect(e); o.start(w); o.stop(w + dur);
  }
}
/** Rosnado: grave serrilhado, cortado em pulsos irregulares, que soa como uma garganta enorme. */
function rosnado(a: A, w: number, f: number, dur: number, vol: number, vog: Vogal = 'o') {
  const sai = envelope(a, w, 0.15, dur, vol, lado(a, 0)), b = boca(a, w, dur, vog, 'u', sai), am = a.ctx.createGain(), lfo = a.ctx.createOscillator(), lg = a.ctx.createGain();
  am.gain.value = 0.5; lfo.type = 'square'; lfo.frequency.setValueAtTime(23, w); lfo.frequency.linearRampToValueAtTime(14, w + dur); lg.gain.value = 0.5; lfo.connect(lg).connect(am.gain); am.connect(b);
  const l2 = a.ctx.createBiquadFilter(); l2.type = 'lowpass'; l2.frequency.value = 320; am.connect(l2).connect(sai);
  for (const m of [1, 1.5, 2.01]) { const o = a.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m, w); o.frequency.exponentialRampToValueAtTime(f * m * 0.8, w + dur); o.connect(am); o.start(w); o.stop(w + dur); }
  lfo.start(w); lfo.stop(w + dur);
}
/** Sussurros: ruído que fala, mudando de vogal a esmo, de um lado e do outro. */
function sussurros(a: A, w: number, n: number, dur: number, vol: number) {
  const vs = Object.keys(VOGAL) as Vogal[];
  for (let i = 0; i < n; i++) {
    const t = w + Math.random() * dur * 0.6, d = 0.3 + Math.random() * 0.6, sai = envelope(a, t, 0.08, d, vol, lado(a, Math.random() * 1.6 - 0.8));
    const b = boca(a, t, d, vs[Math.floor(Math.random() * 5)], vs[Math.floor(Math.random() * 5)], sai), s = a.ctx.createBufferSource(), hp = a.ctx.createBiquadFilter();
    s.buffer = a.ruido; hp.type = 'highpass'; hp.frequency.value = 500; s.connect(hp).connect(b); s.start(t, Math.random()); s.stop(t + d);
  }
}
/** Ruído filtrado que passa: água, vento, madeira. */
function ruido(a: A, w: number, de: number, para: number, dur: number, vol: number, tipo: BiquadFilterType = 'bandpass', ataque = 0.05, pan = 0) {
  const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = envelope(a, w, ataque, dur, vol, lado(a, pan)); s.buffer = a.ruido; s.loop = true;
  f.type = tipo; f.Q.value = 1.2; f.frequency.setValueAtTime(de, w); f.frequency.exponentialRampToValueAtTime(para, w + dur); s.connect(f).connect(g); s.start(w, Math.random()); s.stop(w + dur);
}
/** Gotas e bolhas: assobios curtos que sobem. */
function bolhas(a: A, w: number, n: number, dur: number, vol: number) {
  for (let i = 0; i < n; i++) { const t = w + Math.random() * dur, o = a.ctx.createOscillator(), f = 200 + Math.random() * 500, g = envelope(a, t, 0.005, 0.08, vol, lado(a, Math.random() - 0.5)); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 3, t + 0.07); o.connect(g); o.start(t); o.stop(t + 0.09); }
}
/** Rangido: madeira velha cedendo, pulsos ásperos com altura instável. */
function rangido(a: A, w: number, dur: number, vol: number, pan = 0) {
  const o = a.ctx.createOscillator(), bp = a.ctx.createBiquadFilter(), g = envelope(a, w, 0.1, dur, vol, lado(a, pan)); o.type = 'sawtooth';
  o.frequency.setValueAtTime(38, w); for (let t = 0.1; t < dur; t += 0.12) o.frequency.linearRampToValueAtTime(30 + Math.random() * 40, w + t);
  bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 4; o.connect(bp).connect(g); o.start(w); o.stop(w + dur);
}

/** Mesmo contexto, com volume próprio: cada susto foi medido e ajustado para chegar perto do mesmo pico. */
function com(a: A, k: number): A { const g = a.ctx.createGain(), e = a.ctx.createGain(); g.gain.value = k; e.gain.value = k; g.connect(a.saida); e.connect(a.eco); return { ...a, saida: g, eco: e }; }
const NIVEL: Record<Chefe | 'apagao', number> = { sineira: 0.72, naufragador: 1.1, aguadeiro: 0.88, viuva: 1.9, cthulhu: 0.56, apagao: 4 };

/** O grito da virada, um por chefe. Dura de 2 a 3 s: começa no corte e se apaga depois que a luta volta. */
export function gritoDoChefe(c: Chefe, sai = audio()) {
  if (!sai) return; const a = com(sai, NIVEL[c]); const w = a.ctx.currentTime + 0.02;
  if (c === 'sineira') { // o sino racha, as freiras cantam um semitom abaixo, e ela grita por cima
    estrondo(a, w, 0.5); sino(a, w, 196, 3.2, 0.22, -0.3); sino(a, w + 0.03, 207.6, 3, 0.16, 0.3);
    coro(a, w, [62, 63, 69], 2.8, 0.28, 'o', 'u', { desliza: -1, ataque: 0.08 }); grito(a, w + 0.05, 700, 1250, 520, 1.7, 0.22, 'a');
    cordas(a, w, [74, 75, 80], 2.2, 0.12, { tremolo: 15 });
  } else if (c === 'naufragador') { // a buzina de nevoeiro, os afogados no fundo, a madeira cedendo
    estrondo(a, w, 0.55, 48); cordas(a, w, [33, 34, 40], 2.6, 0.22, { corte: 420, tremolo: 6, ataque: 0.06 });
    coro(a, w + 0.05, [45, 46, 52, 53], 2.9, 0.3, 'u', 'o', { desliza: -3, ataque: 0.3, vib: 0.02 }); grito(a, w, 380, 620, 240, 1.5, 0.16, 'o', -0.2);
    rangido(a, w + 0.2, 1.8, 0.14, 0.5); ruido(a, w, 1600, 300, 1.2, 0.18);
  } else if (c === 'aguadeiro') { // a garganta afogada ruge e borbulha, a água corre, as vozes sobem do ralo
    estrondo(a, w, 0.5, 52); rosnado(a, w, 46, 2.4, 0.4, 'o'); bolhas(a, w, 26, 2.2, 0.07);
    ruido(a, w, 2600, 350, 2.2, 0.2, 'bandpass', 0.15); coro(a, w + 0.1, [50, 51, 57], 2.6, 0.24, 'u', 'a', { desliza: 2, ataque: 0.5 });
    cordas(a, w, [62, 63, 68], 2, 0.1, { tremolo: 11, corte: 1500 });
  } else if (c === 'viuva') { // o lamento agudo, sozinho, que desce; cristais e vento
    estrondo(a, w, 0.4, 60); grito(a, w, 760, 1180, 480, 2.6, 0.24, 'i'); grito(a, w + 0.35, 820, 1050, 600, 2, 0.1, 'e', 0.4);
    coro(a, w + 0.2, [76, 77, 83], 2.6, 0.14, 'i', 'a', { desliza: -2, ataque: 0.5 }); ruido(a, w, 500, 1400, 2.6, 0.16, 'bandpass', 0.5);
    for (let i = 0; i < 9; i++) sino(a, w + 0.1 + Math.random() * 1.6, 1800 + Math.random() * 2500, 0.6, 0.03, Math.random() * 1.4 - 0.7);
    cordas(a, w, [86, 87, 92], 2.4, 0.08, { tremolo: 17, ataque: 0.3 });
  } else { // Cthulhu: a garganta do fundo, um coro de oitavas inteiras e mil vozes perto do ouvido
    estrondo(a, w, 0.7, 40); rosnado(a, w, 33, 3.2, 0.5, 'a');
    coro(a, w, [36, 37, 43, 48, 49, 54, 60, 61], 3.2, 0.36, 'a', 'o', { desliza: -2, ataque: 0.1, vib: 0.018 });
    cordas(a, w, [28, 29, 35, 40], 3, 0.2, { corte: 700, tremolo: 9 }); sussurros(a, w + 0.3, 14, 3, 0.08);
  }
}

/** O apagão: a chama é soprada, cai um zumbido grave que não resolve, e alguém sussurra no escuro. */
export function somDoApagao(sai = audio()) {
  if (!sai) return; const a = com(sai, NIVEL.apagao); const w = a.ctx.currentTime + 0.02;
  ruido(a, w, 3200, 600, 0.45, 0.16, 'bandpass', 0.02); // o sopro na chama
  coro(a, w + 0.1, [38, 39, 45], 3.6, 0.2, 'u', 'o', { ataque: 0.9, desliza: -1 }); cordas(a, w + 0.1, [26, 27], 3.6, 0.16, { corte: 260, tremolo: 4, ataque: 1 });
  sussurros(a, w + 0.6, 7, 2.8, 0.07);
}
