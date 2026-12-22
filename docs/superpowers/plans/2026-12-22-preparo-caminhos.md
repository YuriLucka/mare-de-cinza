# Preparo, caminhos e ordem livre: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fazer a Bolsa e a volta a bairros antigos importarem: o equipamento certo vence o sentido de cada chefe (C), algumas armas abrem passagens (A) e os três chefes do meio ficam em ordem livre (B).

**Architecture:** As regras de preparo ficam em um arquivo de dados novo, `src/jogo/preparo.ts`. `efeitos()` ganha fatores novos, e cada chefe lê o seu fator no ponto onde já percebe o faroleiro. As travas são dados em `BAIRROS`, com lógica em `bairro.ts` e desenho em `arte/bairros.js`. A ordem livre muda só `liberada` e `ondeParou`.

**Tech Stack:** TypeScript, Phaser 4, Vite, Vitest. A arte é em JS, desenhada pixel a pixel.

**Spec:** `docs/superpowers/specs/2026-12-22-preparo-caminhos-design.md`

## Global Constraints

- Ids das fases 1 a 10 não mudam. Progresso salvo antigo continua válido.
- Sem a peça, todo chefe continua vencível. O robô de teste de cada chefe precisa vencer com o equipamento inicial.
- Números de equilíbrio ficam em `src/jogo/regras.ts`.
- Textos em pt-BR, sem emoji. Visual da Sineira e proporção do faroleiro não mudam.
- O repo não tem git. Cada tarefa termina com `npx vitest run` e `npm run build` passando, no lugar do commit.

## Review Focus

- Progresso salvo antigo, com a fase 3 vencida e a 8 não: abre o que já abria e não trava nada. Teste na Tarefa 9.
- Trocar de peça no farolete no meio da jornada vale na luta seguinte, sem recarregar. Teste na Tarefa 1, porque `efeitos` lê a mochila na hora.
- Uma trava aberta continua aberta ao voltar ao bairro. Fica salva em `mochila.travas`. Teste na Tarefa 7.
- O jogador chega a uma trava sem a arma: aparece a pista, nada quebra, e o golpe com a arma errada não abre. Teste na Tarefa 7.
- No celular, a marca "contra" da Bolsa cabe na linha do item. Conferir no print da Tarefa 6.

---

### Task 1: dados do preparo e fatores novos em `efeitos`

**Files:**
- Create: `src/jogo/preparo.ts`
- Modify: `src/jogo/itens.ts` (função `efeitos`, linha 100), `src/jogo/regras.ts` (novo `PREPARO`)
- Test: `src/jogo/preparo.test.ts`

**Interfaces:**
- Produces: `CONTRA: Record<2|3|4|5|6, { pecas: Peca[]; pista: string }>`; `contraDe(p: Peca): Chefe[]`; em `efeitos`, os campos novos `cheiro`, `pisada` e `olhar`, todos números.
- Produces, em `regras.ts`: `PREPARO = { feltro: 0.35, capuz: 0.8, mudo: 0.7, cega: 0.45, chumbo: 0.3, peixe: 1.6, ambar: 0.4, lente: 0.55 }`.

- [ ] Escrever o teste `preparo.test.ts`:
  - toda peça em `CONTRA` existe em `PECAS` e está em algum `BAIRROS[...].esconde` (depois da Tarefa 7, num esconderijo ou numa trava);
  - com o equipamento inicial, `efeitos(...)` dá `cheiro === 1.6`, `pisada === 1` e `olhar === 1`;
  - com `oleo = 'ambar'`, `cheiro === 0.4`; com `botas = 'chumbo'`, `pisada === 0.3`; com `lanterna = 'lente'`, `olhar === 0.55`;
  - com `botas = 'feltro'`, `barulho` fica em 0.35 ou menos; com `lanterna = 'cega'`, `visto` fica em 0.45 ou menos.
- [ ] Rodar `npx vitest run src/jogo/preparo.test.ts`. Esperado: falha.
- [ ] Implementar `CONTRA` com as frases de pista da porta:
  - 2, Sineira: "Ela não enxerga. Ouve cada passo.";
  - 3, Naufragador: "Ele caça pela luz. Esconda a chama.";
  - 4, Aguadeiro: "Ele sente a água tremer sob os pés.";
  - 5, Viúva: "Ela fareja. O óleo de peixe vai entregar você.";
  - 6, Cthulhu: "Não encare. Os olhos dele enlouquecem.".
- [ ] Trocar os fatores de `efeitos` pelos de `PREPARO`: feltro, capuz, mudo e cega passam a usar os valores novos.
- [ ] Rodar a suíte toda. Esperado: os testes novos passam. Se algum teste antigo de chefe cair por causa dos números, anotar o caso para a tarefa do chefe.

### Task 2: Sineira ouve mais longe sem feltro

**Files:**
- Modify: `src/jogo/regras.ts` (`SINEIRA.audicao`), `src/jogo/arena.ts:39`
- Test: `src/jogo/arena.test.ts`

- [ ] Teste "feltro engana a Sineira": a 250 px dela, um passo correndo com botas de couro move `ouvido`; com feltro, não move.
- [ ] Subir `SINEIRA.audicao` de 340 para 420. O cálculo de `barulho` já multiplica por `ef.barulho`, então nada mais muda.
- [ ] Rodar a suíte. O robô "dá para vencer" da Sineira segue vencendo com o equipamento inicial. Se não vencer, baixar `audicao` até ele vencer.

### Task 3: Naufragador enxerga o facho mais curto com a lanterna cega

**Files:**
- Modify: `src/jogo/naufragador.ts:44` (`iluminado`), `src/jogo/regras.ts` (`NAUFRAGADOR.facho`, novo campo com o alcance, 260)
- Test: `src/jogo/naufragador.test.ts`

- [ ] Teste: o faroleiro no centro do facho, a 200 px, fica `iluminado` com `latao` e não fica com `cega`.
- [ ] `iluminado` passa a exigir `q.frente < R.facho * this.ef.visto`.
- [ ] Rodar a suíte. O robô atual continua vencendo.

### Task 4: Aguadeiro e Viúva

**Files:**
- Modify: `src/jogo/aguadeiro.ts:66`, `src/jogo/salina.ts:82` e o `fareja` da linha 92
- Test: `src/jogo/aguadeiro.test.ts`, `src/jogo/salina.test.ts`

- [ ] Teste do Aguadeiro: um passo na água a 150 px muda `sentido` com `couro` e não muda com `chumbo`.
- [ ] O passo chama `this.sente(f.x, f.y, (e.devagar ? R.sente.leve : R.sente.passo) * this.ef.pisada)`.
- [ ] Teste da Viúva: em 3 s de fumaça parada a 120 px, ela fareja com `peixe` e não fareja com `ambar`.
- [ ] O rastro de fumaça do faroleiro usa `R.fumo.dura * this.ef.cheiro`. O querosene continua igual, porque é a isca dela.
- [ ] Rodar a suíte, com os robôs dos dois vencendo.

### Task 5: Cthulhu

**Files:**
- Modify: `src/jogo/cthulhu.ts:96`
- Test: `src/jogo/cthulhu.test.ts`

- [ ] Teste: 2 s parado no olhar enche `loucura` pelo menos 40% menos com `lente`.
- [ ] Linha 96: `this.loucura += O.enche * dt * this.ef.olhar`.
- [ ] Rodar a suíte.

### Task 6: pistas na porta, na Bolsa e na morte

**Files:**
- Modify: `src/jogo/bairro.ts:98-100` (porta), `src/bolsa.ts:82` (lista de peças), `src/bolsa.css`, `src/main.ts:178` (placar de morte)
- Test: `src/jogo/bairro.test.ts`

**Interfaces:**
- Consumes: `CONTRA`, `contraDe` da Tarefa 1; `CHEFE_DE: Partial<Record<NomeBairro, Chefe>>`, criado em `preparo.ts` (rua 2, doca 3, aqueduto 4, estrada 5, fundo 6).

- [ ] Teste: chegar à porta de um bairro deixa `msg` contendo `CONTRA[chefe].pista`.
- [ ] Porta: ao abrir, `msg = D.abriu + ' ' + CONTRA[chefe].pista`.
- [ ] Bolsa: no item que engana o chefe do distrito atual, acrescentar `<i class="contra">Contra ${nome do chefe}</i>`. Estilo: cor da brasa e fonte pequena.
- [ ] Morte na luta contra um chefe, sem nenhuma peça de `CONTRA` vestida: o texto do placar passa a ser a pista.
- [ ] Build, preview e print da Bolsa no tamanho de celular deitado (844x390). Conferir que a marca cabe na linha.

### Task 7: travas, lógica e dados

**Files:**
- Modify: `src/jogo/bairros.ts` (tipo `Trava` e campo `travas` em `Bairro0`), `src/jogo/bairro.ts`, `src/jogo/itens.ts` (`Mochila.travas: string[]`, aceito em `leMochila`)
- Test: `src/jogo/bairro.test.ts`

**Interfaces:**
- Produces: `interface Trava { id: string; tipo: 'ponte' | 'parede' | 'farolete'; x: number; y: number; arma: 'arpao' | 'ancora' | 'croque'; premio: Item | Material | 'atalho'; pista: string }`.
- Produces: `Bairro.travas: (Trava & { aberta: boolean })[]`. `id` é único no jogo, no formato `doca-parede-1`.

- [ ] Testes:
  - golpe com a arma certa a até 24 px abre a trava e soma em `mochila.travas`;
  - com a arma errada não abre, e `msg` mostra a pista;
  - ao recriar o bairro com a mesma mochila, a trava continua aberta;
  - toda trava tem pista, arma e prêmio;
  - todo bairro tem de 2 a 3 travas, e pelo menos uma pede uma arma que só se acha num bairro mais adiante na `ORDEM` (a rua conta o croque e a âncora como "mais adiante");
  - nenhum prêmio é peça de `CONTRA` do chefe do mesmo bairro.
  - pelo menos 2 travas têm como prêmio uma peça de `CONTRA` de um chefe de outro bairro; essa peça sai do esconderijo onde estava.
- [ ] Implementar. O arpão abre a ponte pela forma de corrente (`transformar`); âncora e croque abrem com golpe normal. Prêmio `atalho` põe um farolete extra perto da porta, usando o mesmo mecanismo do farolete atual. Prêmio material soma 3 em `mat`.
- [ ] Distribuir 12 travas pelos 5 bairros, com posições longe dos esconderijos que já existem.
- [ ] Rodar a suíte.

### Task 8: travas, desenho e carta

**Files:**
- Modify: `src/arte/bairros.js` (desenhos `ponte`, `parede`, `faroleteApagado`, cada um com estado fechado e aberto), `src/desenhoBairro.ts`, `src/arte/carta.js`

- [ ] Desenhar as três travas no estilo dos esconderijos.
- [ ] A carta náutica marca as travas vistas: um x se fechada, um círculo se aberta. Continua sem minimapa.
- [ ] Ao chegar a 40 px de uma trava fechada, mostrar a pista uma vez.
- [ ] Gerar prints das travas na doca, fechadas e abertas, e conferir.

### Task 9: ordem livre

**Files:**
- Modify: `src/jogo/jornada.ts` (`liberada`, `ondeParou`), `src/jogo/amuletos.ts` (descrições), `src/jogo/bairros.ts` (`CAMINHO`)
- Test: `src/jogo/jornada.test.ts`

- [ ] Testes:
  - jornada nova: só a 1 aberta;
  - depois de vencer a 2: as 7, 8 e 9 abertas, e as 3, 4 e 5 fechadas até vencer os bairros delas;
  - a 10 só abre com 3, 4 e 5 vencidos;
  - progresso antigo com 1, 2, 7 e 3 vencidos: abre 8 e 9 e nada some;
  - `ondeParou` devolve o primeiro lugar aberto e não vencido na `ORDEM`.
- [ ] Implementar com um mapa `PRECISA: Record<Fase, Fase[]>`:
  - 1 não precisa de nada;
  - 2 precisa de 1;
  - 7, 8 e 9 precisam de 2;
  - 3 precisa de 7, 4 de 8, e 5 de 9;
  - 10 precisa de 3, 4 e 5;
  - 6 precisa de 10.

  Mantém-se a regra atual de quem já passou por um lugar continuar podendo voltar.
- [ ] As frases de `CAMINHO` de 3 e 4 deixam de apontar para o próximo da fila e passam a dizer "volte ao farolete e escolha outro caminho".
- [ ] Descrições dos amuletos dos chefes ganham "contra quem", por exemplo badalo: "seus golpes desequilibram mais (bom contra o Aguadeiro)".
- [ ] Rodar a suíte e o build, e subir o preview para o usuário jogar.
