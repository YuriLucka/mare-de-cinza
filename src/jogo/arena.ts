// Luta contra a Sineira. Ela é cega: ataca o último lugar de onde ouviu barulho.
import { Mundo, limita, type Alvo, type Entrada, type Lado } from './mundo';
import { SINEIRA as R, ARENA, SINO, FURIA, HABILIDADE as HAB } from './regras';

export type EstadoS = 'escuta' | 'preparaVarrida' | 'varrida' | 'preparaSalto' | 'salto' | 'preparaDobre' | 'dobre' | 'eco' | 'volta' | 'atordoada' | 'morta';
export interface Sineira extends Alvo {
  estado: EstadoS; t: number; seq: number; pausa: number; acertou: boolean; raioVarrida: number; batidas: number; altura: number;
  de: { x: number; y: number }; para: { x: number; y: number };
}
/** Anel de som que cresce pelo chão. Dano zero é o eco: só revela onde você está. */
export interface Onda { x: number; y: number; r: number; vel: number; dano: number; max: number; passou: boolean }
export interface Sino { x: number; y: number; tocando: number; recarga: number }

export const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, (ay - by) * 1.8); // chão visto em perspectiva

export class Arena extends Mundo {
  s: Sineira;
  ondasSom: Onda[] = [];
  sinos: Sino[] = [{ x: 42, y: 126, tocando: 0, recarga: 0 }, { x: 278, y: 126, tocando: 0, recarga: 0 }];
  ouvido = { x: 160, y: 130, idade: 99, isca: 0 };
  private seqSino = -1;

  constructor() {
    super();
    this.redeiros = []; this.arca = { x: -200, y: -200, aberta: true };
    Object.assign(this.f, { x: 78, y: 152, temRede: true, frascos: 4 });
    this.s = {
      x: 190, y: 124, lado: -1, vida: R.vida, impacto: 0, flash: 0, raio: R.raio, pesado: true, estado: 'escuta', t: 0, seq: 0, pausa: 1.6,
      acertou: false, raioVarrida: 60, batidas: 0, altura: 0, de: { x: 0, y: 0 }, para: { x: 0, y: 0 },
    };
    this.msg = 'A Sineira não enxerga: ouve. Shift anda sem barulho. Golpeie um sino para enganá-la.';
  }

  /** Já anunciou a segunda metade da luta. */
  sangrou = false; private pinga = 0;
  get fase2() { return this.s.vida < R.vida / 2; }
  protected get alvos(): Alvo[] { return this.s.estado === 'morta' || this.s.estado === 'salto' ? [] : [this.s]; }
  protected ondas() { /* sem segunda onda de Redeiros aqui */ }

  protected lancaSino(x: number, y: number) { super.lancaSino(x, y); Object.assign(this.ouvido, { x: this.chamariz!.x, y, idade: 0, isca: this.chamariz!.t }); }
  protected barulho(forca: number) {
    const o = this.ouvido;
    if (o.isca > 0 || dist(this.f.x, this.f.y, this.s.x, this.s.y) > forca * R.audicao) return;
    if (o.idade > 2) this.som('ouviu', this.s.x, this.s.y);
    o.x = this.f.x; o.y = this.f.y; o.idade = 0;
  }

  passo(e: Entrada, dt: number) {
    const parado = this.congela > 0;
    super.passo(e, dt);
    if (parado) return;
    if (this.cadencia(this.fase2 && this.s.vida > 0, HAB.olhar.cada, dt)) { this.perigo('faixa', 0, this.f.y, HAB.olhar.faixa, HAB.olhar.prepara, HAB.olhar.dano); this.som('olhar'); } // a entidade do vitral olha a sua linha
    if (this.fase2 && !this.sangrou && this.s.vida > 0) { this.sangrou = true; this.msg = 'O sino sangra. Algo mais antigo que ela responde de dentro dele.'; this.som('profana', this.s.x, this.s.y); }
    if (this.sangrou && (this.pinga -= dt) < 0) { this.pinga = 0.5 + Math.random() * 0.9; this.som('gota', 30 + Math.random() * 260, 100 + Math.random() * 70); }
    this.sinoTocado();
    this.ouvido.idade += dt; this.ouvido.isca -= dt;
    for (const q of this.sinos) { q.tocando -= dt; q.recarga -= dt; }
    this.sineira(dt);
    this.propaga(dt);
    this.prende(this.f);
  }

  private sinoTocado() {
    const f = this.f;
    if (f.estado !== 'ataque' || !f.golpe || f.t < f.golpe.prepara || this.seqSino === f.seq) return;
    const q = this.sinos.find(q => q.recarga <= 0 && Math.abs(q.y - f.y) < 22 && (q.x - f.x) * f.lado > -14 && (q.x - f.x) * f.lado < Math.min(50, f.golpe!.alcance + 10));
    if (!q) return;
    this.seqSino = f.seq; q.tocando = SINO.isca; q.recarga = SINO.recarga; this.som('sino', q.x, q.y); this.tremor = 2;
    Object.assign(this.ouvido, { x: q.x, y: q.y, idade: 0, isca: SINO.isca });
    this.msg = 'O sino chamou a Sineira. Saia de perto!';
  }

  private vai(estado: EstadoS) { this.s.estado = estado; this.s.t = 0; this.s.acertou = false; }
  private descansa(pausa: number) { this.s.pausa = pausa; this.vai('volta'); }
  private solta(dano: number, vel: number, max: number) { this.ondasSom.push({ x: this.s.x, y: this.s.y, r: R.raio, vel, dano, max, passou: false }); }

  /** Posição do badalo no chão durante a varrida. */
  get badalo() {
    const s = this.s, k = limita(s.t / R.varrida.ativo, 0, 1), a = (-115 + 230 * k) * Math.PI / 180;
    return { x: s.x + s.lado * Math.cos(a) * s.raioVarrida, y: s.y + Math.sin(a) * s.raioVarrida * 0.5, a };
  }

  private sineira(dt: number) {
    const s = this.s, f = this.f, o = this.ouvido;
    s.t += dt; s.flash -= dt; s.impacto = Math.max(0, s.impacto - 5 * dt);
    if (s.estado === 'morta') return;
    if (f.estado === 'morto') { if (s.estado !== 'escuta') { s.altura = 0; this.vai('escuta'); } return; }
    const longe = dist(o.x, o.y, s.x, s.y), raiva = this.fase2 ? FURIA.sineira.aviso : 1, folga = this.fase2 ? FURIA.sineira.pausa : 1;
    switch (s.estado) {
      case 'escuta': {
        if (o.idade > R.silencio) { if (s.t > 0.6) { this.vai('eco'); this.som('onda', s.x, s.y); this.solta(0, 150, 330); } break; }
        if (Math.abs(o.x - s.x) > 6) s.lado = o.x > s.x ? 1 : -1;
        if (longe > R.raio + 22) { const n = Math.hypot(o.x - s.x, o.y - s.y) || 1; s.x += (o.x - s.x) / n * R.passo * dt; s.y += (o.y - s.y) / n * R.passo * 0.6 * dt; }
        if (s.t < s.pausa * folga) break;
        if (o.isca > 0) { this.preparaSalto(); break; }
        s.seq++;
        if (this.fase2 && s.seq % 3 === 0) { s.batidas = 0; this.som('aviso', s.x, s.y); this.vai('preparaDobre'); }
        else if (longe < R.varrida.alcance && s.seq % 3 !== 1) { s.raioVarrida = limita(longe, 46, 80); this.som('aviso', s.x, s.y); this.vai('preparaVarrida'); }
        else this.preparaSalto();
        break;
      }
      case 'preparaVarrida': if (s.t >= R.varrida.prepara * raiva) { this.som('varre', s.x, s.y); this.vai('varrida'); } break;
      case 'varrida': {
        const b = this.badalo;
        if (!s.acertou && !this.invencivel && dist(f.x, f.y, b.x, b.y) < R.varrida.largura) { s.acertou = true; this.apanha(R.varrida.dano, f.x > s.x ? 1 : -1); }
        if (s.t >= R.varrida.ativo) this.descansa(R.varrida.volta);
        break;
      }
      case 'preparaSalto': if (s.t >= R.salto.prepara * raiva) this.vai('salto'); break;
      case 'salto': {
        const k = limita(s.t / R.salto.ar, 0, 1);
        s.x = s.de.x + (s.para.x - s.de.x) * k; s.y = s.de.y + (s.para.y - s.de.y) * k; s.altura = Math.sin(k * Math.PI) * 46;
        if (k >= 1) this.aterrissa();
        break;
      }
      case 'preparaDobre': if (s.t >= R.dobre.prepara) this.vai('dobre'); break;
      case 'dobre':
        if (s.t >= s.batidas * R.dobre.intervalo && s.batidas < R.dobre.vezes) { s.batidas++; this.som('sino', s.x, s.y); this.tremor = 3; this.solta(R.dobre.dano, 105, 260); }
        if (s.t >= R.dobre.vezes * R.dobre.intervalo) this.descansa(R.dobre.volta);
        break;
      case 'eco': if (s.t >= 1.4) { s.pausa = 0.3; this.vai('escuta'); } break;
      case 'volta': if (s.t >= s.pausa) { s.pausa = R.pausa; this.vai('escuta'); } break;
      case 'atordoada': if (s.t >= R.atordoada) { s.pausa = 0.5; this.vai('escuta'); }
    }
    s.x = limita(s.x, ARENA.x0 + 26, ARENA.x1 - 26); s.y = limita(s.y, 112, 150);
  }

  private preparaSalto() {
    const s = this.s, o = this.ouvido;
    s.de = { x: s.x, y: s.y }; s.para = { x: limita(o.x, ARENA.x0 + 26, ARENA.x1 - 26), y: limita(o.y, 112, 150) };
    this.som('aviso', s.x, s.y); this.vai('preparaSalto');
  }

  private aterrissa() {
    const s = this.s, f = this.f, lado: Lado = f.x > s.x ? 1 : -1;
    s.altura = 0; this.tremor = 6; this.som('pancada', s.x, s.y);
    if (!this.invencivel && dist(f.x, f.y, s.x, s.y) < R.salto.alcance) this.apanha(R.salto.dano, lado);
    const sino = this.sinos.find(q => q.tocando > -0.8 && Math.abs(q.x - s.x) < 34);
    if (sino) { // caiu na isca
      sino.tocando = 0; this.ouvido.isca = 0; s.impacto = 0; this.vai('atordoada'); this.msg = 'Ela ficou tonta com o sino. Ataque!';
    } else { this.solta(R.salto.onda, 120, 130); this.descansa(R.salto.volta); }
  }

  private propaga(dt: number) {
    const f = this.f;
    for (const q of this.ondasSom) {
      q.r += q.vel * dt;
      if (q.passou || Math.abs(dist(f.x, f.y, q.x, q.y) - q.r) > 6) continue;
      if (q.dano && this.invencivel) continue;
      q.passou = true;
      if (q.dano) this.apanha(q.dano, f.x > q.x ? 1 : -1);
      else if (this.ouvido.isca <= 0) { Object.assign(this.ouvido, { x: f.x, y: f.y, idade: 0 }); this.som('ouviu', this.s.x, this.s.y); }
    }
    this.ondasSom = this.ondasSom.filter(q => q.r < q.max);
  }

  protected multiplica() { return this.s.estado === 'atordoada' ? R.danoTonta : this.s.estado === 'dobre' || this.s.estado === 'preparaDobre' ? R.danoRachadura : 1; }

  protected reage(_r: Alvo, impacto: number) {
    const s = this.s, antes = s.impacto - impacto;
    if (s.vida <= 0) {
      s.vida = 0; s.altura = 0; this.vai('morta'); this.ondasSom = []; this.cai(s.x + s.lado * 30, s.y + 8, 'badalo'); this.tremor = 8; this.som('caiu', s.x, s.y); this.som('sino', s.x, s.y);
      this.msg = 'A Sineira calou. O porto ficou sem voz.';
    } else if (s.impacto >= R.equilibrio && antes < R.equilibrio && s.estado !== 'atordoada') { s.impacto = 0; this.vai('atordoada'); this.msg = 'Ela perdeu o equilíbrio. Ataque!'; }
  }

  protected prende(o: { x: number; y: number }) {
    o.x = limita(o.x, ARENA.x0, ARENA.x1); o.y = limita(o.y, ARENA.y0, ARENA.y1);
    const s = this.s; // super() chama antes de ela existir
    if (!s || o !== this.f || this.f.salto || s.altura > 12 || s.estado === 'morta') return;
    const d = dist(o.x, o.y, s.x, s.y) || 1;
    if (d < s.raio) { o.x = limita(s.x + ((o.x - s.x) || 1) / d * s.raio, ARENA.x0, ARENA.x1); o.y = limita(s.y + (o.y - s.y) / d * s.raio, ARENA.y0, ARENA.y1); }
  }
}
