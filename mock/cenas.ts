// Cenas do mock feitas com o código do jogo. Gera mock/cenas.js: npm run mock
import { Mundo, type Entrada } from '../src/jogo/mundo';
import { Arena } from '../src/jogo/arena';
import { CemiterioDeNavios } from '../src/jogo/naufragador';
import { Cisterna } from '../src/jogo/aguadeiro';
import { Salina } from '../src/jogo/salina';
import { FimDoMundo } from '../src/jogo/cthulhu';
import { Apresentacao, type FaseChefe } from '../src/apresentacao';
import { Passeio } from './mapa';
import { desenha, efeitos } from '../src/desenho';

const PASSO = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)');
type Cena = { passo(dt: number): void; desenha(g: CanvasRenderingContext2D, t: number, dt: number): void };
type Opcao = [nome: string, cria: () => Cena];

/** Luta de verdade, com o faroleiro protegido e andando sozinho. */
function luta(cria: () => any, prepara: (m: any) => void = () => {}, cada: (m: any, t: number) => void = () => {}, dura = 0): Cena {
  let m: any, t = 0;
  const nova = () => { m = cria(); Object.defineProperty(m, 'invencivel', { get: () => true }); prepara(m); t = 0; };
  nova();
  return {
    passo(dt) {
      if (dura && t > dura) nova();
      t += dt; const passeio: Entrada = { x: Math.sin(t * 0.55) > 0.35 ? 1 : Math.sin(t * 0.55) < -0.35 ? -1 : 0, y: Math.cos(t * 0.4) > 0.5 ? 1 : Math.cos(t * 0.4) < -0.5 ? -1 : 0, devagar: true };
      cada(m, t); m.passo(dura ? { x: 0, y: 0 } : passeio, dt);
    },
    desenha(g, agora, dt) { efeitos(m.eventos.splice(0)); desenha(g, m, agora, dt); },
  };
}
const abertura = (f: FaseChefe): Opcao => ['Apresentação', () => { const a = new Apresentacao(f, calma.matches); return { passo: dt => { a.passo(dt); }, desenha: g => a.desenha(g) }; }];
const magro = (chave: string, raio?: number) => (m: any) => { m.fase2 = true; if (raio) m[chave].raio = raio; m[chave].vida *= 0.5; };

const CHEFES: Record<string, Opcao[]> = {
  sineira: [['A luta', () => luta(() => new Arena())], ['Sino rachado', () => luta(() => new Arena(), magro('s'))], abertura(2)],
  naufragador: [['A luta', () => luta(() => new CemiterioDeNavios())], ['Luz quebrada', () => luta(() => new CemiterioDeNavios(), magro('n'))], abertura(3)],
  aguadeiro: [['A luta', () => luta(() => new Cisterna())], ['Tonel estourado', () => luta(() => new Cisterna(), magro('a'))], abertura(4)],
  viuva: [['A luta', () => luta(() => new Salina())], ['Vestido caído', () => luta(() => new Salina(), magro('v', 16))], abertura(5)],
  cthulhu: [
    ['Tentáculos', () => luta(() => new FimDoMundo())],
    ['Loucura', () => luta(() => new FimDoMundo(), m => { m.fase = 2; m.c.vida *= 2 / 3; }, m => { if (m.c.estado === 'olhar') m.loucura = Math.min(0.7, m.loucura + 0.008); })],
    ['Farol arrancado', () => luta(() => new FimDoMundo(), m => { m.fase = 3; m.c.vida /= 3; })],
    ['Golpe final', () => luta(() => new FimDoMundo(), m => { m.fase = 3; m.c.vida = 0; m.c.estado = 'agonia'; m.f.x = 76; }, (m, t) => { if (t > 1.6 && m.lance < 0 && m.c.estado === 'agonia') m.lanca(); }, 10)],
    abertura(6),
  ],
};

// --- liga cada cena ao seu canvas; só roda o que está na tela
interface Palco { g: CanvasRenderingContext2D; cena: Cena; visivel: boolean }
const palcos: Palco[] = [];
const quadro = (p: Palco, dt: number) => p.cena.desenha(p.g, performance.now() / 1000, dt);
/** Sem animação, mostra um instante já adiantado. */
const parada = (p: Palco) => { for (let i = 0; i < 480; i++) p.cena.passo(PASSO); quadro(p, PASSO); };
function liga(c: HTMLCanvasElement, cena: Cena) {
  const p: Palco = { g: c.getContext('2d')!, cena, visivel: false }; palcos.push(p);
  new IntersectionObserver(es => { p.visivel = es[es.length - 1].isIntersecting; }).observe(c);
  calma.matches ? parada(p) : quadro(p, PASSO); return p;
}

let chama = 0.85, palcoRua: Palco | undefined;
const naRua = (m: any) => { m.f.chama = chama * 100; };
CHEFES.rua = [['Redeiro', () => luta(() => new Mundo(), undefined, naRua)], ['Moreias', () => luta(() => new Mundo(), m => { m.redeiros = []; m.onda = 3; m.moreias = [m.novaMoreia(280, 120, 0, 1), m.novaMoreia(30, 166, 3, 2.4)]; }, naRua)]];
const controle = document.getElementById('chama') as HTMLInputElement;
const le = () => { chama = Number(controle.value) / 100; if (calma.matches && palcoRua) { palcoRua.cena.passo(PASSO); quadro(palcoRua, PASSO); } };
controle.addEventListener('input', le); document.getElementById('chama2')!.addEventListener('input', () => setTimeout(le)); setTimeout(le);

for (const [id, opcoes] of Object.entries(CHEFES)) {
  const p = liga(document.getElementById(id) as HTMLCanvasElement, opcoes[0][1]()), caixa = document.getElementById(id + '-op')!; if (id === 'rua') palcoRua = p;
  caixa.append(...opcoes.map(([nome, cria], i) => {
    const b = document.createElement('button'); b.textContent = nome; b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => { for (const q of caixa.children) q.setAttribute('aria-pressed', String(q === b)); p.cena = cria(); calma.matches ? parada(p) : quadro(p, PASSO); });
    return b;
  }));
}

// --- o mapa andável
{
  const m = new Passeio(), el = (id: string) => document.getElementById(id)!, tela = el('mapa') as HTMLCanvasElement, p = liga(tela, m);
  const mostra = () => { if (el('mapa-onde').textContent !== m.lugar) el('mapa-onde').textContent = m.lugar; el('mapa-aqui').style.left = (m.igreja ? 100 : m.x / 12.8) + '%'; };
  const passo = m.passo.bind(m); m.passo = dt => { passo(dt); mostra(); };
  const marca = () => { el('mapa-auto').setAttribute('aria-pressed', String(m.sozinho)); };
  /** Sem animação, cada comando anda um pedaço e mostra o resultado. */
  const salta = () => { if (calma.matches) { for (let i = 0; i < 45; i++) m.passo(PASSO); quadro(p, PASSO); } };
  const segura = (x: number, y: number, sim: boolean) => { if (sim) { m.sozinho = false; marca(); } if (x) m.dir.x = sim ? x : 0; if (y) m.dir.y = sim ? y : 0; if (sim) salta(); };
  if (calma.matches) { m.sozinho = false; m.recomeca(); quadro(p, PASSO); }
  el('mapa-auto').addEventListener('click', () => { m.sozinho = !m.sozinho; m.dir = { x: 0, y: 0 }; marca(); salta(); });
  el('mapa-volta').addEventListener('click', () => { m.recomeca(); mostra(); quadro(p, PASSO); });
  const TECLAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
  for (const tipo of ['keydown', 'keyup']) tela.addEventListener(tipo, e => { const k = TECLAS[(e as KeyboardEvent).key] ?? TECLAS[(e as KeyboardEvent).key.toLowerCase()]; if (k) { e.preventDefault(); segura(k[0], k[1], tipo === 'keydown'); } });
  tela.addEventListener('blur', () => { m.dir = { x: 0, y: 0 }; }); tela.addEventListener('pointerdown', () => tela.focus());
  document.querySelectorAll<HTMLButtonElement>('[data-anda]').forEach(b => {
    const [x, y] = b.dataset.anda!.split(',').map(Number);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); segura(x, y, true); });
    for (const fim of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(fim, () => segura(x, y, false));
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); segura(x, y, true); } }); b.addEventListener('keyup', () => segura(x, y, false)); b.addEventListener('blur', () => segura(x, y, false));
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  marca(); mostra();
}

let antes = performance.now(), resto = 0;
requestAnimationFrame(function anda(agora) {
  requestAnimationFrame(anda);
  const dt = Math.min(0.1, (agora - antes) / 1000); if (dt < 0.03) return; // 30 quadros por segundo bastam aqui
  antes = agora; if (calma.matches) return;
  resto += dt; const n = Math.floor(resto / PASSO); resto -= n * PASSO;
  for (const p of palcos) if (p.visivel) { for (let i = 0; i < n; i++) p.cena.passo(PASSO); quadro(p, dt); }
});
