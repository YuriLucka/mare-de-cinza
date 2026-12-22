// Mock dos chefes, feito com o código do jogo: a segunda metade de cada luta e, embaixo, as mortes.
// Gera mock/chefes.js: npx rolldown mock/chefes.ts --file mock/chefes.js --format iife
import { Arena } from '../src/jogo/arena';
import { CemiterioDeNavios } from '../src/jogo/naufragador';
import { Cisterna } from '../src/jogo/aguadeiro';
import { Salina } from '../src/jogo/salina';
import { FimDoMundo } from '../src/jogo/cthulhu';
import { SINEIRA } from '../src/jogo/regras';
import { desenha } from '../src/desenho';
import './mortes';
import { Apresentacao, CHEFES as INTRO, type FaseChefe } from '../src/apresentacao';

type Chefe = { id: string; nome: string; cria: (fase2: boolean) => any; antes: string; depois: string; texto: string };
const limpa = (m: any) => {
  for (const q of ['estacas', 'fogos', 'barris', 'ondasAgua', 'cristais', 'tentaculos', 'ondasMar', 'ecos', 'ondasSom', 'jatos']) if (Array.isArray(m[q])) m[q] = [];
  Object.assign(m.f, { x: 70, y: 150, lado: 1 }); return m;
};
const CHEFES: Chefe[] = [
  { id: 'sineira', nome: 'A Sineira', cria: f => { const m = new Arena(); m.s.pausa = 99; if (f) m.s.vida = SINEIRA.vida / 2 - 1; return limpa(m); },
    antes: 'Vitrais de santos', depois: 'O sino sangra', texto: 'Os vitrais ficam em sangue e mostram a coisa que mora no sino. O sangue escorre das paredes e pinga do teto; as poças crescem. Uma película vermelha cobre a nave e pulsa como um coração.' },
  { id: 'naufragador', nome: 'O Naufragador', cria: f => { const m = new CemiterioDeNavios(); m.n.pausa = 99; m.fase2 = f; return limpa(m); },
    antes: 'Cemitério quieto', depois: 'Chuva de sangue e afogados', texto: 'Chove sangue. Os afogados saem da lama um a um, pedindo ajuda com os braços, e rostos pálidos aparecem debaixo das poças. A tela fica verde de afogado e ondula como se estivesse debaixo da água.' },
  { id: 'aguadeiro', nome: 'O Aguadeiro', cria: f => { const m = new Cisterna(); m.a.pausa = 99; m.fase2 = f; return limpa(m); },
    antes: 'Água limpa', depois: 'A cisterna sangra', texto: 'A água fica vermelha a partir dos ralos e as paredes escurecem. Mãos saem dos ralos, abrindo e fechando, tentando agarrar. A luz falha como lamparina no fim.' },
  { id: 'viuva', nome: 'A Viúva do Sal', cria: f => { const m = new Salina(); m.v.pausa = 99; m.fase2 = f; return limpa(m); },
    antes: 'Sol de fim de tarde', depois: 'Eclipse e céu de sangue', texto: 'O céu vira sangue e o sol vira um eclipse negro, com um olho que se abre e segue você. As estátuas de sal viram o rosto para você e choram lágrimas escuras.' },
  { id: 'cthulhu', nome: 'Cthulhu', cria: f => { const m = new FimDoMundo(); m.c.pausa = 99; if (f) m.fase = 2; return limpa(m); },
    antes: 'Céu de tempestade', depois: 'O céu abre os olhos', texto: 'Olhos se abrem no céu e nas poças do cais e seguem você. A tela fica roxa de abismo, respira, e às vezes a imagem se desdobra em duas.' },
];

const raiz = document.getElementById('fases')!, vivos: [HTMLCanvasElement, Chefe][] = [];
const tela = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; return c; };
for (const c of CHEFES) {
  const s = document.createElement('section'); s.id = c.id;
  s.innerHTML = `<h2>${c.nome}</h2><p class="txt">${c.texto}</p><div class="par"></div>`;
  const par = s.querySelector('.par')!;
  for (const [f, rot] of [[false, c.antes], [true, c.depois]] as const) {
    const cv = tela(), fig = document.createElement('figure'), m = c.cria(f), g = cv.getContext('2d')!;
    if (f) desenha(g, m, 100, 1 / 60); desenha(g, m, f ? 110 : 100, 1 / 60);
    fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${f ? 'Segunda metade: ' : 'Primeira metade: '}${rot}</figcaption>`); par.append(fig);
  }
  const vivo = tela(), fv = document.createElement('figure'); fv.className = 'vivo';
  fv.append(vivo); fv.insertAdjacentHTML('beforeend', '<figcaption>Em movimento, desde a virada (recomeça a cada 14 s)</figcaption>'); s.append(fv);
  raiz.append(s); vivos.push([vivo, c]);
}
const mundos = new Map<Chefe, { m: any; ini: number }>();
function anda(agora: number) {
  const t = agora / 1000;
  for (const [cv, c] of vivos) {
    let q = mundos.get(c); if (!q || t - q.ini > 14) { q = { m: c.cria(true), ini: t }; mundos.set(c, q); }
    desenha(cv.getContext('2d')!, q.m, t, 1 / 60);
  }
  requestAnimationFrame(anda);
}
requestAnimationFrame(anda);

// Habilidades novas da segunda metade: aviso, golpe e em movimento.
const HABS: { id: string; nome: string; texto: string; poe: (m: any, k: number) => void }[] = [
  { id: 'hab-sineira', nome: 'Sineira: o olhar do vitral', texto: 'A coisa no vitral abre o olho e risca de vermelho a linha onde você está. Um segundo depois, a linha queima. Saia dela para cima ou para baixo.',
    poe: (m, k) => { m.perigo('faixa', 0, m.f.y, 7, 1, 18); m.perigos[0].t = k; } },
  { id: 'hab-naufragador', nome: 'Naufragador: os afogados agarram', texto: 'A lama borbulha em volta dos seus pés. Se você ainda estiver ali quando ela parar, os afogados seguram suas botas por um segundo: não dá para andar nem esquivar, só bater.',
    poe: (m, k) => { m.perigo('agarra', m.f.x, m.f.y, 16, 0.9); m.perigos[0].t = k * 0.9; if (k > 1) m.agarrado = 1; } },
  { id: 'hab-aguadeiro', nome: 'Aguadeiro: o ralo puxa', texto: 'O ralo mais perto de você começa a girar em vermelho. Quando fecha, as mãos saem e puxam quem está na roda para dentro, com dano.',
    poe: (m, k) => { m.a.x = 80; m.a.y = 150; m.f.x = 205; m.f.y = 124; m.perigo('puxa', 220, 116, 34, 1, 10); m.perigos[0].t = k; if (k > 1) m.puxao = { x: 220, y: 116, t: 0.4 }; } },
  { id: 'hab-viuva', nome: 'Viúva: as estátuas andam', texto: 'As estátuas às suas costas andam quando você não olha. Se uma encostar, o sal prende o tornozelo e você anda pela metade por um segundo e meio. Vire-se para elas pararem.',
    poe: (m, k) => { m.f.x = 150; m.f.y = 140; m.f.lado = 1; m.estatuas = [{ x: k > 1 ? 141 : 112, y: 140, t: 9 }, { x: 230, y: 150, t: 9 }]; if (k > 1) m.lento = 1.5; } },
  { id: 'hab-cthulhu', nome: 'Cthulhu: o olho na poça', texto: 'Um olho se abre numa poça debaixo de você e olha para cima. Quando ele se fecha, um tentáculo sai dali.',
    poe: (m, k) => { m.f.x = 120; m.perigo('fere', 132, 150, 14, 1.2, 16); m.perigos[0].t = k * 1.2; } },
];
const habs = document.getElementById('habilidades')!, habVivos: [HTMLCanvasElement, number][] = [];
for (const [i, h] of HABS.entries()) {
  const c = CHEFES[i], s = document.createElement('section'); s.id = h.id;
  s.innerHTML = `<h2>${h.nome}</h2><p class="txt">${h.texto}</p><div class="par"></div>`;
  for (const [k, rot] of [[0.6, 'O aviso'], [1.15, 'O golpe']] as const) {
    const cv = tela(), fig = document.createElement('figure'), m = c.cria(true); h.poe(m, k);
    desenha(cv.getContext('2d')!, m, 100, 1 / 60); desenha(cv.getContext('2d')!, m, 110, 1 / 60); fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption>`); s.querySelector('.par')!.append(fig);
  }
  const vivo = tela(), fv = document.createElement('figure'); fv.className = 'vivo'; fv.append(vivo);
  fv.insertAdjacentHTML('beforeend', '<figcaption>Em movimento: o faroleiro anda em roda e a habilidade vem de tempos em tempos (recomeça a cada 16 s)</figcaption>'); s.append(fv);
  habs.append(s); habVivos.push([vivo, i]);
}
const habMundos = new Map<number, { m: any; ini: number }>();
function habAnda(agora: number) {
  const t = agora / 1000;
  for (const [cv, i] of habVivos) {
    let q = habMundos.get(i); if (!q || t - q.ini > 16) { const m = CHEFES[i].cria(true); m.f.x = 150; m.f.y = 135; q = { m, ini: t }; habMundos.set(i, q); }
    const a = (t - q.ini) * 1.3; if (q.m.f.estado !== 'morto') { q.m.f.chama = Math.max(q.m.f.chama, 40); q.m.passo({ x: Math.cos(a) * 0.8, y: Math.sin(a) * 0.8 }, 1 / 60); }
    desenha(cv.getContext('2d')!, q.m, t, 1 / 60);
  }
  requestAnimationFrame(habAnda);
}
requestAnimationFrame(habAnda);

// Introduções: quadros-chave e a versão animada, em loop.
const intros = document.getElementById('intros')!, NOMES: Record<FaseChefe, string> = { 2: 'A Sineira', 3: 'O Naufragador', 4: 'O Aguadeiro', 5: 'A Viúva do Sal', 6: 'Cthulhu' };
const vivas: [HTMLCanvasElement, FaseChefe][] = [];
for (const f of [2, 3, 4, 5, 6] as FaseChefe[]) {
  const c = INTRO[f], n = c.closes.length, corte = (i: number) => 0.5 + i * 1.75;
  const marcos: [number, string][] = [[corte(0) + 0.9, 'Primeiro close'], [corte(0) + 1.06, 'Um quadro do pesadelo'], [corte(n - 1) + 0.9, 'Último close'], [corte(n) + 0.06, 'Clarão de sangue'], [corte(n) + 3.2, 'O nome, e o traço pinga']];
  const s = document.createElement('section'); s.id = 'intro-' + f;
  s.innerHTML = `<h2>${NOMES[f]}: ${c.titulo}</h2><p class="txt">${c.texto}</p><div class="faixa"></div>`;
  const faixa = s.querySelector('.faixa')!;
  for (const [t, rot] of marcos) {
    const cv = tela(), a = new Apresentacao(f); while (a.t < t - 1e-6) a.passo(Math.min(1 / 60, t - a.t)); a.desenha(cv.getContext('2d')!);
    const fig = document.createElement('figure'); fig.append(cv); fig.insertAdjacentHTML('beforeend', `<figcaption>${rot}</figcaption>`); faixa.append(fig);
  }
  const vivo = tela(), fv = document.createElement('figure'); fv.className = 'vivo'; fv.append(vivo);
  fv.insertAdjacentHTML('beforeend', '<figcaption>Inteira, em loop (no jogo tem som: coração acelerando e o sino desafinado no nome)</figcaption>'); s.append(fv);
  intros.append(s); vivas.push([vivo, f]);
}
const rodando = new Map<FaseChefe, Apresentacao>(); let antes = performance.now();
function roda(agora: number) {
  const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
  for (const [cv, f] of vivas) { let a = rodando.get(f); if (!a || a.t > 0.5 + INTRO[f].closes.length * 1.75 + 5) { a = new Apresentacao(f); rodando.set(f, a); } a.passo(dt); a.desenha(cv.getContext('2d')!); }
  requestAnimationFrame(roda);
}
requestAnimationFrame(roda);
