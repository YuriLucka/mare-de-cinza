// Um bairro: rua larga com câmera que segue, farolete no meio, arca, página do diário e a porta do chefe no fim.
import { CONTRA, CHEFE_DE } from './preparo';
import { Mundo, limita, type Alvo, type Entrada } from './mundo';
import { RUA as C, FAROLEIRO, REDEIRO } from './regras';
import { AMULETOS, type Amuleto } from './amuletos';
import { MATERIAIS, PECAS, type Material, type Consumivel, type Item, type Mochila, type Peca } from './itens';
import { ALTURA, BAIRROS, achouEsconde, idEsconde, BICHOS, CASCO, DEIXA, MARCAS, MATERIA, MINI, MORTE_MINI, PESADO, ehMini, submersa, type Bairro0, type Trava, type Esconderijo, type NomeBairro, type Tipo } from './bairros';

export type EstadoB = 'parado' | 'persegue' | 'prepara' | 'golpe' | 'volta' | 'presa' | 'atordoado' | 'morto';
export interface Bicho extends Alvo {
  tipo: Tipo; estado: EstadoB; t: number; espera: number; acertou: boolean; puxado: number; dirPuxao: number;
  dx: number; dy: number; n: number; alto: number; volteio: number; guarda: boolean; deixa: boolean; /** leva a chave do cofre */ chave: boolean;
}
export interface Marca { tipo: keyof typeof MARCAS; x: number; y: number; t: number; caiu: boolean; de: { x: number; y: number } }
/** Um prêmio no chão. de: id da trava que o deixou (vazio quando veio de esconderijo). */
export interface Premio { x: number; y: number; item: Item | Material; qtd: number; de: string }
/** Segundos da peça subindo sobre a cabeça, e do ícone no painel. */
export const PEGA = 1.2, AVISO = 2.6;
export interface Ponto { tipo: Esconderijo; x: number; y: number; item: Item | Material; aberta: boolean; nova?: boolean }
export const nomeDe = (i: Item | Material) => Object.hasOwn(PECAS, i) ? PECAS[i as Peca] : Object.hasOwn(MATERIAIS, i) ? MATERIAIS[i as Material] : AMULETOS[i as Amuleto];
/** A chama abaixo disso deixa ver os nichos. */
export const NICHO = 45;
export const SOBRA = 0.4; // tempo em que a marca ainda aparece depois de cair

export class Bairro extends Mundo {
  /** Prêmios no chão, à espera do E; pegando: o que sobe sobre a cabeça; aviso: o ícone que desce no painel. */
  premios: Premio[] = []; pegando: { item: string; t: number } | null = null; aviso: { item: string; qtd: number; t: number } | null = null;
  cam = 0; aceso = false; entrou = false; bichos: Bicho[]; marcas: Marca[] = []; lida = false; pontos: Ponto[]; temChave = false; travas: (Trava & { aberta: boolean })[];
  readonly def: Bairro0;
  protected lugar = -1; private avisou = false; private soprou = false; private leve = false; private sabeCasco = false; private seqTrava = -1; private avisadas = new Set<string>();

  /** noFarolete: recomeça do ponto de retorno, com o começo já vazio. */
  constructor(id: NomeBairro, readonly noFarolete = false) {
    super();
    const D = this.def = BAIRROS[id];
    this.redeiros = []; this.arca = { x: -999, y: 106, aberta: true }; // aqui valem os esconderijos, não a arca única
    this.travas = D.travas.map(t => ({ ...t, aberta: false }));
    this.pontos = D.esconde.map(([tipo, x, item]) => ({ tipo, x, y: 106, item, aberta: false }));
    this.bichos = D.bichos.filter(([, x]) => !noFarolete || x > D.farolete.x).map(([tipo, x, y], i) => this.novo(tipo, x, y, i));
    const dono = this.bichos.findIndex(q => q.x > D.farolete.x + 60); if (dono >= 0) this.bichos[dono].chave = true;
    if (noFarolete) { this.aceso = true; this.f.x = D.farolete.x - 24; this.f.y = 128; this.f.frascos = 3; }
    this.cam = this.alvoCam(); this.msg = noFarolete ? 'O farolete guardou a sua chama.' : D.comeco;
    this.lugar = this.qualLugar();
  }
  novo(tipo: Tipo, x: number, y: number, i = 0): Bicho {
    const S = BICHOS[tipo];
    return { tipo, x, y, lado: -1, estado: 'parado', t: 0, vida: S.vida, impacto: 0, flash: 0, raio: S.raio, espera: 0.4 + (i % 3) * 0.5, acertou: false, puxado: 0, dirPuxao: 0, dx: 0, dy: 0, n: 0, alto: tipo === 'ave' ? ALTURA : 0, volteio: i * 2.1, guarda: x > this.def.adro, deixa: i % 2 === 1, chave: false };
  }

  equipa(amuletos: readonly Amuleto[], m: Mochila) {
    super.equipa(amuletos, m);
    this.def.esconde.forEach((e, i) => { if (achouEsconde(this.def.id, e, m)) this.pontos[i].aberta = true; });
    if (m.paginas.includes(this.def.id)) this.lida = true;
    for (const t of this.travas) if (m.travas.includes(t.id)) t.aberta = true;
    this.premios = this.travas.filter(t => t.aberta && t.premio !== 'atalho' && !m.pegou.includes(t.id)).map(t => this.premioDa(t));
    const volta = this.travas.filter(t => t.aberta && t.premio === 'atalho' && t.x > this.def.farolete.x).pop();
    if (this.noFarolete && volta) { // volta pelo farolete que a matraca destravou: o caminho até ele já ficou para trás
      this.f.x = volta.x - 24; this.cam = this.alvoCam();
      this.bichos = this.bichos.filter(q => q.x > this.f.x + 80 || q.chave); this.redeiros = this.redeiros.filter(r => r.x > this.f.x + 80);
    }
  }
  /** Nicho só se vê com a chama baixa ou com a lanterna coberta. */
  visivel(p: Ponto) { return p.tipo !== 'nicho' || p.aberta || this.f.chama < NICHO || this.coberta; }
  /** Nicho ainda escondido ao alcance: a parede sopra, e dá para cobrir a lanterna aqui. */
  get sopro() { const f = this.f; return this.pontos.find(p => !this.visivel(p) && Math.hypot(f.x - p.x, f.y - p.y - 8) < 32); }
  get ponto() { const f = this.f; return this.pontos.find(p => !p.aberta && this.visivel(p) && Math.hypot(f.x - p.x, f.y - p.y - 8) < 32); }
  get pertoDaArca() { const p = this.ponto; return !this.premioPerto && !!p && (p.tipo !== 'cofre' || this.temChave); }
  get premioPerto() { const f = this.f; return this.premios.find(p => Math.hypot(f.x - p.x, f.y - p.y - 8) < 26); }
  /** O prêmio cai na boca da passagem. */
  private premioDa(t: Trava): Premio { return { x: t.x + 6, y: t.y + 10, item: t.premio as Item | Material, qtd: t.premio in MATERIAIS ? 3 : 1, de: t.id }; }
  /** Põe na bolsa o que estava no chão, e marca como novo. */
  private pega(p: Premio) {
    const m = this.mochila; this.premios = this.premios.filter(q => q !== p);
    if (p.item in MATERIAIS) { m.mat[p.item as Material] += p.qtd; this.msg = `Você pegou: ${MATERIAIS[p.item as Material].nome}, três peças.`; }
    else { const i = p.item as Item; if (!m.tem.includes(i)) m.tem.push(i); this.msg = `Você pegou: ${nomeDe(i).nome}. Está na sua bolsa.`; }
    if (p.de && !m.pegou.includes(p.de)) m.pegou.push(p.de); if (!m.novos.includes(p.item)) m.novos.push(p.item);
    this.pegando = { item: p.item, t: 0 }; this.aviso = { item: p.item, qtd: p.qtd, t: 0 }; this.som('achado');
  }
  get trancado() { const p = this.ponto; return !!p && p.tipo === 'cofre' && !this.temChave; }
  protected acha() {
    const p = this.ponto; if (!p) return; const N = nomeDe(p.item);
    p.aberta = p.nova = true; this.premios.push({ x: p.x, y: p.y + 10, item: p.item, qtd: p.item in MATERIAIS ? 3 : 1, de: idEsconde(this.def.id, [p.tipo, p.x, p.item]) }); // a peça sai e fica na frente
    this.msg = `Lá dentro: ${N.nome}. Pegue com E.`; this.som('arca');
    if (p.tipo === 'emPe') { const q = this.novo('afogado', p.x + 34, p.y + 14, 1); q.estado = 'prepara'; this.bichos.push(q); this.som('agua', q.x, q.y); this.msg = `Você tirou dele: ${N.nome}. Ele reagiu.`; }
  }
  /** Um golpe encostado numa trava: a arma certa abre, a errada só lembra o que falta. */
  private golpeiaTrava() {
    const f = this.f, g = f.golpe; if (f.estado !== 'ataque' || !g || f.seq === this.seqTrava || f.t < g.prepara) return;
    // a trava conta como um alvo de meia largura 20: precisa estar à frente e ao alcance do golpe;
    // a corrente só alcança onde a ponta já chegou
    const corrente = f.arma === 'arpao' && f.forma === 1, alcance = corrente ? f.corrente + 18 : g.alcance, R = 20;
    const t = this.travas.find(q => {
      if (q.aberta || Math.abs(q.y + 8 - f.y) > 22) return false;
      const d = (q.x - f.x) * f.lado; return g.roda ? Math.hypot(d, (q.y + 8 - f.y) * 1.6) - R < alcance : d > -6 && d - R < alcance; // de costas, nunca
    }); if (!t) return;
    this.seqTrava = f.seq;
    if (corrente && t.arma === 'arpao') f.acertou = true; // a corrente fisgou a ponte: volta puxando
    if (f.arma !== t.arma || (t.arma === 'arpao' && f.forma !== 1)) { this.msg = t.pista; this.som('ouviu'); return; }
    t.aberta = true; const m = this.mochila; if (!m.travas.includes(t.id)) m.travas.push(t.id);
    if (t.premio === 'atalho') { this.msg = 'O farolete acendeu. Daqui em diante, você volta por ele.'; this.som('achado'); return; }
    this.premios.push(this.premioDa(t)); this.msg = 'A passagem abriu. Tem alguma coisa brilhando ali.'; this.som('arca');
  }
  protected get sala() { return this.def.sala; }
  get largura() { return this.def.largura; }
  private qualLugar() { let i = 0; this.def.lugares.forEach(([x], k) => { if (this.f.x >= x) i = k; }); return i; }
  private alvoCam() { return limita(this.f.x - 160 + this.f.lado * C.adiante, 0, this.largura - 320); }
  get bichosVivos() { return this.bichos.filter(q => q.estado !== 'morto'); }
  /** A porta só abre com o adro vazio. */
  get portaAberta() { return !this.redeiros.some(r => r.estado !== 'morto' && r.x > this.def.adro) && !this.bichos.some(q => q.guarda && q.estado !== 'morto'); }
  get pertoDoFarolete() { return !this.aceso && Math.hypot(this.f.x - this.def.farolete.x, this.f.y - this.def.farolete.y) < 34; }
  /** Farolete já aceso: dá para descansar, melhorar e viajar. */
  get noDescanso() { return this.aceso && !this.emLuta && Math.hypot(this.f.x - this.def.farolete.x, this.f.y - this.def.farolete.y) < 34; }
  get pertoDaPagina() { return !this.lida && Math.hypot(this.f.x - this.def.pagina.x, this.f.y - this.def.pagina.y - 4) < 24; }
  get emLuta() { return this.moreiasVivas.length > 0 || this.vivos.some(r => r.estado !== 'parado') || this.bichosVivos.some(q => q.estado !== 'parado'); }
  protected get alvos(): Alvo[] {
    return [...super.alvos, ...this.bichosVivos.filter(q => q.estado !== 'presa' && q.alto < 22 && !(submersa(q.tipo) && q.estado === 'parado'))];
  }

  passo(e: Entrada, dt: number) {
    if (this.entrou) return;
    const gelado = this.congela > 0, f = this.f, D = this.def;
    this.leve = !!e.devagar;
    super.passo(e, dt);
    this.cam += (this.alvoCam() - this.cam) * (1 - Math.exp(-C.suave * dt));
    if (!gelado) { for (const q of this.bichos) this.bicho(q, dt); this.caem(dt); }
    if (f.estado === 'morto') return;
    if (this.pegando && (this.pegando.t += dt) > PEGA) this.pegando = null;
    if (this.aviso && (this.aviso.t += dt) > AVISO) this.aviso = null;
    const pr = this.premioPerto;
    if (e.abrir && f.estado === 'livre') {
      if (pr) this.pega(pr);
      else if (this.pertoDoFarolete) {
        this.aceso = true; f.chama = FAROLEIRO.chama; f.recuperavel = 0; f.frascos = Math.max(f.frascos, 2 + this.mochila.nivel.cinto); if (!this.mochila.farois.includes(D.id)) this.mochila.farois.push(D.id);
        this.msg = 'Farolete aceso. Se a sua chama apagar, você volta daqui.'; this.som('querosene', D.farolete.x, D.farolete.y); this.som('achado');
      } else if (this.trancado) { this.msg = 'Cofre de capitão. A chave está com alguém deste bairro.'; this.som('ouviu'); }
      else if (this.sopro) { this.coberta = true; this.msg = 'Você cobriu a lanterna. No escuro, o nicho apareceu.'; this.som('ouviu'); }
      else if (this.pertoDaPagina) { this.lida = true; this.mochila.paginas.push(D.id); this.msg = D.pagina.texto; this.som('achado'); }
    }
    this.golpeiaTrava();
    const tv = this.travas.find(q => !q.aberta && !this.avisadas.has(q.id) && Math.abs(f.x - q.x) < 40); if (tv) { this.avisadas.add(tv.id); this.msg = tv.pista; }
    const l = this.qualLugar(); if (l > this.lugar) { this.lugar = l; this.msg = D.lugares[l][1]; }
    const nicho = this.pontos.find(p => p.tipo === 'nicho' && !p.aberta), longe = nicho ? Math.abs(f.x - nicho.x) : Infinity;
    if (this.coberta && (longe > 56 || f.estado === 'dor')) { this.coberta = false; this.som('querosene'); } // afastar-se ou apanhar descobre a luz
    this.encontros();
    if (longe > 130) this.soprou = false;
    else if (!this.soprou && longe < 60 && !this.emLuta && !this.visivel(nicho!)) { this.soprou = true; this.msg = 'A parede sopra frio. Há algo aqui que só aparece no escuro: cubra a lanterna.'; this.som('vento', nicho!.x, nicho!.y); }
    const naPorta = Math.abs(f.x - D.porta) < 17 && f.y < D.sala.y0 + 5;
    if (!naPorta) this.avisou = false;
    else if (this.portaAberta) { this.entrou = true; this.venceu = true; this.msg = `${D.abriu} ${CONTRA[CHEFE_DE[D.id]].pista}`; this.som('arca'); }
    else if (!this.avisou) { this.avisou = true; this.msg = D.fechada; this.som('ouviu'); }
  }
  protected ondas() { /* aqui os encontros dependem do lugar, não de ondas */ }
  protected encontros() { /* surpresas de cada bairro */ }
  protected acorda() {
    for (const r of this.redeiros) if (r.estado === 'parado' && Math.abs(r.x - this.f.x) < 290) r.estado = 'persegue';
    for (const q of this.bichos) if (q.estado === 'parado' && Math.abs(q.x - this.f.x) < 170) { q.estado = 'persegue'; q.t = 0; }
  }

  // --- inimigos
  private vai(q: Bicho, s: EstadoB) { q.estado = s; q.t = 0; }
  /** Nem todos atacam ao mesmo tempo. */
  private vez(q: Bicho) {
    const ativos = this.bichos.filter(o => o !== q && (o.estado === 'prepara' || o.estado === 'golpe'));
    return ativos.length < 2 && !ativos.some(o => o.tipo === q.tipo && BICHOS[o.tipo].modo !== 'perto');
  }
  private bicho(q: Bicho, dt: number) {
    const f = this.f, S = BICHOS[q.tipo], dx = f.x - q.x, dy = f.y - q.y, d = Math.hypot(dx, dy) || 1;
    q.t += dt; q.flash -= dt; q.espera -= dt; q.impacto = Math.max(0, q.impacto - 7 * dt);
    if (q.estado === 'morto') { if (ehMini(q.tipo) && !q.acertou && q.t >= MORTE_MINI) this.deixaPeca(q); return; }
    if (f.estado === 'morto') { if (q.estado === 'presa') this.vai(q, 'volta'); return; }
    if (q.puxado > 0) { q.puxado -= dt; if (Math.abs(dx) > 24) q.x += q.dirPuxao * 230 * dt; }
    switch (q.estado) {
      case 'parado': {
        // o afogado só sente passo pesado na água; a guarda da porta não espera ser achada pelas costas
        const sente = submersa(q.tipo) ? d < 20 + (q.tipo === 'enguia' ? 20 : 0) || (d < S.visao && ((f.andando && !this.leve) || f.estado === 'ataque' || f.estado === 'esquiva')) : d < S.visao * this.ef.visto;
        if (!sente) break;
        q.lado = dx > 0 ? 1 : -1;
        if (submersa(q.tipo)) { this.som('agua', q.x, q.y); q.acertou = false; this.vai(q, 'prepara'); } else { this.som('aviso', q.x, q.y); this.vai(q, 'persegue'); }
        if (ehMini(q.tipo)) { this.msg = `${MINI[q.tipo].nome} barra o caminho.`; this.som('rugido', q.x, q.y); }
        break;
      }
      case 'persegue': this.caca(q, dx, dy, d, dt); break;
      case 'prepara':
        if (q.t < S.prepara) break;
        q.dx = dx / d; q.dy = dy / d; q.acertou = false; if (S.modo !== 'perto') q.lado = dx > 0 ? 1 : -1;
        this.vai(q, 'golpe'); if (S.modo === 'investe') this.som('mordida', q.x, q.y); else if (S.modo === 'voa') this.som('vento', q.x, q.y);
        break;
      case 'golpe': this.golpeia(q, dx, dy, dt); break;
      case 'volta': if (q.t >= S.volta) { q.espera = S.espera; q.n = 0; this.vai(q, 'persegue'); } break;
      case 'presa':
        q.x = f.x; q.y = f.y + 1; f.chama = Math.max(1, f.chama - S.dano * dt);
        if (f.estado === 'esquiva') { q.x -= f.dx * 16; this.vai(q, 'volta'); } // a esquiva arranca a sanguessuga
        break;
      case 'atordoado': if (q.t >= REDEIRO.atordoado) this.vai(q, 'persegue');
    }
    if (q.tipo === 'ave') { const alvo = q.estado === 'persegue' || q.estado === 'prepara' || q.estado === 'parado' ? ALTURA : q.estado === 'golpe' ? (q.t < S.ativo * 0.45 ? ALTURA * (1 - q.t / (S.ativo * 0.45)) : 4) : 3; q.alto += limita(alvo - q.alto, -160 * dt, 70 * dt); }
    this.prende(q);
  }

  private caca(q: Bicho, dx: number, dy: number, d: number, dt: number) {
    const S = BICHOS[q.tipo], f = this.f, longe = Math.abs(dx), pronto = q.espera <= 0 && this.vez(q);
    const anda = (tx: number, ty: number, v = S.passo) => { const x = tx - q.x, y = ty - q.y, n = Math.hypot(x, y); if (n > 2) { const k = Math.min(v, n * 5) * dt; q.x += x / n * k; q.y += y / n * k * 0.85; } };
    const prepara = () => { this.som('aviso', q.x, q.y); this.vai(q, 'prepara'); };
    if (this.chamariz && q.alto < 10) { q.lado = this.chamariz.x > q.x ? 1 : -1; return anda(this.chamariz.x - q.lado * 12, this.chamariz.y); } // o sino de mão chama mais alto que você
    q.lado = dx > 0 ? 1 : -1;
    if (S.modo === 'perto') {
      if (longe < S.alcance - 5 && Math.abs(dy) < 11) { if (pronto) prepara(); return; }
      anda(f.x - q.lado * 20, f.y);
      if (submersa(q.tipo) && d > (q.tipo === 'enguia' ? 70 : 230)) { this.vai(q, 'parado'); this.som('agua', q.x, q.y); } // volta para a água
    } else if (S.modo === 'investe') {
      if (pronto && longe < S.alcance && Math.abs(dy) < 10) return prepara();
      const quer = pronto ? S.alcance * 0.55 : S.alcance * 0.85; // recua devagar: dá para alcançar quem está esperando a vez
      anda(f.x - q.lado * quer, pronto ? f.y : f.y + Math.sin(this.tempoDe(q)) * 22, longe < quer ? S.passo * 0.4 : S.passo);
    } else if (S.modo === 'longe') {
      if (pronto && d < S.alcance + 45) return prepara();
      if (d < S.alcance - 30) anda(q.x - q.lado * 40, q.y - Math.sign(dy || 1) * 12); else if (d > S.alcance + 25) anda(f.x, f.y);
    } else { // voa em volta, depois se alinha
      q.volteio += dt * 1.1;
      if (pronto && longe > 45 && longe < S.alcance && Math.abs(dy) < 9) return prepara();
      anda(pronto ? f.x - q.lado * 75 : f.x + Math.cos(q.volteio) * 90, pronto ? f.y : f.y + Math.sin(q.volteio) * 26);
    }
  }
  private tempoDe(q: Bicho) { return q.volteio + q.t * 1.6; }

  private golpeia(q: Bicho, dx: number, dy: number, dt: number) {
    const S = BICHOS[q.tipo], f = this.f;
    if (S.modo === 'perto') {
      const frente = dx * q.lado;
      if (!q.acertou && !(ehMini(q.tipo) && q.t < PESADO) && frente > -8 && frente < S.alcance && Math.abs(dy) < 14 && !this.invencivel) { q.acertou = true; this.apanha(S.dano, q.lado); this.espeta(q); }
    } else if (q.tipo === 'lampadeiro') {
      if (!q.acertou) { q.acertou = true; this.marca('fogo', f.x, f.y, { x: q.x + q.lado * 18, y: q.y - 38 }); this.som('lente', q.x, q.y); }
    } else if (q.tipo === 'calafate') { // o balde de piche cai onde você estava
      if (!q.acertou) { q.acertou = true; this.marca('piche', f.x, f.y, { x: q.x + q.lado * 10, y: q.y - 20 }); this.som('jato', q.x, q.y); }
    } else if (q.tipo === 'arpoador' || q.tipo === 'espantalho') { // acertam em linha reta; o arpão ainda puxa
      const frente = dx * q.lado;
      if (!q.acertou) { q.acertou = true; q.n = 0; this.som(q.tipo === 'arpoador' ? 'corrente' : 'vento', q.x, q.y); if (frente > 0 && frente < S.alcance && Math.abs(dy) < 12 && !this.invencivel) { q.n = 1; this.apanha(S.dano, q.lado); } }
      if (q.n === 1 && q.tipo === 'arpoador' && frente > 26) f.x -= q.lado * Math.min(frente - 26, 240 * dt);
    } else if (q.tipo === 'devoto') { // três chamados, cada um onde você estiver na hora
      if (q.n < 3 && q.t >= q.n * 0.4) { q.n++; this.marca('tentaculo', f.x, f.y, q); this.som('ouviu', f.x, f.y); }
    } else {
      q.x += q.dx * S.vel * dt; q.y += q.dy * S.vel * dt;
      if (!q.acertou && !this.invencivel && q.alto < 18 && Math.abs(f.x - q.x) < 12 + q.raio && Math.abs(f.y - q.y) < 11) {
        q.acertou = true;
        if (q.tipo === 'sanguessuga') { this.som('mordida', q.x, q.y); this.msg = 'Uma sanguessuga grudou em você. A esquiva a arranca.'; return this.vai(q, 'presa'); }
        this.apanha(S.dano, q.lado); this.espeta(q);
      }
    }
    if (this.morreu(q) || q.t < S.ativo) return;
    if (q.tipo === 'cria' && q.n < 1 && !q.acertou) { q.n++; q.lado = dx > 0 ? 1 : -1; this.vai(q, 'prepara'); q.t = S.prepara * 0.45; return; } // emenda um segundo bote
    this.vai(q, 'volta');
  }

  private morreu(q: Bicho) { return (q.estado as EstadoB) === 'morto'; }
  marca(tipo: Marca['tipo'], x: number, y: number, de: { x: number; y: number }) { this.marcas.push({ tipo, x, y, t: 0, caiu: false, de: { x: de.x, y: de.y } }); }
  private caem(dt: number) {
    for (const m of this.marcas) {
      const M = MARCAS[m.tipo]; m.t += dt;
      if (m.caiu || m.t < M.cai) continue;
      m.caiu = true; this.som(m.tipo === 'fogo' ? 'clarao' : m.tipo === 'sal' ? 'cristal' : 'estaca', m.x, m.y); this.tremor = Math.max(this.tremor, 2);
      if (!this.invencivel && Math.hypot(this.f.x - m.x, (this.f.y - m.y) * 1.8) < M.raio) this.apanha(M.dano, this.f.x > m.x ? 1 : -1);
    }
    this.marcas = this.marcas.filter(m => m.t < MARCAS[m.tipo].cai + SOBRA);
  }

  protected fere(r: Alvo, dano: number, impacto: number, revide = 1) {
    const q = r as Bicho;
    if (q.tipo === 'caranguejo' && Math.sign(q.x - this.f.x) !== q.lado && q.estado !== 'volta' && q.estado !== 'atordoado') {
      dano *= CASCO; if (!this.sabeCasco) { this.sabeCasco = true; this.msg = 'O casco segura golpes de frente. Acerte pelas costas, ou logo depois da investida.'; }
    }
    super.fere(r, dano, impacto, revide);
  }
  protected sangue(r: Alvo) { return 'tipo' in r ? MATERIA[(r as Bicho).tipo] : super.sangue(r); }
  protected reage(r: Alvo, impacto: number) {
    if (!('tipo' in r)) return super.reage(r, impacto);
    const q = r as Bicho, S = BICHOS[q.tipo]; if (q.estado === 'morto') return;
    if (q.estado === 'prepara') q.impacto += impacto * 0.6;
    if (q.estado === 'parado') this.vai(q, 'persegue');
    if (q.vida <= 0) {
      this.vai(q, 'morto'); this.som('caiu', q.x, q.y, { mat: this.sangue(q) }); q.acertou = false;
      this.larga(DEIXA[q.tipo]); this.sobra(q);
      if (ehMini(q.tipo)) { this.msg = `${MINI[q.tipo].nome} caiu.`; this.tremor = Math.max(this.tremor, 4); }
      if (q.tipo === 'salgado') this.marca('sal', q.x, q.y, q);
      if (q.deixa) this.frascos.push({ x: limita(q.x, this.sala.x0 + 8, this.sala.x1 - 8), y: q.y });
      if (q.guarda && this.portaAberta) this.msg = 'O caminho está livre.';
    } else if (q.impacto >= S.equilibrio) { q.impacto = 0; this.vai(q, 'atordoado'); }
  }
  /** Terminada a morte, o mini-chefe deixa a sua peça no chão; quem já a pegou não ganha outra. */
  private deixaPeca(q: Bicho) {
    if (!ehMini(q.tipo)) return; q.acertou = true;
    const id = `${this.def.id}-mini`; if (this.mochila.pegou.includes(id)) return;
    const d = MINI[q.tipo].deixa; this.premios.push({ x: q.x, y: q.y, item: d, qtd: d in MATERIAIS ? 3 : 1, de: id }); this.som('achado', q.x, q.y); this.msg = `Ficou no chão: ${nomeDe(d).nome}.`;
  }
  /** De vez em quando cai também algo para o cinto; a chave cai sempre de quem a leva. */
  private sobra(q: Bicho) {
    if (q.chave) { this.temChave = true; this.msg = 'Ele levava a chave de um cofre.'; this.som('achado'); return; }
    const i = this.bichos.indexOf(q), c: Consumivel[] = ['grosso', 'atadura', 'sino']; if (i % 3 === 0) { const k = c[(i / 3) % 3]; this.mochila.cinto[k]++; this.msg = `Caiu dele: ${{ grosso: 'punhado de sal', atadura: 'atadura', sino: 'sino de mão' }[k]}.`; }
  }
  protected usaCinto() {
    const antes = this.sinal; super.usaCinto();
    if (this.mochila.usa === 'atadura') for (const q of this.bichos) if (q.estado === 'presa') this.vai(q, 'volta');
    if (this.sinal > antes) for (const q of this.bichosVivos) if (Math.abs(q.x - this.f.x) < 180 && (q.tipo === 'ave' || submersa(q.tipo))) { q.alto = Math.min(q.alto, 20); this.atordoa(q); }
  }
  protected separa() {
    super.separa();
    const v = this.bichosVivos.filter(q => q.estado !== 'parado' && q.estado !== 'presa' && q.alto < 10);
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      if (Math.abs(v[i].x - v[j].x) >= 22 || Math.abs(v[i].y - v[j].y) >= 9) continue;
      const s = v[i].y <= v[j].y ? 0.4 : -0.4; v[i].y -= s; v[j].y += s;
    }
  }
}
