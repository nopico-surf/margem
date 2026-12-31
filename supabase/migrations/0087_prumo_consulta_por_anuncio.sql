-- Quantos contatos do diagnóstico do Prumo marcam consulta, por anúncio (30/12/2026). Leitura interna: nada
-- daqui vai para a Meta nem para o Mixpanel.
--
-- O agendamento é o próprio cadastro do paciente (tabela pacientes, 0066), com a data e o resultado da primeira
-- consulta, marcados no /admin/pacientes. A origem do anúncio fica numa tabela à parte, porque o profissional lê a
-- tabela pacientes inteira (0068) e não pode ver de qual anúncio a pessoa veio nem que ela fez o diagnóstico.
--
-- Leitura (SQL editor):
--   select * from relatorio_prumo_por_anuncio('2026-12-29', '2027-01-31');
--
-- Idempotente.

alter table pacientes
  add column if not exists consulta_em date,
  add column if not exists consulta_resultado text
    check (consulta_resultado in ('agendado', 'compareceu', 'faltou', 'cancelou'));

-- Apagar o contato (a pessoa apagando os dados do Prumo) apaga a cópia junto.
create table if not exists pacientes_anuncio (
  paciente_id uuid primary key references pacientes (id) on delete cascade,
  prumo_user_id uuid not null references prumo_contatos (user_id) on delete cascade,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  diagnostico_em timestamptz not null
);

alter table pacientes_anuncio enable row level security;
revoke all on table pacientes_anuncio from anon, authenticated;

-- DDD + 8 últimos dígitos: o Prumo grava "+55DDD9XXXXXXXX", pacientes grava sem o "+", e um número digitado sem o
-- nono dígito continua sendo a mesma pessoa.
create or replace function chave_whatsapp(p_numero text) returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select left(d, 2) || right(d, 8)
  from (
    select case when length(n) in (12, 13) and n like '55%' then substr(n, 3) else n end as d
    from (select regexp_replace(coalesce(p_numero, ''), '\D', '', 'g') as n) numero
  ) semddi
  where length(d) in (10, 11);
$$;

-- Vale o primeiro diagnóstico do número. Uma falha aqui não pode impedir o cadastro (nem o Pix do /pagar).
create or replace function copiar_anuncio_do_paciente() returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  begin
    delete from pacientes_anuncio where paciente_id = new.id;
    insert into pacientes_anuncio (paciente_id, prumo_user_id, utm_source, utm_medium, utm_campaign, utm_content, diagnostico_em)
    select new.id, c.user_id, c.origem->>'utm_source', c.origem->>'utm_medium', c.origem->>'utm_campaign',
           c.origem->>'utm_content', c.criado_em
    from prumo_contatos c
    where chave_whatsapp(c.whatsapp) = chave_whatsapp(new.whatsapp)
    order by c.criado_em, c.user_id
    limit 1;
  exception when others then
    raise warning 'copiar_anuncio_do_paciente falhou: %', sqlstate;
  end;
  return new;
end;
$$;

drop trigger if exists pacientes_copiar_anuncio on pacientes;
create trigger pacientes_copiar_anuncio
  after insert or update of whatsapp on pacientes
  for each row execute function copiar_anuncio_do_paciente();

-- Pacientes já cadastrados.
insert into pacientes_anuncio (paciente_id, prumo_user_id, utm_source, utm_medium, utm_campaign, utm_content, diagnostico_em)
select distinct on (p.id) p.id, c.user_id, c.origem->>'utm_source', c.origem->>'utm_medium', c.origem->>'utm_campaign',
       c.origem->>'utm_content', c.criado_em
from pacientes p
join prumo_contatos c on chave_whatsapp(c.whatsapp) = chave_whatsapp(p.whatsapp)
order by p.id, c.criado_em, c.user_id
on conflict (paciente_id) do nothing;

-- Uma pessoa é um número. O período é o dia (de Brasília) do primeiro contato dela. "deixaram_contato" não é o total
-- de diagnósticos: as respostas são gravadas sem origem, de propósito (0073).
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
      where chave_whatsapp(p.whatsapp) = pessoas.chave and p.consulta_resultado is not null
    )),
    count(*) filter (where exists (
      select 1 from pacientes p
      where chave_whatsapp(p.whatsapp) = pessoas.chave and p.consulta_resultado = 'compareceu'
    ))
  from pessoas
  where pessoas.dia between p_de and p_ate
  group by pessoas.anuncio
  order by 2 desc, 1;
$$;

revoke execute on function chave_whatsapp(text) from public, anon, authenticated;
revoke execute on function copiar_anuncio_do_paciente() from public, anon, authenticated;
revoke execute on function relatorio_prumo_por_anuncio(date, date) from public, anon, authenticated;
grant execute on function chave_whatsapp(text) to service_role;
grant execute on function copiar_anuncio_do_paciente() to service_role;
grant execute on function relatorio_prumo_por_anuncio(date, date) to service_role;
