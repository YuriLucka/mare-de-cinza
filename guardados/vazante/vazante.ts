// Luta final. A Vazante fica além do cais: só as mãos dela alcançam você, até a cabeça tombar.
import { Mundo, limita, type Alvo, type Entrada, type Lado } from './mundo';
import { dist } from './arena';
import { VAZANTE as R, ARENA } from './regras';

export type EstadoZ = 'espera' | 'mare' | 'sorve' | 'tomba' | 'ruge' | 'agonia' | 'morto';
export type EstadoMao = 'longe' | 'mira' | 'cai' | 'avisaVarre' | 'varre' | 'pousada' | 'sobe';
export interface Mao extends Alvo { estado: EstadoMao; t: number; altura: number; casa: 1 | -1; atraso: number; rumo: Lado; acertou: boolean; fica: number }
/** Parede de água que cruza o cais. vao: altura da passagem seca. t negativo: aviso. */
export interface Onda { x: number; vao: number; rumo: Lado; t: number; passou: boolean }
export interface Afogado { x: number; y: number; t: number; saiu: boolean }
export const BOCA = { x: 150, y: 108 };
const CHEIA = 1000; // as mãos não têm vida própria: o dano passa para ela

export class Vazante extends Mundo {
  z = { vida: R.vida as number, estado: 'espera' as EstadoZ, t: 0, seq: 0, pausa: 1.6, impacto: 0, flash: 0 };
  fase = 1;
  maos: [Mao, Mao] = [this.novaMao(-1), this.novaMao(1)];
  cabeca: Alvo = { ...BOCA, lado: 0 as Lado, vida: CHEIA, impacto: 0, flash: 0, raio: 30, pesado: true };
  marés: Onda[] = [];
  afogados: Afogado[] = [];
  farol = { x: 282, y: 112, recarga: 0, aceso: 0 };
  private seqFarol = -1; private seqAcerto = -1; private feriu = 0;

  constructor() {
    super();
    this.redeiros = []; this.arca = { x: -200, y: -200, aberta: true };
    Object.assign(this.f, { x: 120, y: 142, temRede: true, frascos: 5 });
    this.msg = 'Ela bebeu o mar e veio buscar a última luz. Ataque as mãos quando tocarem o cais.';
  }
  private novaMao(casa: 1 | -1): Mao {
    return { x: 160 + casa * 86, y: 96, lado: 0 as Lado, vida: CHEIA, impacto: 0, flash: 0, raio: R.mao.corpo, pesado: true, estado: 'longe', t: 0, altura: R.mao.altura, casa, atraso: 0, rumo: 1, acertou: false, fica: 0 };
  }

  protected get alvos(): Alvo[] {
    const e = this.z?.estado;
    return !e || e === 'morto' || e === 'agonia' || e === 'ruge' ? [] : e === 'tomba' ? [this.cabeca] : this.maos.filter(m => m.estado === 'pousada');
  }
  protected ondas() { /* luta única */ }
  protected multiplica() { return this.z.estado === 'tomba' ? R.danoTomba : 1; }
  get farolPronto() { return this.z.estado === 'agonia' || (this.fase > 1 && this.farol.recarga <= 0 && this.z.estado !== 'morto'); }

  passo(e: Entrada, dt: number) {
    const parado = this.congela > 0;
    super.passo(e, dt);
    if (parado) return;
    this.feriu -= dt; this.farol.recarga -= dt; this.farol.aceso -= dt;
    this.golpeiaFarol();
    this.corpo(dt);
    for (const m of this.maos) this.mao(m, dt);
    this.agua(dt); this.sobem(dt);
    this.prende(this.f);
  }

  private bate(dano: number, deX: number) {
    if (this.feriu > 0 || this.invencivel) return false;
    this.feriu = 0.5; this.apanha(dano, (this.f.x > deX ? 1 : -1) as Lado); return true;
  }
  private vai(estado: EstadoZ) { this.z.estado = estado; this.z.t = 0; }
  private recolhe() { this.marés = []; this.afogados = []; for (const m of this.maos) if (m.estado !== 'longe') { m.estado = 'sobe'; m.t = 0; m.atraso = 0; } }
  private tomba(msg: string) { this.recolhe(); this.z.impacto = 0; this.tremor = 8; this.som('caiu', BOCA.x, BOCA.y); this.som('pancada', BOCA.x, BOCA.y); this.vai('tomba'); this.msg = msg; }

  private golpeiaFarol() {
    const f = this.f, q = this.farol;
    if (f.estado !== 'ataque' || !f.golpe || f.t < f.golpe.prepara || this.seqFarol === f.seq || this.seqAcerto === f.seq || !this.farolPronto) return;
    const d = (q.x - f.x) * f.lado;
    if (d < -12 || d > Math.min(50, f.golpe.alcance + 8) || Math.abs(q.y - f.y) > 17) return;
    this.seqFarol = f.seq; q.recarga = R.farol.recarga; q.aceso = R.farol.aceso; this.som('lente', q.x, q.y); this.som('clarao', q.x, q.y);
    if (this.z.estado === 'agonia') {
      this.vai('morto'); this.recolhe(); this.venceu = true; this.tremor = 8; this.som('sino'); this.som('agua'); this.som('caiu');
      this.msg = 'O farol acendeu, e o mar voltou para casa. Fim. R para lutar de novo.';
    } else if (this.z.estado !== 'tomba' && this.z.estado !== 'ruge') this.tomba('O farol a cegou! A cabeça tombou no cais: ataque a boca.');
  }

  private corpo(dt: number) {
    const z = this.z, f = this.f;
    z.t += dt; z.flash -= dt; z.impacto = Math.max(0, z.impacto - 3 * dt);
    if (f.estado === 'morto' || z.estado === 'morto') return;
    switch (z.estado) {
      case 'espera':
        if (z.t < z.pausa || this.maos.some(m => m.estado !== 'longe') || this.marés.length || this.afogados.length) break;
        this.escolhe();
        break;
      case 'mare': if (z.t > 0.6) this.vai('espera'); break;
      case 'sorve': {
        if (z.t < R.sorve.prepara) break;
        const a = Math.atan2(92 - f.y, BOCA.x - f.x); // puxa menos do que você anda
        if (!f.salto && f.estado !== 'esquiva') { f.x += Math.cos(a) * R.sorve.puxa * dt; f.y += Math.sin(a) * R.sorve.puxa * dt; }
        if (z.t < R.sorve.prepara + R.sorve.dura) break;
        this.tremor = 6; this.som('pancada', BOCA.x, BOCA.y); if (dist(f.x, f.y, BOCA.x, 92) < R.sorve.raio) this.bate(R.sorve.dano, BOCA.x);
        this.vai('espera');
        break;
      }
      case 'tomba': if (z.t >= R.tomba) { z.pausa = 0.8; this.vai('espera'); } break;
      case 'ruge':
        this.tremor = Math.max(this.tremor, 3);
        if (z.t < R.ruge) break;
        this.fase++; z.pausa = 0.5; z.seq = 0; this.frascos.push({ x: 160, y: 140 });
        if (this.fase === 2) this.farol.recarga = 6;
        this.msg = this.fase === 2 ? 'O farol ainda tem óleo. Quando a manivela brilhar, golpeie-a.' : 'Ela está bebendo a luz. Fique perto da sua chama.';
        this.vai('espera');
        break;
      case 'agonia': f.chama = Math.max(Math.min(f.chama, 12), f.chama - 4 * dt); break;
    }
  }

  private escolhe() {
    const z = this.z, f = this.f, i = z.seq++, p = this.fase;
    z.pausa = [0.9, 0.7, 0.5][p - 1];
    const perto = this.maos[f.x < 160 ? 0 : 1], outra = this.maos[f.x < 160 ? 1 : 0];
    const palma = (m: Mao, atraso = 0) => { m.estado = 'mira'; m.t = 0; m.atraso = atraso; m.acertou = false; };
    const varre = () => { const m = perto; m.estado = 'avisaVarre'; m.t = 0; m.atraso = 0; m.acertou = false; m.rumo = m.casa === -1 ? 1 : -1; m.y = limita(f.y, ARENA.y0 + 8, ARENA.y1 - 4); };
    const mare = (n: number) => {
      const rumo: Lado = i % 2 ? 1 : -1;
      for (let k = 0; k < n; k++) this.marés.push({ x: rumo === 1 ? -8 : 328, vao: limita(f.y + (k % 2 ? -1 : 1) * (f.y > 127 ? -1 : 1) * 24, 103, 152), rumo, t: -R.mare.aviso - k * R.mare.entre, passou: false });
      this.som('agua'); this.vai('mare');
    };
    const afoga = () => { for (let k = 0; k < R.afogado.quantos; k++) this.afogados.push({ x: -1, y: -1, t: -R.afogado.aviso - k * R.afogado.entre, saiu: false }); this.som('pranto'); };
    this.som('aviso', perto.x, perto.y);
    const golpe = [['palma', 'varre', 'palma', 'mare'], ['dupla', 'mare2', 'varre', 'afoga', 'sorve'], ['dupla', 'afogaPalma', 'mare3', 'varre', 'sorve']][p - 1][i % [4, 5, 5][p - 1]];
    switch (golpe) {
      case 'palma': palma(perto); break;
      case 'dupla': palma(perto); palma(outra, 0.65); break;
      case 'varre': varre(); break;
      case 'mare': mare(1); break;
      case 'mare2': mare(2); break;
      case 'mare3': mare(3); break;
      case 'afoga': afoga(); break;
      case 'afogaPalma': afoga(); palma(outra, 1.2); break;
      case 'sorve': this.som('vento'); this.vai('sorve'); this.msg = 'Ela está sorvendo o ar. Corra para longe da boca!';
    }
  }

  private mao(m: Mao, dt: number) {
    const f = this.f, M = R.mao, casaX = 160 + m.casa * 86;
    m.t += dt; m.flash -= dt;
    if (f.estado === 'morto' && m.estado !== 'longe' && m.estado !== 'sobe') { m.estado = 'sobe'; m.t = 0; }
    const rumo = (x: number, y: number, alt: number, v: number) => { const k = Math.min(1, v * dt); m.x += (x - m.x) * k; m.y += (y - m.y) * k; m.altura += (alt - m.altura) * k; };
    const pousa = (fica: number) => { m.estado = 'pousada'; m.t = 0; m.fica = fica; m.altura = 0; };
    switch (m.estado) {
      case 'longe': rumo(casaX, 96, M.altura, 4); break;
      case 'mira':
        if (m.atraso > 0) { m.atraso -= dt; m.t = 0; break; }
        if (m.t < M.mira - M.trava) rumo(f.x, f.y, M.altura, 9);
        if (m.t >= M.mira) { m.estado = 'cai'; m.t = 0; }
        break;
      case 'cai':
        m.altura = Math.max(0, M.altura * (1 - m.t / M.cai));
        if (m.t < M.cai) break;
        this.tremor = 7; this.som('pancada', m.x, m.y); if (dist(f.x, f.y, m.x, m.y) < M.raio) this.bate(M.dano, m.x);
        pousa(M.fica);
        break;
      case 'avisaVarre':
        rumo(m.rumo === 1 ? 24 : 296, m.y, 0, 8);
        if (m.t >= M.avisoVarre) { m.estado = 'varre'; m.t = 0; this.som('varre', m.x, m.y); }
        break;
      case 'varre':
        m.x += m.rumo * M.velVarre * dt; this.tremor = Math.max(this.tremor, 2);
        if (!m.acertou && Math.abs(m.x - f.x) < 20 && Math.abs(m.y - f.y) < M.faixa) { m.acertou = true; this.bate(M.danoVarre, m.x - m.rumo * 9); } // esquivar através dela vale pelo golpe todo
        if (m.rumo === 1 ? m.x >= 270 : m.x <= 50) pousa(M.ficaVarre);
        break;
      case 'pousada': if (m.t >= m.fica) { m.estado = 'sobe'; m.t = 0; } break;
      case 'sobe': rumo(casaX, 96, M.altura, 6); if (m.t >= 0.5) { m.estado = 'longe'; m.t = 0; } break;
    }
  }

  private agua(dt: number) {
    const f = this.f;
    for (const q of this.marés) {
      const antes = q.t; q.t += dt;
      if (q.t < 0) continue;
      if (antes < 0) this.som('jato');
      q.x += q.rumo * R.mare.vel * dt;
      if (!q.passou && Math.abs(q.x - f.x) < 8) { q.passou = true; if (Math.abs(f.y - q.vao) > R.mare.vao) this.bate(R.mare.dano, q.x - q.rumo * 9); }
    }
    this.marés = this.marés.filter(q => q.x > -20 && q.x < 340);
  }
  private sobem(dt: number) {
    const f = this.f;
    for (const q of this.afogados) {
      q.t += dt;
      if (q.x < 0 && q.t >= -R.afogado.aviso) { q.x = f.x; q.y = f.y; }
      if (q.saiu || q.t < 0) continue;
      q.saiu = true; this.som('agua', q.x, q.y); if (dist(f.x, f.y, q.x, q.y) < R.afogado.raio) this.bate(R.afogado.dano, q.x);
    }
    this.afogados = this.afogados.filter(q => q.t < 0.7);
  }

  protected reage(r: Alvo, impacto: number) {
    const z = this.z; this.seqAcerto = this.f.seq;
    const piso = [R.vida * 2 / 3, R.vida / 3, 0][this.fase - 1];
    z.vida = Math.max(piso, z.vida - (CHEIA - r.vida)); r.vida = CHEIA; z.flash = 0.12; // cada fase começa inteira
    if (z.vida <= piso) {
      this.recolhe(); this.som('pranto'); this.som('pancada');
      if (this.fase < 3) { this.vai('ruge'); this.msg = 'A concha está rachando.'; } else { this.vai('agonia'); this.msg = 'Ela se agarra ao cais e bebe a sua chama. Acenda o farol!'; }
      return;
    }
    if (z.estado === 'tomba') return;
    z.impacto += impacto;
    if (z.impacto >= R.equilibrio) this.tomba('A mão cedeu e a cabeça tombou no cais. Ataque a boca!');
  }

  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, ARENA.x0, ARENA.x1); o.y = limita(o.y, ARENA.y0 + 4, ARENA.y1);
    if (!this.maos || o !== this.f || this.f.salto) return; // super() chama antes de elas existirem
    const solidos = this.maos.filter(m => m.estado === 'pousada').map(m => ({ x: m.x, y: m.y, raio: 18 })); if (this.z.estado === 'tomba') solidos.push({ ...BOCA, raio: 26 });
    for (const q of solidos) { const d = dist(o.x, o.y, q.x, q.y) || 1; if (d < q.raio) { o.x = limita(q.x + ((o.x - q.x) || 1) / d * q.raio, ARENA.x0, ARENA.x1); o.y = limita(q.y + ((o.y - q.y) || 1) / d * q.raio, ARENA.y0 + 4, ARENA.y1); } }
  }
}
