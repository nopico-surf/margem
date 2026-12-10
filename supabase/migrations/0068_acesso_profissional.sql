-- Acesso do profissional aos próprios pacientes (fila docs/pacientes/P1-fila.md, T06).
--
-- O que muda:
-- 1. profissionais_cadastrados.user_id liga o profissional ao usuário do Supabase Auth (login por link
--    no e-mail, sessão em cookie só em /profissional).
-- 2. vincular_profissional(): chamada logo depois do login; liga auth.uid() ao profissional com o mesmo
--    e-mail (em minúsculas), e-mail confirmado e status ativo ou gratuito.
-- 3. profissional_logado_id(): o id do profissional da sessão, usado nas policies.
-- 4. Policies de SELECT para o profissional logado em pacientes, pacientes_historico e
--    pagamentos_consulta. Nenhum INSERT, UPDATE ou DELETE direto: os privilégios de escrita de anon e
--    authenticated saem das três tabelas (o UPDATE direto falha com permission denied, em vez de
--    passar sem mudar nada).
-- 5. profissional_mudar_status(): a única escrita do profissional, com as regras de "Profissional
--    pode" da fila.
--
-- O admin não usa nada daqui: as rotas /admin usam a service role.
--
-- Idempotente: add column if not exists, create or replace, drop policy if exists, revoke e grant.
-- Depende da 0066 (pacientes, pacientes_historico, mudar_status_paciente).

-- 1. Ligação com auth.users -------------------------------------------------------------------------

alter table profissionais_cadastrados
  add column if not exists user_id uuid references auth.users (id) on delete set null;

create unique index if not exists profissionais_cadastrados_user_id_key
  on profissionais_cadastrados (user_id)
  where user_id is not null;

comment on column profissionais_cadastrados.user_id is
  'Usuário do Supabase Auth do profissional. Preenchido por vincular_profissional() no primeiro login.';

-- 2. Profissional da sessão -------------------------------------------------------------------------
--
-- Só vale enquanto o cadastro está ativo ou gratuito: quem for cancelado perde o acesso na hora, mesmo
-- com user_id preenchido. security definer porque profissionais_cadastrados não tem policy (só a
-- service role lê). Devolve só o id do próprio profissional.

create or replace function profissional_logado_id() returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.id
  from profissionais_cadastrados p
  where auth.uid() is not null
    and p.user_id = auth.uid()
    and p.status in ('ativo', 'gratuito')
  limit 1;
$$;

-- 3. Vincular no login -------------------------------------------------------------------------------
--
-- Devolve o id do profissional, ou null quando não há cadastro que sirva (a tela mostra o acesso
-- negado e encerra a sessão). Exige:
-- - e-mail confirmado (email_confirmed_at) e usuário que não é anônimo;
-- - exatamente um profissional com esse e-mail (minúsculas, sem espaços nas pontas), status ativo ou
--   gratuito e sem outro usuário ligado. Dois cadastros com o mesmo e-mail: não liga nenhum.
-- Quem já está ligado e continua ativo ou gratuito recebe o mesmo id de antes.

create or replace function vincular_profissional() returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_id uuid;
  v_qtd int;
begin
  if v_uid is null then
    return null;
  end if;

  select lower(btrim(u.email)) into v_email
  from auth.users u
  where u.id = v_uid
    and u.email_confirmed_at is not null
    and coalesce(u.is_anonymous, false) = false
    and u.email is not null
    and btrim(u.email) <> '';
  if v_email is null then
    return null;
  end if;

  select p.id into v_id
  from profissionais_cadastrados p
  where p.user_id = v_uid
    and p.status in ('ativo', 'gratuito');
  if v_id is not null then
    return v_id;
  end if;

  select count(*), min(p.id::text)::uuid into v_qtd, v_id
  from profissionais_cadastrados p
  where lower(btrim(p.email)) = v_email
    and p.status in ('ativo', 'gratuito')
    and p.user_id is null;
  if v_qtd <> 1 then
    return null;
  end if;

  update profissionais_cadastrados
  set user_id = v_uid
  where id = v_id
    and user_id is null;
  if not found then
    return null;
  end if;

  return v_id;
end;
$$;

-- 4. Privilégios e policies --------------------------------------------------------------------------
--
-- O Supabase dá todos os privilégios (até TRUNCATE) a anon e authenticated em tabela nova. Aqui:
-- anon fica sem nada; authenticated fica só com SELECT, e as policies dizem quais linhas.
-- Colunas: em pagamentos_consulta os ids do Asaas (cliente, cobrança, transferência) ficam de fora; em
-- pacientes_historico, o usuario_id (quem do admin mudou). Leitura com select("*") nessas duas tabelas
-- falha: pedir as colunas pelo nome.

revoke all on table pacientes from anon, authenticated;
revoke all on table pacientes_historico from anon, authenticated;
revoke all on table pagamentos_consulta from anon, authenticated;

grant select on table pacientes to authenticated;
grant select (id, paciente_id, status_antes, status_depois, quem_mudou, motivo, criado_em)
  on table pacientes_historico to authenticated;
grant select (id, profissional_id, paciente_id, forma, valor_centavos, repasse_centavos, primeira_consulta,
              status, repasse, pago_em, criado_em, atualizado_em)
  on table pagamentos_consulta to authenticated;

-- Pacientes dele, menos os que ainda estão em contato.
drop policy if exists pacientes_select_profissional on pacientes;
create policy pacientes_select_profissional on pacientes
  for select to authenticated
  using (
    profissional_id is not null
    and profissional_id = (select profissional_logado_id())
    and status <> 'contato'
  );

-- Histórico só dos pacientes que ele vê (mesma regra da policy de pacientes).
drop policy if exists pacientes_historico_select_profissional on pacientes_historico;
create policy pacientes_historico_select_profissional on pacientes_historico
  for select to authenticated
  using (
    exists (
      select 1
      from pacientes p
      where p.id = pacientes_historico.paciente_id
        and p.profissional_id is not null
        and p.profissional_id = (select profissional_logado_id())
        and p.status <> 'contato'
    )
  );

-- Pagamentos dele.
drop policy if exists pagamentos_consulta_select_profissional on pagamentos_consulta;
create policy pagamentos_consulta_select_profissional on pagamentos_consulta
  for select to authenticated
  using (profissional_id = (select profissional_logado_id()));

-- 5. Mudança de status pelo profissional -------------------------------------------------------------
--
-- Regras de "Profissional pode" (fila): alta, pausa, encerrou e Reativar (ativo), só em pacientes dele
-- que estejam em ativo, inativo, pausa, alta ou encerrou. Pausa com data entre amanhã e 90 dias (data
-- de Brasília). Paciente de outro profissional recebe o mesmo erro de paciente inexistente, para não
-- revelar que ele existe. A linha é travada antes de conferir o dono, e mudar_status_paciente grava o
-- histórico com quem = profissional e o usuário da sessão.
--
-- Listas iguais a PROFISSIONAL_PODE_DE e PROFISSIONAL_PODE_PARA em lib/pacientes/acesso.ts (o teste
-- scripts/pacientes-acesso.test.mjs compara).

create or replace function profissional_mudar_status(
  p_paciente_id uuid,
  p_novo_status status_paciente,
  p_pausa_ate date default null
) returns pacientes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_prof uuid := profissional_logado_id();
  v_atual pacientes;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if v_prof is null then
    raise exception 'sem_acesso' using errcode = '42501';
  end if;

  select * into v_atual from pacientes where id = p_paciente_id for update;
  if not found or v_atual.profissional_id is distinct from v_prof then
    raise exception 'paciente_nao_encontrado' using errcode = 'P0002';
  end if;

  if p_novo_status is null
    or not (v_atual.status in ('ativo', 'inativo', 'pausa', 'alta', 'encerrou'))
    or not (p_novo_status in ('ativo', 'pausa', 'alta', 'encerrou')) then
    raise exception 'mudanca_nao_permitida' using errcode = '42501';
  end if;

  if p_novo_status = 'pausa' then
    if p_pausa_ate is null or p_pausa_ate < v_hoje + 1 or p_pausa_ate > v_hoje + 90 then
      raise exception 'pausa_ate_invalida' using errcode = '22023';
    end if;
  elsif p_pausa_ate is not null then
    raise exception 'pausa_ate_so_com_pausa' using errcode = '22023';
  end if;

  return mudar_status_paciente(p_paciente_id, p_novo_status, 'profissional', auth.uid(), null, p_pausa_ate);
end;
$$;

-- 6. Quem executa o quê ------------------------------------------------------------------------------

revoke execute on function profissional_logado_id() from public, anon;
revoke execute on function vincular_profissional() from public, anon;
revoke execute on function profissional_mudar_status(uuid, status_paciente, date) from public, anon;
grant execute on function profissional_logado_id() to authenticated, service_role;
grant execute on function vincular_profissional() to authenticated, service_role;
grant execute on function profissional_mudar_status(uuid, status_paciente, date) to authenticated, service_role;
