# Mapa do fluxo de pagamento de consulta (T01)

Conferido em 09/12/2026, só leitura. Sem dado pessoal. Banco: projeto margem-v0.

## Correção importante sobre o link_receber

O `link_receber` NÃO é o link que o paciente abre. Ele leva a `/receber#{codigo_receber}`, página em que o
profissional cria a própria subconta no Asaas e cadastra a chave Pix do repasse
(supabase/migrations/0065_codigo_receber.sql, coluna gerada `link_receber`; app/receber/page.tsx:4-14;
app/receber/ReceberCliente.tsx; app/api/consulta/subconta/route.ts:8-11). Depois do cadastro o link deixa de valer
(subconta/route.ts:87).

O link que o paciente usa é `/pagar/<slug do perfil>` (app/pagar/[slug]/page.tsx). O slug vem do nome, não de
`codigo_receber` (lib/supabase.ts:129-132, lib/slug-profissional.ts). As tarefas T03 e T07 ("copiar mensagem com
link") devem usar o link `/pagar/<slug>`, não `link_receber`. [PENDÊNCIA DO FUNDADOR]: confirmar isso; a fila
chama de "link_receber" o link do paciente.

## 1. Página do paciente e criação da cobrança

- Página: `app/pagar/[slug]/page.tsx` (servidor, `PagarPage` -> `Conteudo`, linhas 19-41) renderiza o componente
  cliente `PagarCliente` em `app/pagar/[slug]/PagarCliente.tsx:50`.
- Só abre se o profissional "recebe pela Margem": `buscarProfissionalQueRecebe` (page.tsx:30; lib/consulta/registro.ts:28-39)
  exige `recebe_pela_margem = true` e `asaas_wallet_id`. Senão mostra "link não está mais valendo" (PagarCliente.tsx:93-107).
- Além disso, só cobra quem tem faixa de valor: lib/consulta/valores.ts:16-20 define faixa só para `psiquiatra`
  (R$ 130 a R$ 320). `psicologo` e `assistente_social` são `null`: o link deles não cobra (page.tsx:34).
- Etapas (PagarCliente.tsx:42): valor -> dados -> pix -> expirado/confirmado/link_invalido.
- Campos pedidos hoje (desde 14/12/2026): valor na primeira tela; nome, CPF/CNPJ e WhatsApp na segunda
  (`campos={["nome", "cpfCnpj", "whatsapp"]}`, via `components/apoio/FormularioDadosPix.tsx`). Não pede e-mail. O
  CPF fica só na memória da aba; nome e WhatsApp vão pro localStorage com "Lembrar neste aparelho" marcado (padrão),
  e a chave `margem-pagar-paciente` é apagada quando ele é desmarcado.
- Envio: `fetch("/api/consulta/pix")` com `{ slug, valor, nome, whatsapp, cpfCnpj }`; o WhatsApp vai normalizado
  (lib/pacientes/whatsapp.ts). O vínculo por CPF continua em aberto; a chave do paciente é (profissional, WhatsApp).
- Servidor: `app/api/consulta/pix/route.ts` (POST, linha 36). Valida slug (46-50), nome (52-53), CPF (54), faixa de
  valor (59-62). Cria/acha cliente no Asaas `buscarOuCriarCliente` (64; lib/asaas.ts:92), decide primeira consulta
  `ehPrimeiraConsulta` (68), cancela Pix pendentes do mesmo cliente (75-85), grava o pagamento (87) e cria a cobrança
  Pix com split `criarCobrancaPix` (90-96; lib/asaas.ts:125-153: POST /payments, `externalReference` = id do
  pagamento, split fixedValue para o walletId do profissional). Responde `{ pagamentoId, qrCode }` (102).
- Nome e CPF não são gravados no banco nem em log (route.ts:19-21). Nada identifica o paciente fora do Asaas: só
  `asaas_cliente_id`. Esta é a lacuna que a fila resolve.
- Polling de status na tela: `GET /api/consulta/[id]/status` (app/api/consulta/[id]/status/route.ts), usado em PagarCliente.tsx:45-48.

## 2. Gravação em pagamentos_consulta

- INSERT: `criarPagamento` em lib/consulta/registro.ts:58-80, chamado em app/api/consulta/pix/route.ts:87. Campos:
  `profissional_id`, `valor_centavos`, `repasse_centavos`, `primeira_consulta`, `asaas_cliente_id`. Defaults:
  `forma='pix'`, `status='aguardando'`.
- UPDATEs na rota Pix: `status='cancelado'` nos pendentes antigos (route.ts:84, `atualizarPagamentoSeStatus`),
  `status='falhou'` se o Asaas recusar (98), `asaas_cobranca_id` depois da cobrança (101).
- Outros UPDATEs: `atualizarPagamento` registro.ts:82-88; `atualizarPagamentoSeStatus` 92-110 (atualização
  condicional ao status lido); `travarRepasse` 175-187 (repasse -> enviando).
- Para a T03: o ponto de inserir `paciente_id` é `criarPagamento` (registro.ts:58) e a chamada em route.ts:87.
  O WhatsApp e o nome do paciente terão de chegar em `/api/consulta/pix` (corpo lido em route.ts:46-55).
- Schema: supabase/migrations/0063_pagamentos_consulta.sql (tabela e enums; RLS ligado sem política, última linha);
  0064 (repasse `enviando`).

## 3. Webhook do Asaas

- Rota única: `app/api/apoio/webhook/route.ts` (POST, linha 185). Confere o token no header `asaas-access-token`
  (ASAAS_WEBHOOK_TOKEN, 186-193). A rota é compartilhada com os apoios/Fôlego: primeiro chama
  `tratarEventoConsulta` (linha 205-207); se o pagamento não for de consulta, segue para os apoios (209 em diante).
- Tratamento de consulta: `lib/consulta/webhook.ts`.
  - Acha o pagamento por `externalReference` (UUID) ou `asaas_cobranca_id` (18-26).
  - Eventos tratados (`mudancaPara`, 28-48): `PAYMENT_RECEIVED` e `PAYMENT_CONFIRMED` -> `pago` (+ `pago_em`,
    `repasse='pendente'`), a partir de aguardando/expirado/cancelado (31-35); `PAYMENT_OVERDUE` -> `expirado` (36-37);
    `PAYMENT_DELETED` -> `cancelado` (38-39); `PAYMENT_REFUNDED` e `PAYMENT_PARTIALLY_REFUNDED` -> `estornado`, a
    partir de pago/aguardando/expirado/cancelado (42-44). Outros eventos só são registrados.
  - Idempotência: `registrarEventoConsulta` (lib/consulta/registro.ts:164-172) insere em `eventos_asaas`
    (`id`, `tipo`, `pagamento_consulta_id`); erro 23505 = "repetido" e o webhook responde 200 sem fazer nada
    (webhook.ts:57-58). Erro de banco = 503 para o Asaas reenviar (59). Se a atualização falhar, o evento é
    removido com `removerEvento` (68) para o reenvio valer.
  - Mudança de status: `atualizarPagamentoSeStatus` (webhook.ts:65), condicional ao status lido. Pago: webhook.ts:35
    (definição) e 71-75 (após "mudou", chama `fazerRepasse` e `avisarProfissional` de lib/consulta/repasse.ts).
    Estornado: webhook.ts:42-44.
  - CONFIRMED e depois RECEIVED do mesmo pagamento: ids de evento diferentes, mas o segundo não muda nada porque o
    status já é `pago`, que não está na lista `de` (webhook.ts:62). O gancho para o paciente (T04) deve ficar
    dentro de `if (resultado === "mudou" ...)` (linha 71) para herdar essa proteção. Para estorno, não existe
    gancho hoje: acrescentar um ramo `resultado === "mudou" && status === "estornado"`.
  - Retorno: sempre 200 em sucesso; 503 só em falha de banco. Atenção: T04 pede "erro ao atualizar paciente não pode
    derrubar o webhook"; hoje o código só devolve 503 por falha do pagamento, então o try/catch novo deve ser isolado.
- Eventos reais já recebidos em eventos_asaas (consulta): nenhum. A tabela `pagamentos_consulta` está vazia.
  Eventos que existem são de apoios: PAYMENT_CREATED, PAYMENT_OVERDUE e Pix Automático.
  [CONFIGURAÇÃO EXTERNA]: conferir no Asaas se PAYMENT_CONFIRMED, PAYMENT_RECEIVED e PAYMENT_REFUNDED estão marcados
  (como diz a T04); não é possível ver isso pelo código.

## 4. recebe_pela_margem

- O que muda: é o interruptor que liga o link `/pagar/<slug>`. É posto `true` por `salvarSubconta`
  (lib/consulta/registro.ts:246-265, linha 260), chamada pela rota `/api/consulta/subconta` quando o profissional
  conclui o `/receber`. Lido em `buscarProfissionalQueRecebe` (registro.ts:37), que alimenta app/pagar/[slug]/page.tsx:30
  e app/api/consulta/pix/route.ts:49. Com ele desligado (ou sem `asaas_wallet_id`) a página mostra "link inválido" e a
  rota devolve `link_invalido` 404.
- Situação real no banco (consulta de leitura): 16 profissionais; apenas 1 (psiquiatra, status gratuito) tem
  `recebe_pela_margem = true` e carteira Asaas. Os outros 15 têm `false` e sem carteira: 6 psicólogos gratuitos,
  4 psicólogos cancelados, 3 psiquiatras gratuitos, 2 psiquiatras cancelados.
- O que acontece hoje com os 15: o link `/pagar/<slug>` deles não abre (link inválido). Não há outro caminho de
  cobrança no código. Para psicólogos, mesmo que ligassem, `faixaDaConsulta` é null (valores.ts:18-19): o link não
  cobra enquanto os valores não forem definidos.
- [PENDÊNCIA DO FUNDADOR]: os pagamentos dos 15 profissionais (e de qualquer sessão do 16º feita fora do link)
  acontecem por fora da página da Margem e NÃO vão aparecer no controle de pacientes nem no painel (pagamentos_consulta
  só recebe cobranças criadas em /api/consulta/pix). O status "Conferir" (ativo sem pagamento pela Margem) vai pegar
  esses casos, mas a receita deles não será contada. Decidir se todos migram para o /receber e /pagar, ou se haverá
  registro manual.

## 5. Login que já existe

- Biblioteca: `@supabase/supabase-js` 2.116.0 direto, sem `@supabase/ssr` (package.json). Cliente do navegador em
  `lib/familia/auth-cliente.ts:13-22`: fluxo PKCE, `persistSession`, `detectSessionInUrl`, storageKey
  `margem-familia-auth`. A sessão fica em localStorage, não em cookie: o servidor não enxerga a sessão por cookie.
- Métodos hoje: `signInWithOAuth` Google/Facebook/Apple (auth-cliente.ts:36-49), `linkIdentity` e login anônimo
  `signInAnonymously` (53-58). Link mágico por e-mail (`signInWithOtp`): NÃO existe no código (busca sem resultado).
  A T06 precisará criá-lo.
- Callback: `app/familia/entrar/retorno/page.tsx:5-7` (renderiza `EntrarCliente retorno`, em
  app/familia/entrar/EntrarCliente.tsx; troca o código PKCE sozinha pelo cliente e depois `router.replace` na linha 48).
  É uma página cliente, não um route handler. Para /profissional será preciso um retorno próprio (ou reuso com destino diferente).
- Proteção de rotas: não há middleware de auth. `proxy.ts` (matcher só "/", "/familia", "/familia/vagas") não toca
  em sessão. A proteção é por API: o cliente manda `Authorization: Bearer <access_token>` (auth-cliente.ts:86-94,
  `chamarApi`) e o servidor chama `usuarioDaRequisicao` (lib/familia/auth-servidor.ts:6-13: `supabase.auth.getUser(token)`
  com a service role). Telas cliente mandam para `/familia/entrar` em 401 (PainelCliente.tsx:132). Consequência
  para T06/T07: páginas servidor em `/admin/*` não conseguem ler a sessão (não há cookie). Será preciso ou
  adotar cookies (`@supabase/ssr`) ou fazer as telas de admin/profissional como componentes cliente que consultam
  rotas de API protegidas por Bearer, no padrão do Fôlego.
- Usuários em auth.users (4): 2 com provedor Google (não anônimos) e 2 anônimos (`is_anonymous`, sem provedor).
  Nenhum e-mail/link mágico. Não há ligação com profissionais_cadastrados.
- Variáveis: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (cliente); SUPABASE_SERVICE_ROLE_KEY (servidor).

## 6. Rota de admin

Não existe. Nenhuma pasta `app/admin`, nenhuma menção a `ADMIN_EMAILS` e nenhuma checagem de papel no código
(busca em app, lib, components, proxy.ts). O único uso de `auth.admin` é apagar conta do próprio usuário
(app/api/familia/conta/apagar/route.ts:10). Padrão visual de admin: não existe. Os padrões mais próximos para
telas autenticadas são as do Fôlego: `app/familia/programa/PainelCliente.tsx` e `components/familia/*`
(CabecalhoFamilia.tsx). Rotas protegidas por segredo (não por usuário): crons com `Authorization: Bearer CRON_SECRET`
(app/api/consulta/repasses/cron/route.ts:11-15, com `tokenConfere` de lib/token-confere.ts).

## 7. pg_cron

NÃO está ligado. Em `pg_available_extensions`, `pg_cron` e `pg_net` aparecem como disponíveis e "não instalada".
A T05 precisa criar a extensão na migração (`create extension pg_cron`, normalmente no schema `extensions` ou
`pg_catalog` conforme o Supabase) e agendar com `cron.schedule`. Alternativa que já existe no projeto:
cron da Vercel em `vercel.json` (hoje dois: `/api/familia/avisos/cron` 12h e `/api/consulta/repasses/cron` 13h UTC),
com rota GET protegida por CRON_SECRET.

## Onde reutilizar (próximas tarefas)

- Cliente Supabase do servidor (service role): `getServerClient()` em `lib/supabase.ts:11-18`. Auth do servidor:
  `usuarioDaRequisicao`, `naoAutorizado` em `lib/familia/auth-servidor.ts`. Cliente de auth do navegador:
  `lib/familia/auth-cliente.ts`.
- Camada de dados de consulta: `lib/consulta/registro.ts` (todas as leituras/escritas de pagamentos), `valores.ts`
  (faixas e repasse), `webhook.ts`, `repasse.ts`. Normalizador de documento: `lib/apoio/documento.ts`.
- UI: `components/ui/` (Button, InputText, Checkbox, Badge, Accordion, Avatar, PainelInferior, LoaderTela, ProgressBar),
  `components/apoio/FormularioDadosPix.tsx` (formulário de dados do Pix; campos "nome" e "cpfCnpj", usado em
  PagarCliente.tsx:260), `components/layout/` (Header, SideMenu, Footer), `components/conversa/` (CardHeader,
  ContainerConteudo), `components/familia/`, ícones em `components/icons`. Galeria em app/ui. Docs: docs/componentes.md,
  docs/instrucoes-design.md. Como CLAUDE.md exige, componente novo precisa de autorização.
- Migrações: `supabase/migrations/` (última: 0065_codigo_receber.sql; a próxima é 0066).
- Testes: `scripts/*.test.mjs` (familia-audio, familia-conteudo, familia-resultado, familia-seguranca) com o runner nativo
  do Node. Não há teste de pagamento nem de banco hoje; testes de SQL/RLS terão de ser criados (ou rodados via MCP).
- Comandos (package.json): `npm run lint` = `node scripts/lint-regras.mjs` (regras do CLAUDE.md com baseline em
  scripts/lint-regras.baseline.json; não é ESLint); `npm test` = `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON
  --test "scripts/*.test.mjs"`; checagem de tipos: `npx tsc --noEmit` (apagar tsconfig.tsbuildinfo antes, ver memória).

## Resumo e surpresas

1. link_receber é o link de cadastro do profissional, não o de pagamento. O link do paciente é /pagar/<slug>.
2. Só 1 dos 16 profissionais pode cobrar pela Margem; os outros 15 recebem fora do fluxo [PENDÊNCIA DO FUNDADOR].
3. Psicólogos e assistentes sociais não têm faixa de valor: mesmo ligados, o link não cobra hoje. Só psiquiatras.
4. A página do paciente pede valor, nome, CPF e WhatsApp. O CPF não é gravado no nosso banco; nome e WhatsApp vão pra tabela pacientes (quando o WhatsApp é válido) e, no aparelho da pessoa, pro localStorage.
5. O webhook é um só (app/api/apoio/webhook/route.ts), compartilhado com os apoios, e delega a lib/consulta/webhook.ts.
6. Idempotência: eventos_asaas com unique (23505) mais status de origem em `mudancaPara`; CONFIRMED depois de RECEIVED não repete.
7. Não há ganho de ramo para estorno além de marcar `estornado`; T04 precisa criar o gancho.
8. Login existente tem só OAuth (Google, Facebook, Apple) e anônimo, com sessão em localStorage e Bearer; link mágico não existe.
9. Não há proteção por cookie nem rota de admin; páginas servidor não veem a sessão. T06 precisa decidir cookies ou telas cliente com Bearer.
10. pg_cron disponível mas desligado; pagamentos_consulta e eventos de consulta estão vazios (nada a migrar).
