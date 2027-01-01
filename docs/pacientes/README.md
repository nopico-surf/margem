# Controle de pacientes: referência

Documento de apoio da fila `docs/pacientes/P1-fila.md` (T10). Descreve o que está no código hoje. Se algo aqui divergir do código, o código vale e este arquivo precisa ser corrigido.

## Regras de status

O sistema decide pelo pagamento. O profissional corrige só quando sabe de algo que o sistema não sabe. Um pagamento confirmado sempre vence: leva o paciente para `ativo`, qualquer que seja o status anterior.

| Status | Quem muda | Quando |
|---|---|---|
| `contato` | Admin | Cadastra quem chamou no WhatsApp |
| `encaminhado` | Admin | Escolhe o profissional |
| `aguardando_pagamento` | Admin ou sistema | Admin copia a mensagem com o link, ou o paciente preenche a página de pagamento pela primeira vez |
| `ativo` | Sistema, profissional ou admin | Pagamento confirmado (sistema), ou "Reativar" (profissional ou admin) |
| `inativo` | Sistema | Rotina diária: `ativo` sem pagamento dentro do prazo |
| `pausa` | Profissional ou admin | Com data de fim (`pausa_ate`, até 90 dias). A rotina não mexe até a data passar |
| `alta` | Profissional ou admin | Terminou o acompanhamento. A rotina não mexe |
| `encerrou` | Profissional ou admin | A pessoa desistiu ou sumiu. A rotina não mexe |
| `nao_fechou` | Admin | Saiu de contato, encaminhado ou aguardando_pagamento sem pagar. Exige motivo |

### Rotina diária (atualizar_status_pacientes)

Fonte: `supabase/migrations/0067_rotina_status_pacientes.sql`.

- Olha só dois grupos: `ativo` e `pausa` com `pausa_ate` já passada.
- `ativo` marcado pelo profissional (`status_definido_por = profissional`) não é inativado pela rotina. Decidido em 10/12: essa pessoa aparece para o admin em "Conferir", porque pode ser convênio ou pagamento por fora.
- `ativo` definido pelo sistema ou pelo admin: vira `inativo` quando passa o prazo sem pagamento.
- `pausa` com a data já passada: volta para `ativo` se ainda está dentro do prazo, ou vai para `inativo` se passou.
- Prazo conta a partir do mais recente entre o último pagamento (ou `status_desde`, se nunca pagou) e o fim da pausa.
- Toda mudança feita pela rotina passa por `mudar_status_paciente` e grava histórico com quem = `sistema`.

### Marcas calculadas (não são status)

- **Esfriou**: `aguardando_pagamento` há mais de 7 dias. Só para o admin (`lib/pacientes/admin.ts`).
- **Conferir**: `ativo` ou `pausa` definido pelo profissional e sem pagamento dentro do prazo. Só para o admin (`marcaConferir` em `lib/pacientes/admin.ts`).

### Permissões do profissional

Pode alta, pausa, encerrou e Reativar (volta para `ativo`), só em pacientes dele que estejam em `ativo`, `inativo`, `pausa`, `alta` ou `encerrou`. Os status de antes do pagamento (`contato`, `encaminhado`, `aguardando_pagamento`, `nao_fechou`) são só do admin.

### Motivos de não fechou

`preco`, `horario`, `sumiu`, `outro_servico`, `rede_publica`, `outro`. O motivo `rede_publica` é contado à parte nos painéis: encaminhar para a rede pública é resultado da Margem, não perda.

### Histórico

Toda mudança de status grava uma linha em `pacientes_historico`: status de antes, status novo, quem mudou (`sistema`, `profissional` ou `admin`), motivo e data.

## Onde ficam os prazos

Os prazos de inatividade aparecem em dois lugares, e os dois precisam mudar juntos:

1. `lib/pacientes/regras.ts`, constante `PRAZO_DIAS` (usada por `prazoDias`).
2. Função SQL `prazo_dias(especialidade)` em `supabase/migrations/0066_pacientes.sql`, seção 6. A rotina diária usa essa função.

Valores atuais: psicólogo 30 dias, assistente social 30 dias, psiquiatra 90 dias.

Para trocar um prazo: alterar os dois arquivos, e criar uma migração nova que faça `create or replace function prazo_dias` com os valores novos (a 0066 já está aplicada e não deve ser editada). Depois rodar `scripts/pacientes-regras.test.mjs`, que compara o TypeScript com o SQL.

## Variáveis de ambiente

| Variável | Onde é lida | O que liga |
|---|---|---|
| `ADMIN_EMAILS` | `lib/pacientes/acesso.ts` | Lista de e-mails do admin, separados por vírgula, ponto e vírgula ou espaço. Sem ela, `/admin/*` fica fechado (404). Também define quem recebe o link de entrada em `/admin/entrar` (`lib/pacientes/entrar.ts`). |
| `NEXT_PUBLIC_AREA_PROFISSIONAL` | `lib/pacientes/acesso.ts` (`AREA_PROFISSIONAL_LIGADA`), `app/profissional/layout.tsx`, `lib/pacientes/proxy-areas.ts` | Com o valor `"true"`, libera `/profissional/*`. Sem ele (padrão), a área responde 404 no layout e no proxy. |

Essas duas variáveis não são segredo. A chave de serviço do Supabase continua só no servidor.

## Migrações

Todas aplicadas no projeto `margem-v0`.

| Arquivo | O que faz |
|---|---|
| `0066_pacientes.sql` | Enums, tabela `pacientes`, `pacientes_historico`, coluna `paciente_id` em `pagamentos_consulta`, função `mudar_status_paciente`, função `prazo_dias`. RLS ligado sem policy. |
| `0067_rotina_status_pacientes.sql` | Extensão `pg_cron`, função `atualizar_status_pacientes` e o agendamento da rotina. |
| `0068_acesso_profissional.sql` | `profissionais_cadastrados.user_id`, `vincular_profissional`, `profissional_logado_id`, policies de leitura para o profissional e `profissional_mudar_status`. |
| `0069_mudar_status_se.sql` | Função que muda o status só se o status ainda for o esperado. Fecha a corrida da página de pagamento (T03). |

Não editar nenhuma delas. Mudança nova vai em migração nova.

## Rotina diária

- Job no `pg_cron` com o nome `atualizar_status_pacientes`.
- Agenda: `0 6 * * *`, ou seja, 06:00 UTC, que é 03:00 em São Paulo.
- Executa `select public.atualizar_status_pacientes();`.
- Para conferir: `select * from cron.job where jobname = 'atualizar_status_pacientes';` e o histórico de execuções em `cron.job_run_details`.
- Reagendar com o mesmo nome atualiza o job existente, não cria outro.

## Pessoas e campanhas (01/01/2027)

`/admin/pessoas` junta os cadastros do Prumo e os pacientes (pelo WhatsApp). O admin cria campanhas de contato (público e serviço) e marca quem chamou, quem aceitou e uma anotação. Tabelas `campanhas` e `campanha_contatos` (migração 0091), só pela service role. Apagar a conta do Prumo apaga as anotações da pessoa.
