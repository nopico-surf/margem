# Fila P1: controle de pacientes

9 de dez. de 2026 · @Vitor

Esta fila cria o controle de pacientes da Margem: quem chegou, quem fechou, quem está ativo e quem não fechou, e uma área onde cada profissional vê os próprios pacientes. Salvar no repositório como docs/pacientes/P1-fila.md.

Linha para colar no Claude Code: Leia docs/pacientes/P1-fila.md e siga as instruções do topo.

## Como trabalhar nesta fila

1. Ler só este topo, o Índice, o Contexto e as Regras de status. Criar uma subtarefa por linha do Índice, na ordem.
2. Fazer cada tarefa com um subagente, no modelo e no esforço da coluna "Modelo e esforço". Passar para o subagente só a seção da tarefa (procurar pelo título "## Txx"), as seções Contexto e Regras de status, o arquivo docs/pacientes/mapa-pagamento.md (criado na T01) e os arquivos de código que a tarefa cita. Ninguém relê a fila inteira.
3. A conversa principal coordena em sonnet · medium: entrega a tarefa ao subagente, confere o critério de aceite e atualiza o Índice. Não implementa nada direto.
4. Rodar em paralelo, cada uma com seu subagente, as tarefas que dependem só de tarefas já feitas: T03, T05 e T06 depois da T02; T07, T08 e T09 depois da T06 e da T04. Duas tarefas em paralelo nunca editam o mesmo arquivo. Se isso acontecer, rodar uma depois da outra.
5. Ao terminar cada tarefa: rodar lint e testes do projeto, conferir o critério de aceite e trocar o status no Índice para "feito em DD/MM".
6. Telas novas seguem o padrão que já existe no código (design system, componentes, telas de admin e do Programa Família). Ao terminar uma tela nova, mostrar um print dela no celular (375px).
7. [CONFIGURAÇÃO EXTERNA]: o código fica atrás de uma variável de ambiente desligada por padrão, com o passo a passo da configuração pronto na tarefa. O código sobe antes e não quebra nada.
8. [PENDÊNCIA DO FUNDADOR]: decisão que só o fundador toma. Anotar o que falta no fim da tarefa e seguir para a próxima.
9. Não mexer no cálculo de valor, taxa da Margem ou repasse de pagamentos_consulta. Esta fila só lê esses campos.
10. Nenhuma tela e nenhuma tabela desta fila guarda conteúdo clínico (o que a pessoa contou, diagnóstico, remédio). Só nome, contato, profissional, status e datas.

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Mapear o fluxo de pagamento de consulta que já existe | nada | sonnet · medium | feito em 09/12 |
| T02 | Banco: pacientes, histórico e ligação com pagamentos | T01 | opus · high | feito em 09/12 |
| T03 | Página de pagamento identifica o paciente | T02 | opus · high | feito em 10/12 |
| T04 | Webhook do Asaas atualiza o paciente | T02, T03 | opus · high | feito em 10/12 |
| T05 | Rotina diária de status | T02 | sonnet · high | feito em 10/12 |
| T06 | Login por link no e-mail e regras de acesso | T02 | opus · high | feito em 10/12 |
| T07 | Admin: tela de pacientes | T06 | sonnet · high | feito em 10/12 |
| T08 | Admin: painel do mês | T04, T06 | sonnet · high | feito em 10/12 |
| T09 | Área do profissional | T04, T06 | sonnet · high | feito em 10/12 |
| T10 | Fechamento | todas | haiku · low | feito em 10/12 |

## Contexto

O fluxo de hoje: a pessoa chama a Margem no WhatsApp, o fundador acha um profissional e um horário, e o paciente paga pelo link fixo do profissional, reusado a cada sessão. Falta saber quem são os pacientes, em que ponto cada um está e quantos fecham por mês.

### O que já existe no Supabase (projeto margem-v0, conferido em 09/12/2026)

- profissionais_cadastrados: 16 profissionais, todos com link_receber e codigo_receber. Só 1 está com recebe_pela_margem ligado e com asaas_wallet_id. Tem email, especialidade (psicologo, psiquiatra, assistente_social) e status (ativo, gratuito e outros). Não tem ligação com auth.users.
- pagamentos_consulta: cobrança de consulta com profissional_id, valor_centavos, repasse_centavos, primeira_consulta, status (aguardando, pago, expirado, cancelado, estornado, falhou), repasse, asaas_cliente_id, asaas_cobranca_id, pago_em. Está vazia: nenhum dado para migrar. Não diz qual paciente pagou.
- eventos_asaas: eventos do webhook (id do evento, tipo, pagamento_consulta_id). Já serve para não processar o mesmo evento duas vezes.
- auth.users: 4 usuários. Já existe login no site (provavelmente do Programa Família). Reusar, não criar outro.
- RLS ligado nessas tabelas e sem nenhuma política: hoje só o servidor (service role) lê e escreve.

Por que a cobrança passa pela Margem: o Link de Pagamento do Asaas não aceita split. Por isso o link do profissional é uma página da Margem que cria a cobrança pela API. Esta fila aproveita essa página para identificar o paciente.

### O que esta fila cria

- Tabela de pacientes com status, ligada aos pagamentos.
- Status atualizado sozinho pelos pagamentos e por uma rotina diária. O profissional só corrige exceções.
- Admin (/admin/pacientes e /admin/painel) para o fundador.
- Área do profissional (/profissional/pacientes), com login sem senha.

## Regras de status

Regra geral: o sistema decide pelo pagamento, e o profissional corrige só quando sabe de algo que o sistema não sabe. Um pagamento confirmado sempre vence: leva o paciente para ativo, qualquer que seja o status anterior.

| Status | Quem muda | Quando |
|---|---|---|
| contato | Admin | Cadastra quem chamou no WhatsApp |
| encaminhado | Admin | Escolhe o profissional |
| aguardando_pagamento | Admin ou sistema | Admin copia a mensagem com o link, ou o paciente preenche a página de pagamento pela primeira vez |
| ativo | Sistema, profissional ou admin | Pagamento confirmado (sistema), ou "Reativar" (profissional ou admin) |
| inativo | Sistema | Rotina diária: ativo sem pagamento dentro do prazo |
| pausa | Profissional ou admin | Com data de fim (pausa_ate, até 90 dias). A rotina não mexe até a data passar |
| alta | Profissional ou admin | Terminou o acompanhamento. A rotina não mexe |
| encerrou | Profissional ou admin | A pessoa desistiu ou sumiu. A rotina não mexe |
| nao_fechou | Admin | Saiu de contato, encaminhado ou aguardando_pagamento sem pagar. Exige motivo |

Prazos de inatividade (constantes num só arquivo, por exemplo lib/pacientes/regras.ts, fáceis de trocar): psicologo 30 dias, assistente_social 30 dias, psiquiatra 90 dias. Contam a partir do último pagamento ou do fim da pausa, o que for mais recente.

Motivos de não fechou: preco, horario, sumiu, outro_servico, rede_publica, outro. O motivo rede_publica é contado à parte nos painéis, porque encaminhar para a rede pública é resultado da Margem, não perda.

### Marcas calculadas (não são status)

- Esfriou: aguardando_pagamento há mais de 7 dias. Aparece só para o admin.
- Conferir: status ativo ou pausa definido pelo profissional (status_definido_por = profissional) e sem pagamento dentro do prazo. Pode ser convênio ou pagamento por fora. Aparece só para o admin.

Profissional pode: alta, pausa, encerrou e Reativar (ativo), só em pacientes dele que estejam em ativo, inativo, pausa, alta ou encerrou. Os status de antes do pagamento (contato, encaminhado, aguardando_pagamento, nao_fechou) são só do admin.

Toda mudança de status grava uma linha no histórico: status de antes, status novo, quem mudou (sistema, profissional ou admin), motivo e data.

## T01: Mapear o fluxo de pagamento de consulta que já existe

Modelo e esforço: sonnet · medium. Só leitura de código, mas o mapa guia todas as tarefas seguintes.

Esta fila foi escrita sem acesso ao repositório. Antes de mexer em qualquer coisa, achar no código e anotar o caminho e as linhas de cada peça abaixo.

### Código

Criar docs/pacientes/mapa-pagamento.md com:

1. A rota da página aberta pelo link_receber (arquivo e componente), os campos que ela pede hoje e onde cria a cobrança no Asaas.
2. Onde grava em pagamentos_consulta e com quais campos.
3. A rota do webhook do Asaas: quais eventos trata, como usa eventos_asaas para não repetir evento e onde muda pagamentos_consulta.status para pago e estornado.
4. O que recebe_pela_margem muda no fluxo, e o que acontece hoje com os 15 profissionais em que ele está desligado.
5. O login que já existe: biblioteca, rota de callback, como protege rotas e quem são os 4 usuários de auth.users (só o papel, sem dado pessoal).
6. Se já existe alguma rota de admin, como ela é protegida e qual padrão visual usa.
7. Se pg_cron está ligado no Supabase.

### Critério de aceite

- O arquivo existe e cada item tem caminho de arquivo e número de linha, ou diz claramente "não existe".
- Se o item 4 mostrar que um profissional recebe sem passar pela página da Margem, anotar como [PENDÊNCIA DO FUNDADOR]: esses pagamentos não vão aparecer no controle.

## T02: Banco de pacientes, histórico e ligação com pagamentos

Modelo e esforço: opus · high. Migração com dados pessoais e regras de acesso, difícil de desfazer depois que tiver dado.

Pré-requisito: T01.

Hoje pagamentos_consulta não diz quem pagou e não existe tabela de pacientes.

### Código

Uma migração nova com:

1. Enums status_paciente (os 9 status das Regras de status), motivo_nao_fechou (os 6 motivos), origem_paciente (whatsapp_margem, link_direto) e quem_mudou (sistema, profissional, admin).
2. Tabela pacientes:
   - id uuid, profissional_id uuid nulo (preenchido ao encaminhar), referência a profissionais_cadastrados
   - nome text, whatsapp text (só dígitos, com 55 na frente), email text nulo
   - procura text nulo (psicologia, psiquiatria, nao_sabe)
   - origem origem_paciente
   - status status_paciente, status_desde timestamptz, status_definido_por quem_mudou
   - motivo_nao_fechou nulo, pausa_ate date nulo
   - primeiro_pagamento_em, ultimo_pagamento_em timestamptz nulos
   - observacao text nulo, até 280 caracteres (check no banco)
   - criado_em, atualizado_em
   - índice único em (profissional_id, whatsapp) quando profissional_id não é nulo
3. Tabela pacientes_historico: id, paciente_id, status_antes, status_depois, quem_mudou, usuario_id nulo, motivo text nulo, criado_em.
4. Coluna paciente_id uuid nula em pagamentos_consulta, com índice.
5. Função mudar_status_paciente(paciente_id, novo_status, quem, usuario_id, motivo, pausa_ate) que atualiza status, status_desde, status_definido_por e grava o histórico numa só transação. Todo código desta fila muda status só por ela.
6. Constantes de prazo no arquivo de regras citado nas Regras de status, mais uma função prazoDias(especialidade) usada no código e uma versão SQL igual (prazo_dias(especialidade)) usada pela rotina.
7. RLS ligado nas duas tabelas novas, sem política ainda (a T06 cria).
8. Tipos TypeScript gerados de novo.

### Critério de aceite

- Migração roda do zero e de novo sem erro.
- Teste: chamar mudar_status_paciente cria uma linha no histórico com antes e depois certos.
- Teste: o check de 280 caracteres recusa observação maior.
- Nenhum campo de conteúdo clínico.

## T03: Página de pagamento identifica o paciente

Modelo e esforço: opus · high. Mexe no fluxo de pagamento, onde um erro trava a cobrança de uma sessão.

Pré-requisito: T02.

Hoje a página do link_receber (caminho no mapa-pagamento.md, item 1) cria a cobrança sem saber quem é o paciente.

### Código

1. Pedir nome e WhatsApp antes de escolher valor e forma de pagamento. Os dois são obrigatórios.
2. Guardar nome e WhatsApp no aparelho (localStorage, com try/catch) quando "Lembrar neste aparelho" estiver marcado, e preencher sozinho na próxima vez. Desmarcado, apagar o que estiver guardado.
3. No servidor, antes de criar a cobrança:
   - Normalizar o WhatsApp (só dígitos, 55 na frente, 12 ou 13 dígitos no total).
   - Procurar paciente por (profissional_id, whatsapp). Não achou: criar com origem = link_direto e status aguardando_pagamento. Achou em contato ou encaminhado: mudar para aguardando_pagamento (quem = sistema). Achou em qualquer outro status: não mudar nada.
   - Gravar paciente_id na linha nova de pagamentos_consulta.
4. Se der erro ao criar ou achar o paciente, a cobrança segue mesmo assim, sem paciente_id, e o erro vai para o log. O paciente nunca fica sem conseguir pagar.

### Textos

- Campo: "Nome"
- Campo: "WhatsApp com DDD"
- Abaixo dos campos: "A Margem usa isso só pra saber que o pagamento é seu e avisar quem te atende. Nada de propaganda."
- Caixa de marcar (marcada por padrão): "Lembrar neste aparelho"
- Erro de WhatsApp: "Confere o número: precisa ter DDD e 8 ou 9 dígitos."
- Erro de nome vazio: "Escreve seu nome pra gente saber de quem é o pagamento."

Tela: seguir o formulário que já existe na página. Os dois campos entram no topo, antes do valor. Nada de destaque novo: a atenção continua no valor e no botão de pagar.

### Critério de aceite

- Pagar duas vezes com o mesmo WhatsApp no mesmo profissional cria um paciente só e duas linhas em pagamentos_consulta com o mesmo paciente_id.
- "(11) 98765-4321" e "5511987654321" viram o mesmo paciente.
- Paciente em ativo que paga de novo continua ativo (a T04 atualiza a data).
- Com o banco de pacientes fora do ar (simulado no teste), a cobrança é criada.
- Print da página em 375px.

## T04: Webhook do Asaas atualiza o paciente

Modelo e esforço: opus · high. Integração de pagamento com eventos repetidos e estorno.

Pré-requisito: T02 e T03.

Hoje o webhook (caminho no mapa-pagamento.md, item 3) atualiza pagamentos_consulta, mas não sabe de paciente.

### Código

1. Depois que o webhook já marcou o pagamento como pago (eventos PAYMENT_CONFIRMED ou PAYMENT_RECEIVED, o que vier primeiro), e se a linha tem paciente_id:
   - ultimo_pagamento_em = o maior entre o valor atual e pago_em
   - primeiro_pagamento_em = pago_em, se estiver vazio
   - Se o status não for ativo: mudar_status_paciente(..., 'ativo', 'sistema', ...)
2. Estorno (pagamento vira estornado): recalcular ultimo_pagamento_em com os pagamentos pago que sobraram. Sem nenhum: primeiro_pagamento_em volta a vazio e o status vai para aguardando_pagamento. Com algum, mas fora do prazo: inativo.
3. O segundo evento do mesmo pagamento (CONFIRMED e depois RECEIVED) não muda nada nem grava histórico de novo.
4. Usar o controle de evento repetido que já existe em eventos_asaas. Não criar outro.
5. Erro ao atualizar o paciente não pode fazer o webhook falhar para o Asaas: logar e responder 200 como hoje.

[CONFIGURAÇÃO EXTERNA] Conferir no painel do Asaas, em Integrações > Webhooks, se PAYMENT_CONFIRMED, PAYMENT_RECEIVED e PAYMENT_REFUNDED estão marcados. No banco só aparecem PAYMENT_CREATED, PAYMENT_OVERDUE e eventos de Pix Automático até hoje. Se faltar algum, deixar o passo a passo no fim desta tarefa para o fundador marcar.

### Critério de aceite

- Teste: paciente em aguardando_pagamento + evento de pagamento = ativo, datas preenchidas, uma linha no histórico.
- Teste: paciente em alta + pagamento novo = ativo.
- Teste: CONFIRMED e RECEIVED do mesmo pagamento = uma linha só no histórico.
- Teste: estorno do único pagamento = aguardando_pagamento e primeiro_pagamento_em vazio.
- Teste: o mesmo evento enviado duas vezes não muda nada na segunda.

## T05: Rotina diária de status

Modelo e esforço: sonnet · high. Regra clara e fácil de testar, mas roda sozinha todo dia sobre todos os pacientes.

Pré-requisito: T02.

Sem esta rotina, ninguém vira inativo e a pausa nunca acaba.

### Código

1. Função SQL atualizar_status_pacientes(), que para cada paciente:
   - ativo com coalesce(ultimo_pagamento_em, status_desde) mais antigo que prazo_dias(especialidade do profissional): vira inativo (quem = sistema).
   - pausa com pausa_ate já passada: volta a contar o prazo a partir do maior entre ultimo_pagamento_em e pausa_ate. Dentro do prazo: ativo. Fora: inativo. Nos dois casos, quem = sistema.
   - alta, encerrou, nao_fechou e os status de antes do pagamento: não mexer.
2. Agendar com pg_cron todo dia às 06:00 UTC (03:00 em São Paulo). Se o pg_cron não estiver ligado (item 7 do mapa-pagamento.md), ligar na mesma migração.
3. A função retorna quantos pacientes mudou de cada jeito, e isso vai para o log do job.

### Critério de aceite

- Teste: psicólogo, último pagamento há 31 dias = inativo. Há 29 dias = continua ativo.
- Teste: psiquiatra, último pagamento há 60 dias = continua ativo. Há 91 dias = inativo.
- Teste: pausa até ontem com último pagamento há 100 dias, psicólogo = ativo (conta a partir do fim da pausa).
- Teste: alta sem pagamento há 1 ano continua alta.
- Rodar a função duas vezes seguidas: a segunda não muda nada.
- O job aparece em cron.job.

## T06: Login por link no e-mail e regras de acesso

Modelo e esforço: opus · high. Login e regra de acesso a dado pessoal: um erro aqui mostra paciente de um profissional para outro.

Pré-requisito: T02.

Hoje o profissional não tem login e as tabelas não têm nenhuma política de acesso.

### Código

1. Reusar o login que já existe (item 5 do mapa-pagamento.md), com link mágico por e-mail, sem senha. Decisão do fundador em 09/12: sessão por cookies com @supabase/ssr (o mapa mostrou que hoje só existe OAuth com sessão em localStorage e Bearer, sem link por e-mail nem rota de admin). Não mexer no login do Fôlego: o cookie vale só para /admin e /profissional.
2. Coluna user_id uuid nula em profissionais_cadastrados, única, referência a auth.users.
3. Função vincular_profissional() (security definer), chamada logo depois do login em /profissional: liga auth.uid() ao profissional com o mesmo e-mail (comparando em minúsculas) e status em ativo ou gratuito. Sem profissional: mostrar o texto de acesso negado e sair.
4. Admin: e-mails na variável de ambiente ADMIN_EMAILS. As rotas /admin/* conferem a sessão no servidor e usam service role. Se já existir proteção de admin (item 6 do mapa), usar a que existe.
5. Políticas RLS para o profissional logado:
   - pacientes: SELECT onde profissional_id é o dele e status não é contato.
   - pagamentos_consulta: SELECT onde profissional_id é o dele.
   - pacientes_historico: SELECT dos pacientes dele.
   - Nenhum INSERT, UPDATE ou DELETE direto.
6. Função profissional_mudar_status(paciente_id, novo_status, pausa_ate) (security definer): confere que o paciente é do profissional logado, que a mudança está entre as permitidas (Regras de status, "Profissional pode") e que pausa_ate está entre amanhã e 90 dias. Chama mudar_status_paciente com quem = profissional.
7. Tudo atrás da variável NEXT_PUBLIC_AREA_PROFISSIONAL, desligada por padrão.

### Textos de /profissional/entrar

- Título: "Área de quem atende pela Margem"
- Texto: "Digite o e-mail do seu cadastro. A gente manda um link de acesso, sem senha."
- Campo: "E-mail"
- Botão: "Enviar link de acesso"
- Depois de enviar (sempre o mesmo texto, exista o e-mail ou não): "Se esse e-mail estiver num cadastro ativo, o link chega em instantes. Abre ele neste mesmo aparelho. Não chegou? Confere o spam."
- Acesso negado: "Esse acesso não está ligado a um cadastro ativo da Margem. Se achar que é engano, fala com a gente pelo WhatsApp." Botão: "Falar com a Margem pelo WhatsApp"

[CONFIGURAÇÃO EXTERNA]

1. Vercel: criar ADMIN_EMAILS com o e-mail do fundador e, depois de testar, NEXT_PUBLIC_AREA_PROFISSIONAL=true.
2. Supabase, em Authentication > URL Configuration: incluir a rota de callback de /profissional nas Redirect URLs, se o callback de hoje não servir.

### Critério de aceite

- Teste de RLS com dois profissionais: A não vê nenhum paciente, pagamento ou histórico de B.
- Teste: profissional não consegue dar UPDATE direto em pacientes.
- Teste: profissional_mudar_status recusa paciente de outro profissional, recusa nao_fechou e recusa pausa de 91 dias.
- Teste: e-mail de profissional cancelado não entra.
- Rota /admin/pacientes sem sessão ou com e-mail fora de ADMIN_EMAILS volta para o login.
- Print das telas de login em 375px.

## T07: Admin, tela de pacientes

Modelo e esforço: sonnet · high. Tela e formulários no padrão do admin, sobre regras que a T02 e a T06 já garantem.

Pré-requisito: T06.

Hoje o fundador controla os contatos do WhatsApp de cabeça. Esta tela substitui isso.

### Tela /admin/pacientes

1. Abas por status com a contagem de cada uma: Contato, Encaminhado, Aguardando pagamento, Ativo, Pausa, Inativo, Alta, Encerrou, Não fechou. Aba inicial: Contato.
2. Busca por nome ou WhatsApp, e filtro por profissional.
3. Cada linha: nome, WhatsApp (botão que abre o WhatsApp), profissional, status desde, último pagamento e as marcas "Esfriou" e "Conferir" quando valerem.
4. Botão "Cadastrar contato" abre um formulário: nome, WhatsApp, o que procura (Psicologia, Psiquiatria, Ainda não sabe) e observação. Cria com origem = whatsapp_margem e status contato. Se já existir paciente com o mesmo WhatsApp, mostrar o aviso e abrir esse paciente em vez de criar outro.
5. Ações por linha:
   - "Encaminhar": escolher profissional (só ativo ou gratuito, filtrados pelo que a pessoa procura). Status vai para encaminhado.
   - "Copiar mensagem com link": copia a mensagem abaixo e muda para aguardando_pagamento.
   - "Marcar como não fechou": escolher o motivo (obrigatório) e escrever observação.
   - "Mudar status": o admin pode pôr qualquer status, com motivo opcional.
6. Ao abrir um paciente, mostrar o histórico de status e os pagamentos dele.

### Textos

- Título: "Pacientes"
- Placeholder da observação: "Só o prático, como horário ou forma de contato. Nada do que a pessoa contou sobre a saúde."
- Aviso de WhatsApp repetido: "Esse número já está cadastrado. Abrimos o cadastro que existe."
- Mensagem copiada: "Oi, {primeiro nome}! Este é o link pra pagar a sessão com {nome do profissional}: {link_receber}. Você usa o mesmo link em todas as sessões."
- Confirmação ao copiar: "Mensagem copiada. Agora cola no WhatsApp."
- Motivos na tela: Preço, Horário, Sumiu, Foi pra outro serviço, Encaminhado pra rede pública, Outro.
- Marca Esfriou: "Esfriou: 7 dias sem pagar"
- Marca Conferir: "Conferir: sem pagamento pela Margem"

Tela: seguir o padrão de admin que já existe (item 6 do mapa). Se não existir, usar os componentes do design system, em tabela no computador e cartões no celular. O que precisa chamar atenção: as marcas Esfriou e Conferir. O que não pode: a contagem de Não fechou (fica discreta).

### Critério de aceite

- Cadastrar, encaminhar, copiar mensagem e marcar não fechou gravam o status certo e uma linha no histórico cada.
- Cadastrar um WhatsApp repetido abre o existente.
- "Marcar como não fechou" sem motivo não salva.
- A mensagem copiada tem o link_receber do profissional certo.
- Print em 375px e no computador.

## T08: Admin, painel do mês

Modelo e esforço: sonnet · high. Consultas e tela no padrão do admin. O cuidado está em contar cada número do jeito definido abaixo.

Pré-requisito: T04 e T06.

Hoje não dá para saber quantos pacientes entram, fecham e continuam por mês.

### Tela /admin/painel

1. Seletor de mês (padrão: mês atual) e filtros por profissional e por especialidade.
2. Números do mês, com estas definições exatas (mês no fuso de São Paulo):

| Número | Como contar |
|---|---|
| Novos contatos | Pacientes com criado_em no mês |
| Fecharam | Pacientes com primeiro_pagamento_em no mês |
| Conversão | Dos novos contatos do mês, quantos já têm primeiro_pagamento_em, dividido pelos novos contatos |
| Ativos agora | Status ativo ou pausa hoje (só no mês atual) |
| Ficaram inativos | Linhas do histórico com status_depois = inativo no mês |
| Alta | Linhas do histórico com status_depois = alta no mês |
| Não fecharam | Linhas do histórico com status_depois = nao_fechou no mês, separadas por motivo |
| Encaminhados pra rede pública | O motivo rede_publica mostrado à parte, fora de Não fecharam |
| Pagamentos | Quantidade e soma de valor_centavos dos pagamentos pago com pago_em no mês |
| Taxa da Margem | Soma de valor_centavos - repasse_centavos desses pagamentos |

3. Tabela por profissional com: ativos agora, novos contatos, fecharam, ficaram inativos, pagamentos (quantidade e soma) e taxa da Margem.
4. Duas listas no fim: "Esfriou" e "Conferir" (marcas das Regras de status), cada linha levando ao paciente em /admin/pacientes.

### Textos

- Título: "Painel do mês"
- Aviso sob Encaminhados pra rede pública: "Conta como resultado: a pessoa chegou a um serviço que atende de graça."
- Lista vazia de Esfriou: "Ninguém esperando há mais de 7 dias."
- Lista vazia de Conferir: "Nenhum paciente ativo sem pagamento pela Margem."

Tela: números em cartões no topo, tabela por profissional embaixo. O que precisa chamar atenção: Fecharam, Conversão e Ativos agora. Seguir o padrão do admin.

### Critério de aceite

- Teste com dados de exemplo (5 contatos, 3 fecharam, 1 não fechou por preço, 1 por rede pública): o painel mostra 5, 3, 60%, Não fecharam 1 (preço) e Rede pública 1.
- Trocar o mês muda todos os números, e Ativos agora some nos meses passados.
- Os filtros valem para todos os números e para a tabela.
- Print em 375px e no computador.

## T09: Área do profissional

Modelo e esforço: sonnet · high. Tela nova no padrão do site. O acesso já está garantido pela RLS e pela função da T06.

Pré-requisito: T04 e T06.

Hoje o profissional não tem como ver os próprios pacientes nem os pagamentos.

### Tela /profissional/pacientes (atrás de NEXT_PUBLIC_AREA_PROFISSIONAL)

1. Resumo no topo, do mês atual: ativos agora, novos (primeiro pagamento no mês) e quanto recebeu (soma de repasse_centavos dos pagamentos pago no mês).
2. Botão "Copiar seu link de pagamento".
3. Lista agrupada, nesta ordem: Ativos, Em pausa, Aguardando pagamento, Encaminhados pela Margem, Inativos e, fechado por padrão, Alta e encerrados.
4. Cada paciente: nome, botão "Abrir WhatsApp", status, data do último pagamento e as ações permitidas para o status dele:
   - Ativo: Marcar alta, Pausar, Encerrar
   - Em pausa: Marcar alta, Encerrar, Reativar
   - Inativo: Reativar, Marcar alta, Encerrar
   - Alta e encerrados: Reativar
   - Aguardando e encaminhados: nenhuma ação
5. Aba "Pagamentos": data, nome do paciente, valor pago e quanto o profissional recebe, do mais novo para o mais antigo.
6. Todas as ações chamam profissional_mudar_status. Nada escreve direto na tabela.

### Textos

- Título: "Seus pacientes"
- Resumo: "Este mês: {n} ativos, {n} novos, R$ {valor} recebidos"
- Botão: "Copiar seu link de pagamento". Confirmação: "Link copiado."
- Lista vazia: "Ainda não tem ninguém aqui. Quando alguém pagar pelo seu link, aparece nesta lista."
- Rótulos: "Ativo", "Em pausa até {data}", "Aguardando pagamento", "Encaminhado pela Margem", "Inativo", "Alta", "Encerrado"
- Marcar alta: "Marcar alta de {nome}? A pessoa sai dos ativos. Se pagar de novo, volta sozinha." Botões: "Marcar alta" e "Voltar"
- Pausar: "Até quando vai a pausa?" (data, até 90 dias). Ajuda: "Enquanto durar a pausa, a pessoa não vira inativa." Botão: "Pausar até {data}"
- Encerrar: "Encerrar o acompanhamento de {nome}? Use quando a pessoa desistiu ou parou de responder." Botões: "Encerrar acompanhamento" e "Voltar"
- Reativar: "Reativar {nome}? A pessoa volta para a lista de ativos." Botões: "Reativar acompanhamento" e "Voltar"
- Inativo, abaixo do nome: "Sem pagamento há mais de {prazo} dias"

Tela: pensada primeiro para o celular. Seguir os componentes do design system e as telas do Programa Família. O que precisa chamar atenção: o resumo e o botão de copiar o link. O que não pode: as ações de encerrar, que ficam num menu de cada paciente, nunca como botão principal.

### Critério de aceite

- Profissional A vê só os pacientes e pagamentos dele.
- Cada ação muda o status, grava histórico com quem = profissional e a lista se atualiza sem recarregar a página.
- Pausa de mais de 90 dias não é aceita na tela.
- O resumo bate com a soma da aba Pagamentos.
- Print em 375px.

## T10: Fechamento

Modelo e esforço: haiku · low. Documentação e checklist, sem código novo.

Pré-requisito: todas.

### Código / Documentação

1. Criar docs/pacientes/README.md com: as Regras de status desta fila, onde ficam os prazos e como trocar, e o que cada variável de ambiente liga.
2. grep nos arquivos novos e nos textos de tela por travessão e pelas palavras proibidas da Margem (viciado, alcoólatra, drogado, jornada, transformar, empoderar, resgatar, "é só", "basta").
3. Conferir que todas as linhas do Índice estão "feito em DD/MM".
4. Juntar num só lugar, no fim desta fila, tudo o que ficou como [CONFIGURAÇÃO EXTERNA] e [PENDÊNCIA DO FUNDADOR], com o passo a passo.

### Critério de aceite

- README existe e bate com o código.
- grep sem nenhum resultado.
- Lista final de configurações e pendências entregue ao fundador.

## Pendências anotadas

### T01
- [PENDÊNCIA DO FUNDADOR] Só 1 profissional recebe pela página da Margem. Pagamentos dos outros não aparecem no controle.

### T03
- [PENDÊNCIA DO FUNDADOR] Atualizar a /privacidade antes de publicar (hoje diz que não guardamos nome nem telefone fora do Fôlego).
- O erro de WhatsApp vale também para campo vazio (a fila só tem um texto).
- ERRO_DADOS_RECUSADOS em lib/apoio/pix-cliente.ts ainda cita nome numa tela que só tem CPF.
- Corrida rara: pagamento confirmado entre a busca e a mudança de status pode voltar o paciente para aguardando_pagamento.

### T05
- Decidido em 10/12: a rotina não inativa quem o profissional marcou como ativo; essa pessoa aparece em "Conferir".

### T06
- [PENDÊNCIA DO FUNDADOR] Textos próprios para o login do admin (hoje usa os de /profissional/entrar) e botão de sair da conta (não existe).
- Link vencido ou usado volta ao formulário sem aviso.
- [CONFIGURAÇÃO EXTERNA] Redirect URLs no Supabase: https://www.somosmargem.com.br/admin/entrar/retorno e https://www.somosmargem.com.br/profissional/entrar/retorno. SMTP próprio. Vercel: ADMIN_EMAILS e, depois do teste, NEXT_PUBLIC_AREA_PROFISSIONAL=true.

### T04
- [CONFIGURAÇÃO EXTERNA] Asaas (conta principal), Integrações > Webhooks, no webhook de /api/apoio/webhook: marcar PAYMENT_CONFIRMED, PAYMENT_RECEIVED e PAYMENT_REFUNDED, e conferir que a fila de envio está ativa. No banco esses eventos nunca apareceram.
- [PENDÊNCIA DO FUNDADOR] Ativo marcado pelo profissional que paga continua "do profissional" (a rotina nunca o inativa). Voltar para "sistema"?
- Estorno não desfaz alta, encerrou, pausa nem ativo marcado por profissional ou admin.
- Migração 0069 aplicada em 10/12: fecha a corrida da T03.

### T07
- [PENDÊNCIA DO FUNDADOR] "Copiar mensagem com link" copia link que não cobra quando o profissional não recebe pela Margem.
- [PENDÊNCIA DO FUNDADOR] Placeholder da observação é cortado no celular (precisa de text-area, componente novo).
- Textos reaproveitados e estados sem texto (lista vazia, erro de ação) a confirmar.
- Não testado com login real nem contra o banco.

### T08
- [PENDÊNCIA DO FUNDADOR] O histórico é contado linha a linha: marcar "não fechou" duas vezes conta duas. Contar por paciente?
- Contato sem profissional sai dos números quando há filtro, e nunca entra na tabela por profissional.
- Não há link entre /admin/pacientes e /admin/painel.

### T09
- [PENDÊNCIA DO FUNDADOR] "Copiar seu link de pagamento" aparece também para quem não recebe pela Margem, e o link não cobra.
- O resumo diz "1 ativos" quando há um só. A aba Pagamentos mostra todo o histórico; o resumo soma só o mês.
- Rótulos a confirmar: "Pacientes" (aba), "Ações", "Último pagamento", "Valor pago", "Você recebe".
- Não testado com login real.

## Lista final: configurações e pendências

Para entregar ao fundador. Cada item aparece uma vez, com o passo a passo. As marcas das tarefas acima continuam como estão.

### [CONFIGURAÇÃO EXTERNA]

1. **Vercel, variáveis de ambiente.** Criar `ADMIN_EMAILS` com o e-mail do fundador (marcar Production). Depois de testar o login de admin, criar `NEXT_PUBLIC_AREA_PROFISSIONAL=true`. Como são variáveis `NEXT_PUBLIC_`, fazer um redeploy depois de criar ou mudar qualquer uma delas. Sem `ADMIN_EMAILS` o admin fica fechado; sem `NEXT_PUBLIC_AREA_PROFISSIONAL=true` a área do profissional responde 404.
2. **Supabase, Authentication > URL Configuration.** Incluir nas Redirect URLs:
   - `https://www.somosmargem.com.br/admin/entrar/retorno`
   - `https://www.somosmargem.com.br/profissional/entrar/retorno`
   Se o callback de hoje já servir para `/profissional`, conferir antes de incluir.
3. **Supabase, Authentication > SMTP Settings.** Configurar um provedor de e-mail próprio para o link de entrada. O envio padrão do Supabase tem limite e não é para produção. Testar com um e-mail de admin e com um e-mail de profissional.
4. **Asaas (conta principal), Integrações > Webhooks.** No webhook que aponta para `/api/apoio/webhook`, marcar `PAYMENT_CONFIRMED`, `PAYMENT_RECEIVED` e `PAYMENT_REFUNDED`. Conferir que a fila de envio está ativa. Depois de um pagamento de teste, conferir se os eventos chegam em `eventos_asaas`. Hoje eles nunca apareceram no banco.

### [PENDÊNCIA DO FUNDADOR]

1. **Atualizar a /privacidade antes de publicar.** Hoje o texto diz que não guardamos nome nem telefone fora do Fôlego. Passo: incluir os dados do controle de pacientes (nome, WhatsApp, e-mail, o que a pessoa procura, status e histórico de status), a finalidade (organizar o atendimento) e a relação com o pagamento de consulta. Depois da alteração, revisar com a mesma régua do resto da política.
2. **Quem recebe pela Margem.** Só 1 profissional recebe pela página da Margem (T01). Pagamentos dos outros não aparecem no controle. Decidir se os outros passam a receber pela Margem, ou se o controle passa a aceitar pagamento por fora (hoje esses casos aparecem como "Conferir").
3. **Ativo marcado pelo profissional.** A rotina não inativa esse paciente (T04, T05). Decidir se ele volta a "sistema" para a rotina cuidar, ou se fica como está e o admin confere em "Conferir".
4. **Link de pagamento para quem não recebe pela Margem.** "Copiar mensagem com link" (admin, T07) e "Copiar seu link de pagamento" (profissional, T09) aparecem também para quem não recebe pela Margem, e esse link não cobra. Decidir se o botão some nesses casos ou se mostra outro texto.
5. **Login do admin.** Criar textos próprios para o login do admin (hoje usa os de `/profissional/entrar`) e um botão de sair da conta, que não existe.
6. **Observação no celular.** O placeholder da observação é cortado em 375px. A correção pede um componente de text-area novo, que precisa de autorização antes de ser criado.
7. **Contagem do painel.** O histórico é contado linha a linha: marcar "não fechou" duas vezes conta duas (T08). Decidir se a contagem passa a ser por paciente.
