-- Código próprio do /receber: /receber#{primeiro-nome}-{ultimo-nome}-{8 aleatórios}, por exemplo
-- lauany-silva-k7m2x9qp. Separado do codigo_link do /plano (4 aleatórios) porque o /receber cria a
-- subconta que recebe o split: com 8 caracteres de 32 são ~1 trilhão de combinações, fora do alcance
-- de quem tenta adivinhar. Mesmo alfabeto e mesmo gerador seguro do 0031.
--
-- link_receber fica pronto na tabela, para copiar do editor do Supabase.

create or replace function gerar_codigo_receber(nome text) returns text
language plpgsql volatile as $$
declare
  alfabeto constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  base text;
  sufixo text;
  bytes bytea;
  i int;
begin
  -- O nome sai igual ao do link do /plano: tira o sufixo de 4 do gerador antigo.
  base := regexp_replace(gerar_codigo_link(nome), '-[^-]+$', '');
  loop
    bytes := extensions.gen_random_bytes(8);
    sufixo := '';
    for i in 0..7 loop
      sufixo := sufixo || substr(alfabeto, (get_byte(bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from profissionais_cadastrados where codigo_receber = base || '-' || sufixo);
  end loop;
  return base || '-' || sufixo;
end;
$$;

alter table profissionais_cadastrados add column codigo_receber text unique;

update profissionais_cadastrados set codigo_receber = gerar_codigo_receber(nome) where codigo_receber is null;

alter table profissionais_cadastrados alter column codigo_receber set not null;

create or replace function preencher_codigo_receber() returns trigger
language plpgsql as $$
begin
  if new.codigo_receber is null then
    new.codigo_receber := gerar_codigo_receber(new.nome);
  end if;
  return new;
end;
$$;

create trigger profissionais_codigo_receber
  before insert on profissionais_cadastrados
  for each row execute function preencher_codigo_receber();

alter table profissionais_cadastrados
  add column link_receber text generated always as ('https://www.somosmargem.com.br/receber#' || codigo_receber) stored;

revoke execute on function gerar_codigo_receber(text) from public, anon, authenticated;
revoke execute on function preencher_codigo_receber() from public, anon, authenticated;
grant execute on function gerar_codigo_receber(text) to service_role;
grant execute on function preencher_codigo_receber() to service_role;
