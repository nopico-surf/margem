# Fila P1b: todas as substâncias no Prumo

Complemento da P1 (`docs/prumo/P1-fila.md`). Escrita em 11/12/2026, refeita em 14/12/2026 depois do relatório da T01 e das decisões do fundador. Textos finais, no tom do Prumo. Os blocos marcados nível 1 não sobem sem o fundador ler em voz alta.

## Como trabalhar nesta fila

1. Ler só este topo, as decisões e o índice. Criar uma subtarefa por linha do índice, na ordem.
2. Fazer cada tarefa com um subagente, no `model` e no `effort` da coluna "Modelo e esforço". Passar para o subagente só a seção da tarefa (procurar pelo título "## Txx") e os arquivos que ela cita. A conversa principal coordena em sonnet · medium: confere o critério de aceite e atualiza o índice.
3. Cada tarefa escreve os próprios testes, listados no critério de aceite dela. Ao terminar: rodar lint e testes, conferir o critério e trocar o status no índice para "feito em DD/MM".
4. Telas novas seguem o padrão que já existe no código. Ao terminar uma tela nova, mostrar um print dela no celular (375px).
5. [PENDÊNCIA DO FUNDADOR]: decisão que só o fundador toma. Anotar o que falta e seguir para a próxima.
6. Regras de escrita, para todas as tarefas: sem travessão, sem gênero marcado na pessoa que lê, parágrafo de no máximo 3 frases. Palavras proibidas: viciado, alcoólatra, drogado, jornada, transformar, empoderar, resgatar, "é só", "basta".
7. As regras de segurança vivem em dois arquivos de propósito, `lib/prumo/diagnostico.ts` e `lib/prumo/resultado.ts`, com teste de paridade. Toda mudança de regra entra nos dois e o teste de paridade continua passando.

## O que a T01 encontrou

Arquivos reais: `lib/prumo/diagnostico.ts`, `app/prumo/diagnostico/DiagnosticoPrumo.tsx`, `lib/prumo/resultado.ts` (a função `avisos()` na linha 88), `content/prumo/resultado-blocos.md`, `app/prumo/resultado/ResultadoPrumoVisao.tsx`, `app/prumo/ajuda-agora/page.tsx`, testes em `scripts/prumo-*.test.mjs`.

Seis divergências em relação à versão anterior desta fila, todas tratadas aqui: a P1 grava no servidor (T01 e T02), a lista de substâncias tem 6 itens e junta calmante com remédio para dor (T03 e T04), `passou_mal` é de escolha única (T04), não existe aviso de estimulante (T05), não existe limite de cards nem página de cuidados (T07 e T08), e o parser de blocos não usa `###` nem `>` (T06).

## Decisões do fundador, 14/12/2026

1. **Privacidade.** As respostas ficam gravadas como estatística, sem vínculo com a pessoa. Contato continua indo para a fila de vagas, em separado. A T01 implementa.
2. **Linhas já gravadas.** São testes do próprio fundador e podem ser apagadas, depois de conferir a contagem. A T02 implementa.
3. **Cigarro e vape** entram na lista, com família e bloco próprios.
4. **MDMA, LSD, inalantes e o resto entram todos.** Nada cai em "Outra" por falta de opção, e toda família tem regra e texto. A seção abaixo é a lógica completa.

---

## A lógica completa

### A pergunta em dois níveis

Dezoito opções numa tela só não serve para quem chega em fissura. Então a primeira pergunta fica curta e perto da que já existe, e o detalhe só aparece para quem precisa dele. É o mesmo padrão de pergunta condicional que a P1 já usa.

**Q-A. "Quais dessas fazem parte do seu uso?"** Múltipla. Apoio: "Pode marcar mais de uma."

| Opção | Valor | Vai para |
|---|---|---|
| Álcool | `alcool` | família `alcool` |
| Maconha ou haxixe | `maconha` | família `maconha` |
| Cocaína ou crack | `cocaina_crack` | família `estimulante` |
| Remédio de farmácia | `remedio` | abre a Q-B |
| Outra droga | `outra_droga` | abre a Q-C |
| Cigarro ou vape | `nicotina` | família `nicotina` |
| Apostas | `apostas` | família `apostas`, como já é hoje |

**Q-B. "Qual tipo de remédio?"** Só para quem marcou "Remédio de farmácia". Múltipla.

| Opção | Valor | Família |
|---|---|---|
| Calmante ou remédio para dormir (clonazepam, alprazolam, zolpidem) | `calmante` | `calmante` |
| Remédio para dor com opioide (tramadol, codeína, morfina, oxicodona) | `remedio_dor` | `opioide` |
| Remédio para a atenção fora da receita (Ritalina, Venvanse) | `remedio_atencao` | `estimulante` |
| Outro remédio | `outro_remedio` | `outra` |
| Não sei qual | `nao_sei_remedio` | `remedio_indefinido` |

**Q-C. "Qual delas?"** Só para quem marcou "Outra droga". Múltipla.

| Opção | Valor | Família |
|---|---|---|
| Metanfetamina (cristal, ice) | `metanfetamina` | `estimulante` |
| Ecstasy, MD ou bala | `mdma` | `empatogeno` |
| LSD, cogumelo, ayahuasca ou DMT | `psicodelico` | `psicodelico` |
| Cetamina (K, keta) | `cetamina` | `dissociativo` |
| GHB ou G | `ghb` | `calmante` |
| Balão, o gás do riso | `oxido_nitroso` | `dissociativo` |
| Poppers | `poppers` | `nitrito` |
| Heroína ou fentanil | `opioide_ilicito` | `opioide` |
| Lança-perfume, loló, cola ou tinner | `inalante` | `inalante` |
| Algo que você não sabe o que era, ou "maconha sintética" (K2, K4) | `nps` | `nps` |
| Outra | `outra` | `outra` |
| Não sei | `nao_sei` | `outra` |

Quem marca "Remédio de farmácia" ou "Outra droga" e não escolhe nada na pergunta seguinte cai na família `outra`, que tem texto próprio. Ninguém fica sem resposta.

### As 14 famílias e o que cada uma dispara

| Família | O que define | Bloco de aviso | Bloco de cuidados |
|---|---|---|---|
| `alcool` | depressor, abstinência perigosa | o que já existe | o que já existe |
| `calmante` | depressor, abstinência perigosa | o que já existe (+ `AVISO_GHB` e `PARAR_GHB`, só com GHB, 22/12/2026) | `CUIDADOS_GHB` (só com GHB) |
| `remedio_indefinido` | pode ser um ou outro | `AVISO_REMEDIO_INDEFINIDO` | nenhum |
| `opioide` | respiração, tolerância cai | `AVISO_OPIOIDE` (+ `AVISO_TRAMADOL`) | `CUIDADOS_OPIOIDE` |
| `estimulante` | coração, temperatura, psicose | `AVISO_ESTIMULANTE` (+ `AVISO_METANFETAMINA`) | `CUIDADOS_ESTIMULANTE`, `CUIDADOS_METANFETAMINA` |
| `empatogeno` | temperatura e sódio | `AVISO_MDMA` | `CUIDADOS_MDMA` |
| `psicodelico` | o que acontece em volta | `AVISO_PSICODELICO` | `CUIDADOS_PSICODELICO` |
| `dissociativo` | tira a noção do corpo | `AVISO_CETAMINA`, `AVISO_OXIDO_NITROSO` | `CUIDADOS_CETAMINA`, `CUIDADOS_OXIDO_NITROSO` |
| `inalante` | coração e falta de oxigênio | `AVISO_INALANTE` | `CUIDADOS_INALANTE` |
| `nitrito` | derruba a pressão, remédio para ereção | `AVISO_POPPERS` | `CUIDADOS_POPPERS` |
| `nps` | não se sabe a dose | `AVISO_NPS` | `CUIDADOS_NPS` |
| `maconha` | sem risco agudo de vida | o que já existe | o que já existe |
| `nicotina` | sem risco agudo | `NICOTINA` | nenhum |
| `apostas` | sem substância | o que já existe | o que já existe |
| `outra` | não deu para nomear | `AVISO_OUTRA` | nenhum |

O que fica de fora de propósito: anabolizante e remédio para emagrecer, porque o uso é para o corpo e não para o efeito na cabeça, e a orientação seria outra. Caem em `outra`. [PENDÊNCIA DO FUNDADOR]: se quiser incluir, vira uma P1c.

### As duas regras de mistura

**Respiração.** Famílias que reduzem a respiração: `alcool`, `calmante`, `remedio_indefinido`, `opioide`, `dissociativo`, `inalante`. Duas ou mais marcadas dispara `AVISO_MISTURA`.

**Serotonina.** `empatogeno` marcado, ou `remedio_dor` com tramadol, dispara `AVISO_SEROTONINA` quando os dois aparecem juntos. Com um só, o texto do próprio bloco já fala do antidepressivo.

### Migração das respostas antigas

`alcool`, `maconha`, `cocaina_crack` e `apostas` não mudam de valor. `remedios` antigo vira `calmante`, e `outras_drogas` antigo vira `outra`. O `remedios` vai para `calmante` de propósito, e não para `outra`: é o lado conservador, porque mantém o aviso de que parar de uma vez pode ser perigoso, que é o que o produto já mostrava para essas pessoas.

---

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Privacidade: estatística sem vínculo com a pessoa | nenhuma | opus · xhigh | feito em 14/12 |
| T02 | Apagar as respostas de teste já gravadas | T01 | opus · high | feito em 14/12 |
| T03 | Modelo de dados: substância, família e migração | T01 | sonnet · high | feito em 14/12 |
| T04 | Perguntas Q-A, Q-B, Q-C e "já passou mal" | T03 | sonnet · high | feito em 15/12 |
| T05 | Regras de segurança no resultado, nos dois arquivos | T03 | opus · xhigh | feito em 15/12 |
| T06 | Textos no formato real do parser | T01 | sonnet · medium | feito em 15/12 |
| T07 | Limite de cards e "Ver outros cuidados" | T05, T06 | sonnet · high | feito em 15/12 |
| T08 | Página de cuidados | T06 | sonnet · high | feito em 15/12 |
| T09 | Conferência independente dos avisos | T04 a T08 | opus · high | feito em 15/12 |
| T10 | Registro na revisão de conteúdo e no desenho | T09 | haiku · low | feito em 15/12 |

---

## T01: Privacidade: estatística sem vínculo com a pessoa

**Modelo e esforço:** opus · xhigh. É dado de saúde da própria pessoa, a tela hoje promete uma coisa e o código faz outra, e um vínculo que sobre em qualquer coluna derruba a promessa inteira.

Hoje `/prumo/entrar` manda nome, e-mail, WhatsApp e as respostas inteiras para `/api/prumo/diagnostico`, que grava tudo junto em `prumo_diagnosticos`. A tela de resultado diz "Suas respostas ficam só neste aparelho". Decisão do fundador: gravar como estatística, sem vínculo com a pessoa.

**O que fazer**

1. Separar em dois caminhos que não se encontram:
   - **Contato**, em `prumo_contatos`: nome, e-mail, WhatsApp, data. Enviado pelo formulário da fila de vagas. Nada de resposta do diagnóstico.
   - **Estatística**, em `prumo_estatisticas`: só as respostas, enviadas ao fechar o diagnóstico, não ao se cadastrar.
2. O que a linha de estatística **não** pode ter, porque qualquer um desses recria o vínculo: id de pessoa, e-mail, telefone, IP, user agent, id de sessão que também vá no contato, e horário com precisão de minuto. Na estatística, a data fica só com o mês (decisão do fundador em 14/12/2026: com volume baixo, o dia ligaria as duas tabelas), e nada de `created_at` com hora.
3. Gravar as duas coisas em momentos diferentes. Se a estatística for enviada no mesmo clique do cadastro, a ordem de chegada já junta as duas, mesmo sem coluna em comum.
4. Trocar a frase da tela de resultado. Texto final, nível 1:
   - `As suas respostas não ficam com o seu nome. O que você respondeu é guardado sem nada que identifique você, só para a gente entender o que as pessoas estão vivendo e melhorar o programa. O seu contato, se você deixar, fica separado disso e serve só para avisar das vagas.`
5. Conferir que o Mixpanel não recebe substância, família nem aviso mostrado.
6. [PENDÊNCIA DO FUNDADOR]: o jurídico lê este desenho antes de abrir vagas. Dado realmente anônimo fica fora da LGPD, dado só pseudonimizado não fica, e a diferença mora exatamente nos itens 2 e 3.

**Critério de aceite**
- Nenhuma coluna de `prumo_estatisticas` permite chegar a uma pessoa, e isso está escrito como comentário na migração.
- Teste: duas respostas iguais enviadas no mesmo dia são indistinguíveis uma da outra.
- Teste: cadastrar o contato não grava resposta nenhuma, e fechar o diagnóstico sem se cadastrar grava a estatística.
- A frase nova está na tela, e nenhuma tela do Prumo diz mais que as respostas ficam só no aparelho.
- `grep` por `prumo_diagnosticos` no código devolve zero fora da migração.

---

## T02: Apagar as respostas de teste já gravadas

**Modelo e esforço:** opus · high. Apagar não tem volta, e o fundador disse "acho que só eu usei", não "tenho certeza".

Pré-requisito: T01, para que não entre linha nova no formato antigo enquanto isso.

1. Contar as linhas de `prumo_diagnosticos` e mostrar: quantas são, as datas, e quantos contatos diferentes aparecem.
2. Se forem poucas e todas baterem com teste do fundador, seguir. **Se forem mais do que um punhado, ou tiver contato que o fundador não reconheça, parar e mostrar a contagem antes de apagar qualquer coisa.**
3. Antes de apagar, salvar uma cópia em `docs/prumo/backup-diagnosticos-AAAA-MM-DD.json`, fora do git, e avisar onde ficou.
4. Apagar as respostas. Os contatos que forem da fila de vagas migram para `prumo_contatos` antes.

**Critério de aceite**
- A contagem foi mostrada antes de apagar.
- A cópia existe e tem o mesmo número de linhas que foi apagado.
- `prumo_diagnosticos` não é mais escrita por nenhum caminho do código.

---

## T03: Modelo de dados: substância, família e migração

**Modelo e esforço:** sonnet · high. São tipos, uma tabela de mapeamento e funções puras, e o teste por linha confere tudo na hora.

Pré-requisito: T01.

1. Tipos novos, com os valores exatos das tabelas Q-A, Q-B e Q-C.
2. `familiaDe(valor)` cobrindo as três perguntas, `familiasDe(respostas)` sem repetir, e `ROTULO_SUBSTANCIA` no padrão do rótulo que já existe.
3. `reduzemRespiracao(respostas)`: quantas famílias entre `alcool`, `calmante`, `remedio_indefinido`, `opioide`, `dissociativo` e `inalante` aparecem.
4. `migrarRespostasAntigas`: `remedios` vira `calmante`, `outras_drogas` vira `outra`, o resto não muda. Roda na leitura do localStorage, sem script de migração no servidor.
5. Limpeza no fim da sanitização: sem `remedio` marcado na Q-A, apaga a Q-B; sem `outra_droga`, apaga a Q-C.

**Critério de aceite**
- Um teste por linha das três tabelas: 7 + 5 + 10 asserções de família.
- `familiasDe` com cocaína, metanfetamina e Ritalina devolve `estimulante` uma vez só.
- `reduzemRespiracao` conta 2 para álcool mais heroína, 2 para loló mais álcool, 2 para cetamina mais calmante, e 1 para álcool mais cocaína.
- Resposta antiga com `remedios` abre o resultado e mostra o aviso de calmante, igual a antes.
- Resposta antiga sem as chaves novas abre sem erro.

---

## T04: Perguntas Q-A, Q-B, Q-C e "já passou mal"

**Modelo e esforço:** sonnet · high. São três perguntas encadeadas numa tela que já existe, e uma condição errada esconde pergunta de quem precisa dela.

Pré-requisito: T03.

- Montar Q-A, Q-B e Q-C com os rótulos e valores exatos das tabelas acima. Q-B e Q-C são condicionais, no mesmo padrão da pergunta condicional que a P1 já tem.
- Apoio da Q-B: "Se não souber o nome, tudo bem, dá para marcar 'não sei qual'."
- Apoio da Q-C: "Pode marcar mais de uma."
- **`passou_mal` continua de escolha única**, com as três opções de hoje. Acrescentar uma pergunta nova, condicional, só para quem responde "uma vez" ou "mais de uma vez": **"Nessa vez, alguém precisou te acordar ou te reanimar?"**, sim ou não, valor `precisou_reanimar`. Assim a escala de frequência não se perde e o sinal mais forte passa a existir.
- **Meta.** A regra de "quer parar ou dar um tempo" vale pelo campo `objetivo`, nos valores de parar e de dar um tempo. `estagio` não entra nessa regra. Quem escolhe diminuir recebe os cuidados, e não os blocos de parar.

**Critério de aceite**
- Quem não marca "Remédio de farmácia" não vê a Q-B, e a resposta é limpa. O mesmo para a Q-C.
- Quem responde "não" em `passou_mal` não vê a pergunta de reanimação.
- O diagnóstico fecha com qualquer combinação, inclusive só "Apostas" e só "Não sei".
- Em 375px, nenhum rótulo corta e não há rolagem lateral, com print das três perguntas.

---

## T05: Regras de segurança no resultado

**Modelo e esforço:** opus · xhigh. É a única tarefa que muda uma regra de segurança que já funciona, ela vive em dois arquivos com teste de paridade, e uma falha silenciosa tira da tela um aviso que hoje existe.

Pré-requisito: T03. Tudo entra em `lib/prumo/diagnostico.ts` e em `lib/prumo/resultado.ts`, e o teste de paridade continua passando.

1. **Abstinência, a mudança delicada.** Hoje a regra junta álcool, calmante e remédio para dor. Passa a ser:
   - `alcool` ou `calmante`: o aviso continua exatamente como está hoje, com o botão do psiquiatra. **Nada muda para quem marca só álcool ou só calmante, e isso tem teste de regressão próprio.**
   - `opioide`: no lugar desse aviso, `PARAR_OPIOIDE`.
   - `remedio_indefinido`: `AVISO_REMEDIO_INDEFINIDO`, que cobre os dois riscos.
   - Quem marca mais de um vê mais de um.
2. **Opioide**: `AVISO_OPIOIDE`, com os botões "Ver psiquiatra parceiro" e "Precisa de ajuda agora?". Com `remedio_dor`, o bloco `AVISO_TRAMADOL` entra no mesmo card.
3. **Reanimação**: `precisou_reanimar` igual a sim, com `opioide` ou `inalante` marcado, dispara `AVISO_JA_TEVE`, logo abaixo do alerta de pensamento de se machucar e acima de todo o resto. Com outras famílias, vale o bloco de emergência que a P1 já tem.
4. **Mistura de respiração**: `reduzemRespiracao` igual ou maior que 2 dispara `AVISO_MISTURA`.
5. **Serotonina**: `empatogeno` mais `remedio_dor` dispara `AVISO_SEROTONINA`.
6. **Estimulante**: `AVISO_ESTIMULANTE` uma vez. Com `metanfetamina`, `AVISO_METANFETAMINA` no mesmo card.
7. **Um bloco por família marcada**, conforme a tabela das 14 famílias: `AVISO_MDMA`, `AVISO_PSICODELICO`, `AVISO_CETAMINA`, `AVISO_OXIDO_NITROSO`, `AVISO_INALANTE`, `AVISO_NPS`, `NICOTINA`, `AVISO_OUTRA`.
8. **Blocos de parar**: `PARAR_OPIOIDE`, `PARAR_CETAMINA` e `PARAR_METANFETAMINA` só com `objetivo` de parar ou de dar um tempo, abaixo dos avisos. `PARAR_OPIOIDE` aparece antes de qualquer plano, porque o plano pode sugerir um tempo sem usar.
9. **Ordem**: pensamento de se machucar, `AVISO_JA_TEVE`, abstinência de álcool ou calmante, `AVISO_REMEDIO_INDEFINIDO`, `AVISO_MISTURA`, `AVISO_SEROTONINA`, `AVISO_INALANTE`, `AVISO_OPIOIDE`, `AVISO_ESTIMULANTE`, `AVISO_MDMA`, `AVISO_CETAMINA`, `AVISO_OXIDO_NITROSO`, `AVISO_PSICODELICO`, `AVISO_NPS`, `AVISO_OUTRA`, `NICOTINA`, depois os blocos de parar.
10. Maconha e apostas seguem como estão. Nenhuma família fica sem bloco.

**Critério de aceite**
- **Regressão, o mais importante:** só álcool com uso diário, e só calmante com sintoma de abstinência, mostram exatamente o que o produto mostra hoje.
- Opioide com uso diário e sem álcool nem calmante: não aparece o aviso de parar de uma vez, aparece `PARAR_OPIOIDE`.
- Loló mais álcool dispara `AVISO_MISTURA`. Álcool mais cocaína não dispara.
- MDMA mais tramadol dispara `AVISO_SEROTONINA`.
- `precisou_reanimar` com inalante dispara `AVISO_JA_TEVE`. Com só maconha, não dispara.
- Toda família da tabela, marcada sozinha, mostra pelo menos um bloco. Nenhuma combinação deixa o resultado sem nada.
- O teste de paridade entre os dois arquivos continua passando.

---

## T06: Textos no formato real do parser

**Modelo e esforço:** sonnet · medium. São muitos blocos com etiqueta exata, e etiqueta errada deixa um card de segurança vazio na tela.

Pré-requisito: T01.

O parser de `content/prumo/resultado-blocos.md` não usa `###` nem `>`, e o título do card é fixo. Então: **converter os textos da seção "Os textos" desta fila para o formato real do arquivo, sem mudar uma palavra.** O que está como `###` vira o título do card no mecanismo que já existe. Se alguma palavra precisar mudar para caber no formato, isso volta para o fundador antes, e não se decide na tarefa.

**Critério de aceite**
- Todos os blocos da seção "Os textos" estão no arquivo, com a etiqueta exata e o texto igual palavra por palavra.
- Cada etiqueta é encontrada pelo código do resultado: nenhum card renderiza vazio.
- `grep` por travessão e pelas palavras proibidas devolve zero nos arquivos de conteúdo.

---

## T07: Limite de cards e "Ver outros cuidados"

**Modelo e esforço:** sonnet · high. É componente novo num padrão que já existe, e o resultado se confere no print.

Pré-requisito: T05 e T06.

Com a lista completa, uma pessoa pode disparar oito avisos. Oito cards abertos apagam o que importa.

- Os avisos de nível 1 ficam **sempre abertos, sem limite**: pensamento de se machucar, `AVISO_JA_TEVE`, abstinência, `AVISO_MISTURA`, `AVISO_SEROTONINA` e `AVISO_INALANTE`.
- Dos demais, no máximo 2 abertos. O resto entra em **"Ver outros cuidados"**, fechado, com a contagem no rótulo.
- Nunca fechar um card de nível 1 para caber no limite.

**Critério de aceite**
- Caso cheio (pensamento de se machucar, reanimação, opioide, álcool, cetamina, metanfetamina, MDMA e inalante): todos os de nível 1 abertos, 2 dos demais abertos, o resto no acordeão.
- Com um aviso só, o acordeão não aparece.
- Print no celular do caso cheio.

---

## T08: Página de cuidados

**Modelo e esforço:** sonnet · high. Rota nova no padrão que já existe, com blocos condicionais.

Pré-requisito: T06. [PENDÊNCIA DO FUNDADOR]: o `CLAUDE.md` pede consulta ao Figma e autorização para componente novo. Se der para montar com componente que já existe, seguir; se precisar de componente novo, parar e pedir.

Página grátis, sem login, sem compra. Mostra o bloco `CUIDADOS_*` de cada família marcada, na ordem da tabela das 14 famílias. Quem abre sem diagnóstico carregado vê a lista completa, uma seção por família, abrindo e fechando.

Na página "Precisa de ajuda agora?", acrescentar sem tirar nada:

`Overdose de opioide ou de GHB, ou mistura de álcool, calmante, opioide, cetamina e inalante. Respiração muito lenta ou com pausas, pessoa que não acorda quando chamam, lábios ou pontas dos dedos arroxeados, ronco estranho. Ligue 192. Deite a pessoa de lado, solte a roupa do pescoço e fique junto até a ajuda chegar. Não dê nada para comer nem beber.`

`Estimulante, MDMA e inalante. Dor no peito, falta de ar, convulsão, pele muito quente com confusão, ou desconfiança forte que não passa. Ligue 192 ou vá a uma UPA. Se foi inalante, diga isso para quem atender, porque muda o atendimento. Pensamento de se machucar: 188, a qualquer hora, de graça.`

**Critério de aceite**
- Abre sem login, sem compra e sem diagnóstico carregado.
- Quem marcou só cetamina vê só o bloco de cetamina.
- Nada do que a P1 já tinha na página de ajuda foi removido.
- Print das duas no celular.

---

## T09: Conferência independente dos avisos

**Modelo e esforço:** opus · high. É a rede de segurança do texto de segurança, e quem confere não pode ser quem escreveu.

Pré-requisito: T04 a T08. O subagente recebe só a tabela de famílias, a lista de regras da T05 e as telas prontas. Não recebe o código e não corrige nada: abre tarefa nova para cada divergência.

Rodar o resultado em cada caso e comparar com a regra:

1. Só álcool, uso diário. 2. Só calmante, com abstinência. 3. Resposta antiga com `remedios`. 4. Só remédio para dor. 5. Remédio, "não sei qual". 6. Opioide mais álcool. 7. Heroína com reanimação. 8. Só MDMA. 9. MDMA mais tramadol. 10. Só LSD. 11. Só cetamina. 12. Só balão. 13. Só loló. 14. Loló mais álcool. 15. Só "maconha sintética". 16. Só metanfetamina, meta de parar. 17. Só cigarro. 18. Só apostas. 19. Só maconha. 20. Só "Não sei". 21. Caso cheio. 22. Resposta antiga sem as chaves novas.

Para cada um: quais cards apareceram, em que ordem, quais ficaram abertos, e se bate.

**Critério de aceite**
- Tabela com os 22 casos, o esperado, o que apareceu e se bate.
- Os casos 1, 2 e 3 batem com o que o produto fazia antes desta fila. Se não baterem, isso para a fila.
- Nenhum caso devolve resultado sem bloco nenhum.
- Nenhum card de nível 1 escondido, e nenhum card vazio.

---

## T10: Registro na revisão de conteúdo e no desenho

**Modelo e esforço:** haiku · low. Só registro, sem decisão nova.

Pré-requisito: T09.

- Listar em `docs/revisao-conteudo.md`, na lista "a publicar", com data 14/12/2026. Nível 1: `AVISO_OPIOIDE`, `AVISO_TRAMADOL`, `AVISO_JA_TEVE`, `PARAR_OPIOIDE`, `AVISO_REMEDIO_INDEFINIDO`, `AVISO_MISTURA`, `AVISO_SEROTONINA`, `AVISO_INALANTE`, `AVISO_ESTIMULANTE`, `AVISO_METANFETAMINA`, `AVISO_MDMA`, `AVISO_CETAMINA`, `AVISO_OXIDO_NITROSO`, `AVISO_PSICODELICO`, `AVISO_NPS`, a frase nova de privacidade e os dois blocos da página de ajuda. Nível 2: `NICOTINA`, `AVISO_OUTRA`, os blocos de parar e todos os `CUIDADOS_*`.
- Atualizar o `prumo-desenho.md`: a seção 6, com a abstinência separada, e a seção 7, com a privacidade como ficou de verdade.

**Critério de aceite**
- Os blocos estão na lista "a publicar", com data e nível.
- A seção 7 do desenho não diz mais que nada é gravado no servidor.

---

## Os textos

Texto final. Não reescrever, não completar, não inventar microcopy.

### AVISO_OPIOIDE · nível 1

### Sobre opioide, três coisas antes de qualquer plano

Você contou que usa opioide, como tramadol, codeína, morfina, oxicodona, heroína ou fentanil. O perigo maior é a respiração ficar lenta demais, e isso fica bem mais provável quando o opioide se mistura com álcool, calmante, remédio para dormir ou cetamina.

Depois de alguns dias sem usar, o corpo perde parte da tolerância. A dose de antes pode ser demais, e esse é o momento de maior risco, inclusive para quem decidiu parar e escorregou.

Se a respiração ficar muito lenta ou com pausas, se a pessoa não acordar quando chamam, ou se lábios e pontas dos dedos ficarem arroxeados, é emergência: ligue 192, deite a pessoa de lado e fique junto até a ajuda chegar. Vale combinar isso com alguém de confiança antes.

### AVISO_TRAMADOL · nível 1

### Se é tramadol

O tramadol pode causar convulsão mesmo na dose da bula. Misturado com alguns antidepressivos, pode causar a síndrome serotoninérgica, com tremor, febre, diarreia e agitação.

Se você toma antidepressivo, conte para quem prescreve. Convulsão, ou febre com agitação, é 192.

### AVISO_JA_TEVE · nível 1

### Você contou que alguém já precisou te acordar ou te reanimar

Ter passado por isso é o sinal mais forte de que pode acontecer de novo, e a próxima vez pode ser mais grave. Antes de qualquer plano, vale uma conversa com um médico, e o psiquiatra parceiro é o caminho mais curto.

Combine com alguém de confiança o que fazer se acontecer: ligar 192, deitar a pessoa de lado e ficar junto.

### PARAR_OPIOIDE · nível 1

### Se você quer parar ou dar um tempo

Parar opioide de uma vez, depois de uso diário, costuma ser muito desconfortável: suor, dor no corpo, diarreia e noites sem dormir por alguns dias. Em geral isso não ameaça a vida como a retirada de calmante. O risco está no depois, porque é comum voltar para aliviar o mal-estar, e voltar depois de dias sem usar é quando a dose de antes pode ser demais.

O que mais reduz o risco de morte, segundo os estudos, é o tratamento com remédio feito com médico, com metadona ou buprenorfina. O acesso varia muito de cidade para cidade, e o psiquiatra parceiro e o CAPS AD avaliam o que existe perto de você.

Se você quer um tempo sem usar, vale planejar com um médico antes de começar.

### CUIDADOS_OPIOIDE

### Se você vai usar opioide

Não misture com álcool, calmante, remédio para dormir ou cetamina. Somados, eles reduzem a respiração uns dos outros.

Avise alguém de confiança antes, ou use com alguém por perto. O que mais pesa é ninguém perceber a tempo.

Depois de um tempo sem usar, comece com uma parte pequena da dose de antes.

Produto de origem desconhecida pode ter outra substância dentro, inclusive fentanil, que é bem mais forte. É mais raro por aqui, mas já foi identificado no Brasil.

Não divida seringa, canudo nem cachimbo.

Se o opioide é de receita, use como o médico indicou e conte quando a dose já não faz efeito.

### AVISO_REMEDIO_INDEFINIDO · nível 1

### Quando você não sabe qual é o remédio

Enquanto não se sabe qual é, vale o cuidado dos dois tipos mais comuns. Se for calmante ou remédio para dormir, parar de uma vez pode causar convulsão, então a retirada precisa de médico. Se for remédio para dor com opioide, o risco maior é a respiração ficar lenta demais, principalmente junto com álcool.

O caminho mais curto é levar a caixa, ou uma foto dela, numa consulta. Com o nome na mão, a orientação fica muito mais precisa.

Respiração muito lenta, pessoa que não acorda, ou convulsão: 192.

### AVISO_ESTIMULANTE · nível 1

### Sobre estimulante

Dor no peito, falta de ar, batimento muito acelerado, convulsão, pele muito quente com confusão, fala enrolada ou fraqueza de um lado do corpo são emergência, mesmo em pessoa jovem e sem problema de saúde antes: ligue 192.

Depois do uso vem a descida, com tristeza funda e muito cansaço. Se aparecerem pensamentos de se machucar, ligue 188 ou 192 e fique com alguém por perto.

### AVISO_METANFETAMINA · nível 1

### Sobre metanfetamina

Com metanfetamina, o efeito dura muitas horas, e o que mais pesa são os dias sem dormir e sem comer. Nessa fase pode aparecer desconfiança forte, a sensação de que estão vigiando você, vozes ou coisas que mais ninguém vê. Isso é efeito da substância, costuma melhorar com sono e descanso, mas em algumas pessoas dura mais.

Se isso acontecer, procure uma UPA ou ligue 192, principalmente se vier agitação forte ou pensamento de se machucar. Fique com alguém por perto até passar.

### PARAR_METANFETAMINA

### Se você quer parar ou dar um tempo da metanfetamina

Parar metanfetamina não traz risco de vida pela abstinência, mas os primeiros dias trazem muito sono, cansaço e humor baixo. É nessa fase que pensamentos de se machucar podem aparecer, então vale passar esse período com alguém por perto. Se aparecerem, 188 ou 192.

Não há remédio aprovado para a dependência de metanfetamina. Uma combinação de naltrexona e bupropiona ajudou parte das pessoas em um ensaio grande publicado em 2021, e alguns psiquiatras a usam fora da bula. A base continua sendo a terapia e o reforço dos dias sem usar, que é o que o Prumo faz.

### CUIDADOS_ESTIMULANTE

### Se você vai usar estimulante

Beba água aos poucos e faça pausa em lugar fresco. Calor e esforço somados ao estimulante são o que mais leva gente para a emergência.

Evite misturar com álcool. Com cocaína, a mistura forma uma terceira substância que dura mais tempo e pesa mais no coração.

Dois estimulantes juntos somam o esforço do coração, e isso vale para cocaína com MDMA e com remédio para a atenção.

Não divida canudo, cachimbo nem seringa.

Coma e durma entre um uso e outro, mesmo sem vontade.

### CUIDADOS_METANFETAMINA

### Se você vai usar metanfetamina

Combine antes de começar a hora de parar e a quantidade. Depois de horas ligado, o julgamento já mudou.

Durma e coma entre uma sessão e outra, mesmo sem vontade.

Beba água aos poucos e fique em lugar fresco. A metanfetamina esquenta o corpo, e a temperatura muito alta é um dos riscos graves.

Não divida cachimbo, canudo nem seringa. Com seringa, use uma nova a cada vez.

Se o uso acontece em encontros sexuais, PrEP e PEP são oferecidas de graça pelo SUS, e vale testar HIV, sífilis e hepatites com regularidade.

### AVISO_MDMA · nível 1

### Sobre ecstasy, MD ou bala

Você contou que usa MDMA. Dois riscos aparecem mais com ele do que com outros estimulantes, e os dois são de vida: a temperatura do corpo subir demais, e o sódio do sangue cair demais por beber água demais de uma vez.

Por isso o cuidado fica no meio. Água aos poucos e pausa em lugar fresco, sem desidratar e sem encharcar.

Pele muito quente com confusão, convulsão, rigidez no corpo, ou dor de cabeça forte com vômito e sonolência, é 192. Diga para quem atender que foi MDMA, porque o atendimento muda.

### CUIDADOS_MDMA

### Se você vai usar MDMA

O que é vendido como MDMA nem sempre é MDMA, e a dose varia muito de um comprimido para outro. Comece com menos do que você usaria e espere o efeito completo antes de pensar em repetir.

Água aos poucos ao longo da noite, e pausa fora da pista de tempos em tempos.

Não misture com antidepressivo, com tramadol nem com outro estimulante.

Deixe tempo entre um uso e outro. Usos muito próximos cobram mais do humor nos dias seguintes.

Os dias de baixa depois costumam vir, e eles passam. Vale não decidir nada importante neles.

### AVISO_SEROTONINA · nível 1

### Sobre misturar MDMA com tramadol ou com antidepressivo

MDMA e tramadol mexem os dois na serotonina, e antidepressivo também. Juntos, podem causar a síndrome serotoninérgica, com tremor, rigidez, febre, agitação e confusão, e ela pode ser grave.

Se você toma antidepressivo, conte isso para quem prescreve antes de qualquer plano.

Febre com agitação, tremor ou rigidez depois de usar é 192.

### AVISO_PSICODELICO · nível 1

### Sobre LSD, cogumelo, ayahuasca e DMT

O risco maior aqui não costuma ser o corpo, é o que acontece em volta: queda, acidente, trânsito, decisão tomada no meio do efeito. Lugar conhecido e alguém sóbrio por perto mudam mais o resultado do que qualquer outra coisa.

Duas situações pedem atenção de verdade. Em quem tem esquizofrenia ou transtorno bipolar, ou histórico disso na família, pode desencadear uma crise. E o que é vendido como LSD nem sempre é LSD: existe substância parecida, no mesmo papel, que faz mal em dose muito menor.

Se o medo não passar, ou se vier agitação forte e fala desconexa que continua depois do efeito, procure uma UPA ou ligue 192.

### CUIDADOS_PSICODELICO

### Se você vai usar psicodélico

Escolha o lugar e a companhia antes. Casa conhecida e alguém sóbrio por perto valem mais do que qualquer outro cuidado aqui.

Comece com pouco, principalmente se for de origem desconhecida, e não repita no meio do efeito.

Nada de volante, escada, água nem altura durante o efeito.

Se você toma remédio para o humor ou para a cabeça, fale com quem prescreve antes.

Se o medo apertar, mude de lugar, sente, beba água e lembre que passa. Pedir ajuda não estraga nada.

### AVISO_CETAMINA · nível 1

### Sobre cetamina

Você contou que usa cetamina. O efeito tira a noção do corpo e da dor, então o risco imediato é se machucar sem perceber, cair ou se afogar em banho ou piscina. Misturada com álcool, opioide ou calmante, a respiração pode ficar lenta demais, e isso é 192.

Com uso frequente, o que mais aparece é a bexiga: vontade de urinar o tempo todo, ardência, sangue na urina e dor na barriga. Tem nome, cistite por cetamina, e costuma melhorar quando o uso diminui ou para. Se já está acontecendo, vale consultar um urologista e contar o uso com clareza, porque o tratamento muda.

Se você usa cetamina ou escetamina prescrita por médico, a dúvida é com quem prescreve.

### PARAR_CETAMINA

### Se você quer parar ou dar um tempo da cetamina

Parar cetamina em geral não traz risco para a vida, mas a vontade e o humor baixo pesam nas primeiras semanas. Não há remédio com eficácia estabelecida para a dependência de cetamina, e os estudos mostram que recaída é comum.

Por isso o plano para a vontade e o apoio de perto fazem a diferença. Se houver sintoma de bexiga, o urologista entra junto.

### CUIDADOS_CETAMINA

### Se você vai usar cetamina

Use em lugar seguro, sentado ou deitado, com alguém sóbrio por perto.

Fique longe de água, escada, janela e volante enquanto durar o efeito.

Não misture com álcool, opioide nem calmante.

Decida a quantidade antes de começar e evite repetir no meio do efeito, quando o julgamento já mudou.

Deixe dias entre um uso e outro. Quanto mais frequente, maior o risco para a bexiga.

Urina com sangue, dor forte ao urinar ou dor de barriga forte e repetida: procure a UBS ou a UPA.

### AVISO_OXIDO_NITROSO · nível 1

### Sobre balão, o gás do riso

Parece inofensivo porque passa em um minuto, e tem um dano que se acumula sem avisar. O gás desativa a vitamina B12 do corpo, e sem ela a capa que protege os nervos vai se desfazendo.

O sinal é formigamento ou dormência nos pés e nas mãos, que vai subindo, com fraqueza nas pernas e desequilíbrio ao andar. Se isso aparecer, procure um médico e conte do uso, porque o exame de B12 no sangue pode vir normal mesmo assim. Quanto mais cedo, maior a chance de voltar ao normal.

Na hora do uso, o risco é faltar oxigênio. Sentado, nunca com máscara ou saco no rosto, e nunca sozinho.

### CUIDADOS_OXIDO_NITROSO

### Se você vai usar balão

Sentado, sempre. A maior parte dos acidentes é queda e batida de cabeça.

Nunca com saco plástico ou máscara no rosto, e nunca direto do cilindro grande.

Um por vez, com pausa para respirar ar normal entre eles.

Nunca sozinho e nunca em lugar fechado.

Formigamento nos pés ou nas mãos, fraqueza nas pernas ou desequilíbrio: procure um médico e conte do uso.

### AVISO_INALANTE · nível 1

### Sobre lança-perfume, loló, cola e tinner

Esta é a que mais engana, porque parece leve e é barata. O risco principal é o coração: o solvente deixa o batimento sensível, e um susto ou uma corrida logo depois pode parar o coração. Isso tem nome, morte súbita por inalante, e acontece em pessoa jovem e saudável, inclusive numa primeira vez.

O outro risco é faltar oxigênio, e ele cresce muito com saco plástico ou lugar fechado.

Se alguém desmaiar, ligue 192 e diga que foi inalante, porque isso muda o atendimento. E não corra atrás nem assuste quem está sob efeito: o susto é parte do risco.

### CUIDADOS_INALANTE

### Se você vai usar inalante

Nunca com saco plástico na boca ou no nariz, e nunca em lugar fechado.

Nunca sozinho.

Sentado, longe de janela, escada, água e trânsito.

Nada de correr, dançar forte ou levar susto logo depois de usar.

Longe de fogo e de cigarro: boa parte desses produtos pega fogo com facilidade.

Se alguém desmaiar, 192, e diga que foi inalante.

### AVISO_NPS · nível 1

### Quando você não sabe o que era

Você marcou algo que não dá para nomear, ou uma "maconha sintética" do tipo K2 ou K4. Essas substâncias mudam de fórmula o tempo todo, e a mesma embalagem pode ter força muito diferente de uma vez para outra.

Na prática, não existe dose segura conhecida, o efeito pode vir muito mais forte do que o esperado, e convulsão e agitação forte aparecem bem mais do que com a maconha.

Convulsão, dor no peito, confusão forte ou agitação que não passa é 192.

### CUIDADOS_NPS

### Se você vai usar algo que não sabe o que é

Comece com uma quantidade bem menor do que você usaria de qualquer coisa conhecida, e espere bastante antes de pensar em repetir.

Nunca sozinho, e de preferência com alguém que não vá usar.

Guarde a embalagem. Se precisar de atendimento, ela ajuda quem vai te atender.

Não misture com nada, nem com álcool.

Se algo sair diferente do esperado, procure atendimento cedo. Aqui não vale esperar para ver.

### NICOTINA

### Sobre cigarro e vape

Aqui não existe emergência, existe um caminho que funciona e é de graça. O SUS trata quem quer parar de fumar pelo Programa Nacional de Controle do Tabagismo, com grupo de acompanhamento e remédio sem custo.

O que o SUS oferece hoje: adesivo de nicotina de 7, 14 e 21 mg, goma de mascar de 2 mg e bupropiona. A porta de entrada é a UBS mais perto da sua casa, e o tratamento mais intenso dura cerca de três meses, com acompanhamento por um ano.

A vareniclina, que aparece bastante na internet, não faz parte do que o SUS entrega hoje.

### AVISO_MISTURA · nível 1

### Sobre misturar

Você marcou mais de uma substância que reduz a respiração ou a consciência: álcool, calmante, remédio para dor, cetamina, balão ou inalante. Somadas, uma potencializa a outra, e é a combinação mais ligada a overdose.

Respiração lenta, pessoa que não acorda ou lábios arroxeados: ligue 192.

### AVISO_OUTRA

### Sobre o que você marcou

Você marcou algo que não está na nossa lista, ou preferiu não dizer o que é. Tudo bem, e dá para seguir assim.

O que vale para qualquer substância: não usar sozinho, não misturar com álcool, começar com pouco quando não se sabe a força, e combinar com alguém o que fazer se der errado.

Dor no peito, convulsão, respiração muito lenta, pessoa que não acorda ou confusão forte é 192. Pensamento de se machucar é 188, a qualquer hora, de graça. Para falar com alguém sobre o uso, o CAPS AD da sua cidade atende de graça e na maioria dos lugares sem encaminhamento.

---

## P2: o que muda nos módulos (não faz parte desta fila)

| Módulo | O que muda por família |
|---|---|
| 2, entender o padrão | O que o uso resolve: opioide (dor do corpo ou da alma, dormir), dissociativo (sair do corpo), estimulante (energia, foco, aguentar), empatógeno (chegar perto das pessoas), psicodélico (entender alguma coisa), inalante (sumir por alguns minutos), nicotina (pausa, mãos ocupadas). |
| 3, um tempo combinado | Opioide: um tempo sem usar só com médico por perto, e a dose menor ao voltar. Estimulante e empatógeno: o combinado inclui sono e comida. Nicotina: data marcada e adesivo antes. |
| 4, quando a vontade aperta | Opioide: a vontade vem com mal-estar do corpo e é constante. Empatógeno e psicodélico: vem com lugar, pessoa e data. Nicotina: vem em ondas de poucos minutos. |
| 8, se escorregar | Opioide: voltar com parte da dose e nunca sem ninguém por perto. Estimulante: dormir e comer antes de decidir qualquer coisa. |

## Fontes, conferidas em 11 e 14/12/2026

- **Opioides e tramadol:** manutenção com metadona ou buprenorfina como padrão recomendado e redução do risco de morte (MSD Manual, revisão Cochrane, diretrizes da OMS). Opioide com benzodiazepínico e álcool: comunicado da FDA de 31/08/2016. Convulsão e interação com serotoninérgicos: bula do Tramal e relato de caso na Cureus, 2025. Fentanil no Brasil: Metrópoles, 02/10/2023.
- **Cetamina:** cistite por cetamina, relação com a frequência de uso e melhora ao reduzir (Addiction 2011; coorte de usuários recreativos; revisão na PMC, 2022). Abstinência como base do tratamento e recaída comum (revisão sistemática PRISMA, 2026).
- **Metanfetamina:** delirium, hipertensão, convulsão, hipertermia e psicose paranoide; sono e cansaço por 2 a 3 dias após parar, com risco de suicídio na descida (MSD Manual; BMJ Best Practice, 25/01/2026). Naltrexona mais bupropiona: ADAPT-2, NEJM, 14/01/2021.
- **MDMA:** hipertermia e hiponatremia são relatadas com mais frequência com MDMA do que com outros estimulantes, e a hiponatremia pode causar edema cerebral; síndrome serotoninérgica; comprimidos vendidos como MDMA podem conter MDEA ou MDA (MSD Manual, versão para profissionais).
- **Óxido nitroso:** o gás inativa a vitamina B12 de forma irreversível, o que desmieliniza nervo periférico e medula, com dormência e fraqueza que podem ser permanentes; a B12 no soro pode estar normal, e o reconhecimento precoce limita a sequela (Aust J Gen Pract, 2021; relatos de degeneração combinada subaguda).
- **Inalantes:** a morte súbita por inalante pode acontecer numa única sessão em pessoa jovem e saudável, por arritmia; asfixia com saco plástico responde por cerca de 18% das mortes e o efeito tóxico direto por 77% (NIDA; aula da Clínica Médica da USP, 04/10/2023; revisão da Saúde, Ética e Justiça da USP).
- **Nicotina:** o PNCT oferece tratamento gratuito pelo SUS, com adesivo de 7, 14 e 21 mg, goma de 2 mg e bupropiona de 150 mg; a porta de entrada é a UBS; a vareniclina não integra a oferta do SUS (Conselho Federal de Farmácia, 08/06/2026; PCDT de tabagismo; Metrópoles).
- **PrEP e PEP:** gratuitas no SUS, a PrEP desde 2018 (Ministério da Saúde, painel de 2025 e PCDT de 2025).

## O que não consegui confirmar

- **Naloxona para levar para casa no Brasil.** Existe como medicamento registrado e controlado, mas não achei venda livre nem distribuição pela rede. Nenhum texto desta fila depende dela.
- **Metadona e buprenorfina para dependência no SUS.** Achei metadona no SUS para dor crônica, e não achei um fluxo para dependência. Por isso o texto diz que o acesso varia de cidade para cidade.
- **Psicodélico com lítio.** Circula como risco de convulsão e eu não achei fonte boa, então isso não entrou em texto nenhum. O bloco fala de remédio para o humor de forma geral.

## Pendências do fundador

1. O jurídico lê o desenho de privacidade da T01 antes de abrir vagas.
2. O psiquiatra parceiro confirma os três pontos acima, mais a frase sobre cetamina prescrita.
3. Componente novo na página de cuidados, se for preciso (T08).
4. Anabolizante e remédio para emagrecer entram numa P1c?
