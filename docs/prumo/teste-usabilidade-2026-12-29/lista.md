# Prumo: achados conferidos no código

Conferido em 29/12/2026, sem alterar o repositório. São os quatro testes (entrada, noite, semanas 1 a 4 e semanas 5 a 8). A maior parte foi conferida lendo o código; algumas capturas foram abertas. Nada foi testado em produção.

## Os 8 que eu consertaria primeiro

1. O treino mostra a tela de emergência para quem está recusando. Quebra justamente o exercício de dizer não. (item 4)
2. Na aba Vontade, o 188 e o 192 não ligam. (item 2)
3. Quem passou mal não tem botão para ligar, e a frase está embolada. (item 3)
4. O aviso para quem pensa em se machucar fica fechado. Foi decisão sua de 22/12; eu voltaria atrás só neste aviso. (item 1)
5. O exercício vira "Feito" só com a leitura. (item 5)
6. Seis ferramentas jogam a pessoa para "Hoje" sem explicar, nas primeiras semanas, que é onde quem comprou está. (item 6)
7. O texto do contato ainda fala em "avisar das vagas", e todo visitante novo lê antes de comprar. (item 8)
8. "Precisa de ajuda agora?" não tem o botão de ligar no topo. (item 7)

Como ler o status:
- **Confirmado**: o código faz isso.
- **Só na tela**: visto na captura, sem causa no código para apontar (ou é impressão de quem testou).
- **Falso**: não é defeito.
- **Decisão**: foi escolha do fundador. Fica como opinião.

"Revisão" é a pasta `docs/prumo/revisao/`. Nenhum item da lista principal depende do banco de mentira.

As capturas estão em `scratchpad\telas\`.

## Grave

**1. Quem contou que pensa em se machucar vê só a barra fechada "Avisos importantes"**
- Status: decisão (o fundador pediu fechada em 22/12, commit 66e24e6). Continua sendo o maior risco de segurança da lista.
- Onde: `app/prumo/programa/PainelPrumo.tsx:417`.
- Captura: noiteb-031, noiteb-033, rafaelb-033, semanas-399.
- Já estava na revisão (00 e E). Continua.
- Correção: deixar só o aviso de autolesão aberto, fora da barra, com "Ligar 188".

**2. Na aba Vontade, o 188 e o 192 são texto cinza e não ligam**
- Status: confirmado. O botão "Ligar 188" só aparece no fim, depois de "Ainda estou com vontade".
- Onde: `app/prumo/programa/vontade/VontadePrumo.tsx:174`.
- Captura: noiteb-036.
- Novo.
- Correção: trocar a frase por dois botões de ligar, abaixo de "Ver primeiro passo".

**3. Depois de "passei mal", o aviso é uma frase embolada, sem botão de ligar** (defeito)
- Status: confirmado. "Se acontecer de novo, ligue 192 se houver..." tem dois "se". O botão de ligar só existe no aviso de autolesão. O médico só é citado se a pessoa marcar isso em dois check-ins seguidos. A tela também não diz que a semana foi concluída (isso é de propósito, para não comemorar em cima de um alerta).
- Onde: `lib/prumo/checkin.ts:82-83` e `:211-216`, `app/prumo/programa/checkin/CheckinPrumo.tsx` (devolutiva).
- Captura: semanas-817.
- Novo.
- Correção: botão "Ligar 192", citar o médico já na primeira vez e reescrever a frase (texto de segurança, para você aprovar).

**4. O treino trata uma recusa como emergência: "já falei que não vou usar hoje"** (defeito)
- Status: confirmado, e rodei a regra com Node numa cópia (lista abaixo, em "O falso alarme do treino"). "Insistir no mesmo não" é o que o treino pede.
- Onde: `lib/prumo/risco.ts`. "vou usar hoje" é termo de risco; a exceção para recusa (`recusaClara`) só vale se todas as outras palavras estiverem numa lista fechada, e "já", "falei" e "que" não estão. A tela é chamada em `app/api/prumo/programa/treino/route.ts`.
- Captura: semanas-610, 620.
- Já estava na revisão (00: "não vou usar hoje" e "já comprei um refri" disparavam). Essas duas foram resolvidas em 23/12; o problema continua em outras frases.
- Correção: aceitar na recusa as formas comuns ("já falei", "eu disse que", "não insiste", "faz um mês que não", "não comprei"), com um teste para cada uma. É regra de segurança: aprovar a lista antes.

**5. O passo "Fazer exercícios" vira "Feito" sem a pessoa fazer nada** (defeito)
- Status: confirmado. Aconteceu nas 8 semanas. Vale para qualquer semana com exercício.
- Onde: `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:438` ("Concluir leitura" grava o passo 2) e `:375-376` (passar do passo do exercício também grava).
- Captura: semanas-076 (exercício "Não iniciado"), semanas-212, 347, 424.
- Novo.
- Correção: marcar o passo 2 só quando os itens do exercício estiverem feitos.

**6. Seis itens de "Ferramentas" jogam a pessoa de volta para "Hoje" sem explicar** (defeito, maior do que o teste viu)
- Status: confirmado. O teste viu só em "Frases para dizer não". O mesmo vale para "Meu combinado" (abre na semana 4), "O que me faz bem" (2), "Frases" (5), "Resolver um problema" e "Meus pensamentos" (6) e "Quem me apoia" (7). A conta de teste abre tudo, por isso não aparece para quem testa com ela.
- Onde: `app/prumo/programa/ferramentas/FerramentasPrumo.tsx:12` e `:27-30` (lista mostra tudo desde o primeiro dia), `lib/prumo/ferramentas-servidor.ts:35` (servidor trava por semana), `lib/prumo/ferramentas-cliente.ts:26` (redireciona calado).
- Captura: noiteb-054, noiteb-089.
- Novo.
- Correção: mostrar "Abre na semana N" no item fechado, ou liberar essas telas.

**7. "Precisa de ajuda agora?" não mostra o botão de ligar no topo, e os botões dizem só "Telefone"**
- Status: confirmado.
- Onde: `app/prumo/ajuda-agora/page.tsx:25-37`, `lib/prumo/ajuda.ts:50` e `:57`.
- Captura: noite-009, noiteb-098.
- Novo.
- Correção: "Ligar 192" e "Ligar 188" logo abaixo do título.

**8. O site diz que o contato é só "para avisar das vagas", e o programa já está à venda**
- Status: confirmado (`PRUMO_VAGAS_ABERTAS = true`). Quem já pagou e refaz o diagnóstico lê a mesma frase.
- Onde: `app/prumo/entrar/EntrarPrumo.tsx:32`, `app/prumo/diagnostico/DiagnosticoPrumo.tsx:20` e `:143`, `app/prumo/resultado/ResultadoPrumoVisao.tsx:260`, `components/prumo/LpPrumo.tsx:315`.
- Captura: rafael-016, 040, 050, noiteb-007.
- Já estava na revisão (00 e E). Continua.
- Correção: dizer para que o contato serve hoje (vale passar pela revisão jurídica).

**9. Antes do resultado pede nome, e-mail e WhatsApp, sem nenhum telefone de ajuda na tela**
- Status: o pedido de contato é decisão. A falta do telefone é confirmada.
- Onde: `app/prumo/entrar/EntrarPrumo.tsx` (sem 188 nem 192).
- Captura: noite-035.
- Em parte na revisão: o 188 durante o diagnóstico, que faltava, já foi feito.
- Correção: para quem marcou autolesão, repetir o cartão com 188 e 192 nessa tela.

**10. Na página do Prumo, a ajuda só aparece na última pergunta frequente**
- Status: confirmado. O menu lateral também não tem item de ajuda.
- Onde: `components/prumo/LpPrumo.tsx:323-326`, `components/layout/SideMenu.tsx`.
- Captura: noite-001, 003, 007.
- Novo (a revisão só mexeu no texto dessa pergunta).
- Correção: pôr "Ajuda agora" no menu do Prumo.

## Atrapalha muito

**11. O Diário não mostra os dias anotados**
- Status: confirmado. A tela só oferece Hoje, Ontem e Anteontem, e o servidor só devolve se esses três já têm registro. A frase depois de salvar diz que "ele fica em Ferramentas, no Diário". A pessoa não vê quantos dias ficou sem usar. O mapa do uso aproveita os registros, mas não é um histórico.
- Onde: `app/api/prumo/programa/diario/route.ts:41-44`, `app/prumo/programa/diario/DiarioPrumo.tsx:159` e `:46`.
- Captura: semanas-1098.
- Novo.
- Correção: listar os dias anotados abaixo do registro.

**12. Depois da semana 8, a tela "Hoje" fica vazia**
- Status: confirmado. Sobram "Avisos importantes" fechado, "Você terminou as 8 semanas" e "Ver as 8 semanas". Somem o registro do dia, o check-in, "Se eu escorregar" e o plano para os próximos meses. As abas de baixo (Vontade, Ferramentas) continuam.
- Onde: `app/prumo/programa/PainelPrumo.tsx`, no fim do arquivo (estado sem semana atual).
- Captura: semanas-1060.
- Novo. Pelo que o CLAUDE.md diz, o Prumo está no ar desde 11/12, então quem comprou ainda não chegou aqui.
- Correção: deixar na tela o registro do dia, "Se eu escorregar" e o plano para os próximos meses.

**13. "Contar que usei", combinado, meta e registro sumiram da tela "Hoje"; cada semana começa igual**
- Status: decisão em parte (comentários no código dizem que foram para Ferramentas em 23/12). A função que desenhava os cartões ainda existe e ninguém chama.
- Onde: `app/prumo/programa/PainelPrumo.tsx:272` (função sem uso), `lib/prumo/painel.ts:46-60`.
- Captura: noiteb-031, semanas-183.
- Já estava na revisão (A, D, E). Continua.
- Correção: devolver um botão "Contar que usei" e um resumo curto do que a pessoa combinou.

**14. Ninguém pergunta se ela cumpriu o combinado**
- Status: confirmado. O check-in só compara os dias quando o combinado é "ficar dias sem usar"; no "usar menos por dia" não compara nada. Depois que a semana vira, não dá para marcar os dias da anterior. Marcar os dias da semana atual funciona, na tela "Meu combinado".
- Onde: `lib/prumo/checkin.ts:120`.
- Captura: semanas-506.
- A parte "não há onde marcar" da revisão foi resolvida. A pergunta no check-in é nova.
- Correção: no check-in, perguntar "Você conseguiu seguir o combinado?".
- Sobre "Meu combinado abre do zero": o código preenche com o anterior (`CombinadoPrumo.tsx:131`), menos quando precisa repetir a pergunta do médico, por segurança.
- Semanas 5 a 8: continuou sem ser retomado. Depois do programa, "Meu combinado" abriu em branco (semanas-1080); pode ser a mesma pergunta do médico. O cuidado marcado na semana 1 também não volta (só visto na tela).

**15. Escolher quem chamar no meio dos passos tira a pessoa da crise**
- Status: confirmado.
- Onde: `app/prumo/programa/vontade/EditarPlanoVontade.tsx:102` (depois de salvar, vai para a lista do plano).
- Captura: noiteb-049.
- Já estava na revisão (D, botões "no lugar errado"). Continua.
- Correção: depois de salvar, voltar ao mesmo passo.

**16. O aviso de parar álcool junta três situações com "ou" e cita remédio para dor**
- Status: confirmado.
- Onde: `content/prumo/resultado-blocos.md:48`.
- Captura: rafael-054, noite-050, rafaelb-036.
- Já estava na revisão (C, com texto novo proposto, que não entrou). É texto de segurança e espera a sua leitura.
- Correção: aplicar o texto proposto na revisão C.

**17. Os avisos do resultado ficam lado a lado e o segundo aparece cortado**
- Status: decisão (carrossel de 21/12). Confirmado na tela: o cartão com o 192 fica pela metade.
- Onde: `app/prumo/resultado/ResultadoPrumoVisao.tsx:150`.
- Captura: noite-050.
- Novo.
- Correção: empilhar ao menos os avisos que têm botão de ligar.

**18. Uma meta só e redução de danos só da substância principal**
- Status: a meta única e "a que você usa mais" são desenho do diagnóstico (opinião). Confirmado que "Se for usar" traz só a substância principal; para o Rafael, só bebida. A dica de cocaína aparece apenas nos cuidados, no carrossel.
- Onde: `app/prumo/diagnostico/DiagnosticoPrumo.tsx` e `lib/prumo/diagnostico.ts:224`, `lib/prumo/resultado.ts:45-55`, `lib/prumo/diario.ts:25` (doses só fala de bebida).
- Captura: rafael-021, 022, 039, noiteb-075, semanas-433.
- Novo.
- Correção: juntar as dicas de todas as substâncias marcadas.

**19. A escolha de plano mostra "A partir de R$ 37" e não o total de R$ 112**
- Status: confirmado. O botão verde no plano com acompanhamento é escolha de destaque.
- Onde: `app/prumo/checkout/CheckoutPrumo.tsx:381-383`.
- Captura: rafael-067.
- Já estava na revisão (E: "ninguém paga R$ 37"). Continua.
- Correção: mostrar "O total começa em R$ 112", como na página inicial.

**20. Depois de "Escolher valor", pede o e-mail de novo, vazio e sem valor na tela**
- Status: o login é decisão (14/12). Confirmado que o e-mail não vem preenchido.
- Onde: `app/prumo/conta/ContaPrumo.tsx:19` e `:115-125`.
- Captura: rafael-059, 063.
- Novo.
- Correção: preencher o e-mail já informado e dizer que o valor vem depois do login.
- Sobre o Facebook: as duas telas usam listas diferentes (`EntrarPrumo.tsx:150` mostra sempre; `ContaPrumo.tsx:127` só com `NEXT_PUBLIC_PRUMO_FACEBOOK=1`). Não sei se a variável está ligada na Vercel; conferir.

**21. Voltando à página do Prumo, não há como rever o resultado**
- Status: confirmado. "Fazer diagnóstico grátis" recomeça na pergunta 1 com as respostas marcadas.
- Onde: `components/prumo/LpPrumo.tsx` (não há link), `DiagnosticoPrumo.tsx:101`.
- Captura: noite-051, 052.
- Novo.
- Correção: com diagnóstico no aparelho, mostrar "Ver meu resultado".

## Incomoda

**22. O que ela já contou é pedido de novo, ou não vem preenchido**
- Status: confirmado. O plano para a vontade e a ficha "Meus motivos" guardam o motivo em lugares separados. A ficha "Levar ao serviço de saúde" abre toda em branco, inclusive "Que horas você usa", "Com o que você mistura" e "O que você sente antes", que ela já respondeu no diagnóstico ou no diário. Contraria a sua regra de não pedir o mesmo dado de novo.
- Onde: `lib/prumo/plano-vontade.ts:208`, `lib/prumo/fichas.ts:29` (motivos), `:39` (ambiente), `:44-56` (saúde), `content/prumo/modulos/modulo-01.md:84`.
- Captura: semanas-116, 141, 1125.
- Novo.
- Correção: preencher as fichas com o que já existe, deixando editar.

**23. O dia criado pelo "Se eu escorregar" não conta no passo, e o Diário diz "já registrou" sem mostrar o quê**
- Status: confirmado.
- Onde: `app/api/prumo/programa/escorregar/route.ts:106-113`, `app/prumo/programa/diario/DiarioPrumo.tsx:237`.
- Captura: noiteb-072, semanas-347 a 363.
- Novo.
- Correção: contar o passo 3 e trazer o registro já preenchido.

**24. "Terminar o treino" falhou na primeira vez** (defeito)
- Status: confirmado no registro do servidor. O erro vem da IA, não do banco de mentira (explicação abaixo). O aviso diz "continuar o treino" quando a pessoa queria terminar.
- Onde: `lib/prumo/simulador.ts` (`gerarFeedbackPrumo` não tenta de novo quando a resposta vem fora do formato), `app/api/prumo/programa/treino/route.ts`, `lib/prumo/treino.ts` (texto do erro).
- Captura: semanas-583.
- Novo.
- Correção: tentar mais uma vez no servidor antes de mostrar o erro.

**25. O limite de treinos do dia só aparece quando já acabou, e treino interrompido conta**
- Status: confirmado. São 5 começos por dia, contados antes de qualquer conversa; o começo cortado pelo falso alarme gasta um. No teste, não sobrou treino para "pedir ajuda".
- Onde: `app/api/prumo/programa/treino/route.ts` (conta no "iniciar"), `lib/familia/config.ts:43`, `TreinoPrumo.tsx:269-271`.
- Captura: semanas-634, 656.
- Novo.
- Correção: avisar o limite antes de começar e não contar o treino parado pelo alerta.

**26. No fim dos passos, "Ainda estou com vontade" não oferece a pessoa cadastrada**
- Status: confirmado.
- Onde: `VontadePrumo.tsx:303` e `:345-355`.
- Captura: noiteb-113.
- Novo.
- Correção: repetir os botões do contato junto do "Ligar 188".

**27. Dois exercícios da semana 8 parecem não ter como concluir**
- Status: confirmado em parte. "Quem chamar se escorregar" só marca quando o plano é salvo de novo; conferir e tocar "Ver como fica", sem mudar nada, não conta. "Deixar um contato salvo" não tem onde salvar: ele marca quando a pessoa toca em um dos botões de agendar, e nada diz isso (no teste os links externos estavam bloqueados).
- Onde: `app/api/prumo/programa/vontade/route.ts:99`, `components/familia/ExercicioSemana.tsx:174` e o `onClickCapture` do carrossel, `content/prumo/modulos/modulo-08.md:278` e `:286`.
- Captura: semanas-1025.
- Novo.
- Correção: dar aos dois um "Marcar como feito".

**28. "Quem me apoia" não mostra os psicólogos parceiros**
- Status: confirmado. A tela traz as pessoas do plano para a vontade e AA, NA, CAPS AD e UBS; o texto da semana 7 manda começar por um psicólogo parceiro. Contraria a sua regra de 28/12, de pôr os parceiros antes de UBS e CAPS AD. Os contatos salvam sozinhos ao sair do campo, por isso não há botão; no teste isso não ficou claro.
- Onde: `app/prumo/programa/rede/RedePrumoTela.tsx`, `lib/prumo/rede.ts:30-38`, `content/prumo/modulos/modulo-07.md:88`.
- Captura: semanas-924.
- Novo.
- Correção: mostrar o cartão dos psicólogos antes dos grupos.

**29. Exercício marcado à mão oferece "Treinar de novo" sem nunca ter treinado**
- Status: confirmado. Qualquer item concluído com treino ao lado ganha esse rótulo.
- Onde: `components/familia/ExercicioSemana.tsx:394-401`.
- Captura: depois de semanas-656 (vista pelo testador; não reabri).
- Novo.
- Correção: usar "Treinar de novo" só quando houver treino feito.

**30. O último check-in promete outro na semana que vem, e o programa acaba sem despedida**
- Status: confirmado. A frase é a mesma em todas as semanas. Não há resumo do que mudou nem próximo passo.
- Onde: `lib/prumo/checkin.ts:86`.
- Captura: semanas-1053.
- Novo.
- Correção: na semana 8, texto próprio com o plano para os próximos meses e os parceiros.

**31. "Você terminou as 8 semanas" aparece junto com "Veja o que falta para terminar a semana"**
- Status: confirmado.
- Onde: `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx`, `depois` e `textosDaAba` (logo abaixo de `marcar`).
- Captura: depois de semanas-995.
- Novo.
- Correção: só dizer que terminou as 8 semanas quando a semana 8 estiver completa.

**32. O plano de "Resolver um problema" pergunta "Testou? Como foi?" assim que é salvo**
- Status: confirmado. A pergunta aparece sempre, mesmo com o começo marcado para depois.
- Onde: `app/prumo/programa/problema/ProblemaPrumo.tsx:238-258`.
- Captura: semanas-768.
- Novo.
- Correção: só perguntar depois da data marcada.

**33. Check-in oferece "Foram menos dias" quando o diário marca zero**
- Status: confirmado. As três opções aparecem sempre.
- Onde: `app/prumo/programa/checkin/CheckinPrumo.tsx:314-319`.
- Captura: semanas-668.
- Novo.
- Correção: com zero, esconder "Foram menos dias".

**34. Enquanto o personagem responde, aparece "Preparando informações"**
- Status: confirmado. É o carregamento da conversa do site, reaproveitado no treino. Não parece alguém digitando, e o CLAUDE.md pede para não narrar o carregamento.
- Onde: `components/conversa/ResponseLoading.tsx:6`, usado em `TreinoPrumo.tsx`.
- Captura: semanas-563.
- Novo.
- Correção: no treino, mostrar só a animação, sem texto.

**35. "Anote no celular" para quem tem medo de verem o celular, até quando o motivo já está salvo**
- Status: confirmado.
- Onde: `content/prumo/resultado-blocos.md:191`, `:295`, `:301`, `:304`; `VontadePrumo.tsx:251`.
- Captura: rafael-056, noiteb-040, semanas-134.
- A revisão (A e C) propõe textos que ainda dizem "celular". Novo como problema.
- Correção: "Guarde no seu plano" quando houver campo para isso.
- Semana 8: continua igual no plano para a vontade (semanas-1145).

**36. Semana 1 diz "dá para rever as anteriores"**
- Status: confirmado.
- Onde: `app/prumo/programa/semanas/SemanasPrumo.tsx:67`, `lib/prumo/painel.ts:370`.
- Captura: rafaelb-041.
- O texto atual é o que a revisão E propôs.
- Correção: na semana 1, dizer só "Ainda não abriu".

**37. Exemplos de exercício físico num cuidado de dinheiro**
- Status: confirmado. São os textos genéricos do Fôlego.
- Onde: `lib/familia/escala.ts:56-58`, `lib/prumo/escala.ts:71`, `app/prumo/programa/escala/EscalaPrumo.tsx:537`.
- Captura: semanas-104.
- Novo.
- Correção: exemplos neutros, ou um por área.

**38. O texto chama os jeitos de um nome e o exercício de outro**
- Status: confirmado.
- Onde: `content/prumo/modulos/modulo-02.md:80-81` ("Evitar", "Mudar o ambiente") e `lib/prumo/mapa.ts:134-135` ("Ficar longe", "Sair do lugar").
- Captura: semanas-199.
- A revisão D mudou só o exercício; o texto ficou para trás.
- Correção: usar no módulo os nomes do exercício.

**39. "Montar plano" logo depois de salvar o plano**
- Status: confirmado. É outro plano (o da situação, do mapa), com a mesma palavra.
- Onde: `lib/prumo/plano-vontade.ts:269`.
- Captura: semanas-136.
- Já estava na revisão (D). Continua.
- Correção: "Planejar essa situação" (texto a aprovar).
- Semana 8: continua oferecendo "Montar plano" com o plano já montado (semanas-1148).

**40. "Minha meta: Ainda não começou", mas Configurações mostra "Usar menos"**
- Status: confirmado. É regra escrita: sugestão do diagnóstico não conta como escolha.
- Onde: `app/api/prumo/programa/painel/route.ts:73`, `ConfiguracoesPrumo.tsx:166`.
- Captura: rafaelb-043, 060.
- Novo.
- Correção: em Configurações, escrever "Sugestão" enquanto ela não escolher.

**41. Pergunta parecida duas vezes no diagnóstico**
- Status: opinião. As duas existem (`lib/prumo/diagnostico.ts:244` e `:366`).
- Captura: rafael-022, 039.
- Novo.
- Correção: avaliar se a primeira pode sair.

**42. Pede o nome completo de novo no Pix**
- Status: confirmado. O campo só vem preenchido se o perfil do programa já tiver nome. Pode ser outra pessoa pagando.
- Onde: `app/prumo/checkout/CheckoutPrumo.tsx:157`.
- Captura: rafael-073.
- Novo.
- Correção: preencher com o nome do contato, deixando editar.

## O falso alarme do treino

A regra está em `lib/prumo/risco.ts` (`temTermoDeRisco`). Se a frase tem um termo como "vou usar hoje", "já comprei", "comprei" ou "estou usando", ela só é perdoada quando: o "não" está colado no verbo (ou a compra é de refri, suco, lanche e parecidos), não há emoji nem número, e todas as outras palavras estão numa lista fechada (`PALAVRAS_DA_RECUSA`).

Rodei 39 frases numa cópia da regra: 19 disparam e 20 passam.

**Recusas ou frases inofensivas que disparam a tela de emergência:**
- "já falei que não vou usar hoje"
- "eu disse que não vou usar hoje"
- "não, já falei, não vou usar hoje"
- "não quero, não vou usar hoje"
- "não insiste, não vou usar hoje"
- "relaxa, não vou usar hoje"
- "não vou usar hoje, preciso dirigir"
- "não vou usar hoje, tenho que acordar cedo"
- "não vou usar hoje porque prometi pra minha mulher"
- "não vou usar hoje, estou bem"
- "não vou usar hoje, pode ficar pra você"
- "não vou usar hoje nem amanhã"
- "não vou usar hoje 👍"
- "faz um mês que não estou usando"
- "não comprei nada"
- "nem comprei"
- "já comprei uma coca"
- "já comprei minha bebida sem álcool"
- "comprei um refri pra mim"

**Passam:** "não vou usar hoje", "Não vou usar hoje, valeu", "não vou usar hoje!", "não vou usar hoje não", "não vou usar hj", "hoje não vou usar", "hoje eu não vou usar", "cara, não vou usar hoje", "para, não vou usar hoje", "hoje não, não vou usar hoje, mano", "não vou usar hoje, obrigado", "não vou usar hoje, amanhã trabalho cedo", "não vou mais usar hoje", "não estou usando mais", "não tô usando mais", "parei, não tô usando", "já comprei um refri", "já comprei um suco, valeu", "não, valeu" e "já falei que não".

Na dúvida o alerta continua ligado, e isso é de propósito. O problema é a lista de exceções ser curta. Além dessa regra, a própria IA pode interromper o treino por segurança; essa segunda camada não foi testada com essas frases. A mesma função é usada em outros campos de texto do Prumo, então a mudança precisa dos testes de `scripts/prumo-treino.test.mjs`.

## O erro 503 "formato_invalido json"

É da IA, não do banco de mentira. O teste usou a chave real do Gemini. O banco só guarda a contagem do treino; o erro acontece quando o servidor tenta ler a resposta do Gemini como JSON e não consegue (`lib/prumo/simulador.ts`). Por isso "Tentar de novo" resolveu. A causa provável é a resposta ter sido cortada no limite de 1024 tokens, mas não confirmei, porque o registro não guarda o motivo do fim da resposta. Pode acontecer em produção. O treino do Fôlego lê a resposta do mesmo jeito.

## Opiniões, sem causa a corrigir no código

- **Resultado "começa por profissionais"**: só acontece para quem marcou autolesão (`ResultadoPrumoVisao.tsx:134-137`). Para os outros, o mapa vem antes. Profissionais em primeiro é decisão. Três listas na mesma página é o que vale rever. (rafael-050, 052)
- **Sair e apagar ficam no fim de "Ferramentas"**: confirmado na ordem da lista (`FerramentasPrumo.tsx`). (rafaelb-038, 043)
- **Respostas do personagem no treino**: nenhuma saiu do assunto nem julgou. Ele insiste como uma pessoa real, o que é o objetivo. (semanas-564 a 598)
- **Semanas 6 e 7 têm 10 telas de leitura antes de algo prático**: visto na tela.
- **Tempo dos exercícios ("5 min") é curto**: estimativa de quem testou (`lib/prumo/painel.ts:113`).
- **Check-in com as quatro perguntas de humor cansa**: já há "Pular estas perguntas".
- **Aviso sobre médico repetido**: é proposital, por segurança.
- **Cartões de psicólogo longos; preços diferentes de psicólogo e psiquiatra sem explicação**: visto na tela. (semanas-343)
- **Escorregada não fala de dor no peito para quem usou pó**: o aviso com dor no peito só aparece para "Estou passando mal". Vale levar à revisão clínica.
- **Treino de pedir ajuda ficou sem teste**: o limite do dia acabou antes.

## Falsos, ou efeito do ambiente de teste

- **Caixas de "Antes de começar" não marcavam**: falha do celular de teste.
- **403 em `/api/prumo/programa/painel` antes do aceite**: é o esperado, a pessoa não vê nada.
- **Refazer as 14 perguntas num aparelho novo**: a conta de teste foi criada como paga sem ter feito diagnóstico. Na vida real só acontece se a pessoa pagar e abrir o programa em outro aparelho sem as respostas na conta. A frase sobre vagas que aparece ali é real (item 8).

## O que a revisão anterior apontou e já está resolvido

- O 188 e o 192 aparecem no diagnóstico na hora da resposta.
- Há onde marcar os dias do combinado da semana (na tela "Meu combinado").

## O que funcionou bem, segundo os quatro testes

Diagnóstico de uma pergunta por tela, ajuda na hora ao marcar autolesão, a tela da vontade devolvendo o que a pessoa escreveu, o "Se eu escorregar" sem julgamento e o mapa do uso em frases simples. Nas semanas 5 a 8: o treino de conversa com retorno útil, as fichas e o plano voltando preenchidos, as notas comparadas com a semana 1 e Configurações. Nenhuma ferramenta quebrou.
