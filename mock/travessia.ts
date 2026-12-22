// Mock das travessias entre os lugares: saída, meio (porta ou carta) e chegada, em quadros e ao vivo.
// Gera mock/travessia.js: npx rolldown mock/travessia.ts --file mock/travessia.js --format iife
import { conexao, alcapao, romboAgua, bocaDoCano, trilhaDeSal, escadaDaCripta, cascoNaParede, canoNaDuna, encosta } from '../src/arte/passagens.js';
import { Bairro } from '../src/jogo/bairro';
import { RuaDoPorto } from '../src/jogo/rua';
import { Arena } from '../src/jogo/arena';
import { CemiterioDeNavios } from '../src/jogo/naufragador';
import { Cisterna } from '../src/jogo/aguadeiro';
import { Salina } from '../src/jogo/salina';
import { FimDoMundo } from '../src/jogo/cthulhu';
import { Cinematica } from '../src/cinematica';
import { MORTE } from '../src/jogo/regras';
import { CAMINHO } from '../src/jogo/bairros';
import { Travessia, TEMPO, type Roteiro, type Lado } from '../src/travessia';
import type { FaseChefe } from '../src/apresentacao';

conexao.ligada = true;
const DT = 1 / 60;
let relogio = 0; // o tempo das passagens animadas
type Extra = NonNullable<Lado['extra']>;
const poe = (x: number, y: number, d: number, f: (t: number) => (b: any) => void, luz?: [number, number, number, number]): Extra => (b, coisas, luzes) => { coisas.push([d, () => b.spr(x, y, f(relogio), { grande: true })]); if (luz) luzes.push(luz); };

const seguro = (m: any) => { Object.defineProperty(m, 'invencivel', { get: () => true }); m.bichos = []; m.redeiros = []; return m; };
/** Derrota o chefe na hora e dá a peça ao faroleiro, para mostrar a saída aberta. */
function vencido(m: any, chefe: string) {
  seguro(m); const c = m[chefe]; c.vida = 0; m.reage(c, 0);
  for (let s = 0; s < MORTE.dura + 1; s += DT) m.passo({ x: 0, y: 0 }, DT);
  m.pegou = true; m.venceu = true; m.msg = ''; m.f.x = 150; m.f.y = 140; return m;
}
function noFim(m: any) { seguro(m); m.portaAberta = true; m.f.x = m.def.porta - 150; m.f.y = 140; m.cam = m.largura - 320; for (let i = 0; i < 4; i++) m.passo({ x: 0, y: 0 }, DT); m.msg = ''; return m; }
function noComeco(m: any, x: number) { seguro(m); m.f.x = x; m.f.y = 104; m.cam = 0; m.msg = ''; return m; }

const paradas = (n: number) => [0, 1, 2, 3, 4].map(i => ({ visto: i <= n, aceso: i < n, chefe: i < n }));
interface Caso { id: string; titulo: string; texto: string; faz: () => Roteiro; chefe?: FaseChefe }
const porta = (id: string, titulo: string, texto: string, cria: () => any, chefe: FaseChefe): Caso => ({ id, titulo, texto, chefe, faz: () => { const m = noFim(cria()); return { sai: { mundo: m, alvo: { x: m.def.porta, y: 100 } }, meio: { tipo: 'porta' }, frase: '' }; } });
const viagem = (id: string, titulo: string, texto: string, de: number, cria: () => any, chefe: string, saida: Extra, alvo: { x: number; y: number }, bairro: string, entrada: Extra, x0: number, frase: string): Caso => ({
  id, titulo, texto, faz: () => {
    const m = vencido(cria(), chefe), n = noComeco(new Bairro(bairro as any), x0);
    return { sai: { mundo: m, alvo }, meio: { tipo: 'carta', de, para: de + 1, paradas: paradas(de) }, chega: { mundo: n, alvo: { x: x0 + 70, y: 124 } }, frase };
  },
});

const CASOS: Caso[] = [
  porta('rua-sineira', 'Rua do porto para A Sineira', 'Ele entra pela porta da igreja. A porta fecha no escuro e a apresentação da Sineira começa.', () => new RuaDoPorto(), 2),
  viagem('sineira-doca', 'A Sineira para a Doca seca', 'A laje do altar desliza e mostra a escada. A carta liga a rua à doca. Na doca, ele desce a mesma escada, que sai da cripta.', 0, () => new Arena(), 's',
    poe(250, 132, 1, k => alcapao(Math.min(1, k * 0.5)), [250, 132, 56, 0.6]), { x: 246, y: 130 }, 'doca', poe(40, 100, 1, () => escadaDaCripta, [14, 30, 40, 0.6]), 30, CAMINHO[2]!),
  porta('doca-naufragador', 'Doca seca para O Naufragador', 'O galeão aparece no horizonte desde a metade da doca. Ele entra pelo rombo do casco.', () => new Bairro('doca'), 3),
  viagem('naufragador-aqueduto', 'O Naufragador para o Aqueduto', 'Um rombo no casco deixa ver a água do aqueduto. No aqueduto, o mesmo casco atravessa a parede e a água corre por baixo dele.', 1, () => new CemiterioDeNavios(), 'n',
    poe(244, 100, 90, k => romboAgua(k), [244, 80, 46, 0.5]), { x: 244, y: 96 }, 'aqueduto', poe(150, 98, 1, k => cascoNaParede(k), [150, 70, 40, 0.4]), 150, CAMINHO[3]!),
  porta('aqueduto-aguadeiro', 'Aqueduto para O Aguadeiro', 'A comporta sobe e ele entra na cisterna.', () => new Bairro('aqueduto'), 4),
  viagem('aguadeiro-estrada', 'O Aguadeiro para a Estrada do sal', 'O cano seco se abre na parede, com um clarão branco no fim. Na estrada, a outra boca do cano sai de uma duna, ainda pingando.', 2, () => new Cisterna(), 'a',
    poe(160, 98, 90, k => bocaDoCano(k), [160, 76, 60, 0.7]), { x: 160, y: 96 }, 'estrada', poe(40, 100, 1, k => canoNaDuna(k)), 46, CAMINHO[4]!),
  porta('estrada-viuva', 'Estrada do sal para A Viúva do Sal', 'A casa da Viúva aparece no alto da salina desde a metade da estrada. Ele atravessa o véu.', () => new Bairro('estrada'), 5),
  viagem('viuva-fundo', 'A Viúva do Sal para o Fundo do mar', 'A areia de sal desce em degraus até onde o mar acabou. No fundo, ele desce pela encosta de sal, pela corda que alguém deixou.', 3, () => new Salina(), 'v',
    poe(278, 130, 2, k => trilhaDeSal(k)), { x: 300, y: 140 }, 'fundo', poe(20, 100, 1, () => encosta), 36, CAMINHO[5]!),
  porta('fundo-cthulhu', 'Fundo do mar para Cthulhu', 'A sombra dele cresce no horizonte do fundo do mar. Ele atravessa o limiar.', () => new Bairro('fundo'), 6),
];
void FimDoMundo;

const tela = (nome: string) => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.dataset.nome = nome; return c; };
/** Roda a travessia até um instante de uma etapa e desenha aquele quadro. */
function quadro(c: Caso, etapa: Travessia['etapa'], t: number, nome: string) {
  const v = new Travessia(c.faz()), cv = tela(nome), g = cv.getContext('2d')!;
  for (let s = 0; s < 40 && !(v.etapa === etapa && v.t >= t); s += DT) { relogio += DT; v.passo(DT); if (v.etapa === etapa && v.t >= t - 2 * DT) v.desenha(g, relogio, DT); }
  v.desenha(g, relogio, DT); return cv;
}
function cinema(c: Caso, nome: string) { const a = new Cinematica(c.chefe!, false), cv = tela(nome), g = cv.getContext('2d')!; for (let s = 0; s < 1.6; s += DT) { a.passo(DT); } a.desenha(g); return cv; }
const fig = (cv: HTMLCanvasElement, rot: string) => { const f = document.createElement('figure'); f.append(cv); f.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption>`); return f; };

const raiz = document.getElementById('travessias')!;
const vivos: { v: Travessia; c: Caso; g: CanvasRenderingContext2D; frase: HTMLElement; depois: Cinematica | null; espera: number }[] = [];
for (const c of CASOS) {
  const s = document.createElement('section'); s.id = c.id;
  s.innerHTML = `<h2>${c.titulo}</h2><p class="txt">${c.texto}</p><div class="quadros"></div><div class="vivo"></div>`;
  const q = s.querySelector('.quadros')!;
  if (c.chefe) {
    const ini = c.faz(), m: any = ini.sai.mundo;
    if (m instanceof Bairro && !(m instanceof RuaDoPorto)) { const meio: any = noFim(new Bairro(m.def.id)); meio.cam = 640; meio.f.x = 800; q.append(fig(quadro({ ...c, faz: () => ({ ...ini, sai: { ...ini.sai, mundo: meio } }) }, 'anda', 0, c.id + '-longe'), 'Na metade do caminho, o destino já aparece ao longe')); }
    q.append(fig(quadro(c, 'anda', 1.2, c.id + '-sai'), 'Ele anda até a porta'), fig(quadro(c, 'entra', 0.5, c.id + '-entra'), 'Some na passagem, a tela escurece'), fig(cinema(c, c.id + '-chega'), 'A apresentação do chefe começa'));
  } else {
    q.append(fig(quadro(c, 'anda', 0.4, c.id + '-sai'), 'O chefe caiu: a saída se abre'), fig(quadro(c, 'entra', 0.4, c.id + '-entra'), 'Ele entra na passagem'), fig(quadro(c, 'meio', 2.6, c.id + '-carta'), 'A carta mostra o caminho'), fig(quadro(c, 'chega', 1.3, c.id + '-chega'), 'Ele sai da outra ponta, no lugar novo'));
  }
  const cv = tela(c.id + '-vivo'); const f = fig(cv, 'Ao vivo, em loop'); const frase = document.createElement('p'); frase.className = 'frase'; f.append(frase);
  s.querySelector('.vivo')!.append(f); raiz.append(s);
  vivos.push({ v: new Travessia(c.faz()), c, g: cv.getContext('2d')!, frase, depois: null, espera: 0 });
}
let antes = performance.now();
(function roda(agora: number) {
  const dt = Math.max(1 / 240, Math.min(0.05, (agora - antes) / 1000)); antes = agora; relogio += dt;
  for (const x of vivos) {
    if (x.depois) { x.depois.passo(dt); x.depois.desenha(x.g); x.espera += dt; if (x.espera > 4) { x.depois = null; x.v = new Travessia(x.c.faz()); } continue; }
    x.v.passo(dt); x.v.desenha(x.g, relogio, dt); x.frase.textContent = x.v.texto || ' ';
    if (x.v.fim) { if (x.c.chefe) { x.depois = new Cinematica(x.c.chefe, false); x.espera = 0; } else x.v = new Travessia(x.c.faz()); }
  }
  requestAnimationFrame(roda);
})(antes);
void TEMPO;
