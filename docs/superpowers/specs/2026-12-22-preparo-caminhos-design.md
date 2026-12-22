# Maré de Cinza: preparo, caminhos e ordem livre

Data: 2026-12-22

## Por quê

O usuário jogou e achou o jogo linear: anda sempre para a frente, e dá para terminar sem abrir a Bolsa nem entender os itens. A meta é que olhar a Bolsa, escolher o equipamento e voltar a lugares antigos passem a importar.

## Metas

- C. Cada chefe caça por um sentido, e o equipamento certo muda a luta de verdade.
- A. Algumas armas abrem caminhos nos bairros, e voltar a um bairro antigo com a arma nova rende atalhos e segredos.
- B. Depois da Sineira, o jogador escolhe a ordem dos três chefes do meio.

## Fora do escopo

- Chefe, bairro ou arma nova.
- Mudar o visual da Sineira ou a proporção do faroleiro.
- Árvore de talentos, níveis do personagem ou loja.

## O que seria fracasso

- Um chefe que não se vence sem uma peça. A peça certa ajuda muito, mas sem ela a luta continua possível, só mais difícil.
- Uma peça escondida que o jogador não tem como saber que existe. Toda trava e todo sentido têm uma pista no mundo.
- Progresso salvo que quebra. Os ids 1 a 10 continuam os mesmos.

## Abordagens consideradas

- A, caminhos que pedem itens: mais exploração, mais trabalho.
- B, ordem livre: barata, mas sozinha não aprofunda nada.
- C, preparo por chefe: rápida e resolve direto o problema da Bolsa.

O usuário escolheu fazer as três, nesta ordem: C, depois A, depois B.

## Parte C: preparo por chefe

Cada chefe ganha uma regra forte ligada ao sentido dele. Sem a peça, ele te acha de longe e com frequência. Com a peça, ele perde você com facilidade.

| Chefe | Sentido | Peça que engana | Onde se acha |
|---|---|---|---|
| Sineira | ouve | Solas de feltro; Capuz e Sino mudo somam | Rua (nicho), Doca (arca), Aqueduto (covo) |
| Naufragador | vê a luz | Lanterna cega | Doca (covo) |
| Aguadeiro | sente a água | Botas de chumbo: o passo firme não faz a água tremer | Aqueduto (arca) |
| Viúva do Sal | fareja a fumaça | Óleo de âmbar, que queima sem cheiro. O Óleo de peixe do começo fede e ela te acha de longe | Estrada (nicho) |
| Cthulhu | o olhar enlouquece | Lente de farol, que devolve parte do olhar | Fundo (nicho) |

Os números de quanto cada peça muda ficam em `regras.ts`, para afinar depois de o usuário jogar.

Como o jogador fica sabendo:

- A porta de cada chefe mostra uma frase com a pista do sentido, por exemplo: "Ela fareja. O óleo de peixe vai entregar você."
- Na Bolsa, a peça que engana o chefe do bairro atual ganha uma marca e uma linha "Contra o Naufragador: ...".
- Ao morrer para um chefe sem a peça certa, a tela de morte lembra a pista.

## Parte A: caminhos que pedem armas

Três armas que já existem ganham uso no mundo:

- Arpão (do começo): puxa pontes levadiças e caixas. Usa a forma de corrente que já existe.
- Âncora curta (Doca): quebra paredes rachadas.
- Croque de acendedor (Estrada): acende faroletes apagados, que viram atalhos de viagem.

Cada bairro ganha de duas a três travas. Pelo menos uma de cada bairro só abre com uma arma achada mais tarde, e isso puxa a volta. O que fica atrás de uma trava é um destes: material da oficina, amuleto, página do diário ou um atalho até perto da porta do chefe. Nenhuma trava esconde a peça que engana o chefe do mesmo bairro.

A trava aparece no mundo com desenho próprio (parede rachada, ponte erguida, farolete apagado) e uma frase ao chegar perto. A carta náutica marca as travas já vistas. Ela continua sem minimapa.

## Parte B: ordem livre

Depois da Sineira, Doca, Aqueduto e Estrada abrem juntos, e cada bairro leva ao seu chefe. O Fundo do mar só abre depois de vencer os três. Isso muda apenas `liberada` e `ondeParou` em `jornada.ts`, e um progresso salvo antigo continua valendo.

Para a ordem importar:

- O amuleto de cada chefe já ajuda contra os outros. A descrição dele passa a dizer contra quem ele ajuda.
- Cada bairro esconde, numa trava de outro, uma peça útil contra o chefe de um terceiro. Assim, a ordem escolhida muda o que o jogador leva para cada luta.

## Decidido pelo usuário

- Fazer C, depois A, depois B.
- Itens só vêm de achados, e cada arma tem uma transformação única. Essas regras são antigas e continuam valendo.

## Decisões minhas, para conferir

- Qual peça engana cada chefe (a tabela acima).
- Sem a peça, o chefe fica mais difícil, mas não impossível.
- Arpão, âncora e croque são as três armas que abrem caminhos.
- Doca, Aqueduto e Estrada são os três lugares em ordem livre.

## Para quem for construir

- Os números, a posição exata das travas e as frases.
- Os testes: cada chefe deve ser vencível pelo robô sem a peça, e com ela o dano sofrido deve cair bastante.
- Um teste deve cobrar que toda trava tem pista, recompensa e uma arma que a abre.
