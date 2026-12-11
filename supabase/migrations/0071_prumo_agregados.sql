-- Prumo: contagem agregada e anônima do diagnóstico (decisão do fundador em 11/12/2026), para saber o perfil
-- geral de quem chega (big numbers).
--
-- Não existe linha por pessoa: cada linha é um contador por dia, dimensão e valor (ex.: 2026-12-11,
-- 'substancias', 'alcool', 42). Sem user_id, sem sessão, sem IP, sem combinação de respostas. Por isso não há
-- o que reidentificar nem o que apagar individualmente. Fora daqui, de propósito: abstinência, passou mal e
-- autolesão (dado de saúde sensível). Nada daqui cruza com sessoes, com o Fôlego nem com pagamento.
--
-- Só a service role escreve e lê (RLS ligado, sem policy). Idempotente.

create table if not exists prumo_agregados (
  dia date not null,
  dimensao text not null check (char_length(dimensao) <= 40),
  valor text not null check (char_length(valor) <= 40),
  contagem int not null default 0 check (contagem >= 0),
  primary key (dia, dimensao, valor)
);

alter table prumo_agregados enable row level security;
revoke all on table prumo_agregados from anon, authenticated;

-- Soma 1 em cada item de uma vez. p_itens: [{"dimensao": "...", "valor": "..."}, ...]
create or replace function prumo_contar(p_dia date, p_itens jsonb)
returns void
language sql
security invoker
as $$
  insert into prumo_agregados (dia, dimensao, valor, contagem)
  select p_dia, i->>'dimensao', i->>'valor', 1
  from jsonb_array_elements(p_itens) as i
  on conflict (dia, dimensao, valor)
  do update set contagem = prumo_agregados.contagem + 1;
$$;

revoke all on function prumo_contar(date, jsonb) from public, anon, authenticated;
grant execute on function prumo_contar(date, jsonb) to service_role;
