// Luta final contra Cthulhu. Corte os tentáculos para ele baixar a cabeça; o olhar dele enlouquece.
import { Mundo, limita, type Alvo, type Entrada, type Lado } from './mundo';
import { dist } from './arena';
import { CTHULHU as R, ARENA, FURIA, HABILIDADE as HAB } from './regras';

export type EstadoC = 'espera' | 'olhar' | 'tomba' | 'ruge' | 'agonia' | 'morto';
export type EstadoGarra = 'longe' | 'mira' | 'cai' | 'pousada' | 'sobe';
export interface Garra extends Alvo { estado: EstadoGarra; t: number; altura: number; casa: 1 | -1; atraso: number }
export type EstadoT = 'avisa' | 'ergue' | 'espia' | 'prepara' | 'bate' | 'preso' | 'some' | 'cortado';
export interface Tentaculo extends Alvo { estado: EstadoT; t: number; mira: number; golpes: number; fase: number }
/** Parede de água que cruza o cais. vao: altura da passagem seca. t negativo: aviso. */
export interface Onda { x: number; vao: number; rumo: Lado; t: number; passou: boolean }
/** Lembrança de um chefe vencido. Só a verdadeira tem sombra, e só ela fere. */
export interface Eco { x: number; y: number; rumo: Lado; t: number; real: boolean; qual: number; passou: boolean }
/** O farol arrancado, usado como clava numa faixa do cais. */
export interface Clava { y: number; rumo: Lado; t: number; acertou: boolean }
export const FACE = { x: 160, y: 108 }, OLHOS = { x: 160, y: 62 };
const CHEIA = 1000; // garras e cabeça passam o dano para ele
const FAIXAS = [106, 130, 154];

export class FimDoMundo extends Mundo {
  c = { vida: R.vida as number, estado: 'espera' as EstadoC, t: 0, seq: 0, pausa: 1.4, flash: 0 };
  fase = 1;
  garras: [Garra, Garra] = [this.novaGarra(-1), this.novaGarra(1)];
  cabeca: Alvo = { ...FACE, lado: 0 as Lado, vida: CHEIA, impacto: 0, flash: 0, raio: 30, pesado: true };
  tentaculos: Tentaculo[] = [];
  ondasMar: Onda[] = [];
  ecos: Eco[] = [];
  clava: Clava | null = null;
  cortes = 0;
  loucura = 0;
  olhar = 0; rumoOlhar: Lado = 1;
  /** Segundos desde que a chama foi lançada; negativo: ainda não. */
  lance = -1; lanceDe = { x: 0, y: 0 };
  private feriu = 0; private nasce: { t: number }[] = [];

  constructor() {
    super();
    this.redeiros = []; this.arca = { x: -200, y: -200, aberta: true };
    Object.assign(this.f, { x: 120, y: 142, temRede: true, frascos: 5 });
    this.msg = 'O mar era a tranca, e ele acordou. Corte três tentáculos para ele baixar a cabeça.';
  }
  private novaGarra(casa: 1 | -1): Garra { return { x: 160 + casa * 92, y: 96, lado: 0 as Lado, vida: CHEIA, impacto: 0, flash: 0, raio: 18, pesado: true, estado: 'longe', t: 0, altura: R.garra.altura, casa, atraso: 0 }; }

  protected get alvos(): Alvo[] {
    const e = this.c?.estado;
    if (!e || e === 'morto' || e === 'agonia' || e === 'ruge') return [];
    if (e === 'tomba') return [this.cabeca];
    return [...this.tentaculos.filter(q => !['avisa', 'some', 'cortado'].includes(q.estado)), ...this.garras.filter(m => m.estado === 'pousada')];
  }
  protected ondas() { /* luta única */ }
  protected multiplica() { return this.c.estado === 'tomba' ? R.danoTomba : 1; }

  passo(e: Entrada, dt: number) {
    const parado = this.congela > 0;
    if (!parado && this.c.estado === 'agonia' && e.querosene && this.lance < 0 && this.f.estado !== 'morto') this.lanca();
    super.passo(this.c.estado === 'agonia' ? { ...e, querosene: false } : e, dt);
    if (parado) return;
    if (this.cadencia(this.fase >= 2 && this.c.estado !== 'agonia' && this.c.estado !== 'morto', HAB.olho.cada, dt)) { this.perigo('fere', this.f.x, this.f.y, HAB.olho.raio, HAB.olho.prepara, HAB.olho.dano); this.som('olhar'); } // abre-se um olho na poça
    this.feriu -= dt; this.loucura = Math.max(0, this.loucura - R.olhar.passa * dt);
    this.corpo(dt); this.brota(dt);
    for (const m of this.garras) this.garra(m, dt);
    for (const q of this.tentaculos) this.tentaculo(q, dt);
    this.tentaculos = this.tentaculos.filter(q => !((q.estado === 'some' || q.estado === 'cortado') && q.t > 0.6));
    this.agua(dt); this.lembrancas(dt); this.golpeDoFarol(dt);
    this.prende(this.f);
  }

  private bate(dano: number, deX: number) {
    if (this.feriu > 0 || this.invencivel) return;
    this.feriu = 0.5; this.apanha(dano, (this.f.x > deX ? 1 : -1) as Lado);
  }
  private vai(estado: EstadoC) { this.c.estado = estado; this.c.t = 0; }
  private recolhe() {
    this.ondasMar = []; this.ecos = []; this.clava = null; this.nasce = [];
    for (const q of this.tentaculos) if (q.estado !== 'cortado') { q.estado = 'some'; q.t = 0; }
    for (const m of this.garras) if (m.estado !== 'longe') { m.estado = 'sobe'; m.t = 0; m.atraso = 0; }
  }
  private lanca() {
    const f = this.f; this.lance = 0; this.lanceDe = { x: f.x, y: f.y - 14 }; f.chama = Math.max(1, f.chama - 8); this.som('querosene'); this.som('clarao'); this.msg = '';
  }

  private corpo(dt: number) {
    const c = this.c, f = this.f;
    c.t += dt; c.flash -= dt;
    if (f.estado === 'morto' || c.estado === 'morto') return;
    switch (c.estado) {
      case 'espera':
        if (c.t < c.pausa || this.garras.some(m => m.estado !== 'longe') || this.ondasMar.length || this.ecos.length || this.clava) break;
        this.escolhe(); break;
      case 'olhar': {
        const O = R.olhar, k = (c.t - O.prepara) / O.dura;
        this.olhar = this.rumoOlhar === 1 ? 2.75 - limita(k, 0, 1) * 2.36 : 0.39 + limita(k, 0, 1) * 2.36;
        if (k < 0) break;
        const a = Math.atan2((f.y - OLHOS.y) * 1.8, f.x - OLHOS.x);
        if (Math.abs(a - this.olhar) < O.abre && !this.invencivel) {
          this.loucura += O.enche * dt * this.ef.olhar;
          if (this.loucura >= 1) { this.loucura = 0.5; this.som('pranto'); this.bate(O.dano, OLHOS.x); if (f.chama > 0) this.msg = 'Você olhou demais. Saia do facho dos olhos!'; }
        }
        if (k >= 1) this.vai('espera');
        break;
      }
      case 'tomba': if (c.t >= R.tomba) { c.pausa = 0.8; this.vai('espera'); } break;
      case 'ruge':
        this.tremor = Math.max(this.tremor, 3);
        if (c.t < R.ruge) break;
        this.fase++; c.pausa = 0.4; c.seq = 0; this.cortes = 0; this.frascos.push({ x: 160, y: 142 });
        this.msg = this.fase === 2 ? 'Ele entrou na sua mente. Nem tudo o que você vê é real: o verdadeiro tem sombra.' : 'Ele arrancou o farol. A única luz que resta é a sua.';
        this.vai('espera'); break;
      case 'agonia':
        if (this.lance < 0) break;
        this.lance += dt;
        if (this.lance < R.lance) break;
        this.vai('morto'); this.cai(160, 148, 'concha'); this.loucura = 0; this.tremor = 8; this.som('rugido'); this.som('agua'); this.som('sino');
        this.msg = 'A chama fechou os olhos dele, e o mar voltou a ser tranca.';
    }
  }

  private escolhe() {
    const c = this.c, f = this.f, i = c.seq++, p = this.fase, rumo: Lado = i % 2 ? 1 : -1;
    c.pausa = FURIA.cthulhu[p - 1];
    const perto = this.garras[f.x < 160 ? 0 : 1], outra = this.garras[f.x < 160 ? 1 : 0];
    const desce = (m: Garra, atraso = 0) => { m.estado = 'mira'; m.t = 0; m.atraso = atraso; };
    const tentaculos = (n: number) => { for (let k = this.tentaculos.length; k < n; k++) this.nasce.push({ t: k * 0.55 }); };
    const mar = (n: number) => { for (let k = 0; k < n; k++) this.ondasMar.push({ x: rumo === 1 ? -8 : 328, vao: limita(f.y + (k % 2 ? -1 : 1) * (f.y > 127 ? -1 : 1) * 24, 103, 152), rumo, t: -R.mar.aviso - k * R.mar.entre, passou: false }); this.som('agua'); };
    const ecos = () => { const real = (i * 2 + Math.floor(f.x)) % 3; FAIXAS.forEach((y, k) => this.ecos.push({ x: rumo === 1 ? 22 : 298, y, rumo, t: -R.eco.aviso, real: k === real, qual: (i + k + p) % 4, passou: false })); this.som('sino'); };
    const olha = () => { this.rumoOlhar = f.x < 160 ? -1 : 1; this.olhar = this.rumoOlhar === 1 ? 2.75 : 0.39; this.som('rugido'); this.vai('olhar'); this.msg = 'Não fique sob o olhar dele.'; };
    const clava = () => { this.clava = { y: limita(f.y, 112, 148), rumo, t: 0, acertou: false }; this.som('corrente'); };
    const L = [['tent', 'garra', 'tent', 'mar'], ['ecos', 'tent', 'olhar', 'garras', 'mar2'], ['clava', 'tent', 'ecos', 'clava', 'olhar', 'garras']][p - 1], golpe = L[i % L.length];
    this.som('aviso');
    if (golpe === 'tent') tentaculos([2, 3, 3][p - 1]);
    else if (golpe === 'garra') desce(perto);
    else if (golpe === 'garras') { desce(perto); desce(outra, 0.65); }
    else if (golpe === 'mar') mar(1);
    else if (golpe === 'mar2') mar(2);
    else if (golpe === 'ecos') ecos();
    else if (golpe === 'olhar') olha();
    else clava();
  }

  private brota(dt: number) {
    const f = this.f;
    this.nasce = this.nasce.filter(q => {
      if ((q.t -= dt) > 0) return true;
      const n = this.tentaculos.length, a = n * 2.1 + this.c.seq, longe = n % 3 ? 52 : 30; // um perto, os outros cercando
      const x = limita(f.x + Math.cos(a) * longe, 34, 286), y = limita(f.y + Math.sin(a) * longe / 1.8, 104, 154);
      this.tentaculos.push({ x, y, lado: 0 as Lado, vida: R.tentaculo.vida, impacto: 0, flash: 0, raio: 9, pesado: true, estado: 'avisa', t: 0, mira: 0, golpes: 0, fase: a }); this.som('estaca', x, y);
      return false;
    });
  }
  private tentaculo(q: Tentaculo, dt: number) {
    const f = this.f, T = R.tentaculo, vai = (s: EstadoT) => { q.estado = s; q.t = 0; }, dx = f.x - q.x, dy = (f.y - q.y) * 1.8;
    q.t += dt; q.flash -= dt;
    if (f.estado === 'morto' && q.estado !== 'some' && q.estado !== 'cortado') vai('some');
    switch (q.estado) {
      case 'avisa': if (q.t < T.avisa) break; this.tremor = 4; this.som('pancada', q.x, q.y); if (Math.hypot(dx, dy) < T.raio) this.bate(T.danoErgue, q.x); vai('ergue'); break;
      case 'ergue': if (q.t > 0.35) vai('espia'); break;
      case 'espia': if (q.t < 0.55 || Math.hypot(dx, dy) > T.alcance + 30 && q.t < 2) break; q.mira = Math.atan2(dy, dx); vai('prepara'); this.som('aviso', q.x, q.y); break;
      case 'prepara':
        if (q.t < T.prepara - T.trava) q.mira = Math.atan2(dy, dx);
        if (q.t >= T.prepara) {
          const c = Math.cos(q.mira), s = Math.sin(q.mira), d = dx * c + dy * s; this.tremor = 4; this.som('varre', q.x, q.y);
          if (d > -6 && d < T.alcance && Math.abs(dy * c - dx * s) < T.largura) this.bate(T.dano, q.x);
          vai('bate');
        }
        break;
      case 'bate': if (q.t > 0.16) vai('preso'); break;
      case 'preso': if (q.t > T.preso) vai(++q.golpes >= 3 ? 'some' : 'espia'); break;
    }
  }

  private garra(m: Garra, dt: number) {
    const f = this.f, G = R.garra, casaX = 160 + m.casa * 92;
    m.t += dt; m.flash -= dt;
    if (f.estado === 'morto' && m.estado !== 'longe' && m.estado !== 'sobe') { m.estado = 'sobe'; m.t = 0; }
    const rumo = (x: number, y: number, alt: number, v: number) => { const k = Math.min(1, v * dt); m.x += (x - m.x) * k; m.y += (y - m.y) * k; m.altura += (alt - m.altura) * k; };
    switch (m.estado) {
      case 'longe': rumo(casaX, 96, G.altura, 4); break;
      case 'mira':
        if (m.atraso > 0) { m.atraso -= dt; m.t = 0; break; }
        if (m.t < G.mira - G.trava) rumo(f.x, f.y, 62, 9);
        if (m.t >= G.mira) { m.estado = 'cai'; m.t = 0; }
        break;
      case 'cai':
        m.altura = Math.max(0, 62 * (1 - m.t / G.cai)); if (m.t < G.cai) break;
        this.tremor = 7; this.som('pancada', m.x, m.y); if (dist(f.x, f.y, m.x, m.y) < G.raio) this.bate(G.dano, m.x);
        m.estado = 'pousada'; m.t = 0; m.altura = 0; break;
      case 'pousada': if (m.t >= G.fica) { m.estado = 'sobe'; m.t = 0; } break;
      case 'sobe': rumo(casaX, 96, G.altura, 6); if (m.t >= 0.5) { m.estado = 'longe'; m.t = 0; }
    }
  }

  private agua(dt: number) {
    const f = this.f;
    for (const q of this.ondasMar) {
      const antes = q.t; q.t += dt; if (q.t < 0) continue;
      if (antes < 0) this.som('jato');
      q.x += q.rumo * R.mar.vel * dt;
      if (!q.passou && Math.abs(q.x - f.x) < 8) { q.passou = true; if (Math.abs(f.y - q.vao) > R.mar.vao) this.bate(R.mar.dano, q.x - q.rumo * 9); }
    }
    this.ondasMar = this.ondasMar.filter(q => q.x > -20 && q.x < 340);
  }
  private lembrancas(dt: number) {
    const f = this.f;
    for (const q of this.ecos) {
      const antes = q.t; q.t += dt; if (q.t < 0) continue;
      if (antes < 0 && q.real) this.som('varre', q.x, q.y);
      q.x += q.rumo * R.eco.vel * dt;
      if (!q.passou && Math.abs(q.x - f.x) < 14) { q.passou = true; if (q.real && Math.abs(q.y - f.y) < R.eco.faixa) this.bate(R.eco.dano, q.x - q.rumo * 15); }
    }
    this.ecos = this.ecos.filter(q => q.x > -50 && q.x < 370);
  }
  private golpeDoFarol(dt: number) {
    const q = this.clava, F = R.clava, f = this.f; if (!q) return;
    const antes = q.t; q.t += dt;
    if (antes < F.avisa && q.t >= F.avisa) this.som('varre');
    if (q.t >= F.avisa && !q.acertou) {
      this.tremor = Math.max(this.tremor, 4); const k = (q.t - F.avisa) / F.dura, x = q.rumo === 1 ? -30 + k * 380 : 350 - k * 380;
      if (Math.abs(x - f.x) < 24 && Math.abs(q.y - f.y) < F.faixa) { q.acertou = true; this.bate(F.dano, x - q.rumo * 25); }
    }
    if (q.t > F.avisa + F.dura) this.clava = null;
  }

  protected reage(r: Alvo) {
    const c = this.c;
    let dano = CHEIA - r.vida;
    if ('golpes' in r) {
      const q = r as Tentaculo; if (q.vida > 0 || q.estado === 'cortado') return;
      q.estado = 'cortado'; q.t = 0; this.cortes++; dano = R.tentaculo.corta; this.som('caiu', q.x, q.y);
    } else r.vida = CHEIA;
    const piso = [R.vida * 2 / 3, R.vida / 3, 0][this.fase - 1];
    c.vida = Math.max(piso, c.vida - dano); c.flash = 0.12; // cada fase começa inteira
    if (c.vida <= piso) {
      this.recolhe(); this.loucura = Math.min(this.loucura, 0.3); this.som('rugido'); this.som('pancada');
      if (this.fase < 3) { this.vai('ruge'); this.msg = 'O cais inteiro treme.'; } else { this.vai('agonia'); this.msg = 'Ele está fraco, mas aço não o mata. Aperte F: lance a sua chama!'; }
    } else if (this.cortes >= 3 && c.estado !== 'tomba') {
      this.cortes = 0; this.recolhe(); this.tremor = 8; this.som('caiu', FACE.x, FACE.y); this.som('pancada', FACE.x, FACE.y); this.vai('tomba'); this.msg = 'A cabeça dele tombou no cais. Ataque!';
    }
  }

  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, ARENA.x0, ARENA.x1); o.y = limita(o.y, ARENA.y0 + 4, ARENA.y1);
    if (!this.garras || o !== this.f || this.f.salto) return; // super() chama antes de elas existirem
    const solidos = this.garras.filter(m => m.estado === 'pousada').map(m => ({ x: m.x, y: m.y, raio: 18 }));
    for (const q of this.tentaculos ?? []) if (!['avisa', 'some', 'cortado'].includes(q.estado)) solidos.push({ x: q.x, y: q.y, raio: 9 });
    if (this.c.estado === 'tomba') solidos.push({ ...FACE, raio: 28 });
    for (const q of solidos) { const d = dist(o.x, o.y, q.x, q.y) || 1; if (d < q.raio) { o.x = limita(q.x + ((o.x - q.x) || 1) / d * q.raio, ARENA.x0, ARENA.x1); o.y = limita(q.y + ((o.y - q.y) || 1) / d * q.raio, ARENA.y0 + 4, ARENA.y1); } }
  }
}
