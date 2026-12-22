import { describe, expect, it } from 'vitest';
import { leOpcoes } from './opcoes';

const cofre = (v: string | null) => ({ getItem: () => v, setItem: () => {} });
describe('opções', () => {
  it('sem nada guardado, vem o padrão', () => {
    expect(leOpcoes(cofre(null))).toEqual({ musica: 7, efeitos: 8, tremor: true, texto: false, vibra: true });
  });
  it('lê o que foi guardado', () => {
    expect(leOpcoes(cofre(JSON.stringify({ musica: 3, efeitos: 0, tremor: false, texto: true, vibra: false })))).toEqual({ musica: 3, efeitos: 0, tremor: false, texto: true, vibra: false });
  });
  it('valor estranho volta ao padrão, sem erro', () => {
    expect(leOpcoes(cofre('{"musica": 99, "efeitos": "alto", "tremor": 1}'))).toMatchObject({ musica: 7, efeitos: 8, tremor: true });
    expect(leOpcoes(cofre('isto não é json'))).toMatchObject({ musica: 7 });
  });
});
