import { describe, expect, it } from 'vitest';
import { Travessia, TEMPO } from './travessia';
import { Cisterna } from './jogo/aguadeiro';
import { Bairro } from './jogo/bairro';
import { saidaDe, ENTRADAS } from './desenhoPassagens';
import { MORTE } from './jogo/regras';

const DT = 1 / 60;
const roda = (v: Travessia, s: number) => { for (let t = 0; t < s && !v.fim; t += DT) v.passo(DT); };

describe('travessia', () => {
  it('depois do Aguadeiro, o faroleiro anda até o cano, a carta mostra o caminho e a travessia acaba', () => {
    const m: any = new Cisterna(); m.a.vida = 0; m.reage(m.a, 0); for (let s = 0; s < MORTE.dura + 0.5; s += DT) m.passo({ x: 0, y: 0 }, DT);
    m.pegou = true; m.venceu = true; m.f.x = 60; m.f.y = 150;
    const alvo = saidaDe(m)!.alvo, v = new Travessia({ sai: { mundo: m, alvo }, meio: { tipo: 'carta', de: 2, para: 3, paradas: [] }, frase: 'O cano seco sobe.' });
    roda(v, TEMPO.maxAnda); expect(v.etapa).not.toBe('anda'); expect(Math.hypot(m.f.x - alvo.x, m.f.y - alvo.y)).toBeLessThan(8);
    roda(v, TEMPO.entra + 1); expect(v.etapa).toBe('meio'); expect(v.texto).toBe('O cano seco sobe.');
    roda(v, TEMPO.carta + 0.1); expect(v.fim).toBe(true);
  });
  it('do bairro para o chefe, ele entra pela porta e a tela fica no escuro, sem carta', () => {
    const m: any = new Bairro('doca'); m.bichos = []; m.f.x = m.def.porta - 40; m.f.y = 120;
    const v = new Travessia({ sai: { mundo: m, alvo: { x: m.def.porta, y: m.def.sala.y0 + 2 } }, meio: { tipo: 'porta' }, frase: '' });
    roda(v, 8); expect(v.fim).toBe(true); expect(v.texto).toBe('');
  });
  it('pular encerra na hora', () => { const v = new Travessia({ sai: { mundo: new Cisterna(), alvo: { x: 0, y: 0 } }, meio: { tipo: 'porta' }, frase: '' }); v.pula(); expect(v.fim).toBe(true); });
  it('todo bairro depois da rua tem a outra ponta de uma passagem', () => { for (const id of ['doca', 'aqueduto', 'estrada', 'fundo'] as const) expect(ENTRADAS[id]).toBeTruthy(); });
});
