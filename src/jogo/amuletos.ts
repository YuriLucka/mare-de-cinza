// O que cada chefe deixa para trás. Cabem dois em uso.
export type Amuleto = 'badalo' | 'lanterna' | 'odre' | 'alianca' | 'concha' | 'dente' | 'no' | 'mudo' | 'vidro';
export const AMULETOS: Record<Amuleto, { nome: string; efeito: string; fase: number }> = {
  badalo: { nome: 'Coroa do sino', efeito: 'seus golpes desequilibram mais; o Aguadeiro e a Viúva caem mais cedo', fase: 2 },
  lanterna: { nome: 'Lanterna falsa', efeito: 'mais tempo para revidar', fase: 3 },
  odre: { nome: 'Máscara de chafariz', efeito: 'querosene reacende mais', fase: 4 },
  alianca: { nome: 'Aliança salgada', efeito: 'você volta uma vez por luta', fase: 5 },
  concha: { nome: 'Lasca da concha', efeito: 'a carta mostra o que falta achar em cada bairro', fase: 6 },
  // fase 0: achados em esconderijos, não em chefes
  dente: { nome: 'Dente de moreia', efeito: 'golpes pelas costas ferem mais', fase: 0 },
  no: { nome: 'Nó de marujo', efeito: 'o fôlego volta mais depressa', fase: 0 },
  mudo: { nome: 'Sino mudo', efeito: 'tudo o que você faz soa mais baixo', fase: 0 },
  vidro: { nome: 'Vidro do mar', efeito: 'esconderijos e páginas brilham de longe', fase: 0 },
};
export const EFEITO = { impacto: 1.3, janela: 1.6, querosene: 14, volta: 30 };
export const CABEM = 2;

/** Liga ou desliga um amuleto; com as vagas cheias, sai o mais antigo. */
export const alterna = (uso: Amuleto[], a: Amuleto): Amuleto[] => uso.includes(a) ? uso.filter(q => q !== a) : [...uso, a].slice(-CABEM);
export const amuletoDa = (fase: number) => (Object.keys(AMULETOS) as Amuleto[]).find(a => AMULETOS[a].fase === fase);
