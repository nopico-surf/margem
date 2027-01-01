-- O que a pessoa escolheu dentro de cada passo da Margem no plano para a vontade (01/01/2027).
-- Chave: o bloco do passo (ex.: NA_HORA_NAO_SEI). Valor: lista de textos tocados ou escritos.
alter table prumo_plano_vontade add column if not exists escolhas jsonb not null default '{}'::jsonb;
