import * as Phaser from 'phaser';
import { dicaMorte } from './jogo/preparo';
import { Mundo, type Entrada, type EstadoF } from './jogo/mundo';
import { Bairro } from './jogo/bairro';
/** O som do passo em cada bairro, e um ruído solto que aparece de vez em quando. */
const PASSOS = { rua: 'passoPedra', doca: 'passoTabua', aqueduto: 'passoAgua', estrada: 'passoSal', fundo: 'passoLodo' } as const;
const AVULSOS: Record<string, 'gaivota' | 'rangido' | 'gota' | 'bolha' | undefined> = { rua: 'gaivota', doca: 'rangido', aqueduto: 'gota', fundo: 'bolha' };
import { RuaDoPorto } from './jogo/rua';
import { Arena } from './jogo/arena';
import { CemiterioDeNavios } from './jogo/naufragador';
import { Cisterna } from './jogo/aguadeiro';
import { Salina } from './jogo/salina';
import { FimDoMundo } from './jogo/cthulhu';
import { Final, CREDITOS, EXTRA } from './final';
import { type FaseChefe } from './apresentacao';
import { Cinematica } from './cinematica';
import { Prologo } from './prologo';
import { desenha, efeitos } from './desenho';
import { TOQUE, Controles, Porteiro, paraToque, type Botao } from './toque';
import { Bolsa, DISTRITO, type Aba } from './bolsa';
import { BAIRROS, CAMINHO, NOMES, ORDEM, type Fase } from './jogo/bairros';
import { prepara } from './desenhoBairro';
import { Travessia, type Meio } from './travessia';
/** Em que ponto da carta fica cada lugar: o chefe fica com o bairro de onde se chega a ele. */
const REGIAO: Record<Fase, number> = { 1: 0, 2: 0, 7: 1, 3: 1, 8: 2, 4: 2, 9: 3, 5: 3, 10: 4, 6: 4 };
import { ENTRADAS, saidaDe } from './desenhoPassagens';
import './toque.css';
import { dorme, liga, toca, trilha, calaTrilha, alternaSom, alternaMusica, ambiente } from './sons';
import { trovoou } from './clima';
import { AMULETOS } from './jogo/amuletos';
import { caminhoDepois, guarda, le, liberada, ondeParou, proxima, relogio, vence } from './jogo/jornada';
import { mantemAcesa } from './tela';
import { vista, ajustaVista } from './vista';
import { MenuTitulo, desenhaTitulo, type Salvo } from './titulo';
import { opcoes, aplica, PainelOpcoes } from './opcoes';
import { DICAS, Professor, TODAS, type Acao as Licao, type Situacao } from './jogo/dicas';
import { icone, type Icone } from './icones';
import { FAROLEIRO } from './jogo/regras';
import { Pavor } from './jogo/pavor';
import { gritoDoChefe, somDoApagao, type Chefe } from './sustos';
import { soTeclas } from './soTeclas';

/** Qual chefe se enfrenta neste mundo; nulo fora das lutas contra chefes. */
function chefeDe(m: Mundo): Chefe | null { return m instanceof Arena ? 'sineira' : m instanceof CemiterioDeNavios ? 'naufragador' : m instanceof Cisterna ? 'aguadeiro' : m instanceof Salina ? 'viuva' : m instanceof FimDoMundo ? 'cthulhu' : null; }
/** O estado que o medo lê: segunda metade, distância do chefe e chama. */
function perigo(m: Mundo) {
  const c = m instanceof Arena ? m.s : m instanceof CemiterioDeNavios ? m.n : m instanceof Cisterna ? m.a : m instanceof Salina ? m.v : null, f = m.f;
  return { fase2: m instanceof FimDoMundo ? m.fase >= 2 : !!(m as Arena).fase2, dist: c ? Math.hypot(c.x - f.x, c.y - f.y) : 80, vida: f.chama / FAROLEIRO.chama }; // Cthulhu está sempre em cima
}

const PASSO = 1 / 60;
const GUARDA = 0.14; // um botão apertado um pouco cedo ainda vale por este tempo
const ACOES = { J: 'atacar', SPACE: 'esquivar', K: 'transformar', Q: 'trocarArma', E: 'abrir', F: 'querosene', C: 'casaco', G: 'usar', T: 'trocarItem' } as const;
type Acao = (typeof ACOES)[keyof typeof ACOES];
const ACEITA: Partial<Record<EstadoF, Acao>> = { ataque: 'atacar', esquiva: 'esquivar', troca: 'transformar', bebendo: 'querosene', abrindo: 'abrir' };

// botões do controle padrão: A esquiva, X ataca, Y transforma, B querosene, LB troca arma, RB abre, RT usa o item, analógico apertado troca o item, Select abre a bolsa
const BOTOES: Record<number, Acao> = { 0: 'esquivar', 2: 'atacar', 3: 'transformar', 1: 'querosene', 4: 'trocarArma', 5: 'abrir', 7: 'usar', 10: 'trocarItem' };
const cofre = () => { try { return localStorage; } catch { return undefined; } };

const FASES: Record<Fase, [string, (volta: boolean) => Mundo]> = {
  1: ['#rua', v => new RuaDoPorto(v)], 2: ['#sineira', () => new Arena()], 7: ['#doca', v => new Bairro('doca', v)], 3: ['#naufragador', () => new CemiterioDeNavios()], 8: ['#aqueduto', v => new Bairro('aqueduto', v)],
  4: ['#aguadeiro', () => new Cisterna()], 9: ['#estrada', v => new Bairro('estrada', v)], 5: ['#viuva', () => new Salina()], 10: ['#fundo', v => new Bairro('fundo', v)], 6: ['#cthulhu', () => new FimDoMundo()],
};
/** Com ?livre no endereço, todos os lugares ficam abertos, para testar. */
const LIVRE = new URLSearchParams(location.search).has('livre');

class Rua extends Phaser.Scene {
  jornada = le(cofre());
  fase: Fase = this.primeira();
  mundo: Mundo = this.nova(this.retoma());
  tela!: Phaser.Textures.CanvasTexture;
  dir!: Record<string, Phaser.Input.Keyboard.Key>;
  fila = new Map<Acao, number>();
  custo = 0; pula = false; semDesenho = 0; // quanto custa desenhar, em milissegundos
  resto = 0; tempo = this.retoma() ? this.jornada.ate[this.fase] ?? 0 : 0; salvoHa = 0; fimHa = 0; coracao = 0;
  pausado = false; contou = false; apertados = new Set<number>(); eixo = { x: 0, y: 0, devagar: false };
  placar = document.getElementById('placar')!;
  msg = document.getElementById('msg')!;
  texto = document.getElementById('apresenta')!;
  abertura: Cinematica | null = this.abre();

  /** Depois de aceso, o farolete é o ponto de retorno enquanto você não escolhe outra fase. */
  nova(volta = false): Mundo {
    const j = this.jornada, c = j.mochila.cinto, id = DISTRITO[this.fase]; c.grosso = Math.max(c.grosso, 2); c.atadura = Math.max(c.atadura, 1); // ninguém entra de mãos vazias
    if (id) prepara(id);
    const m = FASES[this.fase][1](volta); m.equipa(j.uso, j.mochila); return m;
  }
  aberta(f: Fase) { return LIVRE || liberada(this.jornada, f); }
  primeira(): Fase { const f = ORDEM.find(q => FASES[q][0] === location.hash); return f && this.aberta(f) ? f : ondeParou(this.jornada); }
  /** Farolete aceso em bairro ainda não vencido: a jornada continua dali. */
  retoma() { const id = DISTRITO[this.fase]; return !!id && this.jornada.recordes[this.fase] === undefined && this.jornada.mochila.farois.includes(id); }
  salva() { this.salvoHa = 0; guarda(this.jornada, cofre()); try { cofre()?.setItem('mare-de-cinza-tempo', String(Math.round(this.jogado))); } catch { /* sem espaço */ } }
  abre() { return DISTRITO[this.fase] ? null : new Cinematica(this.fase as FaseChefe, matchMedia('(prefers-reduced-motion: reduce)').matches); }
  /** Escolher a fase mostra a apresentação; recomeçar com R vai direto à luta. */
  comeca(fase: Fase = this.fase, apresenta = true, volta = false, tempo = volta ? this.tempo : 0) { if (!this.aberta(fase)) return; this.viuFinal = false; this.reliquiaSoou = false; this.travessia = null; this.chegada = null; this.guardaBolsa(); this.salva(); this.intro = null; this.convite = false; this.placar.classList.remove('capa'); this.fase = fase; this.mundo = this.nova(volta); this.abertura = apresenta ? this.abre() : null; this.fila.clear(); this.tempo = tempo; this.fimHa = this.resto = 0; this.contou = this.pausado = false; this.mostraPlacar(); this.mostraJornada(); this.anuncia(!volta); history.replaceState(null, '', FASES[fase][0]); }
  /** O nome do bairro aparece grande na chegada. */
  anuncia(chegou = true) { const l = document.getElementById('lugar')!, id = DISTRITO[this.fase]; l.hidden = true; if (!id || this.convite || !chegou) return; l.textContent = BAIRROS[id].nome; void l.offsetWidth; l.hidden = false; }

  create() {
    this.tela = this.textures.createCanvas('tela', 320, 180)!;
    this.add.image(0, 0, 'tela').setOrigin(0);
    const k = this.input.keyboard!;
    this.dir = k.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,SHIFT') as typeof this.dir;
    k.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    k.on('keydown', liga);
    for (const [tecla, acao] of Object.entries(ACOES)) k.on('keydown-' + tecla, (e: KeyboardEvent) => { if (!e.repeat && !this.abertura && !this.pausado && !this.intro && !this.convite && !this.travessia) this.fila.set(acao, GUARDA); });
    k.on('keydown', (e: KeyboardEvent) => { if (!e.repeat) this.travessia?.pula(); });
    for (const tecla of ['J', 'SPACE', 'ENTER', 'E']) k.on('keydown-' + tecla, (e: KeyboardEvent) => { if (!e.repeat) this.abertura?.avanca(); });
    for (const tecla of ['J', 'SPACE', 'ENTER']) k.on('keydown-' + tecla, (e: KeyboardEvent) => this.tocaIntro(e.repeat));
    this.historia.querySelector('button')!.addEventListener('click', () => this.acabaIntro());
    document.getElementById('ver-intro')!.addEventListener('click', e => { liga(); this.conta(); (e.currentTarget as HTMLElement).blur(); });
    for (const tecla of ['P', 'ESC']) k.on('keydown-' + tecla, (e: KeyboardEvent) => { if (!e.repeat && !this.painel.aberto) this.pausa(!this.pausado); });
    k.on('keydown-ENTER', (e: KeyboardEvent) => { if (!e.repeat) this.segue(); });
    window.addEventListener('blur', () => this.pausa(true));
    k.on('keydown-N', alternaMusica);
    k.on('keydown-M', alternaSom);
    k.on('keydown-R', () => { if (!this.bolsa.aberta && !this.convite && !this.painel.aberto) this.comeca(this.fase, false); });
    k.on('keydown-I', (e: KeyboardEvent) => { if (!e.repeat) this.bolsa.aberta ? this.pausa(false) : this.abreBolsa(); });
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'ZERO'].forEach((tecla, i) => k.on('keydown-' + tecla, () => { if (!this.bolsa.aberta && !this.convite && !this.painel.aberto) this.comeca(ORDEM[i]); }));
    const primeiro = document.getElementById('ver-intro')!;
    ORDEM.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.fase = String(f); b.innerHTML = `<kbd>${(i + 1) % 10}</kbd> ${NOMES[f]}<small></small>`; primeiro.before(b); });
    document.querySelectorAll<HTMLButtonElement>('button[data-fase]').forEach(b => b.addEventListener('click', () => { liga(); this.comeca(Number(b.dataset.fase) as Fase); b.blur(); }));
    if (TOQUE) this.celular(); else this.input.on('pointerdown', () => { liga(); if (this.intro) this.tocaIntro(false); else if (this.abertura) this.abertura.avanca(); else if (this.travessia) this.travessia.pula(); else if (!this.pausado && !this.convite) this.fila.set('atacar', GUARDA); });
    this.placar.querySelector('button')!.addEventListener('click', () => { liga(); this.segue(); });
    // a pausa traz os lugares abertos, Opções e a volta ao título; a página fica só com o jogo
    const fases = document.getElementById('fases')!; fases.hidden = false; document.getElementById('menu')!.append(fases);
    const ao = (id: string, f: () => void) => document.getElementById(id)!.addEventListener('click', e => { liga(); (e.currentTarget as HTMLElement).blur(); f(); });
    ao('menu-recomeca', () => this.comeca(this.fase, false)); ao('menu-opcoes', () => this.abreOpcoes()); ao('menu-titulo', () => this.voltaAoTitulo());
    aplica();
    this.mostraJornada();
    this.convida(); if (TOQUE) this.poePorteiro();
    this.scale.on('resize', () => this.encaixa()); this.encaixa(); this.anuncia(!this.retoma());
  }

  entrada(): Entrada {
    const c = this.controles?.x || this.controles?.y ? this.controles : this.eixo, v = (a: string, b: string) => Number(this.dir[a].isDown || this.dir[b].isDown);
    const e: Entrada = { x: v('D', 'RIGHT') - v('A', 'LEFT') || c.x, y: v('S', 'DOWN') - v('W', 'UP') || c.y, devagar: this.dir.SHIFT.isDown || c.devagar };
    for (const a of this.fila.keys()) e[a] = true;
    return e;
  }

  /** Lê o primeiro controle ligado. */
  controle() {
    const p = navigator.getGamepads?.().find(q => q?.connected && q.mapping === 'standard'); if (!p) { this.eixo = { x: 0, y: 0, devagar: false }; return; }
    const b = (i: number) => !!p.buttons[i]?.pressed, zona = (n: number) => Math.abs(n) > 0.3 ? n : 0;
    this.eixo = { x: Number(b(15)) - Number(b(14)) || zona(p.axes[0]), y: Number(b(13)) - Number(b(12)) || zona(p.axes[1]), devagar: b(6) };
    for (let i = 0; i < 16; i++) {
      if (!b(i)) { this.apertados.delete(i); continue; }
      if (this.apertados.has(i)) continue;
      this.apertados.add(i);
      if (this.bolsa.aberta) { const c = ({ 12: 'antes', 14: 'antes', 13: 'depois', 15: 'depois', 4: 'abaAntes', 5: 'abaDepois', 0: 'escolhe' } as const)[i as 0]; if (c) this.bolsa.comando(c); else if (i === 1 || i === 8 || i === 9) this.pausa(false); continue; }
      if (i === 8) this.abreBolsa();
      else if (i === 9) { if (this.placar.hidden) this.pausa(true); else this.segue(); }
      else if (i === 0 && !this.placar.hidden) this.segue();
      else if (this.intro) this.tocaIntro(false);
      else if (this.abertura) { if (i === 0 || i === 2) this.abertura.avanca(); }
      else if (BOTOES[i] && !this.pausado) this.fila.set(BOTOES[i], GUARDA);
    }
  }

  pausa(sim: boolean) {
    const f = this.mundo.f; if (this.abertura || this.intro || this.convite || f.estado === 'morto' || this.mundo.venceu || sim === this.pausado) return;
    if (!sim) this.guardaBolsa();
    if (sim) document.getElementById('lugar')!.hidden = true;
    this.pausado = sim; this.fila.clear(); this.mostraPlacar(); this.someDica();
  }
  // --- bolsa
  bolsa = new Bolsa({
    jornada: () => this.jornada, mundo: () => this.mundo, fase: () => this.fase, noFarolete: () => this.mundo instanceof Bairro && this.mundo.noDescanso,
    mudou: () => { this.mundo.amuletos = this.jornada.uso; this.mundo.veste(); this.salva(); }, fecha: () => this.pausa(false),
    viaja: f => this.comeca(f, false, true, f === this.fase ? this.tempo : this.jornada.ate[f] ?? 0), descansa: () => this.comeca(this.fase, false, true),
  });
  abreBolsa(aba?: Aba) {
    if (this.pausado || this.porteiro?.fechado || this.travessia) return; this.pausa(true); if (!this.pausado) return; // na história, na apresentação e depois da queda não abre
    this.placar.hidden = true; this.msg.hidden = true; this.input.keyboard!.disableGlobalCapture(); this.bolsa.abre(aba); this.professor.usou('bolsa');
  }
  guardaBolsa() { if (!this.bolsa.aberta) return; this.msg.hidden = false; this.bolsa.esconde(); this.input.keyboard!.enableGlobalCapture(); }
  /** O botão do placar: continua, tenta de novo ou vai para a próxima fase. */
  segue() {
    if (this.placar.hidden) return;
    if (this.convite) return;
    if (this.pausado) this.pausa(false);
    else if (this.mundo.venceu) this.comeca(proxima(this.jornada, this.fase));
    else this.comeca(this.fase, false, this.mundo instanceof Bairro && this.mundo.aceso);
  }
  mostraPlacar(titulo = '', texto = '', botao = '') {
    if (this.pausado) { titulo = 'Pausa'; texto = 'A chama espera.'; botao = 'Continuar'; }
    const [h, p, b] = this.placar.children; h.textContent = titulo; p.textContent = texto; b.firstChild!.textContent = botao + ' '; this.placar.hidden = !titulo;
    this.placar.classList.toggle('com-menu', this.pausado);
  }
  /** Lugares abertos e recordes na barra de baixo. */
  mostraJornada() {
    const j = this.jornada;
    document.querySelectorAll<HTMLButtonElement>('button[data-fase]').forEach(b => {
      const n = Number(b.dataset.fase) as Fase, r = j.recordes[n]; b.hidden = !this.aberta(n); b.setAttribute('aria-current', String(n === this.fase)); b.querySelector('small')!.textContent = r === undefined ? '' : relogio(r);
    });
    const n = ORDEM.filter(f => this.aberta(f)).length; document.getElementById('cont')!.textContent = n < ORDEM.length ? `${n} de ${ORDEM.length} lugares abertos` : '';
  }
  /** Espera a queda terminar antes de cobrir a tela. */
  acabou(dt: number) {
    const m = this.mundo, morto = m.f.estado === 'morto';
    if (!morto && !m.venceu) {
      if (!m.chefeCaiu) this.tempo += dt; if (m instanceof Bairro && m.aceso && !m.noFarolete) this.jornada.ate[this.fase] ??= this.tempo;
      if ((this.salvoHa += dt) > 3) this.salva(); return;
    }
    if (!this.fimHa) this.salva();
    if (m.venceu && !this.contou) {
      this.contou = true; const v = vence(this.jornada, this.fase, this.tempo); guarda(this.jornada, cofre()); this.mostraJornada();
      this.resumo = `Tempo ${relogio(this.tempo)}${v.recorde && !v.primeira ? ', novo recorde' : ''}.` + (v.amuleto ? ` Você achou: ${AMULETOS[v.amuleto].nome}, ${AMULETOS[v.amuleto].efeito}.` : '');
    }
    this.fimHa += dt; if (!this.placar.hidden || this.fimHa < (morto && !m.venceu ? 1.3 : this.fase === 6 ? 2 : m instanceof Bairro ? 0.9 : 1.2)) return;
    if (!m.venceu) this.mostraPlacar('Sua chama apagou', dicaMorte(this.fase, this.jornada.mochila) ?? 'O mar não tem pressa. Você também não precisa ter.', 'Reacender');
    else if (this.fase !== 6) this.atravessa();
    else if (!this.viuFinal) { this.viuFinal = true; this.intro = new Final(matchMedia('(prefers-reduced-motion: reduce)').matches); this.desde = performance.now(); } // o final, antes do placar
    else this.mostraPlacar('O porto amanheceu', this.resumo + ' Fim da jornada.', 'Voltar à rua');
  }
  resumo = '';

  // --- celular
  controles: Controles | null = null; porteiro: Porteiro | null = null; private avisoHa = 0;
  celular() {
    document.body.classList.add('toque');
    this.texto.querySelector('span')!.textContent = 'Toque para lutar';
    this.controles = new Controles(b => this.aperta(b));
    // na história e na apresentação dos chefes, qualquer ponto da tela avança
    document.getElementById('palco')!.addEventListener('pointerdown', e => { if ((e.target as HTMLElement).closest('button')) return; liga(); if (this.intro) this.tocaIntro(false); else if (this.travessia) this.travessia.pula(); else this.abertura?.avanca(); });
    document.addEventListener('visibilitychange', () => { dorme(document.hidden); if (document.hidden) this.pausa(true); });
  }
  /** Só depois do convite: assim o botão de tela cheia já começa a história na primeira visita. */
  poePorteiro() { this.porteiro = new Porteiro(() => { liga(); if (this.pausado) this.pausa(false); }, () => this.pausa(true)); }
  aperta(b: Botao) {
    liga(); if (this.abertura || this.intro || this.convite || this.pausado) return;
    if (b === 'bolsa') this.abreBolsa(); else if (b === 'pausa') this.pausa(true); else this.fila.set(b, GUARDA);
  }
  /** Atualiza os botões e o aviso. */
  noCelular(dt: number) {
    const c = this.controles; if (!c) return;
    const m = this.mundo, f = m.f, vivo = f.estado !== 'morto' && !m.venceu;
    c.mostra({
      arma: f.arma, item: m.mochila.usa, itens: m.mochila.cinto[m.mochila.usa], frascos: f.frascos, pouca: f.chama < 40,
      abrir: m.pertoDaReliquia || (m instanceof Bairro && m.premioPerto) ? 'pegar' : m.pertoDaArca ? 'abrir' : !(m instanceof Bairro) ? '' : m.trancado ? 'abrir' : m.sopro ? 'cobrir' : m.pertoDaPagina ? 'ler' : m.pertoDoFarolete ? 'acender' : m.noDescanso ? 'descansar' : '',
      lancar: m instanceof FimDoMundo && m.c.estado === 'agonia', jogando: vivo && !this.porteiro!.fechado && !this.abertura && !this.intro && !this.convite && !this.pausado,
    });
    this.avisoHa += dt; this.msg.classList.toggle('some', this.avisoHa > 6 || this.pausado || !vivo);
  }

  // --- introdução: toca sozinha só na primeira visita; o botão da tela inicial também libera o som
  intro: Prologo | Final | null = null; private viuFinal = false; travessia: Travessia | null = null; private destino: Fase = 1; private chegada: { t: number; x: number } | null = null; private caiuSoou = false; private morteSoou = false; private reliquiaSoou = false; convite = false; private desde = 0;
  historia = document.getElementById('historia')!;
  // --- tela de título: o jogo sempre abre nela, a não ser por um endereço direto (#sineira, para testar)
  menuTitulo = new MenuTitulo({ continua: () => this.continua(), novo: () => this.novoJogo(), opcoes: () => this.abreOpcoes() });
  painel = new PainelOpcoes();
  jogado = Number(cofre()?.getItem('mare-de-cinza-tempo')) || 0; // segundos de jogo, para o Continuar
  // --- dicas: cada ação se ensina quando faz falta; quem tem jogo salvo de antes já sabe tudo
  professor = new Professor(this.leDicas()); dicaVista: Licao | null = null; sabidas = this.professor.sabe.size; botoesVistos = '';
  leDicas(): Licao[] {
    try { const d = JSON.parse(cofre()?.getItem('mare-de-cinza-dicas') ?? 'null'); if (Array.isArray(d)) return d.filter((a): a is Licao => (TODAS as string[]).includes(a)); } catch { /* lê de novo abaixo */ }
    return this.salvo() ? TODAS : TOQUE ? ['andar'] : []; // no celular, o aviso do polegar já ensina a andar
  }
  situacao(): Situacao {
    const m = this.mundo, f = m.f, b = m instanceof Bairro ? m : null, perto = (x: number, d: number) => Math.abs(x - f.x) < d;
    const todos = [...m.redeiros, ...(b?.bichos ?? [])], vivos = todos.filter(q => q.estado !== 'morto');
    return {
      dormindo: vivos.some(q => q.estado === 'parado' && perto(q.x, 150)), acordado: vivos.some(q => q.estado !== 'parado' && perto(q.x, 140)) || m.moreiasVivas.length > 0,
      ponte: !!b?.travas.some(t => !t.aberta && t.arma === 'arpao' && perto(t.x, 110)), prepara: vivos.some(q => q.estado === 'prepara' && perto(q.x, 90)),
      abrir: m.pertoDaArca || m.pertoDaReliquia || !!b && (!!b.premioPerto || b.pertoDaPagina || b.pertoDoFarolete), derrubou: todos.some(q => q.estado === 'morto'),
      chamaBaixa: f.chama < FAROLEIRO.chama / 2 && f.frascos > 0, apanhou: f.estado === 'dor', pegou: m.mochila.novos.length > 0 || !!b?.pegando,
      casacos: (['rede', 'cracas'] as string[]).some(c => (m.mochila.tem as string[]).includes(c)),
    };
  }
  /** Tira o cartão da tela (pausa, título); ele volta sozinho quando o jogo segue. */
  someDica() { document.getElementById('dica')!.hidden = true; this.dicaVista = null; }
  /** Mostra o cartão da dica e libera os botões do celular; guarda o que foi aprendido. */
  ensina(dt: number) {
    const p = this.professor, vivo = this.mundo.f.estado !== 'morto' && !this.mundo.venceu;
    if (vivo) p.passo(this.situacao(), dt);
    const a = vivo ? p.atual : null;
    if (a !== this.dicaVista) {
      this.dicaVista = a; const el = document.getElementById('dica')!; el.hidden = !a;
      if (a) {
        const d = DICAS[a], ic: Partial<Record<Licao, Icone>> = { atacar: 'arpao', esquivar: 'esquiva', transformar: 'forma', querosene: 'frasco', trocarArma: 'trocar', usar: 'frasco', abrir: 'abrir', bolsa: 'bolsa' };
        el.querySelector('kbd')!.textContent = TOQUE ? '' : d.tecla; const img = el.querySelector('img')!; if (TOQUE && ic[a]) img.src = icone(ic[a]); else img.removeAttribute('src');
        el.querySelector('b')!.textContent = d.nome; el.querySelector('span')!.textContent = TOQUE && d.toque ? d.toque : d.texto;
        el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; // o cartão entra de novo a cada dica
      }
    }
    if (p.sabe.size !== this.sabidas) { this.sabidas = p.sabe.size; try { cofre()?.setItem('mare-de-cinza-dicas', JSON.stringify([...p.sabe])); } catch { /* sem espaço */ } }
    const c = this.controles; if (!c) return;
    const chave = [...p.sabe].join() + '|' + [...p.nasce].join(); if (chave === this.botoesVistos) return; this.botoesVistos = chave;
    c.libera(bt => p.sabe.has(bt as Licao), bt => p.nasce.has(bt as Licao));
  }
  convida() { if (!location.hash) this.abreTitulo(); }
  /** Tem o que continuar: já viu a história ou já venceu alguém. */
  salvo(): Salvo | null {
    const j = this.jornada; let viu = false; try { viu = !!cofre()?.getItem('mare-de-cinza-intro'); } catch { /* sem cofre */ }
    if (!viu && !Object.keys(j.recordes).length && !Object.keys(j.ate).length) return null;
    const s = Math.round(this.jogado), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return { onde: NOMES[ondeParou(j)], lugares: ORDEM.filter(f => this.aberta(f)).length, tempo: h ? `${h}h ${m}min` : `${m}min` };
  }
  /** O som do lugar: o fundo contínuo, os passos conforme o chão, o trovão depois do raio e um ruído solto de vez em quando. */
  private ar(dt: number) {
    const m = this.mundo, agora = performance.now() / 1000, antes = this.relogio || agora; this.relogio = agora;
    const id = m instanceof Bairro ? m.def.id : '';
    ambiente(m.f.estado === 'morto' || m.venceu ? '' : id);
    if (m instanceof Bairro && trovoou(m.def.id, antes, agora)) toca('trovao', 60 + Math.random() * 200);
    const f = m.f, chao = m instanceof Bairro ? PASSOS[m.def.id] : m instanceof Cisterna ? 'passoAgua' : m instanceof Salina ? 'passoSal' : m instanceof CemiterioDeNavios || m instanceof FimDoMundo ? 'passoLodo' : 'passoPedra';
    const cam = m instanceof Bairro ? m.cam : 0;
    if (f.andando && f.estado === 'livre') { if ((this.entrePassos -= dt) <= 0) { this.entrePassos = 0.3; toca(chao, f.x - cam); } } else this.entrePassos = 0.08;
    if (id && (this.avulso -= dt) <= 0) { this.avulso = 5 + Math.random() * 9; const s = AVULSOS[id]; if (s) toca(s, Math.random() * 320); }
  }
  private relogio = 0; private entrePassos = 0; private avulso = 4;
  abreTitulo() {
    ambiente('');
    this.convite = true; this.abertura = null; this.intro = null; this.travessia = null; this.placar.hidden = true; this.historia.hidden = true; this.msg.textContent = '';
    document.getElementById('lugar')!.hidden = true; calaTrilha(); this.someDica(); this.menuTitulo.abre(this.salvo());
  }
  voltaAoTitulo() { this.guardaBolsa(); this.salva(); this.pausado = false; this.mostraPlacar(); this.abreTitulo(); }
  continua() {
    this.menuTitulo.fecha(); const f = ondeParou(this.jornada); this.fase = f; const r = this.retoma();
    this.comeca(f, true, r, r ? this.jornada.ate[f] ?? 0 : 0);
  }
  novoJogo() {
    if (this.salvo()) { this.jornada = le(undefined); guarda(this.jornada, cofre()); this.jogado = 0; try { cofre()?.removeItem('mare-de-cinza-intro'); } catch { /* sem cofre */ } }
    this.professor = new Professor(TOQUE ? ['andar'] : []); this.sabidas = -1; this.botoesVistos = ''; // jogo novo: as dicas voltam
    this.menuTitulo.fecha(); this.conta();
  }
  abreOpcoes() {
    const titulo = this.menuTitulo.visivel; this.input.keyboard!.disableGlobalCapture(); // as setas mexem nas barras de volume
    this.painel.abre(() => { this.input.keyboard!.enableGlobalCapture(); if (titulo) (document.querySelector<HTMLElement>('#titulo nav button.sel'))?.focus(); });
  }
  conta() { this.comeca(1, false); document.getElementById('lugar')!.hidden = true; this.intro = new Prologo(matchMedia('(prefers-reduced-motion: reduce)').matches); this.desde = performance.now(); }
  acabaIntro() { if (this.intro instanceof Final) { this.intro = null; this.mostraHistoria(); return; } try { cofre()?.setItem('mare-de-cinza-intro', '1'); } catch { /* vai aparecer de novo, sem problema */ } this.comeca(1, false); }
  // --- travessia entre os lugares
  /** O lugar caiu: o faroleiro anda até a saída e segue para o próximo, sem cortar a tela. */
  atravessa() {
    const m = this.mundo, seguinte = ORDEM[ORDEM.indexOf(this.fase) + 1], destino = LIVRE && seguinte ? seguinte : proxima(this.jornada, this.fase), id = DISTRITO[destino];
    const alvo = m instanceof Bairro ? { x: m.def.porta, y: m.def.sala.y0 + 2 } : saidaDe(m)?.alvo ?? { x: m.f.x, y: m.f.y };
    const meio: Meio = id && !(m instanceof Bairro) ? { tipo: 'carta', de: REGIAO[this.fase], para: REGIAO[destino], paradas: this.paradas() } : { tipo: 'porta' };
    this.destino = destino; this.travessia = new Travessia({ sai: { mundo: m, alvo }, meio, frase: caminhoDepois(this.jornada, this.fase) });
    if (meio.tipo === 'carta') toca('arca');
  }
  private paradas() {
    const j = this.jornada; return ORDEM.filter(f => DISTRITO[f]).map(f => ({ visto: liberada(j, f), aceso: j.mochila.farois.includes(DISTRITO[f]!), chefe: j.recordes[ORDEM[ORDEM.indexOf(f) + 1]] !== undefined }));
  }
  atravessando(dt: number) {
    const v = this.travessia!; this.mostraHistoria(); v.passo(dt); v.r.sai.mundo.eventos.length = 0;
    if (v.etapa === 'meio' && v.r.meio.tipo === 'carta') trilha(0, 0); else calaTrilha();
    if (v.fim) return this.chega();
    v.desenha(this.tela.context, performance.now() / 1000, dt); this.tela.refresh();
    if (this.msg.textContent) this.msg.textContent = '';
  }
  /** Começa o lugar novo; num bairro, o faroleiro sai da outra ponta da passagem. */
  chega() {
    this.travessia = null; this.comeca(this.destino); this.mostraHistoria();
    const m = this.mundo, e = m instanceof Bairro ? ENTRADAS[m.def.id] : undefined;
    if (m instanceof Bairro && e) { m.f.x = e.chega; m.f.y = 104; m.cam = 0; this.chegada = { t: 0, x: e.chega + 70 }; }
  }
  private saiDaPassagem(): Entrada { const f = this.mundo.f, dx = this.chegada!.x - f.x, dy = 124 - f.y, d = Math.hypot(dx, dy); return d > 3 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 }; }

  /** Um toque passa o quadro; segurar pula tudo. */
  tocaIntro(repetido: boolean) {
    if (!this.intro) return;
    if (!repetido) { this.desde = performance.now(); this.intro.avanca(); if (this.intro.fim) this.acabaIntro(); } else if (performance.now() - this.desde > 800) this.acabaIntro();
  }
  mostraHistoria() {
    const i = this.intro, v = this.travessia, [h, p, b] = this.historia.children as unknown as HTMLElement[], titulo = !!i?.titulo;
    const texto = i ? i.texto : !v ? '' : v.etapa === 'anda' || v.etapa === 'entra' ? this.resumo : v.texto;
    if (this.historia.hidden !== !(i || v)) { this.historia.hidden = !(i || v); this.encaixa(); }
    if (texto) p.textContent = texto; p.classList.toggle('some', !texto); h.classList.toggle('some', !titulo); b.hidden = !i;
    b.textContent = i instanceof Final ? 'Pular' : 'Pular introdução';
    const rolo = this.historia.querySelector<HTMLElement>('.rolo')!, r = i instanceof Final ? i.rolagem : -1; rolo.hidden = r < 0; // os créditos sobem
    if (r >= 0) { const d = rolo.firstElementChild as HTMLElement; d.style.transform = `translateY(${(1 - r) * rolo.clientHeight - r * d.offsetHeight}px)`; } // entra por baixo, sai por cima
  }
  narra(dt: number) {
    const i = this.intro; this.mostraHistoria(); if (!i) return false;
    trilha(i instanceof Final ? (i.cena === CREDITOS ? 11 : i.cena === EXTRA ? 12 : 0) : 0, 0); for (const s of i.passo(dt)) toca(s);
    if (i.fim) { this.acabaIntro(); this.mostraHistoria(); return false; }
    this.cena(g => i.desenha(g, performance.now() / 1000, dt)); this.tela.refresh(); if (this.msg.textContent) this.msg.textContent = '';
    return true;
  }

  /** Deixa o texto da apresentação na mesma escala e posição da tela do jogo. */
  encaixa() {
    // celular comprido: a imagem alarga para ocupar a tela, em vez de deixar faixa preta dos lados
    if (TOQUE && ajustaVista(innerWidth / innerHeight)) { this.tela.setSize(vista.w, 180); this.scale.setGameSize(vista.w, 180); return; } // o resize chama de novo
    const r = this.game.canvas.getBoundingClientRect(), u = r.height / 180, c = { left: r.left + vista.m * u, top: r.top, width: 320 * u }; // a cena de 320 no meio
    const p = this.texto.parentElement!.getBoundingClientRect(), s = this.texto.style;
    for (const [n, v] of [['--u', c.width / 320], ['--x', c.left - p.left], ['--y', c.top - p.top]] as const) this.historia.style.setProperty(n, v + 'px');
    s.setProperty('--u', c.width / 320 + 'px'); s.setProperty('--x', c.left - p.left + 'px'); s.setProperty('--y', c.top - p.top + 'px');
    for (const [n, v] of [['--u', c.width / 320], ['--x', c.left], ['--y', c.top]] as const) document.body.style.setProperty(n, v + 'px');
    this.texto.classList.toggle('estreita', !TOQUE && c.width < 720);
  }
  /** Cenas de história são 16:9: ficam no meio, com as margens da tela larga no escuro. */
  cena(f: (g: CanvasRenderingContext2D) => void, margensPretas = false) {
    const g = this.tela.context; g.setTransform(1, 0, 0, 1, 0, 0);
    if (vista.m) { g.fillStyle = '#000'; g.fillRect(0, 0, vista.w, 180); g.setTransform(1, 0, 0, 1, vista.m, 0); }
    f(g); g.setTransform(1, 0, 0, 1, 0, 0);
    // quem desenha o jogo por baixo (a abertura) suja as margens com a cena larga: elas voltam ao preto
    if (margensPretas && vista.m) { g.fillStyle = '#000'; g.fillRect(0, 0, vista.m, 180); g.fillRect(vista.w - vista.m, 0, vista.m, 180); }
  }
  /** Devolve true enquanto a apresentação ocupa a tela. */
  apresenta(dt: number) {
    const a = this.abertura, visivel = !!a?.mostraTexto;
    if (a && this.texto.dataset.fase !== String(a.fase)) {
      this.texto.dataset.fase = String(a.fase);
      this.texto.querySelector('strong')!.textContent = a.chefe.titulo; this.texto.querySelector('p')!.textContent = a.chefe.texto;
    }
    if (this.texto.hidden === visivel) { this.texto.hidden = !visivel; this.encaixa(); }
    if (!a) return false;
    trilha(this.fase, a.t > a.revela ? 0 : -1); for (const s of a.passo(dt)) toca(s);
    if (a.fim) { this.abertura = null; return false; }
    this.cena(g => a.desenha(g), true); this.tela.refresh();
    if (this.msg.textContent) this.msg.textContent = '';
    return true;
  }

  update(_t: number, ms: number) {
    const dt = Math.min(0.1, ms / 1000);
    this.noCelular(dt); if (this.porteiro?.fechado) return;
    this.controle();
    if (this.apresenta(dt)) return;
    if (this.narra(dt)) return;
    if (this.travessia) return this.atravessando(dt);
    if (this.convite) { if (!this.painel.aberto) trilha(0, 0); desenhaTitulo(this.tela.context, performance.now() / 1000); this.tela.refresh(); return; }
    if (this.pausado) return;
    const pv = (this.mundo as { pavor?: Pavor }).pavor;
    this.jogado += dt; this.resto += dt;
    if (pv?.congelado) this.resto = 0; // o grito da virada congela a luta
    while (this.resto >= PASSO) {
      this.resto -= PASSO;
      const f = this.mundo.f, { estado, arma, casaco } = f, w = this.mundo;
      if (this.fila.has('abrir') && w instanceof Bairro && estado === 'livre' && w.noDescanso && !w.ponto && !w.sopro && !w.pertoDaPagina) { this.fila.delete('abrir'); this.abreBolsa('farolete'); this.resto = 0; return; }
      const ent = this.chegada ? this.saiDaPassagem() : this.entrada(); this.mundo.passo(ent, PASSO);
      if (!this.chegada && (ent.x || ent.y)) { this.professor.usou('andar'); if (ent.devagar) this.professor.usou('leve'); }
      for (const a of this.fila.keys()) this.professor.usou(a === 'trocarItem' ? 'usar' : a); // apertar já conta como aprendido
      // consome só o que foi aceito: dois botões no mesmo quadro não se anulam
      const aceita = f.arma !== arma ? 'trocarArma' : f.casaco !== casaco ? 'casaco' : f.estado !== estado ? ACEITA[f.estado] : undefined;
      if (aceita) this.fila.delete(aceita);
      if (estado === 'livre') for (const a of ['usar', 'trocarItem', 'abrir'] as const) this.fila.delete(a); // valem uma vez só
      for (const [a, t] of this.fila) t <= PASSO ? this.fila.delete(a) : this.fila.set(a, t - PASSO);
    }
    this.acabou(dt); this.ensina(dt);
    if (this.chegada && (this.chegada.t += dt) > 1.3) this.chegada = null;
    const m = this.mundo, vivo = m.f.estado !== 'morto' && !m.venceu;
    const tensao = m instanceof Bairro ? Number(m.emLuta) : m instanceof FimDoMundo ? m.fase - 1 : Number(!!(m as Arena).fase2);
    if (vivo && !m.chefeCaiu) trilha(this.fase, tensao);
    if (m.chefeCaiu !== this.caiuSoou) { this.caiuSoou = m.chefeCaiu; if (m.chefeCaiu) { calaTrilha(); toca('vitoria'); } } // a música para e o acorde da vitória soa
    if ((m.f.estado === 'morto') !== this.morteSoou) { this.morteSoou = m.f.estado === 'morto'; if (this.morteSoou) { calaTrilha(); toca('derrota'); } }
    const chefe = chefeDe(m), mp = m as { pavor?: Pavor }; if (chefe && !mp.pavor) mp.pavor = new Pavor(); // o medo nasce com cada luta e some com ela
    if (chefe && vivo && !m.chefeCaiu) { for (const s of mp.pavor!.passo(dt, perigo(m))) s === 'grito' ? gritoDoChefe(chefe) : s === 'apagao' ? somDoApagao() : toca('coracao'); }
    else if (vivo && m.f.chama < 30 && (this.coracao -= dt) <= 0) { this.coracao = 0.95; toca('coracao'); }
    const evs = this.mundo.eventos.splice(0);
    const cam = m instanceof Bairro ? m.cam : 0, arma = m.f.arma;
    for (const e of evs) { toca(e.som, e.x - cam, arma); if (e.som === 'acerto' && arma === 'ancora') toca('pesado', e.x - cam); }
    if (evs.some(e => e.som === 'achado') && m.pegou && !this.reliquiaSoou) { this.reliquiaSoou = true; toca('reliquia'); }
    efeitos(evs); this.ar(dt);
    if (TOQUE && opcoes.vibra) { if (evs.some(e => e.som === 'dor')) navigator.vibrate?.(45); else if (evs.some(e => e.som === 'acerto')) navigator.vibrate?.(12); } // o golpe chega na mão
    // aparelho lento desenha um quadro sim, um não; a luta continua no mesmo passo
    this.semDesenho += dt; this.pula = !this.pula && this.custo > 12;
    if (!this.pula) {
      const antes = performance.now(), c = this.chegada;
      desenha(this.tela.context, this.mundo, antes / 1000, this.semDesenho, c ? { oculto: Math.max(0, 1 - c.t / 0.9) } : {});
      if (c && c.t < 0.7) { const g = this.tela.context; g.fillStyle = `rgba(0,0,0,${1 - c.t / 0.7})`; g.fillRect(0, 0, vista.w, 180); }
      this.tela.refresh();
      this.custo += (performance.now() - antes - this.custo) * 0.05; this.semDesenho = 0;
    }
    const aviso = TOQUE ? paraToque(this.mundo.msg) : this.mundo.msg;
    if (this.msg.textContent !== aviso) { this.msg.textContent = aviso; this.avisoHa = 0; }
  }
}

mantemAcesa(); // no celular a tela não apaga no meio da luta
soTeclas(); // o mouse não joga: teclado no computador, toque no celular
const jogo = new Phaser.Game({
  type: Phaser.AUTO, parent: 'jogo', width: 320, height: 180, pixelArt: true, backgroundColor: '#0a1a22',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: Rua,
});
if (import.meta.env.DEV) Object.assign(window, { jogo });
