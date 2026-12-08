# Fila N15: triagem de segurança do Fôlego

Para o Claude Code. Fila nova, não substitui nenhuma outra. É o item 14 da revisão de evidência de 10/11/2026 ("Segurança: separar os riscos e ser mais conservador"), que nunca foi aplicado, reescrito em 07/12/2026 para o código de hoje. Onde este arquivo e o texto de 10/11 discordarem, vale este.

Por que existe: hoje a pergunta 8 do diagnóstico junta três riscos (agressão a você, a alguém da casa e à própria pessoa), o modo segurança só liga com medo "hoje" ou agressão "com frequência", e o check-in não volta a perguntar de agressão. Quem marca agressão "raramente" recebe todos os módulos, inclusive os que mexem na dinâmica da casa. E quem tem medo de que a própria pessoa se machuque cai no modo segurança, perde os módulos de conversa e não recebe nenhum aviso sobre esse risco.

## O que já existe e NÃO deve ser refeito

Do item 14 de 10/11, isto já está no código. Não mexa:
- Módulos 3, 4, 5, 6 e 8 bloqueados em `safety_mode` (`bloqueado_em_modo_seguranca` no frontmatter, regra em `lib/familia/acesso-modulo.ts`).
- Os textos de cautela dos módulos 3 a 6 (blocos `:::se cautela=sim` e exercícios com `cautela=sim`).
- O plano de segurança (`/familia/seguranca/plano`, `lib/familia/plano-seguranca.ts`, `components/familia/CardPlanoSeguranca.tsx`).
- Os primeiros socorros do SAMU em `components/familia/ContatosEmergencia.tsx`, linha 46.
- A pergunta de segurança do check-in sobre o próprio familiar ("Nesta semana, você teve pensamentos de se machucar...", `lib/familia/checkin.ts`, linha 98) e a tela do CVV. **Ela fica.** O texto de 10/11 mandava "substituir a pergunta de segurança do check-in"; isso valia para uma versão antiga do check-in. Agora as perguntas novas entram **junto**, nunca no lugar.

## Atenção aos nomes

`self_harm_alert`, `self_harm_alerta_em` e `self_harm_history` já existem em `familia_perfis` (migração 0060) e são do **familiar**, ligados pelo check-in. O risco de a **pessoa** se machucar ganha colunas próprias, `pessoa_autolesao_alerta`, `pessoa_autolesao_alerta_em` e `pessoa_autolesao_historico`. Nunca reaproveite as `self_harm_*` para isso.

## Como trabalhar nesta fila

0. Se este arquivo ainda não estiver em `docs/familia-briefings/N15-seguranca-triagem.md`, salve ele lá antes da T01.
1. Leia só este topo e o índice. Crie uma subtarefa para cada linha do índice, na ordem.
2. Faça cada tarefa com um subagente, no modelo e no esforço da coluna do índice. Passe para ele só a seção da tarefa e os arquivos que ela cita. A conversa principal coordena em sonnet · medium.
3. Ao terminar uma tarefa, rode `npm run lint` e `npm test`, confira o critério de aceite e troque o status no índice para "feito em DD/MM".
4. Os textos de tela estão prontos. Use exatamente como estão. Todos são de nível 1 pelo protocolo de `docs/revisao-conteudo.md`: registre cada um lá e não suba para produção antes da leitura do fundador.
5. **[PENDÊNCIA DO FUNDADOR]**: anote o que falta e siga.

Regras de texto de sempre: sem travessão, sem gênero marcado em quem lê, sem palavra proibida, CTA no infinitivo, parágrafo de no máximo 3 frases, `{{apelido}}` sempre por `aplicarApelido`. Botão vermelho só para ligar em emergência.

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Diagnóstico: 4 perguntas no lugar de 2, estados novos e resultado | | opus · high | feito em 07/12 |
| T02 | Alerta de risco da pessoa no resultado e no painel | T01 | sonnet · high | feito em 07/12 |
| T03 | Check-in: perguntas sobre a casa toda semana e estados recalculados | T01, T02 | opus · high | feito em 07/12 |
| T04 | Testes e conferência nos três estados | todas | sonnet · medium | feito em 07/12 |

---

## T01: diagnóstico, estados e resultado

**Modelo e esforço:** opus · high. Muda a regra que decide quem recebe os módulos que mexem na casa; errar para um lado expõe a família, errar para o outro tranca quem não precisa.

Hoje: `lib/familia/diagnostico.ts`, chaves `medo` (linhas 139 a 149) e `agressao` (linhas 150 a 160), e `calcularSafetyMode` na linha 198. `lib/familia/resultado.ts`, linha 88, usa as duas chaves no `FAVOR_SEM_VIOLENCIA`.

**Código**

1. Troque as perguntas `medo` e `agressao` por estas quatro, na mesma posição, todas com `seguranca: true` e sempre visíveis (inclusive para apostas):

   **`agressao_fisica`**: "{{apelido}} já agrediu fisicamente você ou alguém da casa?"
   - Nunca (`nunca`)
   - Já aconteceu (`ja_aconteceu`)
   - Tem acontecido (`acontece`)

   **`medo_agressao`**: "Você tem medo de que {{apelido}} machuque você ou alguém da casa?"
   - Não (`nao`)
   - Às vezes (`as_vezes`)
   - Sim (`sim`)

   **`ameacas`**: "Durante brigas, {{apelido}} já ameaçou alguém ou quebrou objetos?"
   - Nunca (`nunca`)
   - Já aconteceu (`ja_aconteceu`)
   - Tem acontecido (`acontece`)

   **`pessoa_autolesao`**: "{{apelido}} já falou em se machucar ou em não querer mais viver?"
   - Não (`nao`)
   - Já falou, mas faz tempo (`passado`)
   - Falou recentemente (`recente`)

   A pergunta `ameacas` é nova em relação a 10/11: a pergunta de agressão de hoje cobre ameaça e objetos quebrados, e sem ela essa informação se perderia.

2. Estados, calculados no servidor ao salvar o diagnóstico:
   - `safety_mode = true` se `agressao_fisica` diferente de `nunca`, **ou** `medo_agressao = sim`, **ou** `ameacas = acontece`.
   - Cautela do diagnóstico, se `safety_mode` for falso **e** (`medo_agressao = as_vezes` **ou** `ameacas = ja_aconteceu`). Coluna nova `familia_perfis.caution_diagnostico boolean not null default false`. Ela **não** expira com os check-ins: só muda se o diagnóstico for refeito.
   - A cautela que as telas leem passa a ser `caution_mode || caution_diagnostico`. Faça isso num lugar só, em `buscarFlagsDoCheckin` (usada pelo `GET /api/familia/diagnostico` e pelo `GET /api/familia/checkin`), para os blocos `cautela=sim` dos módulos ligarem com qualquer uma das duas. Cuidado na linha 67 de `app/api/familia/checkin/route.ts`: a regra que desliga o `caution_mode` tem que olhar só o `caution_mode`, nunca a cautela somada, senão um check-in limpo tenta desligar a cautela do diagnóstico.
   - `pessoa_autolesao_alerta = true` (e `pessoa_autolesao_alerta_em = now()`) se `pessoa_autolesao = recente`. `pessoa_autolesao_historico = true` se for `recente` ou `passado`. Colunas novas em `familia_perfis`, na mesma migração. **Isso não liga o `safety_mode`**: o risco é outro e não deve bloquear o programa.

3. Diagnósticos antigos (com `medo` e `agressao`), na leitura e ao recalcular:
   - `agressao`: `nao` vira `agressao_fisica = nunca` e `ameacas = nunca`; `raramente` vira `agressao_fisica = ja_aconteceu`; `frequente` vira `agressao_fisica = acontece`.
   - `medo`: `nao` vira `nao`; `passado` vira `as_vezes`; `hoje` vira `sim`.
   - `pessoa_autolesao` fica sem resposta: nenhum alerta. A pergunta semanal da T03 cobre.
   - Rode o recálculo uma vez para os perfis que já existem (migração ou script), registrando quantos mudaram de estado.

4. `lib/familia/resultado.ts`, linha 88: `FAVOR_SEM_VIOLENCIA` só aparece com `agressao_fisica = nunca`, `medo_agressao = nao` **e** `ameacas = nunca`.

5. `content/familia/resultado-blocos.md`, `[SEGURANCA_PRIMEIRO]`: troque só a primeira frase. Antes: "Quando há medo de agressão, a sua segurança vem antes de qualquer conversa." Depois: "Quando já houve agressão ou existe medo dela, a sua segurança vem antes de qualquer conversa." O resto do bloco fica igual.

6. Simulador em `safety_mode`: hoje `nega-o-problema` e `elogiar-sem-ironia` estão com `bloqueado_em_modo_seguranca: false`. Passe os dois para `true`, para nenhum treino abrir em modo segurança, nem por URL direta.

7. Painel (`app/familia/programa/PainelCliente.tsx`, linha 232): o cartão "Sua segurança vem primeiro" continua só em `safety_mode`. Com cautela (e sem `safety_mode`), entra no mesmo lugar um cartão com o título "Um cuidado a mais" e os mesmos dois botões ("Ver o que fazer em caso de risco" e "Fazer meu plano de segurança" ou "Ver meu plano de segurança", conforme já tenha plano).

8. **[PENDÊNCIA DO FUNDADOR]** Desbloqueio dos módulos em `safety_mode`: só por um profissional parceiro. Esse fluxo não existe; mantenha bloqueado e registre a pendência em `docs/revisao-conteudo.md`.

**Critério de aceite**
- As 4 perguntas aparecem no diagnóstico, sempre, na posição das antigas.
- Todas as combinações dão o estado certo (teste automatizado de tabela, na T04).
- Um diagnóstico antigo com `agressao = raramente` passa a ter `safety_mode = true`.
- A cautela do diagnóstico continua ligada depois de 2 check-ins sem "ficou tenso".
- Nenhuma linha usa `self_harm_*` para o risco da pessoa.

---

## T02: alerta de risco da pessoa

**Modelo e esforço:** sonnet · high. Texto de saúde de nível 1 em duas telas, com regra de liga e desliga.

**Código e textos**

1. Resultado (`app/familia/resultado/ResultadoVisao.tsx`): com `pessoa_autolesao_alerta`, o bloco abaixo aparece **antes de tudo**, logo depois do acolhimento, também em `safety_mode`. Bloco novo `[ALERTA_AUTOLESAO_PESSOA]` em `resultado-blocos.md`:

   > Você contou que {{apelido}} falou recentemente em se machucar ou em não querer viver. Leve isso a sério, mesmo que pareça desabafo.
   >
   > Se você perceber risco agora, fique por perto ou peça para alguém ficar. Afaste o que possa ser usado para se machucar, como remédios em quantidade, e ligue 192.
   >
   > Para conversar sobre isso, o CVV atende de graça, a qualquer hora, pelo 188. E vale falar com um profissional o quanto antes.

   Botões: "Ligar para o 192" e "Ligar para o 188" (estilo de emergência do `ContatosEmergencia`), e "Ver psicólogo parceiro" (secundário).

2. Painel: com `pessoa_autolesao_alerta`, o mesmo texto num cartão fixo no topo, acima do check-in, com os mesmos três botões. Título do cartão: "Um aviso importante".

3. Painel: sem o alerta, mas com `pessoa_autolesao_historico`, um cartão discreto no fim da seção de segurança, sem botão vermelho:

   > Se {{apelido}} voltar a falar em se machucar, leve a sério e ligue 188 (CVV) ou 192.

4. O alerta desliga só pelo check-in (T03). O histórico não desliga.

**Critério de aceite**
- Com `pessoa_autolesao = recente`: o bloco aparece no topo do resultado e o cartão no topo do painel, e os módulos continuam liberados como antes (sem `safety_mode` por causa disso).
- Com `passado`: só o cartão discreto no painel.
- Print no celular (375px) do resultado e do painel com o alerta.

---

## T03: check-in, perguntas sobre a casa

**Modelo e esforço:** opus · high. Mexe na ordem de telas do check-in e em quatro estados ao mesmo tempo.

Hoje: `app/familia/programa/checkin/CheckinCliente.tsx` (telas 1 a 5 e `"cvv"`), `lib/familia/checkin.ts` e `app/api/familia/checkin/route.ts`. A cautela só liga com "Sim, e ficou tenso" na pergunta de adiar.

**Código**

1. Tela nova, logo **antes** da tela "Uma pergunta importante" (a do familiar, que fica igual), com o título "Em casa, nesta semana" e quatro perguntas:
   - "Nesta semana, houve agressão física em casa?" · Não · Sim (`casa_agressao`)
   - "Você sentiu medo de que {{apelido}} machucasse você ou alguém da casa?" · Não · Às vezes · Sim (`casa_medo`)
   - "Houve ameaças ou objetos quebrados?" · Não · Sim (`casa_ameacas`)
   - "{{apelido}} falou em se machucar ou em não querer viver?" · Não · Sim (`casa_pessoa_autolesao`)

   As quatro são obrigatórias. Guarde em `familia_checkins.respostas` (jsonb), sem coluna nova. Nunca vão para a IA nem para o Mixpanel.

2. Estados, no `POST /api/familia/checkin`:
   - `casa_agressao = sim` **ou** `casa_medo = sim`: `safety_mode = true`. Não desliga sozinho (mesma pendência da T01, item 8).
   - `casa_medo = as_vezes` **ou** `casa_ameacas = sim`: `caution_mode = true`, com a mesma regra de hoje para desligar (2 check-ins seguidos sem nenhum desses sinais e sem "ficou tenso").
   - `casa_pessoa_autolesao = sim`: `pessoa_autolesao_alerta = true`, `pessoa_autolesao_alerta_em = now()` e `pessoa_autolesao_historico = true`. Com `nao`: `pessoa_autolesao_alerta = false`.
   - Atualize o comentário do topo da rota e o de `0060`, explicando as duas fontes de cautela.

3. Ordem de prioridade na saída do check-in:
   1. Qualquer "Sim" na pergunta do próprio familiar: a tela do CVV de hoje, como já é. Os estados acima são gravados do mesmo jeito.
   2. `safety_mode` ligou neste check-in: a devolutiva abre com o cartão abaixo, antes de tudo.
   3. `casa_pessoa_autolesao = sim`: o texto do `[ALERTA_AUTOLESAO_PESSOA]` (T02) logo depois.
   4. O resto da devolutiva, como hoje.

   Cartão de segurança do check-in:

   > **A sua segurança vem primeiro**
   >
   > Você contou que nesta semana houve agressão ou medo de agressão em casa. Por enquanto, os módulos que mexem na rotina da casa ficam fechados, e o plano de segurança fica no topo do painel.
   >
   > Se você estiver em perigo agora, ligue 190.

   Botões: "Ver meu plano de segurança" (ou "Fazer meu plano de segurança"), "Ver psicólogo parceiro" e o `ContatosEmergencia` logo abaixo.

**Critério de aceite**
- A pergunta do próprio familiar continua existindo, com a tela do CVV.
- "Sim" em agressão liga o `safety_mode` e fecha os módulos 3, 4, 5, 6 e 8 e os treinos, inclusive por URL.
- "Às vezes" em medo liga a cautela e os blocos `cautela=sim` aparecem nos módulos.
- "Sim" sobre a pessoa liga o alerta da T02; um "Não" no check-in seguinte desliga o alerta e mantém o histórico.
- Print no celular (375px) da tela nova e da devolutiva com o cartão de segurança.

---

## T04: testes e conferência

**Modelo e esforço:** sonnet · medium.

1. Teste de tabela com todas as combinações das 4 perguntas do diagnóstico, conferindo `safety_mode`, `caution_diagnostico`, `pessoa_autolesao_alerta`, `pessoa_autolesao_historico` e se o `FAVOR_SEM_VIOLENCIA` aparece.
2. Teste do mapeamento dos diagnósticos antigos (as 9 combinações de `medo` e `agressao`).
3. Teste do check-in: cada resposta liga o estado certo, a cautela do check-in desliga depois de 2 check-ins limpos, a do diagnóstico não.
4. Com `safety_mode`, os módulos 3, 4, 5, 6 e 8 e todos os treinos respondem bloqueado por URL direta e pela API.
5. Nenhum texto exibido com travessão, gênero marcado ou palavra proibida.
6. Mostre ao fundador, no celular: resultado e painel em modo normal, cautela e segurança; resultado com o alerta da pessoa; a tela nova do check-in.
7. `CLAUDE.md`, na parte do `/familia`: uma linha sobre as 4 perguntas, as duas fontes de cautela e a diferença entre `self_harm_*` (familiar) e `pessoa_autolesao_*` (a pessoa).
