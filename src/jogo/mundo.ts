// Simulação do combate, sem desenho nem teclado: dá para testar sozinha.
import { AMULETOS, EFEITO, type Amuleto } from './amuletos';
import { efeitos, novaMochila, CONSUMIVEIS, type Casaco, type Mochila } from './itens';
import { CINTO, QUEIMA, SALA, FAROLEIRO, REVIDE, GOLPES, TROCA, COSTAS, REDEIRO, MOREIA, BARULHO, MORTE, HABILIDADE, IMPACTO, type Arma, type Golpe } from './regras';

/** Perigo marcado no chão: avisa, depois age. faixa: linha inteira em y; agarra, puxa, fere: círculo. */
export interface Perigo { tipo: 'faixa' | 'agarra' | 'puxa' | 'fere'; x: number; y: number; r: number; prepara: number; dano: number; t: number; feita: boolean }
export interface Entrada { x: number; y: number; atacar?: boolean; esquivar?: boolean; transformar?: boolean; trocarArma?: boolean; abrir?: boolean; querosene?: boolean; casaco?: boolean; devagar?: boolean; usar?: boolean; trocarItem?: boolean }
export type Lado = 1 | -1;
export type EstadoF = 'livre' | 'ataque' | 'troca' | 'esquiva' | 'dor' | 'bebendo' | 'abrindo' | 'morto';
export type EstadoR = 'parado' | 'persegue' | 'prepara' | 'golpe' | 'volta' | 'atordoado' | 'morto';
export type Som = 'profana' | 'gota' | 'agarra' | 'olhar' | 'engole' | 'arrasta' | 'corte' | 'acerto' | 'revide' | 'dor' | 'esquiva' | 'troca' | 'corrente' | 'arca' | 'achado' | 'querosene' | 'aviso' | 'morte' | 'caiu' | 'sino' | 'onda' | 'pancada' | 'ouviu' | 'varre' | 'lente' | 'clarao' | 'estaca' | 'agua' | 'jato' | 'barril' | 'ralo' | 'cristal' | 'vento' | 'pranto' | 'rugido' | 'coracao' | 'mordida' | 'ondas';
/** lado: para onde o golpe empurra; forte: golpe pesado ou de morte; mat: do que é feito quem apanhou (faíscas e restos). */
export interface Evento { som: Som; x: number; y: number; lado?: number; forte?: boolean; mat?: string }

export interface Faroleiro {
  x: number; y: number; lado: Lado; estado: EstadoF; t: number;
  chama: number; recuperavel: number; janela: number; folego: number; cansaco: number;
  arma: Arma; forma: 0 | 1; golpe: Golpe | null; acertou: boolean; seq: number; desdeAtaque: number;
  dx: number; dy: number; andando: boolean; salto: { de: number; para: number } | null; corrente: number; arrasto: number | null;
  casaco: Casaco; temRede: boolean; frascos: number; cortes: number;
}
/** O que pode ser golpeado. Pesado não é puxado pela corrente: puxa você. */
export interface Alvo { x: number; y: number; lado: Lado; vida: number; impacto: number; flash: number; raio: number; pesado?: boolean; /** segundos que ainda queima */ queima?: number }
export interface Redeiro extends Alvo {
  estado: EstadoR; t: number;
  ataque: 'garra' | 'bote'; acertou: boolean; espera: number; puxado: number; dirPuxao: number;
}

export interface Moreia extends Alvo {
  estado: 'ronda' | 'prepara' | 'bote' | 'volta' | 'atordoado' | 'morto'; t: number;
  angulo: number; espera: number; acertou: boolean; puxado: number; dirPuxao: number; dx: number; dy: number;
}

export const limita = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export class Mundo {
  f: Faroleiro;
  redeiros: Redeiro[];
  moreias: Moreia[] = [];
  amuletos: readonly Amuleto[] = []; voltou = false;
  mochila: Mochila = novaMochila(); private pendente = false;
  chamariz: { x: number; y: number; t: number } | null = null; sinal = 0;
  /** Lanterna coberta de propósito: revela os nichos, mas as moreias perdem o medo. */ coberta = false;
  frascos: { x: number; y: number }[] = [];
  eventos: Evento[] = [];
  arca: { x: number; y: number; aberta: boolean; /** aberta agora, e não em outra passagem */ nova?: boolean } = { x: 268, y: 106, aberta: false };
  onda = 1; pausa = 0; venceu = false; tremor = 0; congela = 0;
  /** A peça do chefe já foi pega. */
  pegou = false;
  /** O chefe caiu: a morte dele está passando e a peça ainda não foi pega. */
  chefeCaiu = false;
  perigos: Perigo[] = [];
  /** Segundos preso pelos pés; segundos andando devagar; para onde um ralo puxa. */
  agarrado = 0; lento = 0; puxao: { x: number; y: number; t: number } | null = null;
  protected perigo(tipo: Perigo['tipo'], x: number, y: number, r: number, prepara: number, dano = 0) { this.perigos.push({ tipo, x, y, r, prepara, dano, t: 0, feita: false }); }
  private habHa = 0;
  /** Relógio da habilidade da segunda fase: verdadeiro a cada `cada` segundos enquanto ativa. */
  protected cadencia(ativa: boolean, cada: number, dt: number) {
    if (!ativa || this.chefeCaiu || this.f.estado === 'morto') { this.habHa = 0; return false; }
    if ((this.habHa += dt) < cada) return false; this.habHa = 0; return true;
  }
  private perigosPasso(dt: number) {
    const f = this.f; this.agarrado = Math.max(0, this.agarrado - dt); this.lento = Math.max(0, this.lento - dt);
    for (const q of this.perigos) {
      q.t += dt; if (q.feita || q.t < q.prepara) continue;
      q.feita = true; if (this.invencivel || f.estado === 'morto') continue;
      const dentro = q.tipo === 'faixa' ? Math.abs(f.y - q.y) < q.r : Math.hypot(f.x - q.x, (f.y - q.y) * 1.4) < q.r;
      if (!dentro) continue;
      if (q.tipo === 'agarra') { this.agarrado = HABILIDADE.maos.agarra; this.som('agarra', f.x, f.y); }
      if (q.tipo === 'puxa') this.puxao = { x: q.x, y: q.y, t: 0.5 };
      if (q.dano) this.apanha(q.dano, f.x < q.x ? -1 : 1);
    }
    this.perigos = this.perigos.filter(q => q.t < q.prepara + 0.5);
    const p = this.puxao;
    if (p) { const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), v = Math.min(d, HABILIDADE.ralo.forca * dt); if (d > 0.5) { f.x += dx / d * v; f.y += dy / d * v; } if ((p.t -= dt) <= 0) this.puxao = null; }
  }
  reliquia: { x: number; y: number; t: number; amuleto: Amuleto } | null = null;
  /** O chefe cai e deixa uma peça; a luta só termina quando o faroleiro a pega. */
  protected cai(x: number, y: number, a: Amuleto) { this.chefeCaiu = true; this.perigos = []; this.puxao = null; this.agarrado = 0; this.reliquia = { x, y, t: 0, amuleto: a }; }
  get reliquiaPronta() { return !!this.reliquia && this.reliquia.t >= MORTE.dura; }
  get pertoDaReliquia() { const q = this.reliquia; return !!q && this.reliquiaPronta && !this.pegou && Math.hypot(this.f.x - q.x, (this.f.y - q.y) * 1.4) < MORTE.raio; }
  msg = 'Algo respira debaixo da rede, no meio da rua.';

  constructor() {
    this.f = {
      x: 60, y: 140, lado: 1, estado: 'livre', t: 0, chama: FAROLEIRO.chama, recuperavel: 0, janela: 0, folego: FAROLEIRO.folego, cansaco: 0,
      arma: 'arpao', forma: 0, golpe: null, acertou: false, seq: 0, desdeAtaque: 9, dx: 0, dy: 0, andando: false, salto: null, corrente: 0, arrasto: null,
      casaco: 'oleado', temRede: false, frascos: 2, cortes: 0,
    };
    this.redeiros = [this.novoRedeiro(206, 128)];
  }

  /** Entra no lugar com o que a jornada já tem. */
  equipa(amuletos: readonly Amuleto[], mochila: Mochila) {
    this.amuletos = amuletos; this.mochila = mochila; this.f.frascos += mochila.nivel.cinto;
    this.f.temRede = mochila.tem.includes('rede'); this.veste();
  }
  /** Passa para o corpo o que foi escolhido na mochila; no meio de um golpe, espera ele acabar. */
  veste() {
    const f = this.f, m = this.mochila; this.pendente = f.estado !== 'livre'; if (this.pendente) return;
    if (!m.armas.includes(f.arma)) { f.arma = m.armas[0]; f.forma = 0; }
    f.casaco = m.casaco;
  }
  /** O que está vestido agora, somado. */
  get ef() { return efeitos(this.mochila, this.f.arma, this.amuletos); }
  protected acha() {
    this.arca.aberta = this.arca.nova = true;
    this.f.temRede = true; this.f.casaco = this.mochila.casaco = 'rede'; if (!this.mochila.tem.includes('rede')) this.mochila.tem.push('rede');
    this.msg = 'Você achou e vestiu o Colete de rede: esquiva mais longa. C troca o casaco.'; this.som('achado');
  }
  /** O barulho da arca acorda quem estiver por perto. */
  protected acorda() { for (const r of this.redeiros) if (r.estado === 'parado' && Math.abs(r.x - this.arca.x) < 290) r.estado = 'persegue'; }
  novoRedeiro(x: number, y: number): Redeiro {
    return { x, y, lado: -1, estado: 'parado', t: 0, vida: REDEIRO.vida, impacto: 0, ataque: 'garra', acertou: false, espera: 0, puxado: 0, dirPuxao: 0, flash: 0, raio: 0 };
  }
  novaMoreia(x: number, y: number, angulo: number, espera: number): Moreia {
    return { x, y, lado: -1, estado: 'ronda', t: 0, vida: MOREIA.vida, impacto: 0, flash: 0, raio: 4, angulo, espera, acertou: false, puxado: 0, dirPuxao: 0, dx: 0, dy: 0 };
  }
  get moreiasVivas() { return this.moreias.filter(q => q.estado !== 'morto'); }
  get vivos() { return this.redeiros.filter(r => r.estado !== 'morto'); }
  protected get alvos(): Alvo[] { return [...this.vivos, ...this.moreiasVivas]; }
  protected barulho(_forca: number) { /* só a Sineira escuta */ }
  /** Barulho seu, já abafado pelo que você veste. */
  protected soa(forca: number) { this.barulho(forca * this.ef.barulho); }
  protected multiplica() { return 1; }
  get pertoDaArca() { return !this.arca.aberta && Math.hypot(this.f.x - this.arca.x, this.f.y - this.arca.y - 8) < 32; }
  get invencivel() {
    const f = this.f;
    return f.estado === 'morto' || !!f.salto || (f.estado === 'esquiva' && f.t < FAROLEIRO.esquiva.invencivel * FAROLEIRO.casacos[f.casaco].esquiva);
  }

  passo(e: Entrada, dt: number) {
    this.tremor = Math.max(0, this.tremor - dt * 12);
    if (this.reliquia) { const q = this.reliquia, antes = q.t < MORTE.dura; q.t += dt; if (antes && q.t >= MORTE.dura && !this.pegou) this.msg = 'Pegue o que ele deixou (E).'; }
    if (this.congela > 0) { this.congela -= dt; return; } // pausa curta no impacto
    if (this.pendente && this.f.estado === 'livre') this.veste();
    this.faroleiro(e, dt); this.perigosPasso(dt); this.arde(dt);
    if (this.chamariz && (this.chamariz.t -= dt) <= 0) this.chamariz = null; this.sinal = Math.max(0, this.sinal - dt);
    for (const r of this.redeiros) this.redeiro(r, dt);
    for (const q of this.moreias) this.moreia(q, dt);
    this.separa();
    this.frascos = this.frascos.filter(q => {
      if (this.f.estado === 'morto' || Math.hypot(q.x - this.f.x, q.y - this.f.y) > 13) return true;
      this.f.frascos++; this.som('achado'); this.msg = 'Você pegou um frasco de querosene.';
      return false;
    });
    this.ondas(dt);
  }

  protected ondas(dt: number) {
    if (this.vivos.length || this.moreiasVivas.length || this.venceu || this.f.estado === 'morto') return;
    if (this.onda === 3) { this.venceu = true; this.msg = 'A rua ficou quieta. Um sino toca ao longe.'; return; }
    if (this.onda === 2) {
      if ((this.pausa += dt) < 2) return;
      this.onda = 3; this.moreias = [this.novaMoreia(300, 112, 0, 1.6), this.novaMoreia(20, 168, Math.PI, 3)];
      this.msg = 'Moreias saíram do lodo. Elas temem a luz forte: com a chama baixa, perdem o medo.'; this.som('aviso'); return;
    }
    if (this.arca.aberta && (this.pausa += dt) > 3) {
      this.onda = 2; this.pausa = 0;
      for (const r of [this.novoRedeiro(294, 124), this.novoRedeiro(24, 160)]) { r.estado = 'persegue'; this.redeiros.push(r); }
      this.msg = 'O barulho da arca chamou mais dois.'; this.som('aviso');
    }
  }

  /** Limites por onde se anda. */
  protected get sala() { return SALA; }
  protected som(som: Som, x = this.f.x, y = this.f.y, mais: Partial<Evento> = {}) { this.eventos.push({ som, x, y, ...mais }); }
  /** Do que é feito quem apanhou: muda a cor do que espirra. */
  protected sangue(_r: Alvo): string { return 'sangue'; }
  protected muda(estado: EstadoF) { this.f.estado = estado; this.f.t = 0; }
  protected gasta(v: number) { this.f.folego = Math.max(0, this.f.folego - v); this.f.cansaco = FAROLEIRO.esperaFolego; }

  protected faroleiro(e: Entrada, dt: number) {
    const f = this.f;
    f.t += dt; f.desdeAtaque += dt; f.andando = false;
    if (f.estado === 'morto') return;
    if ((f.cansaco -= dt) <= 0) f.folego = Math.min(FAROLEIRO.folego, f.folego + FAROLEIRO.folegoPorSeg * this.ef.folego * dt);
    if (f.recuperavel > 0 && (f.janela -= dt) <= 0) f.recuperavel = Math.max(0, f.recuperavel - REVIDE.perdaPorSeg * dt);

    const g = f.golpe, voltando = f.estado === 'ataque' && !!g && f.t > g.prepara + g.ativo;
    if (e.esquivar && f.folego > 0 && !this.agarrado && (voltando || f.estado === 'livre' || f.estado === 'abrindo' || f.estado === 'bebendo')) return this.esquiva(e);
    if (e.transformar && (f.estado === 'livre' || voltando)) return this.transforma(voltando || f.desdeAtaque < TROCA.janela);

    switch (f.estado) {
      case 'livre': this.livre(e, dt); break;
      case 'ataque': this.noAtaque(dt); break;
      case 'esquiva': {
        const k = FAROLEIRO.casacos[f.casaco].esquiva, fim = FAROLEIRO.esquiva.dura * k, v = FAROLEIRO.esquiva.vel * (1 - f.t / fim * 0.6);
        f.x += f.dx * v * dt; f.y += f.dy * v * 0.8 * dt;
        if (f.t >= fim) this.muda('livre');
        break;
      }
      case 'troca':
        if (f.golpe && !f.acertou && f.t >= TROCA.acerta) {
          f.acertou = true;
          const r = this.alvo(TROCA.alcance);
          if (r) this.fere(r, TROCA.dano, TROCA.impacto, REVIDE.bonusTroca);
        }
        if (f.t >= TROCA.dura) { f.desdeAtaque = f.golpe ? 0 : 9; f.golpe = null; this.muda('livre'); }
        break;
      case 'dor': f.x += f.dx * 70 * dt; if (f.t >= FAROLEIRO.dor * this.ef.dor) this.muda('livre'); break;
      case 'bebendo':
        if (f.t >= FAROLEIRO.beber) {
          f.frascos--; f.chama = Math.min(FAROLEIRO.chama, f.chama + FAROLEIRO.querosene + (this.amuletos.includes('odre') ? EFEITO.querosene : 0)); f.recuperavel = Math.min(f.recuperavel, FAROLEIRO.chama - f.chama);
          this.som('querosene'); this.soa(BARULHO.querosene); this.muda('livre');
        }
        break;
      case 'abrindo':
        if (f.t >= FAROLEIRO.abrirArca) { this.acha(); this.muda('livre'); }
    }
    this.prende(f);
  }

  protected livre(e: Entrada, dt: number) {
    const f = this.f;
    if (e.atacar && f.folego > 0) {
      if (e.x) f.lado = e.x > 0 ? 1 : -1;
      f.golpe = GOLPES[f.arma][f.forma]; f.acertou = false; f.seq++; f.corrente = 0; f.cortes = 0; f.arrasto = null;
      this.gasta(f.golpe.custo); this.soa(BARULHO.ataque); return this.muda('ataque');
    }
    if (e.trocarArma) { const [a, b] = this.mochila.armas; f.arma = f.arma === a ? b : a; f.forma = 0; this.som('troca'); }
    if (e.trocarItem) this.giraCinto();
    if (e.usar) this.usaCinto();
    if (e.casaco) {
      const tem = (['oleado', 'rede', 'cracas'] as Casaco[]).filter(c => c === 'oleado' || (c === 'rede' && f.temRede) || this.mochila.tem.includes(c));
      if (tem.length > 1) {
        f.casaco = this.mochila.casaco = tem[(tem.indexOf(f.casaco) + 1) % tem.length]; this.som('troca');
        this.msg = { rede: 'Colete de rede: esquiva mais longa, menos proteção.', oleado: 'Oleado ocre: proteção normal.', cracas: 'Casaca de cracas: mais proteção, esquiva curta.' }[f.casaco];
      } else this.msg = 'Você só tem o oleado. Procure uma arca.';
    }
    if (e.querosene && f.frascos > 0 && f.chama < FAROLEIRO.chama) return this.muda('bebendo');
    if (e.abrir && this.pertoDaReliquia) {
      const a = AMULETOS[this.reliquia!.amuleto]; this.pegou = true; this.venceu = true; this.som('achado');
      this.msg = `Você pegou: ${a.nome}. ${a.efeito[0].toUpperCase()}${a.efeito.slice(1)}.`; return;
    }
    if (e.abrir && this.pertoDaArca) {
      this.som('arca'); this.acorda();
      return this.muda('abrindo');
    }
    const n = Math.hypot(e.x, e.y);
    if (n) {
      const v = FAROLEIRO.passo * (e.devagar ? 0.5 : 1) * this.ef.passo * (this.agarrado ? 0 : this.lento ? HABILIDADE.estatuas.fator : 1);
      f.x += e.x / n * v * dt; f.y += e.y / n * v * 0.8 * dt; f.andando = true;
      if (!e.devagar) this.soa(BARULHO.passo);
      if (e.x) f.lado = e.x > 0 ? 1 : -1;
    }
  }

  giraCinto() {
    const q = Object.keys(CONSUMIVEIS) as (keyof typeof CONSUMIVEIS)[], m = this.mochila, i = q.indexOf(m.usa);
    m.usa = [1, 2, 3, 4].map(k => q[(i + k) % 4]).find(k => m.cinto[k] > 0) ?? m.usa; this.msg = `${CONSUMIVEIS[m.usa].nome}: ${m.cinto[m.usa]}.`; this.som('troca');
  }
  protected usaCinto() {
    const m = this.mochila, f = this.f, q = m.usa;
    if (!m.cinto[q]) { this.msg = `Acabou: ${CONSUMIVEIS[q].nome}.`; return; }
    if (q === 'atadura') {
      if (f.chama >= FAROLEIRO.chama) { this.msg = 'Sua chama está cheia.'; return; }
      f.chama = Math.min(FAROLEIRO.chama, f.chama + f.recuperavel + CINTO.atadura); f.recuperavel = 0; this.som('querosene');
    } else if (q === 'sino') { this.lancaSino(f.x + f.lado * CINTO.longe, f.y); this.som('sino'); }
    else if (q === 'sinal') { this.sinal = CINTO.sinal; this.som('clarao'); this.tremor = 3; }
    else { this.som('cristal', f.x + f.lado * 30, f.y); for (const r of this.alvos) if ((r.x - f.x) * f.lado > -14 && Math.hypot(r.x - f.x, (r.y - f.y) * 1.4) < CINTO.sal + r.raio) this.salga(r); }
    if (--m.cinto[q] === 0) m.usa = (Object.keys(CONSUMIVEIS) as (keyof typeof CONSUMIVEIS)[]).find(k => m.cinto[k] > 0) ?? q;
  }
  /** O sino de mão: quem caça vai até ele. */
  protected lancaSino(x: number, y: number) {
    const S = this.sala; this.chamariz = { x: limita(x, S.x0 + 6, S.x1 - 6), y, t: CINTO.isca };
    for (const r of this.redeiros) if (r.estado === 'persegue') { r.espera = CINTO.isca; r.lado = this.chamariz.x > r.x ? 1 : -1; }
    for (const q of this.moreias) q.espera = Math.max(q.espera, CINTO.isca);
  }
  protected salga(r: Alvo) { r.flash = 0.12; r.impacto += CINTO.impactoSal; if (r.pesado) this.reage(r, 0); else this.atordoa(r); }
  protected atordoa(r: Alvo) { if (r.vida > 0) Object.assign(r, { estado: 'atordoado', t: 0, impacto: 0 }); }
  /** Quem foi tocado pela ponta acesa do croque perde vida aos poucos. */
  private arde(dt: number) {
    for (const r of this.alvos) if (r.queima && r.queima > 0) { r.queima -= dt; r.vida -= QUEIMA * dt; if (r.vida <= 0) this.reage(r, 0); }
  }

  protected esquiva(e: Entrada) {
    const f = this.f, n = Math.hypot(e.x, e.y);
    f.golpe = null; f.salto = null; f.corrente = 0;
    f.dx = n ? e.x / n : -f.lado; f.dy = n ? e.y / n : 0;
    this.gasta(FAROLEIRO.esquiva.custo * this.ef.esquiva); this.soa(BARULHO.esquiva); this.som('esquiva'); this.muda('esquiva');
  }

  protected transforma(noCombo: boolean) {
    const f = this.f, bate = noCombo && f.folego > 0;
    f.forma = f.forma ? 0 : 1; f.acertou = false; f.corrente = 0; f.salto = null;
    f.golpe = bate ? GOLPES[f.arma][f.forma] : null;
    if (bate) this.gasta(TROCA.custo);
    this.som('troca'); this.muda('troca');
  }

  protected noAtaque(dt: number) {
    const f = this.f, g = f.golpe!, ini = g.prepara, fim = ini + g.ativo;
    if (f.t < ini) return;
    const k = limita((f.t - ini) / g.ativo, 0, 1);
    if (f.forma === 1 && f.arma === 'gancho') { // hélice: salta por cima e cai nas costas
      if (!f.acertou) {
        f.acertou = true; this.som('corte');
        const r = this.alvo(g.alcance);
        if (r) { f.salto = { de: f.x, para: r.x + f.lado * (22 + r.raio) }; if ('espera' in r) (r as Redeiro).espera = 0.7; this.fere(r, g.dano, g.impacto); }
      }
      if (f.salto) {
        f.x = f.salto.de + (f.salto.para - f.salto.de) * k;
        if (k >= 1) { f.salto = null; f.lado = f.lado === 1 ? -1 : 1; }
      } else if (k < 1) f.x += f.lado * 80 * dt;
    } else if (f.forma === 1 && f.arma === 'arpao') { // corrente: voa, fisga e puxa
      if (!f.acertou) {
        if (f.corrente === 0) this.som('corrente');
        f.corrente = Math.max(1, k * (g.alcance - 18));
        const r = this.alvo(f.corrente + 18);
        if (r) {
          f.acertou = true; this.fere(r, g.dano, g.impacto);
          if (r.pesado) f.arrasto = r.x - f.lado * (r.raio + 14);
          else if (r.vida > 0) Object.assign(r, { estado: 'atordoado', t: REDEIRO.atordoado - 0.6, puxado: 0.3, dirPuxao: -f.lado });
        } else if (k >= 1) f.acertou = true;
      } else {
        f.corrente = Math.max(0, f.corrente - 230 * dt);
        if (f.arrasto !== null && (f.arrasto - f.x) * f.lado > 0) f.x += f.lado * Math.min(230 * dt, Math.abs(f.arrasto - f.x));
      }
    } else if (g.todos) { // varre: todos à frente, ou todos em volta
      if (!f.acertou) {
        f.acertou = true; this.som(g.roda ? 'estaca' : g.estrondo ? 'pancada' : 'corte'); if (g.roda || g.estrondo) this.tremor = 4; if (g.estrondo) this.soa(1.6);
        for (const r of this.noAlcance(g.alcance, g.roda)) { this.fere(r, g.dano, g.impacto); if (g.estrondo && !r.pesado) this.atordoa(r); }
      }
    } else if (g.vezes) { // serra: um corte a cada fatia do tempo
      f.x += f.lado * 22 * dt; const n = Math.min(g.vezes, 1 + Math.floor(k * g.vezes));
      if (n > f.cortes) { f.cortes = n; this.som('corte'); const r = this.alvo(g.alcance); if (r) this.fere(r, g.dano, g.impacto); }
    } else if (!f.acertou) {
      if (f.t - dt < ini) this.som('corte');
      f.x += f.lado * 30 * dt;
      const r = this.alvo(g.alcance);
      if (r) { f.acertou = true; this.fere(r, g.dano, g.impacto); if (g.fogo) { r.queima = g.fogo; this.som('querosene', r.x, r.y); } } else if (f.t > fim) f.acertou = true;
    }
    if (f.t >= fim + g.volta) { f.golpe = null; f.salto = null; f.corrente = 0; f.desdeAtaque = 0; this.muda('livre'); }
  }

  protected noAlcance(alcance: number, roda = false) {
    const f = this.f;
    return this.alvos
      .filter(r => { const d = (r.x - f.x) * f.lado; return roda ? Math.hypot(d, (r.y - f.y) * 1.6) - r.raio < alcance : d > -6 - r.raio / 2 && d - r.raio < alcance && Math.abs(r.y - f.y) < 15 + r.raio / 3; })
      .sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x));
  }
  protected alvo(alcance: number) { return this.noAlcance(alcance)[0]; }

  protected fere(r: Alvo, dano: number, impacto: number, revide = 1) {
    if (this.amuletos.includes('badalo')) impacto *= EFEITO.impacto;
    const f = this.f, costas = Math.sign(r.x - f.x) === r.lado, E = this.ef, d = dano * (costas ? COSTAS * E.costas : 1) * this.multiplica() * E.dano * (r.pesado ? 1 : E.lodo);
    r.vida -= d; r.flash = 0.12; r.impacto += impacto;
    this.soa(BARULHO.acerto);
    const pesado = f.arma === 'ancora' || f.arma === 'remo', fim = r.vida <= 0; // o golpe pesado e o que mata seguram a tela por mais tempo
    this.congela = fim ? IMPACTO.morte : pesado || costas ? IMPACTO.pesado : IMPACTO.leve; this.tremor = fim ? 4 : pesado ? 3.5 : costas ? 3 : 2;
    this.som('acerto', r.x, r.y, { lado: Math.sign(r.x - f.x) || f.lado, forte: pesado || costas || fim, mat: this.sangue(r) });
    const volta = Math.min(f.recuperavel, d * REVIDE.porDano * revide * E.revide);
    if (volta > 0) { f.chama += volta; f.recuperavel -= volta; f.janela = Math.max(f.janela, 0.8); this.som('revide'); }
    this.reage(r, impacto);
  }

  protected reage(alvo: Alvo, impacto: number) {
    if ('angulo' in alvo) return this.reageMoreia(alvo as Moreia);
    if ((alvo as Redeiro).estado === 'morto') return;
    const r = alvo as Redeiro;
    if (r.estado === 'prepara') r.impacto += impacto * 0.6; // interromper a preparação desequilibra mais
    if (r.estado === 'parado') r.estado = 'persegue';
    if (r.vida <= 0) {
      r.estado = 'morto'; r.t = 0; this.som('caiu', r.x, r.y, { mat: this.sangue(r) });
      this.frascos.push({ x: limita(r.x, this.sala.x0 + 8, this.sala.x1 - 8), y: r.y }); this.larga('ferro');
      if (!this.arca.aberta) this.msg = 'Ele deixou querosene. Equipamento, só na arca: chegue perto e aperte E.';
    } else if (r.impacto >= REDEIRO.equilibrio) { r.impacto = 0; r.estado = 'atordoado'; r.t = 0; }
  }

  private reageMoreia(q: Moreia) {
    const vai = (s: Moreia['estado']) => { q.estado = s; q.t = 0; };
    if (q.vida <= 0) {
      vai('morto'); this.som('caiu', q.x, q.y);
      this.larga('corda'); if (!this.moreiasVivas.length) this.frascos.push({ x: limita(q.x, this.sala.x0 + 8, this.sala.x1 - 8), y: q.y });
    } else if (q.impacto >= MOREIA.equilibrio) { q.impacto = 0; vai('atordoado'); }
  }
  private moreia(q: Moreia, dt: number) {
    const f = this.f, R = MOREIA, vai = (s: Moreia['estado']) => { q.estado = s; q.t = 0; };
    q.t += dt; q.flash -= dt; q.espera -= dt; q.impacto = Math.max(0, q.impacto - 6 * dt);
    if (q.estado === 'morto') return;
    if (q.puxado > 0) { q.puxado -= dt; if (Math.abs(f.x - q.x) > 22) q.x += q.dirPuxao * 230 * dt; }
    const medo = f.chama > R.medo && !this.coberta;
    switch (q.estado) {
      case 'ronda': {
        const d = medo ? R.longe : R.perto, caca = q.espera <= 0 && f.estado !== 'morto';
        q.angulo += dt * (medo ? 0.7 : 1.1);
        // na hora de caçar ela se alinha com você, do lado em que já está
        const tx = caca ? f.x + (q.x > f.x ? d : -d) : f.x + Math.cos(q.angulo) * d, ty = caca ? f.y : f.y + Math.sin(q.angulo) * d * 0.5;
        const dx = limita(tx, this.sala.x0, this.sala.x1) - q.x, dy = limita(ty, this.sala.y0, this.sala.y1) - q.y, n = Math.hypot(dx, dy);
        if (n > 2) { const v = Math.min(R.passo, n * 4) * dt; q.x += dx / n * v; q.y += dy / n * v; }
        q.lado = f.x > q.x ? 1 : -1;
        if (caca && Math.abs(f.y - q.y) < 10 && Math.abs(f.x - q.x) < R.longe + 12 && !this.moreias.some(o => o !== q && (o.estado === 'prepara' || o.estado === 'bote'))) {
          q.acertou = false; vai('prepara'); this.som('aviso', q.x, q.y);
        }
        break;
      }
      case 'prepara':
        if (q.t >= R.prepara) { const n = Math.hypot(f.x - q.x, f.y - q.y) || 1; q.dx = (f.x - q.x) / n; q.dy = (f.y - q.y) / n; q.lado = q.dx > 0 ? 1 : -1; vai('bote'); this.som('mordida', q.x, q.y); }
        break;
      case 'bote':
        q.x += q.dx * R.vel * dt; q.y += q.dy * R.vel * dt;
        if (!q.acertou && !this.invencivel && Math.abs(f.x - q.x) < R.raio && Math.abs(f.y - q.y) < 11) { q.acertou = true; this.apanha(R.dano, q.lado); }
        if (q.t >= R.bote) vai('volta');
        break;
      case 'volta': if (q.t >= R.volta) { q.espera = medo ? R.espera : R.ousada; q.angulo = Math.atan2((q.y - f.y) * 2, q.x - f.x); vai('ronda'); } break;
      case 'atordoado': if (q.t >= R.atordoada) vai('ronda');
    }
    this.prende(q);
  }

  protected redeiro(r: Redeiro, dt: number) {
    const f = this.f, dx = f.x - r.x, dy = f.y - r.y, A = REDEIRO[r.ataque];
    const vai = (s: EstadoR) => { r.estado = s; r.t = 0; };
    r.t += dt; r.flash -= dt; r.espera -= dt; r.impacto = Math.max(0, r.impacto - 7 * dt);
    if (r.estado === 'morto') return;
    if (f.estado === 'morto') { if (r.estado !== 'parado') vai('parado'); return; }
    if (r.puxado > 0) { r.puxado -= dt; if (Math.abs(dx) > 25) r.x += r.dirPuxao * 230 * dt; }
    switch (r.estado) {
      case 'parado':
        if (Math.hypot(dx, dy) < REDEIRO.visao * this.ef.visto) { vai('persegue'); this.som('aviso', r.x, r.y); }
        break;
      case 'persegue': {
        if (r.espera > 0) break; // perdeu o faroleiro de vista depois da hélice
        r.lado = dx > 0 ? 1 : -1;
        const longe = Math.abs(dx), perto = longe < REDEIRO.garra.alcance - 4 && Math.abs(dy) < 11;
        if (perto || (r.t > 1.4 && longe > 48 && longe < 84 && Math.abs(dy) < 12)) {
          r.ataque = perto ? 'garra' : 'bote'; r.acertou = false; vai('prepara'); this.som('aviso', r.x, r.y); break;
        }
        const n = Math.hypot(dx, dy) || 1;
        if (longe > 22) r.x += dx / n * REDEIRO.passo * dt;
        if (Math.abs(dy) > 3) r.y += Math.sign(dy) * REDEIRO.passo * 0.7 * dt;
        break;
      }
      case 'prepara': if (r.t >= A.prepara) vai('golpe'); break;
      case 'golpe': {
        if (r.ataque === 'bote') r.x += r.lado * REDEIRO.bote.vel * dt;
        const d = (f.x - r.x) * r.lado;
        if (!r.acertou && d > -8 && d < A.alcance && Math.abs(f.y - r.y) < 14 && !this.invencivel) { r.acertou = true; this.apanha(A.dano, r.lado); this.espeta(r); }
        if (r.t >= A.ativo) vai('volta');
        break;
      }
      case 'volta': if (r.t >= A.volta) vai('persegue'); break;
      case 'atordoado': if (r.t >= REDEIRO.atordoado) vai('persegue');
    }
    this.prende(r);
  }

  /** A casaca de cracas corta quem bate nela. */
  protected espeta(r: Alvo) { if (this.f.casaco !== 'cracas') return; r.vida -= 8; r.flash = 0.12; if (r.vida <= 0) this.reage(r, 0); }
  protected apanha(dano: number, lado: Lado) {
    if (this.chefeCaiu) return; // o que sobrou da luta não fere mais
    const f = this.f, E = this.ef, d = dano * FAROLEIRO.casacos[f.casaco].dano * E.sofre;
    f.chama = Math.max(0, f.chama - d); f.golpe = null; f.salto = null; f.corrente = 0; f.dx = lado;
    this.tremor = 5; this.congela = 0.07;
    f.recuperavel = d * REVIDE.fracao; f.janela = REVIDE.janela * E.janela * (this.amuletos.includes('lanterna') ? EFEITO.janela : 1); // um novo golpe perde o que ainda não foi revidado
    if (f.chama <= 0 && this.amuletos.includes('alianca') && !this.voltou) {
      this.voltou = true; f.chama = EFEITO.volta; f.recuperavel = 0; this.msg = 'A Aliança salgada trouxe você de volta. Só desta vez.'; this.som('querosene'); this.som('dor'); return this.muda('dor');
    }
    if (f.chama <= 0) { f.recuperavel = 0; this.msg = 'Sua chama apagou.'; this.som('morte'); this.muda('morto'); }
    else { this.som('dor'); this.muda('dor'); }
  }

  /** O que cai de um inimigo vai direto para a mochila. */
  protected larga(q: keyof Mochila['mat']) { this.mochila.mat[q]++; this.caiu = { q, t: 0 }; }
  caiu: { q: keyof Mochila['mat']; t: number } | null = null;

  protected separa() {
    const v = this.vivos;
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      if (Math.abs(v[i].x - v[j].x) >= 24 || Math.abs(v[i].y - v[j].y) >= 10) continue;
      const s = v[i].y <= v[j].y ? 0.4 : -0.4;
      v[i].y -= s; v[j].y += s; this.prende(v[i]); this.prende(v[j]);
    }
  }
  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, this.sala.x0, this.sala.x1); o.y = limita(o.y, this.sala.y0, this.sala.y1);
    if (Math.abs(o.x - this.arca.x) < 25 && o.y < this.arca.y + 5) o.y = this.arca.y + 5;
  }
}
