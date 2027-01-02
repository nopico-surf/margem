-- Regra única de telefone (lib/telefone.ts): profissionais e pessoas do plano passam a ter o +55.
-- Número incompleto, 188, 192 e 0800 ficam como estão.
update profissionais_cadastrados
set telefone = '+55' || regexp_replace(telefone, '\D', '', 'g')
where telefone !~ '^\s*\+' and length(regexp_replace(telefone, '\D', '', 'g')) in (10, 11) and telefone !~ '^\s*0';

update prumo_plano_vontade
set contatos = (
  select coalesce(jsonb_agg(
    case when c->>'telefone' !~ '^\s*(\+|0)' and length(regexp_replace(c->>'telefone', '\D', '', 'g')) in (10, 11)
      then jsonb_set(c, '{telefone}', to_jsonb('+55' || regexp_replace(c->>'telefone', '\D', '', 'g')))
      else c end order by ordem), '[]'::jsonb)
  from jsonb_array_elements(contatos::jsonb) with ordinality as x(c, ordem)
)
where jsonb_array_length(contatos::jsonb) > 0;
