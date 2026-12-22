// Mock da Fase 5: golpes com peso, neblina, relâmpagos e o som de cada lugar. Gera mock/impacto.js: ENTRADA=mock/impacto.ts npx rolldown -c mock/semcss.mjs
import { Bairro } from '../src/jogo/bairro';
import { RuaDoPorto } from '../src/jogo/rua';
import { desenha, efeitos } from '../src/desenho';
import { liga, toca, ambiente, type Extra } from '../src/sons';
import { proximoRaio } from '../src/clima';

const q = new URLSearchParams(location.search), fixo = q.has('t') ? Number(q.get('t')) : null;
let lento = false, comSom = false, desvio = 0;
const $ = (id: string) => document.getElementById(id)!;

// 1. O golpe: uma luta de verdade, o faroleiro ataca sozinho; quem cai volta depois de um tempo
const luta: any = new Bairro('doca'); Object.defineProperty(luta, 'invencivel', { get: () => true });
luta.redeiros = []; luta.travas = []; luta.pontos = []; luta.premios = []; luta.cam = 140; Object.assign(luta.f, { x: 270, y: 140, lado: 1 });
const ARMAS = ['arpao', 'ancora'] as const; let vez = 0, proximo = 0.6, volta = 0, tempoLuta = 0;
const novos = () => { luta.bichos = [luta.novo('calafate', 300, 140), luta.novo('caranguejo', 330, 150)]; for (const b of luta.bichos) { b.estado = 'atordoado'; b.vida = 40; } };
novos();
const cvLuta = $('c-luta') as HTMLCanvasElement; cvLuta.width = 320; cvLuta.height = 180;
function passoLuta(dt: number) {
  tempoLuta += dt; const f = luta.f; f.folego = 100; f.chama = 100;
  for (const b of luta.bichos) if (b.estado !== 'morto') { b.estado = 'atordoado'; b.t = 0; } // ficam parados para apanhar
  const vivos = luta.bichos.filter((b: any) => b.estado !== 'morto');
  if (!vivos.length) { if ((volta += dt) > 2.6) { volta = 0; novos(); } }
  let atacar = false; if ((proximo -= dt) <= 0 && vivos.length) { proximo = 0.75; atacar = true; f.arma = ARMAS[Math.floor(vez++ / 3) % 2]; $('arma').textContent = f.arma === 'ancora' ? 'âncora: golpe pesado' : 'arpão: golpe leve'; }
  luta.passo({ x: 0, y: 0, atacar }, dt);
  const evs = luta.eventos.splice(0); efeitos(evs);
  if (comSom) for (const e of evs) { toca(e.som, e.x - luta.cam, f.arma); if (e.som === 'acerto' && f.arma === 'ancora') toca('pesado', e.x - luta.cam); }
}

// 2. O ar de cada bairro
const CEUS: [string, number][] = [['rua', 560], ['doca', 900], ['aqueduto', 320], ['estrada', 320], ['fundo', 560]];
const ceus = CEUS.map(([id, cam]) => {
  const w: any = id === 'rua' ? new RuaDoPorto() : new Bairro(id as any); w.bichos = []; w.redeiros = []; w.cam = cam; Object.assign(w.f, { x: cam + 150, y: 140, lado: 1 });
  const cv = $('c-' + id) as HTMLCanvasElement; cv.width = 320; cv.height = 180; return { w, cv };
});

let ultimo = performance.now() / 1000;
function roda() {
  const agora = performance.now() / 1000, real = Math.min(0.05, agora - ultimo); ultimo = agora;
  const dt = fixo !== null ? 1 / 60 : real * (lento ? 0.2 : 1), t = (fixo ?? agora) + desvio;
  if (fixo !== null) for (let i = 0; i < 60 * 3.1; i++) passoLuta(1 / 60); else passoLuta(dt);
  desenha(cvLuta.getContext('2d')!, luta, t, dt, { semPainel: true });
  for (const { w, cv } of ceus) desenha(cv.getContext('2d')!, w, t, 0, { semPainel: true }); // dt 0: as faíscas da luta não envelhecem aqui
  if (fixo === null) requestAnimationFrame(roda);
}
roda();

$('lento').addEventListener('click', e => { lento = !lento; (e.target as HTMLElement).setAttribute('aria-pressed', String(lento)); });
$('som').addEventListener('click', e => { liga(); comSom = !comSom; (e.target as HTMLElement).setAttribute('aria-pressed', String(comSom)); });
$('raio').addEventListener('click', () => { const agora = performance.now() / 1000 + desvio; desvio += proximoRaio(agora) - agora - 0.3; });
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-toca]')) b.addEventListener('click', () => {
  liga(); const s = b.dataset.toca!;
  if (s.startsWith('amb:')) { const lugar = s.slice(4); ambiente(lugar); for (const o of document.querySelectorAll('[data-toca^="amb:"]')) o.setAttribute('aria-pressed', String(o === b && lugar !== '')); return; }
  let n = 0; const um = () => { toca(s as Extra); if (s.startsWith('passo') && ++n < 6) setTimeout(um, 300); }; um();
});
