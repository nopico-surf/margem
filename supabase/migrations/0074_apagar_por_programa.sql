-- Apagar por programa (fila P1c, T03). O Fôlego e o Prumo dividem o auth.users: quem entra com a mesma
-- conta nos dois tem o mesmo user_id. Esta função apaga só as linhas de um programa (toda tabela do
-- schema public com prefixo familia_ ou prumo_ e coluna user_id) e diz se sobrou linha do outro.
-- Os registros de pagamento ficam, sem dono (mesma regra do on delete set null da 0043 e da 0057).
--
-- Quem chama: app/api/familia/conta/apagar/route.ts (p_programa 'familia') e, na P3-T16,
-- app/api/prumo/conta/apagar/route.ts (p_programa 'prumo'). Devolveu true: a rota não apaga o usuário do
-- Auth. Devolveu false: a rota segue com auth.admin.deleteUser, como antes desta migração.
--
-- Ordem de exclusão: em 15/12/2026 nenhuma tabela familia_* ou prumo_* é referenciada por outra (só
-- referenciam auth.users, apoios e profissionais_cadastrados), então a ordem do for não importa. Se uma
-- tabela nova passar a ser referenciada com on delete restrict, apagar as filhas antes.
-- Só tabelas de verdade (table_type 'BASE TABLE'): uma view com o mesmo prefixo não entra no delete.
--
-- Roteiro manual (Supabase de preview, SQL editor; não roda em npm test):
--   1. Criar um usuário de teste em Authentication > Users e copiar o id. No SQL abaixo, <id> é esse id.
--   2. insert into familia_perfis (user_id, consentimento_dados_em, consentimento_dados_texto) values ('<id>', now(), 'teste');
--      insert into prumo_contatos (user_id, nome, email, whatsapp) values ('<id>', 'Teste', 't@t.com', '11999999999');
--   3. select apagar_programa('<id>', 'familia');                 -- true
--      select count(*) from familia_perfis where user_id = '<id>';  -- 0
--      select count(*) from prumo_contatos where user_id = '<id>';  -- 1
--   4. select apagar_programa('<id>', 'prumo');                   -- false
--      select count(*) from prumo_contatos where user_id = '<id>';  -- 0
--   5. select apagar_programa('<id>', 'outro');                   -- erro 'programa invalido'
--   6. Apagar o usuário de teste em Authentication > Users.
--
-- Só a service role executa. Idempotente.

create or replace function apagar_programa(p_user uuid, p_programa text)
returns boolean  -- true: o outro programa ainda tem dados; não apagar o usuário do Auth
language plpgsql
security definer
set search_path = public
as $$
declare
  tabela text;
  outro text := case p_programa when 'familia' then 'prumo' when 'prumo' then 'familia' end;
  sobrou boolean := false;
  achou boolean;
begin
  if outro is null then raise exception 'programa invalido'; end if;
  if p_programa = 'familia' then
    update apoios set familia_user_id = null where familia_user_id = p_user;
    update familia_primeira_sessao set user_id = null where user_id = p_user;
  end if;
  -- prumo_user_id e prumo_primeira_sessao entram aqui na P4 (P4-T02 e P4-T03).
  for tabela in
    select c.table_name from information_schema.columns c
    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like p_programa || '\_%'
      and t.table_type = 'BASE TABLE'
      and c.table_name not in ('familia_primeira_sessao')
  loop
    execute format('delete from %I where user_id = $1', tabela) using p_user;
  end loop;
  for tabela in
    select c.table_name from information_schema.columns c
    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like outro || '\_%'
      and t.table_type = 'BASE TABLE'
  loop
    execute format('select exists (select 1 from %I where user_id = $1)', tabela) into achou using p_user;
    sobrou := sobrou or achou;
  end loop;
  return sobrou;
end;
$$;

revoke all on function apagar_programa(uuid, text) from public, anon, authenticated;
grant execute on function apagar_programa(uuid, text) to service_role;
