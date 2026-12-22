// O que cada chefe deixa para trás. Cabem dois em uso.
export type Amuleto = 'badalo' | 'lanterna' | 'odre' | 'alianca' | 'concha' | 'dente' | 'no' | 'mudo' | 'vidro' | 'cutelo' | 'apito' | 'lencol' | 'mo' | 'ramo';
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
  // fase 0 também: o que os mini-chefes deixam
  cutelo: { nome: 'Cutelo do Peixeiro', efeito: 'seus golpes ferem um pouco mais', fase: 0 },
  apito: { nome: 'Apito do Contramestre', efeito: 'os inimigos demoram mais a ver você', fase: 0 },
  lencol: { nome: 'Lençol torcido', efeito: 'você sofre um pouco menos', fase: 0 },
  mo: { nome: 'Mó partida', efeito: 'você se recupera mais depressa dos golpes', fase: 0 },
  ramo: { nome: 'Ramo de coral branco', efeito: 'a lanterna alcança mais longe', fase: 0 },
};
export const EFEITO = { impacto: 1.3, janela: 1.6, querosene: 14, volta: 30, cutelo: 1.12, apito: 0.85, lencol: 0.9, mo: 0.6, ramo: 1.15 };
export const CABEM = 2;

/** Liga ou desliga um amuleto; com as vagas cheias, sai o mais antigo. */
export const alterna = (uso: Amuleto[], a: Amuleto): Amuleto[] => uso.includes(a) ? uso.filter(q => q !== a) : [...uso, a].slice(-CABEM);
export const amuletoDa = (fase: number) => (Object.keys(AMULETOS) as Amuleto[]).find(a => AMULETOS[a].fase === fase);
