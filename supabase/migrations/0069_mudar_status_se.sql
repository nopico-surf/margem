-- Mudança de status condicionada ao status de agora (fila docs/pacientes/P1-fila.md, achado da T03 na T04).
-- Aplicada em 10/12; lib/pacientes/identificar.ts já usa a função.
--
-- O problema: mudar_status_paciente (0066) não confere o status de antes. A página de pagamento (T03,
-- lib/pacientes/identificar.ts) lê o paciente em contato ou encaminhado e, num segundo pedido, chama
-- mudar_status_paciente(aguardando_pagamento). Se um Pix antigo desse paciente for confirmado entre a
-- leitura e a chamada (o webhook passa o paciente para ativo), a página devolve um paciente ativo para
-- aguardando_pagamento. Raro, mas sem conserto automático depois: a rotina diária só olha ativo e pausa.
--
-- A correção: uma função nova que trava a linha, confere se o status ainda é um dos esperados e só então
-- chama mudar_status_paciente na mesma transação. Se o status já mudou, devolve o paciente como está, sem
-- histórico. A mudar_status_paciente não muda de assinatura (o T02-verificacao.sql e a 0068 continuam
-- valendo). Idempotente: create or replace.
--
-- Depois de aplicar, trocar em lib/pacientes/identificar.ts (depsDoSupabase.mudarStatus) a chamada por:
--   supabase.rpc("mudar_status_paciente_se", {
--     p_paciente_id: pacienteId,
--     p_status_esperados: ["contato", "encaminhado"],
--     p_novo_status: novoStatus,
--     p_quem: quem,
--   })
-- O estorno da T04 (lib/pacientes/pagamento.ts) pode usar a mesma função com o status que leu, para não
-- passar por cima de um profissional que mudou o status no mesmo segundo.

create or replace function mudar_status_paciente_se(
  p_paciente_id uuid,
  p_status_esperados status_paciente[],
  p_novo_status status_paciente,
  p_quem quem_mudou,
  p_motivo text default null
) returns pacientes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_atual pacientes;
begin
  if p_status_esperados is null or cardinality(p_status_esperados) = 0 then
    raise exception 'status_esperados_ausente' using errcode = '22023';
  end if;

  select * into v_atual from pacientes where id = p_paciente_id for update;
  if not found then
    raise exception 'paciente_nao_encontrado' using errcode = 'P0002';
  end if;

  if not (v_atual.status = any (p_status_esperados)) then
    return v_atual;
  end if;

  -- A linha já está travada nesta transação; mudar_status_paciente trava de novo sem esperar.
  return mudar_status_paciente(p_paciente_id, p_novo_status, p_quem, null, p_motivo, null);
end;
$$;

revoke execute on function mudar_status_paciente_se(uuid, status_paciente[], status_paciente, quem_mudou, text) from public, anon, authenticated;
grant execute on function mudar_status_paciente_se(uuid, status_paciente[], status_paciente, quem_mudou, text) to service_role;
