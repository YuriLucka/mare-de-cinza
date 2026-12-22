// Rua do porto, o primeiro bairro: Redeiros pela rua e moreias que sobem pela mureta.
import { Bairro } from './bairro';
import type { Alvo, Redeiro } from './mundo';
import { RUA as R } from './regras';

export class RuaDoPorto extends Bairro {
  private doLodo = false; private chaveiro: Redeiro;
  constructor(noFarolete = false) {
    super('rua', noFarolete);
    this.redeiros = R.redeiros.filter(([x]) => !noFarolete || x > R.farolete.x).map(([x, y]) => this.novoRedeiro(x, y));
    this.chaveiro = this.redeiros.at(-2)!;
  }
  protected reage(r: Alvo, impacto: number) {
    super.reage(r, impacto);
    if (r === this.chaveiro && r.vida <= 0 && !this.temChave) { this.temChave = true; this.msg = 'O Redeiro levava a chave de um cofre.'; this.som('achado'); }
  }
  protected encontros() {
    const f = this.f; if (this.doLodo || f.x <= R.moreias) return;
    this.doLodo = true; this.moreias = [this.novaMoreia(Math.max(R.sala.x0, f.x - 170), 112, Math.PI, 2.6), this.novaMoreia(f.x + 170, 160, 0, 1.4)]; // uma de cada lado da tela
    this.msg = 'Moreias subiram pela mureta. Elas temem a luz forte: com a chama baixa, perdem o medo.'; this.som('aviso');
  }
}
