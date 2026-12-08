-- Triagem de segurança do Fôlego (fila N15, T01).
-- O diagnóstico troca as perguntas `medo` e `agressao` por quatro: agressao_fisica, medo_agressao, ameacas e
-- pessoa_autolesao (lib/familia/diagnostico.ts). Os campos novos em familia_perfis:
--  - caution_diagnostico: liga sem safety_mode quando medo_agressao = 'as_vezes' ou ameacas = 'ja_aconteceu'.
--    Não expira com os check-ins (ao contrário do caution_mode, da 0060): só muda se o diagnóstico for refeito.
--    A cautela que as telas leem é caution_mode || caution_diagnostico (lib/familia/checkin-servidor.ts).
--  - pessoa_autolesao_alerta (e _em): liga quando a pessoa "falou recentemente" em se machucar ou em não
--    querer viver. Desliga só pelo check-in. Não liga o safety_mode.
--  - pessoa_autolesao_historico: liga com 'recente' ou 'passado' e não desliga.
-- Atenção: self_harm_* (0060) é do familiar; pessoa_autolesao_* é da pessoa. Nunca trocar um pelo outro.
alter table familia_perfis
  add column caution_diagnostico boolean not null default false,
  add column pessoa_autolesao_alerta boolean not null default false,
  add column pessoa_autolesao_alerta_em timestamptz,
  add column pessoa_autolesao_historico boolean not null default false;

-- Recálculo único dos perfis que já têm diagnóstico, a partir do diagnóstico mais recente de cada um
-- (familia_diagnosticos.respostas). Diagnósticos antigos são convertidos como em sanitizarRespostas:
--  - agressao: 'nao' vira agressao_fisica = 'nunca' e ameacas = 'nunca'; 'raramente' vira
--    agressao_fisica = 'ja_aconteceu'; 'frequente' vira agressao_fisica = 'acontece';
--  - medo: 'nao' vira 'nao'; 'passado' vira 'as_vezes'; 'hoje' vira 'sim';
--  - pessoa_autolesao fica sem resposta: nenhum alerta.
-- O safety_mode só pode ligar aqui, nunca desligar (a regra nova cobre tudo o que a antiga cobria).
-- Quantos mudaram de estado sai no NOTICE (aparece na saída do SQL Editor ou do supabase db push).
do $$
declare
  total int;
  safety_ligou int;
  cautela_ligou int;
  alerta_ligou int;
  historico_ligou int;
begin
  create temp table familia_recalculo_n15 on commit drop as
  with ultimo as (
    select distinct on (d.user_id) d.user_id, d.respostas
    from familia_diagnosticos d
    order by d.user_id, d.criado_em desc
  ),
  convertido as (
    select
      user_id,
      coalesce(
        respostas ->> 'agressao_fisica',
        case respostas ->> 'agressao' when 'nao' then 'nunca' when 'raramente' then 'ja_aconteceu' when 'frequente' then 'acontece' end
      ) as agressao_fisica,
      coalesce(
        respostas ->> 'medo_agressao',
        case respostas ->> 'medo' when 'nao' then 'nao' when 'passado' then 'as_vezes' when 'hoje' then 'sim' end
      ) as medo_agressao,
      coalesce(
        respostas ->> 'ameacas',
        case when respostas ->> 'agressao_fisica' is null and respostas ->> 'agressao' = 'nao' then 'nunca' end
      ) as ameacas,
      respostas ->> 'pessoa_autolesao' as pessoa_autolesao
    from ultimo
  ),
  seguranca as (
    select
      *,
      coalesce(agressao_fisica <> 'nunca', false)
        or coalesce(medo_agressao = 'sim', false)
        or coalesce(ameacas = 'acontece', false) as safety
    from convertido
  )
  select
    user_id,
    safety,
    (not safety and (coalesce(medo_agressao = 'as_vezes', false) or coalesce(ameacas = 'ja_aconteceu', false))) as cautela,
    coalesce(pessoa_autolesao = 'recente', false) as alerta,
    coalesce(pessoa_autolesao in ('recente', 'passado'), false) as historico
  from seguranca;

  select
    count(*),
    count(*) filter (where r.safety and not p.safety_mode),
    count(*) filter (where r.cautela and not p.caution_diagnostico),
    count(*) filter (where r.alerta and not p.pessoa_autolesao_alerta),
    count(*) filter (where r.historico and not p.pessoa_autolesao_historico)
  into total, safety_ligou, cautela_ligou, alerta_ligou, historico_ligou
  from familia_recalculo_n15 r
  join familia_perfis p on p.user_id = r.user_id;

  update familia_perfis p
  set
    safety_mode = p.safety_mode or r.safety,
    caution_diagnostico = r.cautela,
    pessoa_autolesao_alerta = p.pessoa_autolesao_alerta or r.alerta,
    pessoa_autolesao_alerta_em = case when r.alerta and not p.pessoa_autolesao_alerta then now() else p.pessoa_autolesao_alerta_em end,
    pessoa_autolesao_historico = p.pessoa_autolesao_historico or r.historico
  from familia_recalculo_n15 r
  where p.user_id = r.user_id;

  raise notice 'N15 T01: % perfis com diagnóstico recalculados; safety_mode ligou em %, caution_diagnostico ligou em %, pessoa_autolesao_alerta ligou em %, pessoa_autolesao_historico ligou em %.',
    total, safety_ligou, cautela_ligou, alerta_ligou, historico_ligou;
end $$;

-- Para conferir depois de aplicar (não roda na migração):
-- select
--   count(*) filter (where safety_mode) as em_modo_seguranca,
--   count(*) filter (where caution_diagnostico) as com_cautela_do_diagnostico,
--   count(*) filter (where pessoa_autolesao_alerta) as com_alerta_da_pessoa
-- from familia_perfis;
