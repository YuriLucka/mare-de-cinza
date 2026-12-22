// Mock da Fase 2: achados que se veem. O prêmio espera brilhando na passagem aberta,
// o faroleiro pega com E, o item sobe girando, o painel avisa, a bolsa marca o que é novo
// e a carta conta os achados de cada bairro.
// Gera mock/achados.js: npx rolldown mock/achados.ts --file mock/achados.js --format iife
import { RuaDoPorto } from '../src/jogo/rua';
import { desenha } from '../src/desenho';
import { desenhaPremio, avisoNoPainel } from '../src/desenhoAchado';
import { Bolsa } from '../src/bolsa';
import { le } from '../src/jogo/jornada';
import { BAIRROS } from '../src/jogo/bairros';

const calma = new URLSearchParams(location.search).has('calma');
const PX = 186, PY = 116; // onde a ponte da Rua do porto pousa o prêmio
const cena = () => { const w: any = new RuaDoPorto(); Object.defineProperty(w, 'invencivel', { get: () => true }); w.bichos = []; w.redeiros = []; w.cam = 60; w.travas[0].aberta = true; w.travas[0].t = 99; w.f.y = 130; return w; };
const luz = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,214,120,${a})`); gr.addColorStop(1, 'rgba(255,214,120,0)');
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
};
const poeira = (g: CanvasRenderingContext2D, x: number, y: number, t: number) => {
  for (let i = 0; i < 7; i++) { const k = (t * 0.7 + i / 7) % 1; g.fillStyle = k < 0.6 ? '#ffd36a' : '#c0602a'; g.globalAlpha = 1 - k; g.fillRect(Math.round(x + Math.sin(i * 2.3) * 7 + Math.sin(t * 2 + i) * 2), Math.round(y - 4 - k * 22), 1, 1); }
  g.globalAlpha = 1;
};
const letraE = (g: CanvasRenderingContext2D, x: number, y: number) => {
  g.fillStyle = '#060a0f'; g.fillRect(x - 5, y - 42, 11, 11); g.fillStyle = '#efe4bf'; g.fillRect(x - 2, y - 40, 1, 7); for (const q of [40, 37, 34]) g.fillRect(x - 2, y - q, 5, 1);
};

// 1. o prêmio espera
const c1 = document.getElementById('espera') as HTMLCanvasElement, w1 = cena(); w1.f.x = 150;
const quadro1 = (ms: number) => {
  const t = calma ? 2 : ms / 1000, g = c1.getContext('2d')!; desenha(g, w1, t, 1 / 60);
  const x = PX - w1.cam; luz(g, x, PY - 12, 30 + Math.sin(t * 3) * 4, 0.5); poeira(g, x, PY, t); desenhaPremio(g, w1.cam, PX, PY, 'corda', t);
  if (!calma) requestAnimationFrame(quadro1);
};
// 2. o faroleiro pega
const c2 = document.getElementById('pega') as HTMLCanvasElement, w2 = cena(); w2.f.x = PX; w2.f.y = PY + 4;
const quadro2 = (ms: number) => {
  const t = calma ? 0.9 : ms / 1000, ciclo = (t % 4.2) / 4.2, g = c2.getContext('2d')!;
  const k = calma ? 0.32 : Math.min(1, ciclo / 0.45), antes = !calma && ciclo > 0.8;
  desenha(g, w2, t, 1 / 60);
  if (antes) { luz(g, PX - w2.cam, PY - 12, 32, 0.5); desenhaPremio(g, w2.cam, PX, PY, 'corda', t); letraE(g, w2.f.x - w2.cam, w2.f.y); }
  else { if (k < 1) { luz(g, PX - w2.cam, PY - 52, 40 * (1 - k * 0.5), 0.6 * (1 - k)); desenhaPremio(g, w2.cam, PX, PY + 4, 'corda', t, k); } avisoNoPainel(g, 'corda', 3, calma ? 0.4 : Math.min(1, ciclo / 0.8)); }
  if (!calma) requestAnimationFrame(quadro2);
};
requestAnimationFrame(quadro1); requestAnimationFrame(quadro2);

// 3. a bolsa: a de verdade, com uma jornada de exemplo; o que é novo ganha marca
const j = le(undefined); j.recordes = { 1: 100, 2: 200 } as any; j.mochila.mat.corda = 3; j.mochila.tem.push('no' as any, 'rede' as any); j.mochila.travas.push('rua-ponte-1'); j.mochila.farois.push('rua' as any);
const novos = ['Corda de cânhamo', 'Amuleto de nó'];
const mundo: any = cena();
const bolsa = new Bolsa({ jornada: () => j, mundo: () => mundo, fase: () => 2 as any, noFarolete: () => false, mudou: () => {}, viaja: () => {}, descansa: () => {}, fecha: () => {} });
const raiz = document.getElementById('bolsa')!;
const marca = () => {
  for (const b of raiz.querySelectorAll('b')) if (novos.some(n => b.textContent!.startsWith(n)) && !b.querySelector('.novo')) b.insertAdjacentHTML('afterbegin', '<em class="novo">novo</em>');
  for (const a of raiz.querySelectorAll<HTMLElement>('[role=tab],nav button')) if (/Itens|Equipamento/.test(a.textContent!) && !a.querySelector('.ponto')) a.insertAdjacentHTML('beforeend', '<i class="ponto" aria-label="tem coisa nova"></i>');
  const rua = BAIRROS.rua, total = rua.esconde.length + rua.travas.length, m = j.mochila;
  const tem = rua.esconde.filter(([, , i]) => (m.tem as string[]).includes(i)).length + rua.travas.filter(t => m.travas.includes(t.id)).length;
  for (const li of raiz.querySelectorAll('.rota li')) if (li.querySelector('b')?.textContent === rua.nome && !li.querySelector('.conta')) {
    li.querySelector('b')!.insertAdjacentHTML('afterend', `<div class="conta"><span style="width:${(tem / total) * 100}%"></span><small>Achados: ${tem} de ${total}</small></div>`);
  }
};
new MutationObserver(marca).observe(raiz, { childList: true, subtree: true });
const aba = new URLSearchParams(location.search).get('aba') ?? 'itens';
bolsa.abre(aba as any); marca();
for (const bt of document.querySelectorAll<HTMLButtonElement>('[data-aba]')) bt.addEventListener('click', () => { bolsa.abre(bt.dataset.aba as any); for (const o of document.querySelectorAll('[data-aba]')) o.setAttribute('aria-pressed', String(o === bt)); });
