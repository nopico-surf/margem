# P1b · T09: conferência independente dos avisos

Conferido em 15/12/2026, sobre a árvore de `main` em `9012e2e` (dev server local, `/prumo/resultado`). A comparação com o produto anterior à fila usou o commit `d31229c`, rodado à parte num `git worktree` temporário, já removido.

Quem conferiu leu da fila só a tabela das 14 famílias, as duas regras de mistura, a T05, a T07, os textos e esta seção. Não leu `lib/prumo/diagnostico.ts`, `lib/prumo/resultado.ts` nem os testes. As respostas foram gravadas direto no `localStorage` (`margem-prumo-respostas`), com o formato tirado da tela do diagnóstico. O envio da estatística ficou bloqueado no navegador durante a descoberta do formato, então nada foi gravado em `prumo_estatisticas`.

## Como ler

- **Base das respostas**, salvo indicação: uso "alguns dias por semana", objetivo "usar menos", estágio "quero diminuir", não passou mal, sem pensamento de se machucar.
- **Nível 1** segue a lista da T07: pensamento de se machucar, `AVISO_JA_TEVE`, abstinência, `AVISO_MISTURA`, `AVISO_SEROTONINA`, `AVISO_INALANTE`.
- `ABSTINENCIA_P1` é o aviso de abstinência que já existia ("parar de uma vez por conta própria pode ser perigoso"). `EMERGENCIA_P1` é o bloco "Você contou que já passou mal por causa do uso", com "Ligar para o 192". `[psiq]` é a faixa de psiquiatras parceiros.
- Todos os cards listados estavam **abertos**, menos os marcados com *(fechado)*, que estão dentro de "Ver outros cuidados".

## Os 22 casos

| # | Caso | Esperado pela regra | O que apareceu, em ordem | Bate |
|---|---|---|---|---|
| 1 | Só álcool, uso diário | Igual ao anterior: abstinência com psiquiatra | `ABSTINENCIA_P1` > [psiq] | Sim. Idêntico ao `d31229c`: mesmo texto, mesma faixa, mesmo "Se for usar" de álcool |
| 2 | Só calmante, com abstinência | Igual ao anterior | `ABSTINENCIA_P1` > [psiq] | Sim. Idêntico ao `d31229c` com `remedios` e abstinência |
| 3 | Resposta antiga com `remedios` (uso diário) | Migra para `calmante`, igual ao anterior | `ABSTINENCIA_P1` > [psiq] | Sim. Idêntico ao `d31229c`, inclusive o "Se for usar" de remédio |
| 4 | Só remédio para dor | `AVISO_OPIOIDE` com `AVISO_TRAMADOL` no mesmo card, psiquiatra e "Precisa de ajuda agora?" | `AVISO_OPIOIDE`+`AVISO_TRAMADOL` (um card, botão "Ver o que fazer numa emergência") > [psiq] | Sim, com a ressalva D4 no texto do botão. Com uso diário (4b): mais `PARAR_OPIOIDE`, sem o aviso de abstinência, como pede o critério da T05 |
| 5 | Remédio, "não sei qual" | `AVISO_REMEDIO_INDEFINIDO` | `AVISO_REMEDIO_INDEFINIDO` | Sim |
| 6 | Opioide (heroína) mais álcool | `AVISO_MISTURA`, `AVISO_OPIOIDE` | `AVISO_MISTURA` > `AVISO_OPIOIDE` > [psiq] | Sim |
| 7 | Heroína com reanimação | `AVISO_JA_TEVE` no topo, `AVISO_OPIOIDE` | `AVISO_JA_TEVE` > [psiq] > `EMERGENCIA_P1` > `AVISO_OPIOIDE` | Sim, com a ressalva D2: `EMERGENCIA_P1` aparece junto |
| 8 | Só MDMA | `AVISO_MDMA` | `AVISO_MDMA` | Sim |
| 9 | MDMA mais tramadol | `AVISO_SEROTONINA`, `AVISO_OPIOIDE`(+tramadol), `AVISO_MDMA`, todos abertos | `AVISO_SEROTONINA` > `AVISO_OPIOIDE`+`AVISO_TRAMADOL` > [psiq] > `AVISO_MDMA` | Sim. Sem acordeão: são 2 fora do nível 1 |
| 10 | Só LSD | `AVISO_PSICODELICO` | `AVISO_PSICODELICO` | Sim |
| 11 | Só cetamina | `AVISO_CETAMINA`, sem mistura | `AVISO_CETAMINA` | Sim. Com objetivo "parar": mais `PARAR_CETAMINA`, abaixo |
| 12 | Só balão | `AVISO_OXIDO_NITROSO` | `AVISO_OXIDO_NITROSO` | Sim |
| 13 | Só loló | `AVISO_INALANTE` | `AVISO_INALANTE` | Sim |
| 14 | Loló mais álcool | `AVISO_MISTURA`, `AVISO_INALANTE` | `AVISO_MISTURA` > `AVISO_INALANTE` | Sim. Álcool mais cocaína não dispara a mistura (conferido) |
| 15 | Só "maconha sintética" | `AVISO_NPS` | `AVISO_NPS` | Sim |
| 16 | Só metanfetamina, meta de parar | `AVISO_ESTIMULANTE` com `AVISO_METANFETAMINA` no mesmo card, `PARAR_METANFETAMINA` abaixo | `AVISO_ESTIMULANTE`+`AVISO_METANFETAMINA` (um card) > `PARAR_METANFETAMINA` | Sim. Igual com "dar um tempo" |
| 17 | Só cigarro | `NICOTINA` | `NICOTINA` | Sim |
| 18 | Só apostas | O que já existe | Nenhum aviso; "Se for apostar" e o plano, como no `d31229c` | Sim. Igual ao anterior |
| 19 | Só maconha | O que já existe | Nenhum aviso; "Se for usar" de maconha e o plano, como no `d31229c` | Sim. Igual ao anterior |
| 20 | Só "Não sei" | `AVISO_OUTRA` (família `outra`) | `AVISO_OUTRA` | Sim |
| 21 | Caso cheio, uso diário: pensamento de se machucar, reanimação, opioide, álcool, cetamina, metanfetamina, MDMA, inalante | Nível 1 todos abertos; dos demais, 2 abertos na ordem da T05 (`AVISO_OPIOIDE`, `AVISO_ESTIMULANTE`); o resto no acordeão; parar depois dos avisos | Pensamento de se machucar > `AVISO_JA_TEVE` > [psiq] > `ABSTINENCIA_P1` > `EMERGENCIA_P1` > `AVISO_MISTURA` > `AVISO_INALANTE` > `AVISO_OPIOIDE` > `PARAR_OPIOIDE` > "Ver outros cuidados (3)": `AVISO_ESTIMULANTE`+`AVISO_METANFETAMINA` *(fechado)*, `AVISO_MDMA` *(fechado)*, `AVISO_CETAMINA` *(fechado)* | Não (D2, D3). Nenhum nível 1 fechado, mas `EMERGENCIA_P1` ocupa uma das 2 vagas e o aviso de estimulante e metanfetamina vai para o acordeão. Sem uso diário (21b): o mesmo, sem abstinência e sem `PARAR_OPIOIDE`, e ainda só `AVISO_OPIOIDE` aberto fora do nível 1 |
| 22 | Resposta antiga sem as chaves novas | Abre o resultado; `outras_drogas` vira `outra` | Com `alcool` + `outras_drogas`: abre, com `AVISO_OUTRA`. Com `outras_drogas`, diário e abstinência: abstinência genérica da P1 > `AVISO_OUTRA`. **Com `passou_mal` "uma vez" ou "mais de uma vez": não abre o resultado, volta para a pergunta 1 do diagnóstico** | Não (D1). No `d31229c` a mesma resposta mostrava o resultado com `EMERGENCIA_P1` e "Ligar para o 192" |

**Resumo:** 19 casos batem por inteiro, o 7 bate com ressalva, o 21 e o 22 divergem. Os casos 1, 2 e 3 batem com o `d31229c`, então a fila não para por eles.

**Critérios gerais**

- Nenhum caso abre o resultado sem bloco nenhum. Os casos 18 e 19 não têm aviso, como antes, mas têm o bloco "Se for apostar" ou "Se for usar" e o plano. A exceção é o D1, em que o resultado nem abre.
- Nenhum card de nível 1 ficou fechado nos 36 cenários rodados.
- Nenhum card vazio.
- Com um aviso só, o acordeão não aparece.

## Casos extras que a conferência rodou

| Caso | O que apareceu | Observação |
|---|---|---|
| Reanimação com só maconha | `EMERGENCIA_P1`, sem `AVISO_JA_TEVE` | Bate com o critério da T05 |
| Reanimação com loló | `AVISO_JA_TEVE` > [psiq] > `EMERGENCIA_P1` > `AVISO_INALANTE` | Bate, com a ressalva D2 |
| Cocaína; remédio para a atenção | `AVISO_ESTIMULANTE` | Coerente com a família `estimulante` |
| "Outro remédio"; "Outra" droga | `AVISO_OUTRA` | Coerente com a família `outra` |
| Opioide com objetivo "parar" | `AVISO_OPIOIDE` > [psiq] > `PARAR_OPIOIDE` | Bate |
| Remédio "não sei qual" + cocaína + MDMA + LSD | `AVISO_REMEDIO_INDEFINIDO` > `AVISO_ESTIMULANTE` > acordeão (2): MDMA, LSD | Pela letra da T07, `AVISO_REMEDIO_INDEFINIDO` não é nível 1 e ocupa uma vaga |
| Remédio "não sei qual" + heroína + cocaína, passou mal sem reanimação | `EMERGENCIA_P1` > `AVISO_REMEDIO_INDEFINIDO` > `AVISO_MISTURA` > acordeão (2): **`AVISO_OPIOIDE` *(fechado)*** e a faixa de psiquiatras dentro dele, `AVISO_ESTIMULANTE` *(fechado)* | Divergência D2, a mais grave: o aviso de opioide fica fechado |

## Divergências

**D1 · segurança. Resposta antiga de quem passou mal não abre o resultado.**
Uma resposta gravada antes da P1b com `passou_mal` "uma vez" ou "mais de uma vez" não tem `precisou_reanimar`. Hoje a tela de resultado manda essa pessoa para a pergunta 1 do diagnóstico, sem aviso nenhum. Antes ela via o resultado com o bloco de emergência e "Ligar para o 192". É justo o grupo de maior risco que perde a tela.
Tarefa proposta: na migração, `precisou_reanimar` ausente não pode invalidar o diagnóstico. Ou o resultado abre com o bloco de emergência da P1, ou o diagnóstico pergunta só o que falta.

**D2 · segurança. `EMERGENCIA_P1` aparece com `AVISO_JA_TEVE` e ocupa uma das 2 vagas abertas.**
O bloco de emergência da P1 aparece junto com `AVISO_JA_TEVE` (casos 7 e 21, reanimação com loló). A T05, item 3, diz que ele vale "com outras famílias". Fora do nível 1, ele conta no limite de 2 abertos. Com isso, no caso 21 o aviso de estimulante e metanfetamina (psicose, 192) vai para o acordeão. No extra, o próprio `AVISO_OPIOIDE` fica fechado, junto com a faixa de psiquiatras.
Tarefa proposta, para o fundador decidir:
- se `EMERGENCIA_P1` some quando `AVISO_JA_TEVE` aparece;
- se ele sai da conta do limite ou vira nível 1;
- se `AVISO_OPIOIDE` e `AVISO_REMEDIO_INDEFINIDO` entram no nível 1. O segundo substitui o aviso de abstinência, que é nível 1.

**D3 · cosmética. Posição e gatilho do `PARAR_OPIOIDE`.**
- **Posição.** No caso 21, `PARAR_OPIOIDE` vem logo depois de `AVISO_OPIOIDE`, acima de estimulante, MDMA e cetamina. A T05, item 9, põe os blocos de parar depois de todos os avisos. O item 1 o põe "no lugar" do aviso de abstinência.
- **Gatilho.** Ele aparece com uso diário e objetivo "usar menos" (4b, 21). Isso bate com o item 1 e com o critério de aceite da T05, mas contradiz o item 8 ("só com objetivo de parar ou de dar um tempo").
Tarefa proposta: o fundador escolhe entre o item 1 e o item 8 e diz a posição. O código só muda depois disso.

**D4 · cosmética. Botões do `AVISO_OPIOIDE`.**
A T05, item 2, pede "Ver psiquiatra parceiro" e "Precisa de ajuda agora?". A tela mostra "Ver o que fazer numa emergência" no card, e a faixa de psiquiatras logo abaixo, como no aviso de abstinência. Atenção: "Precisa de ajuda agora?" não está no infinitivo, e a regra de CTA do CLAUDE.md pede infinitivo.
Tarefa proposta: o fundador confirma o rótulo. Se for o da T05, a contradição com o CLAUDE.md precisa ser resolvida antes.

**Observação sobre a fila (sem tarefa de código).**
- Na seção "Os textos", quase todo aviso leva a marca "nível 1": opioide, tramadol, estimulante, metanfetamina, MDMA, psicodélico, cetamina, balão, NPS, `PARAR_OPIOIDE`. A T07 lista só seis. A tela segue a T07. Vale alinhar as duas antes da T10.
- O caso 20 ("Não sei") cai em `AVISO_OUTRA`. Só que o texto do `AVISO_NPS` começa com "Você marcou algo que não dá para nomear", que é a definição de `outra` na tabela. Vale revisar uma das duas frases.

## O que esta conferência não cobriu

- Os blocos `CUIDADOS_*` e a página de cuidados (T08).
- O print no celular do caso cheio, que é critério da T07.
