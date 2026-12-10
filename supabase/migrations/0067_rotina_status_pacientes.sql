-- Rotina diária de status dos pacientes (fila docs/pacientes/P1-fila.md, T05). Sem ela ninguém vira
-- inativo e a pausa nunca acaba.
--
-- Depende da 0066_pacientes.sql. Idempotente: roda do zero e de novo sem erro e sem duplicar o job.
--
-- Datas: tudo é comparado em dia de calendário de São Paulo, como na mudar_status_paciente da 0066.
-- "Fora do prazo" é ter passado MAIS dias que prazo_dias(especialidade): psicólogo com 30 dias
-- continua ativo, com 31 vira inativo.
--
-- Verificação em docs/pacientes/T05-verificacao.sql.

-- 1. pg_cron -----------------------------------------------------------------------------------------

create extension if not exists pg_cron with schema pg_catalog;

grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

-- 2. A rotina ----------------------------------------------------------------------------------------
--
-- Só olha dois grupos:
--   ativo: conta o prazo a partir do mais recente entre o último pagamento (ou status_desde, se nunca
--     pagou) e o fim da pausa. Fora do prazo, vira inativo.
--   pausa com pausa_ate antes de hoje (no próprio dia de pausa_ate a pessoa ainda está em pausa): conta
--     a partir do mais recente entre o último pagamento e pausa_ate. Dentro do prazo volta a ativo,
--     fora vira inativo.
-- Os outros status não são lidos.
--
-- Fim da pausa de quem já saiu dela: pausa_ate fica gravado no paciente, e quem foi reativado antes da
-- data ainda tem um pausa_ate no futuro. Por isso vale o que veio primeiro: pausa_ate ou o dia em que a
-- pessoa saiu da pausa, tirado do histórico.
--
-- Paciente sem profissional não tem especialidade, então não tem prazo: fica como está e é contado em
-- sem_prazo, para aparecer no log.
--
-- As linhas são travadas na leitura: se um pagamento estiver sendo confirmado na mesma hora, a rotina
-- espera e lê o paciente já atualizado.

create or replace function atualizar_status_pacientes() returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_p record;
  v_inicio date;
  v_fim_pausa date;
  v_novo status_paciente;
  v_ativo_para_inativo int := 0;
  v_pausa_para_ativo int := 0;
  v_pausa_para_inativo int := 0;
  v_sem_prazo int := 0;
  v_resultado jsonb;
begin
  for v_p in
    select p.id, p.status, p.status_desde, p.ultimo_pagamento_em, p.pausa_ate,
           prazo_dias(pr.especialidade) as prazo
    from pacientes p
    left join profissionais_cadastrados pr on pr.id = p.profissional_id
    -- Ativo marcado pelo profissional (Reativar) não é inativado: pode ser convênio ou pagamento por
    -- fora, e aparece para o admin em "Conferir" (decisão do fundador em 10/12).
    where (p.status = 'ativo' and p.status_definido_por <> 'profissional')
      or (p.status = 'pausa' and p.pausa_ate < v_hoje)
    order by p.id
    for update of p
  loop
    if v_p.prazo is null then
      v_sem_prazo := v_sem_prazo + 1;
      continue;
    end if;

    if v_p.status = 'pausa' then
      -- greatest ignora nulo: sem pagamento, conta só da pausa.
      v_inicio := greatest((v_p.ultimo_pagamento_em at time zone 'America/Sao_Paulo')::date, v_p.pausa_ate);
    else
      v_fim_pausa := null;
      if v_p.pausa_ate is not null then
        -- least ignora nulo: sem saída no histórico, vale pausa_ate.
        select least(v_p.pausa_ate, (max(h.criado_em) at time zone 'America/Sao_Paulo')::date)
          into v_fim_pausa
          from pacientes_historico h
          where h.paciente_id = v_p.id and h.status_antes = 'pausa' and h.status_depois <> 'pausa';
      end if;
      v_inicio := greatest(
        (coalesce(v_p.ultimo_pagamento_em, v_p.status_desde) at time zone 'America/Sao_Paulo')::date,
        v_fim_pausa
      );
    end if;

    if v_hoje - v_inicio > v_p.prazo then
      v_novo := 'inativo';
    elsif v_p.status = 'pausa' then
      v_novo := 'ativo';
    else
      continue;
    end if;

    perform mudar_status_paciente(v_p.id, v_novo, 'sistema');

    if v_p.status = 'ativo' then
      v_ativo_para_inativo := v_ativo_para_inativo + 1;
    elsif v_novo = 'ativo' then
      v_pausa_para_ativo := v_pausa_para_ativo + 1;
    else
      v_pausa_para_inativo := v_pausa_para_inativo + 1;
    end if;
  end loop;

  v_resultado := jsonb_build_object(
    'ativo_para_inativo', v_ativo_para_inativo,
    'pausa_para_ativo', v_pausa_para_ativo,
    'pausa_para_inativo', v_pausa_para_inativo,
    'sem_prazo', v_sem_prazo
  );

  -- O pg_cron só guarda "1 row" em cron.job_run_details; as contagens ficam no log do Postgres.
  raise log 'atualizar_status_pacientes: %', v_resultado;

  return v_resultado;
end;
$$;

revoke execute on function atualizar_status_pacientes() from public, anon, authenticated;
grant execute on function atualizar_status_pacientes() to service_role;

-- 3. Agendamento -------------------------------------------------------------------------------------
--
-- 06:00 UTC, 03:00 em São Paulo (o pg_cron agenda em UTC). Agendar com o mesmo nome atualiza o job que
-- já existe em vez de criar outro.

select cron.schedule(
  'atualizar_status_pacientes',
  '0 6 * * *',
  'select public.atualizar_status_pacientes();'
);
