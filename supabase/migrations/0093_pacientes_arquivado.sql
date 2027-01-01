-- Arquivar paciente (01/01/2027): cadastro de teste sai das listas e dos totais sem ser apagado. O admin
-- desarquiva na mesma tela. Idempotente.

alter table pacientes add column if not exists arquivado_em timestamptz;

comment on column pacientes.arquivado_em is 'Preenchido: fora das listas e dos totais. Nulo: normal.';

-- security definer: a policy de pagamentos precisa enxergar o arquivado, que o profissional não vê.
create or replace function paciente_arquivado(p_paciente_id uuid) returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from pacientes p where p.id = p_paciente_id and p.arquivado_em is not null);
$$;

revoke execute on function paciente_arquivado(uuid) from public, anon;
grant execute on function paciente_arquivado(uuid) to authenticated, service_role;

drop policy if exists pacientes_select_profissional on pacientes;
create policy pacientes_select_profissional on pacientes
  for select to authenticated
  using (
    profissional_id is not null
    and profissional_id = (select profissional_logado_id())
    and status <> 'contato'
    and arquivado_em is null
  );

drop policy if exists pagamentos_consulta_select_profissional on pagamentos_consulta;
create policy pagamentos_consulta_select_profissional on pagamentos_consulta
  for select to authenticated
  using (profissional_id = (select profissional_logado_id()) and not paciente_arquivado(paciente_id));

-- A mesma função da 0087, sem contar paciente arquivado.
create or replace function relatorio_prumo_por_anuncio(p_de date, p_ate date)
returns table (utm_content text, deixaram_contato bigint, compraram bigint, agendaram bigint, compareceram bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with pessoas as (
    select distinct on (chave_whatsapp(c.whatsapp))
      chave_whatsapp(c.whatsapp) as chave,
      coalesce(c.origem->>'utm_content', '(sem utm_content)') as anuncio,
      (c.criado_em at time zone 'America/Sao_Paulo')::date as dia
    from prumo_contatos c
    where chave_whatsapp(c.whatsapp) is not null
    order by chave_whatsapp(c.whatsapp), c.criado_em, c.user_id
  )
  select
    pessoas.anuncio,
    count(*),
    count(*) filter (where exists (
      select 1 from apoios a
      join prumo_contatos c on c.user_id = a.prumo_user_id
      where chave_whatsapp(c.whatsapp) = pessoas.chave and a.status = 'pago'
    )),
    count(*) filter (where exists (
      select 1 from pacientes p
      where chave_whatsapp(p.whatsapp) = pessoas.chave and p.arquivado_em is null and p.consulta_resultado is not null
    )),
    count(*) filter (where exists (
      select 1 from pacientes p
      where chave_whatsapp(p.whatsapp) = pessoas.chave and p.arquivado_em is null and p.consulta_resultado = 'compareceu'
    ))
  from pessoas
  where pessoas.dia between p_de and p_ate
  group by pessoas.anuncio
  order by 2 desc, 1;
$$;
