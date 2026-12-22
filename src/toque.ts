// Celular: tela cheia deitada, analógico que nasce sob o polegar e botões de ação.
import { imagem } from './arte/itens.js';
import { base, icone, moldura, type Icone } from './icones';

const consulta = (q: string) => typeof matchMedia === 'function' ? matchMedia(q) : { matches: false, addEventListener() { /* fora do navegador */ } };
export const TOQUE = consulta('(pointer: coarse)').matches;

/** Os avisos do jogo citam teclas; no celular citam os botões. */
export const paraToque = (s: string) => s
  .replace('Shift anda sem barulho.', 'Empurre o analógico de leve para andar sem barulho.')
  .replace('Shift abafa a lanterna.', 'Empurre o analógico de leve para abafar a lanterna.')
  .replace('Aperte F:', 'Toque em Lançar chama:').replace('aperte E.', 'toque em Abrir.').replace('(E).', '(botão Pegar).').replace('C troca o casaco.', 'Troque de casaco na Bolsa.')
  .replace('Está na sua bolsa.', 'Está na Bolsa.');

/** Direção e força do polegar. Fora do raio, a base vem junto, para o polegar nunca "sair" do analógico. */
export function alavanca(ox: number, oy: number, x: number, y: number, raio: number) {
  const dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy), f = Math.min(1, d / raio);
  if (d > raio) { ox = x - dx / d * raio; oy = y - dy / d * raio; }
  const morto = f < 0.16;
  return { ox, oy, x: morto ? 0 : dx / d, y: morto ? 0 : dy / d, devagar: !morto && f < 0.46 };
}

export type Botao = 'atacar' | 'esquivar' | 'transformar' | 'trocarArma' | 'querosene' | 'abrir' | 'usar' | 'trocarItem' | 'bolsa' | 'pausa';
const BOTOES: [Exclude<Botao, 'trocarItem'>, string, Icone, number][] = [ // nome, etiqueta, ícone, lado em pixels de arte
  ['atacar', 'Atacar', 'arpao', 46], ['esquivar', 'Esquivar', 'esquiva', 37], ['querosene', 'Querosene', 'frasco', 31], ['transformar', 'Forma', 'forma', 31],
  ['trocarArma', 'Trocar', 'trocar', 28], ['usar', 'Usar', 'frasco', 31], ['abrir', 'Abrir', 'abrir', 34], ['bolsa', 'Bolsa', 'bolsa', 25], ['pausa', 'Pausa', 'pausa', 25],
];
const RAIO = 50;
export interface Estado { arma: string; item: string; itens: number; frascos: number; pouca: boolean; abrir: '' | 'cobrir' | 'abrir' | 'acender' | 'descansar' | 'ler' | 'pegar'; lancar: boolean; jogando: boolean }

export class Controles {
  x = 0; y = 0; devagar = false;
  readonly caixa = document.getElementById('controles')!;
  private b = {} as Record<Exclude<Botao, 'trocarItem'>, HTMLButtonElement>; private visto = '';
  private dedo: number | null = null; private ox = 0; private oy = 0;
  private area = document.getElementById('polegar')!; private anel = document.getElementById('anel')!; private pino = document.getElementById('pino')!;

  constructor(aperta: (b: Botao) => void) {
    for (const [nome, texto, ic, n] of BOTOES) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bt bt-' + nome; b.style.setProperty('--n', String(n));
      b.style.setProperty('--solto', `url(${moldura(n, false)})`); b.style.setProperty('--preso', `url(${moldura(n, true)})`);
      b.innerHTML = `<img alt="" src="${icone(ic)}"><span>${texto}</span>` + (nome === 'querosene' || nome === 'usar' ? '<b></b>' : '');
      if (nome === 'usar') { // toque usa; segurar troca o item do cinto
        let quando = 0; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('preso'); quando = window.setTimeout(() => { quando = 0; aperta('trocarItem'); }, 420); });
        b.addEventListener('pointerup', () => { if (quando) { clearTimeout(quando); quando = 0; aperta('usar'); } });
        for (const t of ['pointercancel', 'pointerleave']) b.addEventListener(t, () => { clearTimeout(quando); quando = 0; });
      } else b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('preso'); aperta(nome); });
      b.addEventListener('click', e => { if (e.detail === 0) aperta(nome); }); // leitor de tela ou teclado
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => b.classList.remove('preso'));
      this.caixa.append(b); this.b[nome] = b;
    }
    this.anel.style.backgroundImage = `url(${base()})`; this.pino.style.backgroundImage = `url(${moldura(29, false)})`;
    const a = this.area;
    a.addEventListener('pointerdown', e => {
      if (this.dedo !== null) return;
      e.preventDefault(); this.dedo = e.pointerId; a.setPointerCapture(e.pointerId); this.ox = e.clientX; this.oy = e.clientY;
      this.anel.classList.add('vivo'); a.classList.add('usado'); this.move(e);
    });
    a.addEventListener('pointermove', e => { if (e.pointerId === this.dedo) this.move(e); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) a.addEventListener(t, e => { if (e.pointerId === this.dedo) this.solta(); });
    this.caixa.addEventListener('contextmenu', e => e.preventDefault());
    this.caixa.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // sem lupa nem zoom de toque duplo
  }
  private move(e: PointerEvent) {
    const r = alavanca(this.ox, this.oy, e.clientX, e.clientY, RAIO);
    this.ox = r.ox; this.oy = r.oy; this.x = r.x; this.y = r.y; this.devagar = r.devagar;
    this.anel.style.left = r.ox + 'px'; this.anel.style.top = r.oy + 'px'; this.anel.classList.toggle('leve', r.devagar);
    this.pino.style.transform = `translate(${e.clientX - r.ox}px,${e.clientY - r.oy}px)`;
  }
  solta() { this.dedo = null; this.x = this.y = 0; this.devagar = false; this.anel.classList.remove('vivo', 'leve'); }

  /** Só os botões das ações já ensinadas aparecem; os que acabaram de chegar piscam até o primeiro toque. Abrir e Pausa não dependem disso. */
  libera(vale: (b: Botao) => boolean, nasce: (b: Botao) => boolean) {
    for (const [n, b] of Object.entries(this.b) as [Botao, HTMLButtonElement][]) { if (n === 'abrir' || n === 'pausa') continue; b.classList.toggle('falta', !vale(n)); b.classList.toggle('nasce', nasce(n)); }
  }
  /** Chamado a cada quadro; só mexe na página quando algo muda. */
  mostra(s: Estado) {
    const c = JSON.stringify(s); if (c === this.visto) return; this.visto = c;
    this.caixa.hidden = !s.jogando;
    if (!s.jogando) { this.solta(); for (const b of Object.values(this.b)) b.classList.remove('preso'); }
    this.b.atacar.querySelector('img')!.src = s.arma === 'arpao' ? icone('arpao') : s.arma === 'gancho' ? icone('ganchos') : imagem(s.arma);
    const u = this.b.usar; u.querySelector('img')!.src = imagem(s.item); u.querySelector('b')!.textContent = String(s.itens); u.classList.toggle('vazio', !s.itens);
    const q = this.b.querosene; q.querySelector('b')!.textContent = s.lancar ? '' : String(s.frascos); q.querySelector('span')!.textContent = s.lancar ? 'Lançar chama' : 'Querosene';
    q.classList.toggle('vazio', !s.frascos && !s.lancar); q.classList.toggle('chama', s.lancar || (s.pouca && s.frascos > 0));
    const a = this.b.abrir; a.hidden = !s.abrir;
    if (s.abrir) { a.querySelector('img')!.src = icone(s.abrir === 'abrir' || s.abrir === 'ler' || s.abrir === 'pegar' ? 'abrir' : 'acender'); a.querySelector('span')!.textContent = { pegar: 'Pegar', cobrir: 'Cobrir luz', abrir: 'Abrir', acender: 'Acender', descansar: 'Farolete', ler: 'Ler' }[s.abrir]; }
  }
}

type Raiz = HTMLElement & { webkitRequestFullscreen?: () => void };
/** Cobre o jogo até o celular estar deitado e em tela cheia. */
export class Porteiro {
  fechado = false;
  private caixa = document.getElementById('porteiro')!; private aceitou = false;
  private raiz = document.documentElement as Raiz; private emPe = consulta('(orientation: portrait)');
  private temTelaCheia = !!(this.raiz.requestFullscreen ?? this.raiz.webkitRequestFullscreen);

  constructor(private entrou: () => void, private saiu: () => void) {
    this.caixa.querySelector('button')!.addEventListener('click', () => void this.entra());
    this.emPe.addEventListener('change', () => this.confere());
    for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { if (!this.cheia()) this.aceitou = false; this.confere(); });
    document.getElementById('dica-iphone')!.hidden = this.temTelaCheia || this.cheia();
    this.confere();
  }
  private cheia() {
    const d = document as Document & { webkitFullscreenElement?: Element };
    return !!(d.fullscreenElement ?? d.webkitFullscreenElement) || consulta('(display-mode: standalone)').matches || consulta('(display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true;
  }
  private async entra() {
    this.aceitou = true;
    const pede = this.cheia() ? undefined : this.raiz.requestFullscreen ? this.raiz.requestFullscreen({ navigationUI: 'hide' }) : this.raiz.webkitRequestFullscreen?.();
    this.entrou(); // ainda dentro do toque, para o som poder começar
    try { await pede; await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> } | undefined)?.lock?.('landscape'); } catch { /* sem tela cheia ou sem trava de rotação: joga assim mesmo */ }
    this.confere();
  }
  confere() {
    const emPe = this.emPe.matches, fecha = emPe || !(this.cheia() || this.aceitou);
    this.caixa.classList.toggle('em-pe', emPe); this.caixa.hidden = !fecha;
    if (fecha && !this.fechado) this.saiu();
    this.fechado = fecha;
  }
}
