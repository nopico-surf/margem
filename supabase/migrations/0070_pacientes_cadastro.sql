-- Dados do paciente que o profissional (ou o admin) preenche: motivo da terapia, início, valor da sessão e
-- recorrência (pedido do fundador em 11/12/2026).
--
-- Tabela separada de pacientes: o motivo é dado de saúde. O profissional logado lê e escreve só os pacientes
-- dele (mesma regra de pacientes_select_profissional, 0068); o admin usa a service role.
--
-- Idempotente.

create table if not exists pacientes_cadastro (
  paciente_id uuid primary key references pacientes (id) on delete cascade,
  motivo_terapia text check (motivo_terapia in ('alcool', 'outras_drogas', 'apostas', 'proximo_de_quem_usa', 'outros')),
  -- O que foi escrito quando o motivo é "outros".
  motivo_terapia_outro text check (char_length(motivo_terapia_outro) <= 280),
  -- Vazio: vale a data do primeiro pagamento.
  inicio_em date,
  -- Vazio: vale o valor do último pagamento.
  valor_sessao_centavos int check (valor_sessao_centavos > 0),
  recorrencia text check (recorrencia in ('semanal', 'quinzenal', 'mensal', 'sem_frequencia'))
);

alter table pacientes_cadastro enable row level security;
revoke all on table pacientes_cadastro from anon, authenticated;
grant select, insert, update on table pacientes_cadastro to authenticated;

drop policy if exists pacientes_cadastro_profissional on pacientes_cadastro;
create policy pacientes_cadastro_profissional on pacientes_cadastro
  for all to authenticated
  using (
    exists (
      select 1 from pacientes p
      where p.id = pacientes_cadastro.paciente_id
        and p.profissional_id = (select profissional_logado_id())
        and p.status <> 'contato'
    )
  )
  with check (
    exists (
      select 1 from pacientes p
      where p.id = pacientes_cadastro.paciente_id
        and p.profissional_id = (select profissional_logado_id())
        and p.status <> 'contato'
    )
  );
