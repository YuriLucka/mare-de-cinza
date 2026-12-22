# Maré de Cinza: morte única de cada chefe e a peça que ele deixa

Data: 2026-12-22

## Por quê

Hoje os chefes só se desfazem na tela e somem. O usuário quer que cada um morra de um jeito próprio, se transforme em algo que faça sentido na história e deixe uma peça de si que o faroleiro pega.

## Decidido pelo usuário

- Cada chefe tem uma morte única.
- A peça é um pedaço do próprio chefe, como a coroa ou uma lasca do sino da Sineira.
- As peças substituem os amuletos que os chefes já deixam. O efeito de cada um continua o mesmo.
- A cena acontece dentro da própria luta, e o jogador anda até a peça e a pega com E.

## Mortes e peças

| Chefe | Morte e transformação | Peça (nome novo) | Id que se mantém |
|---|---|---|---|
| Sineira | O sino racha e solta um último toque baixo. A mulher ajoelha e vira estátua de bronze. A borda do sino se solta e rola. | Coroa do sino | `badalo` |
| Naufragador | A luz falsa pisca e apaga. O casco desmorona em tábuas, e o afogado fica na proa como carranca. | Lanterna falsa | `lanterna` |
| Aguadeiro | O tonel estoura. A água escorre pelo chão em direção à borda do mar, e ele some junto. Sobra a máscara, seca. | Máscara de chafariz | `odre` |
| Viúva do Sal | O vento esfarela o vestido. Fica um pilar de sal com a forma dela, olhando o mar. | Aliança salgada | `alianca` |
| Cthulhu | Fecha os olhos e afunda. A água volta a cobrir o cais devagar. | Lasca da concha (peça nova) | `concha` |

A Lasca da concha serve depois do fim: com ela, a carta náutica mostra quais esconderijos e passagens ainda faltam em cada bairro.

## Como funciona

1. A vida do chefe chega a zero. Ele entra na morte própria, que dura de 3 a 4 segundos. O chefe não fere mais ninguém, mas o jogador continua se mexendo.
2. Ao fim da animação, a peça aparece no chão, brilhando, e fica parada. A transformação, seja estátua, carranca, poça, pilar ou mar, continua no cenário.
3. O jogador chega a 24 px da peça e aperta E. Aparece "Você pegou: <nome>. <efeito>", e só então `venceu` vira verdadeiro e vem a tela de vitória.
4. Se o jogador morrer antes de pegar a peça, o que só acontece se algo do cenário ainda ferir, a luta conta como vencida mesmo assim.

## Fora do escopo

- Mudar efeitos de amuletos.
- Mudar o visual dos chefes vivos.
- Morte dos inimigos comuns.

## Para quem for construir

- Os ids dos amuletos não mudam (`badalo`, `lanterna`, `odre`, `alianca`). Muda só o nome e o desenho, e entra `concha` (fase 6).
- `venceu` passa a ser marcado na coleta. Uma flag nova, `chefeCaiu`, para o golpe e a IA no instante da morte.
- Cada `desenho*.ts` troca o `falha` (dissolver) pela animação própria. O desenho da peça entra em `ITENS`.
- Testes: a luta só termina depois da coleta; a peça aparece depois da animação; os ids salvos antigos continuam válidos; morrer depois da queda do chefe ainda conta a vitória.
- Prints de cada morte em 4 momentos, para conferir.
