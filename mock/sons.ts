// Página para ouvir as trilhas e os efeitos. Gera mock/sons.js: npx rolldown mock/sons.ts --file mock/sons.js --format iife
import { liga, toca, trilha, calaTrilha } from '../src/sons';
import { FAIXAS, Musica } from '../src/musica';

const ORDEM = [0, 1, 2, 7, 3, 8, 4, 9, 5, 10, 6];
const TENSAO: Record<number, string[]> = { 6: ['Fase 1', 'Fase 2', 'Fase 3'] };
let agora: { id: number; t: number } | null = null;
const faixas = document.getElementById('faixas')!;
for (const id of ORDEM) {
  const f = FAIXAS[id], li = document.createElement('li'), chefe = [2, 3, 4, 5, 6].includes(id), rot = TENSAO[id] ?? (id === 0 ? ['Tocar'] : chefe ? ['Primeira metade', 'Segunda metade'] : ['Calmo', 'Alguém notou você']);
  li.innerHTML = `<b>${f.nome}</b><span>${rot.map((r, t) => `<button type="button" data-id="${id}" data-t="${t}">${r}</button>`).join('')}</span>`;
  faixas.append(li);
}
faixas.addEventListener('click', e => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; liga(); document.querySelectorAll('#faixas button').forEach(x => x.removeAttribute('aria-pressed')); b.setAttribute('aria-pressed', 'true'); agora = { id: +b.dataset.id!, t: +b.dataset.t! }; });
document.getElementById('para')!.addEventListener('click', () => { agora = null; calaTrilha(); document.querySelectorAll('#faixas button').forEach(x => x.removeAttribute('aria-pressed')); });
(function anda() { if (agora) trilha(agora.id, agora.t); requestAnimationFrame(anda); })();

const EFEITOS: [string, [string, string?][]][] = [
  ['Golpes do faroleiro', [['corte:arpao', 'Arpão'], ['corte:gancho', 'Ganchos'], ['corte:remo', 'Remo-serra'], ['corte:ancora', 'Âncora'], ['corte:croque', 'Croque'], ['corte:matraca', 'Matraca'], ['acerto', 'Acerto'], ['pesado', 'Acerto pesado'], ['revide', 'Revide'], ['esquiva', 'Esquiva'], ['dor', 'Dor'], ['querosene', 'Querosene'], ['corrente', 'Corrente']]],
  ['Chefes', [['sino', 'Sino'], ['varre', 'Varrida'], ['profana', 'O sino sangra'], ['olhar', 'Olhar do vitral'], ['lente', 'Lente'], ['clarao', 'Clarão'], ['estaca', 'Estaca'], ['agarra', 'Mãos agarram'], ['barril', 'Barril'], ['jato', 'Jato'], ['engole', 'Ralo engole'], ['cristal', 'Cristal'], ['vento', 'Vento'], ['pranto', 'Pranto'], ['arrasta', 'Estátua anda'], ['rugido', 'Rugido'], ['caiu', 'Chefe cai']]],
  ['Momentos', [['vitoria', 'Vitória'], ['reliquia', 'Pegou a peça'], ['achado', 'Achado'], ['derrota', 'A chama apagou'], ['morte', 'Morte'], ['coracao', 'Coração'], ['aviso', 'Aviso'], ['arca', 'Arca']]],
];
const ef = document.getElementById('efeitos')!;
for (const [g, l] of EFEITOS) { const s = document.createElement('section'); s.innerHTML = `<h3>${g}</h3><div>${l.map(([k, r]) => `<button type="button" data-s="${k}">${r}</button>`).join('')}</div>`; ef.append(s); }
ef.addEventListener('click', e => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; liga(); const [s, a] = b.dataset.s!.split(':'); toca(s as any, 100 + Math.random() * 120, a); });

/** Para conferência automática: grava cada faixa sem tocar e mede o volume. */
(window as any).mede = async () => {
  const out: Record<string, number[]> = {}, ruidoDe = (ac: BaseAudioContext) => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  for (const id of ORDEM) for (const t of [0, 1, 2]) {
    if (t === 2 && id !== 6) continue;
    const ac = new OfflineAudioContext(2, 44100 * 10, 44100), g = ac.createGain(); g.gain.value = 0.7; g.connect(ac.destination);
    const eco = ac.createGain(); eco.gain.value = 0; eco.connect(g);
    const m = new Musica(ac as any, g, eco, ruidoDe(ac)); m.adianta(id, t, 9.5);
    const r = await ac.startRendering(), d = r.getChannelData(0); let pico = 0, soma = 0; for (let i = 44100 * 2; i < d.length; i++) { pico = Math.max(pico, Math.abs(d[i])); soma += d[i] * d[i]; }
    out[`${id}-${t}`] = [+pico.toFixed(3), +Math.sqrt(soma / (d.length - 88200)).toFixed(4)];
  }
  return out;
};
