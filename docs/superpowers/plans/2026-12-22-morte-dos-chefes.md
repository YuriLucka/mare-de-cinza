# Morte dos chefes: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cada chefe morre de um jeito próprio, vira algo da história e deixa uma peça que o jogador pega com E antes da tela de vitória.

**Architecture:** O `Mundo` ganha a relíquia (`reliquia`) e o método `cai(x, y)`, que substitui o `venceu = true` nas cinco lutas. `venceu` só vira verdadeiro na coleta. Cada `desenho*.ts` desenha a morte própria a partir de `estado === 'morto'` e `t`, trocando o efeito `falha` atual (o chefe se desfazendo na tela). Os amuletos mantêm os ids e ganham nomes e desenhos novos, e entra o amuleto `concha`.

**Tech Stack:** TypeScript, Phaser 4, Vite, Vitest. A arte é em JS, pixel a pixel.

**Spec:** `docs/superpowers/specs/2026-12-22-morte-dos-chefes-design.md`

## Global Constraints

- Os ids `badalo`, `lanterna`, `odre` e `alianca` não mudam. Entra `concha`, da fase 6.
- O efeito dos amuletos não muda.
- O visual dos chefes vivos não muda. O da Sineira viva é intocável.
- A morte dura `MORTE.dura = 3.4` segundos, em `regras.ts`. A peça aparece ao fim dela.
- Raio de coleta: 24 px. Tecla E, ou o botão de abrir no celular.
- Textos em pt-BR, sem emoji. O repo não tem git: cada tarefa termina com a suíte e o build passando.

## Review Focus

- O jogador fica parado longe da peça: a luta não termina sozinha, e a tela de morte não aparece. Teste na Tarefa 1.
- Restos de perigo, como uma onda ou um cristal já lançado, acertam depois da queda: o faroleiro não toma dano depois de `chefeCaiu`. Teste na Tarefa 1.
- Save antigo com o badalo em uso continua mostrando o badalo, agora com o nome novo. Teste na Tarefa 2.
- R (recomeçar) durante a morte: a luta volta do zero, sem a relíquia. Coberto, porque R cria um mundo novo.
- No celular, o botão de abrir aparece perto da peça. Conferir no print da Tarefa 7.

---

### Task 1: relíquia e queda no `Mundo`

**Files:**
- Modify: `src/jogo/mundo.ts` (campos, `passo`, `apanha`), `src/jogo/regras.ts` (`MORTE`)
- Test: `src/jogo/reliquia.test.ts`

**Interfaces:**
- Produces: `chefeCaiu: boolean`; `reliquia: { x: number; y: number; t: number; amuleto: Amuleto } | null`; `protected cai(x: number, y: number, a: Amuleto): void`; `get reliquiaPronta(): boolean`, que vale `t >= MORTE.dura`; `get pertoDaReliquia(): boolean`.
- Produces: `MORTE = { dura: 3.4, raio: 24 }`.

- [ ] Testes, numa subclasse mínima de `Mundo` que chama `cai`:
  - depois de `cai`, `venceu === false` e `reliquiaPronta === false`;
  - depois de 3.4 s, `reliquiaPronta === true`, e `venceu` continua falso enquanto ninguém abre;
  - abrir a menos de 24 px vira `venceu = true`, e a `msg` contém o nome do amuleto;
  - abrir a 40 px não faz nada;
  - depois de `cai`, `apanha(50, 1)` não muda `f.chama`.
- [ ] Rodar o arquivo. Esperado: falha, porque `cai` ainda não existe.
- [ ] Implementar. A relíquia anda `t += dt` em `passo`. O E aberto perto dela, com `f.estado === 'livre'`, marca `venceu`, `som('achado')` e a mensagem `Você pegou: ${nome}. ${efeito}.`. `apanha` devolve logo no começo se `chefeCaiu`.
- [ ] Rodar a suíte.

### Task 2: amuletos novos

**Files:**
- Modify: `src/jogo/amuletos.ts`, `src/arte/itens.js` (desenhos `badalo`, `lanterna`, `odre`, `alianca`, `concha` em `ITENS`), `src/bolsa.ts` (carta)
- Test: `src/jogo/jornada.test.ts`

- [ ] Testes:
  - `AMULETOS.badalo.nome === 'Coroa do sino'`, `lanterna` é 'Lanterna falsa', `odre` é 'Máscara de chafariz', `alianca` é 'Aliança salgada' e `concha` é 'Lasca da concha' com `fase: 6`;
  - `vence(j, 6, t)` devolve `amuleto: 'concha'`;
  - `le()` de um save com `uso: ['badalo']` mantém `['badalo']`.
- [ ] Trocar os nomes e incluir `concha`, com efeito 'a carta mostra o que falta achar em cada bairro'. As descrições de efeito existentes ficam como estão.
- [ ] Desenhar as cinco peças em `ITENS`, no tamanho dos amuletos atuais, cerca de 16x16:
  - coroa: um arco de bronze com dentes;
  - lanterna falsa: gaiola de bronze apagada;
  - máscara: rosto de pedra com a boca de bica;
  - aliança: anel com grãos de sal;
  - lasca: espiral de concha.
- [ ] Carta: com `concha` na jornada, a linha de cada bairro diz quais esconderijos e travas faltam, pelo nome do item.
- [ ] Rodar a suíte.

### Task 3: as cinco lutas usam `cai`

**Files:**
- Modify: `src/jogo/arena.ts:157`, `naufragador.ts:193`, `aguadeiro.ts:227`, `salina.ts:237`, `cthulhu.ts:113`
- Test: o teste "dá para vencer" de cada luta

- [ ] Mudar o robô de cada teste: depois de `chefeCaiu`, ele anda até `reliquia` e abre. A condição de parada passa a ser `venceu`. Esperado: falha, porque a luta ainda vence sem coleta.
- [ ] Trocar `this.venceu = true` por `this.cai(x, y, amuleto)`, com a posição da peça:
  - Sineira: à frente da estátua, `s.x + 30, s.y + 8`;
  - Naufragador: `n.x, n.y + 6`;
  - Aguadeiro: `a.x, a.y`;
  - Viúva: `v.x - 20, v.y + 6`;
  - Cthulhu: na beira do cais, `160, 150`.
- [ ] Rodar a suíte. Todos os robôs vencem.

### Task 4: `main.ts`

**Files:**
- Modify: `src/main.ts:178`

- [ ] Com `venceu`, o atraso até o placar cai para 1.2 s nas lutas de chefe, porque a morte já passou. Cthulhu fica com 2 s.
- [ ] Mostrar a dica "Pegue o que ele deixou (E)" quando `reliquiaPronta` for verdadeira e a peça ainda não tiver sido pega. Usar o mesmo canal de `msg`, uma vez só.
- [ ] No celular, o botão de abrir acende com `pertoDaReliquia`, do mesmo jeito que acende perto da arca.
- [ ] Build.

### Task 5: morte da Sineira e do Naufragador

**Files:**
- Modify: `src/desenhoArena.ts` e `src/arte/<arquivo da Sineira>` (só uma função nova de morte; a Sineira viva fica intocada), `src/desenhoNaufragador.ts`, `src/arte/naufragador.js`

Todo desenho é função de `k = t / MORTE.dura`, de 0 a 1, e depois disso o resto fica parado no cenário.
- [ ] Sineira:
  - k < 0.25: o sino treme e uma rachadura desce;
  - até 0.5: um toque, com anel de som e `som('sino')` baixo;
  - até 0.85: o sino abre, e a mulher ajoelha e fica cor de bronze;
  - fim: a estátua de bronze fica, e a coroa rola até a posição da relíquia.
- [ ] Naufragador:
  - k < 0.3: a lanterna pisca e apaga;
  - até 0.7: as tábuas caem para os lados;
  - fim: sobra a proa em pé, com o afogado preso como carranca, e a lanterna falsa no chão.
- [ ] A peça no chão: `ITENS[amuleto]` com brilho pulsando e uma luz de 30.
- [ ] Prints de cada morte em k = 0.1, 0.4, 0.8 e 1.2, e conferir.

### Task 6: morte do Aguadeiro, da Viúva e de Cthulhu

**Files:**
- Modify: `src/desenhoAguadeiro.ts`, `src/arte/aguadeiro.js`, `src/desenhoSalina.ts`, `src/arte/viuva.js`, `src/desenhoCthulhu.ts`, `src/arte/cthulhu.js`

- [ ] Aguadeiro:
  - k < 0.3: o tonel incha e estoura, com respingos;
  - até 0.8: o corpo vira água e uma língua de água corre até a borda de baixo da tela;
  - fim: a poça fica com reflexo, e a máscara seca no chão.
- [ ] Viúva:
  - k < 0.4: o vento arranca grãos do vestido, em partículas que seguem `vento`;
  - até 0.8: ela encolhe até virar um pilar com a forma dela;
  - fim: o pilar fica de costas para o jogador, olhando o mar, com a aliança na base.
- [ ] Cthulhu: os olhos fecham e ele afunda. A água sobe pela tela até cobrir o cais de baixo, mas não o faroleiro. A lasca fica na beira.
- [ ] Prints em 4 momentos para cada um, e conferir.

### Task 7: conferência no jogo

- [ ] Build, preview e uma luta inteira por chefe com `?livre`, usando o robô do teste num script do puppeteer até a coleta. Print da tela de vitória e do botão de abrir no celular (844x390).
- [ ] Atualizar o README, se ele citar os nomes antigos dos amuletos.
