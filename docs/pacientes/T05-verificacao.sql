-- Verificação da migração 0067_rotina_status_pacientes.sql (fila P1, T05). Rodar depois de aplicar a
-- migração, inteiro, no editor SQL do Supabase.
--
-- A rotina mexe em TODOS os pacientes, então tudo acontece numa transação que termina em rollback: nada
-- fica gravado, nem nos pacientes de teste nem nos reais. Não rodar sem o begin e o rollback. Se algum
-- teste falhar, o bloco para com a mensagem do assert. Se passar, o SELECT do fim mostra o job.
--
-- Precisa de pelo menos um psicólogo e um psiquiatra em profissionais_cadastrados. Os telefones de
-- teste têm DDD 00, que não existe, para não esbarrar em paciente real.

begin;

do $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_psicologo uuid;
  v_psiquiatra uuid;
  v_ids uuid[];
  v_erros text;
  v_r1 jsonb;
  v_r2 jsonb;
  v_hist_antes int;
  v_hist_depois int;
  v_qtd int;
begin
  select id into v_psicologo from profissionais_cadastrados where especialidade = 'psicologo' order by id limit 1;
  select id into v_psiquiatra from profissionais_cadastrados where especialidade = 'psiquiatra' order by id limit 1;
  assert v_psicologo is not null and v_psiquiatra is not null, 'falta psicólogo ou psiquiatra no banco';

  -- desde, pago: dias atrás. pausa: pausa_ate em dias a partir de hoje (negativo é passado).
  create temp table t05_casos (
    n int,
    nome text,
    especialidade text,
    status status_paciente,
    desde int,
    pago int,
    pausa int,
    esperado status_paciente
  ) on commit drop;

  insert into t05_casos values
    -- Itens do critério de aceite.
    ( 1, 'T05 psicologo pago ha 31',            'psicologo',  'ativo', 100, 31,   null, 'inativo'),
    ( 2, 'T05 psicologo pago ha 29',            'psicologo',  'ativo', 100, 29,   null, 'ativo'),
    ( 3, 'T05 psiquiatra pago ha 60',           'psiquiatra', 'ativo', 100, 60,   null, 'ativo'),
    ( 4, 'T05 psiquiatra pago ha 91',           'psiquiatra', 'ativo', 100, 91,   null, 'inativo'),
    ( 5, 'T05 pausa ate ontem, pago ha 100',    'psicologo',  'pausa',  20, 100,    -1, 'ativo'),
    ( 6, 'T05 alta sem pagar ha um ano',        'psicologo',  'alta',  365, 365,  null, 'alta'),
    -- Bordas.
    ( 7, 'T05 psicologo pago ha 30',            'psicologo',  'ativo', 100, 30,   null, 'ativo'),
    ( 8, 'T05 psiquiatra pago ha 90',           'psiquiatra', 'ativo', 100, 90,   null, 'ativo'),
    ( 9, 'T05 pausa termina hoje',              'psicologo',  'pausa',  80, 100,     0, 'pausa'),
    (10, 'T05 pausa no futuro',                 'psicologo',  'pausa',  80, 100,    10, 'pausa'),
    (11, 'T05 pausa vencida fora do prazo',     'psicologo',  'pausa',  80, 100,   -31, 'inativo'),
    (12, 'T05 pausa vencida, pago ha 5',        'psicologo',  'pausa',  80, 5,     -60, 'ativo'),
    (13, 'T05 pausa vencida, nunca pagou',      'psiquiatra', 'pausa',  80, null,  -10, 'ativo'),
    (14, 'T05 ativo sem pagamento ha 31',       'psicologo',  'ativo',  31, null, null, 'inativo'),
    (15, 'T05 ativo sem pagamento ha 29',       'psicologo',  'ativo',  29, null, null, 'ativo'),
    (16, 'T05 reativado cedo, saiu ha 40',      'psicologo',  'ativo',  40, 100,    50, 'inativo'),
    (17, 'T05 sem profissional, ativo',         null,         'ativo', 365, 365,  null, 'ativo'),
    (18, 'T05 sem profissional, pausa vencida', null,         'pausa', 365, 365,  -200, 'pausa'),
    -- Status que a rotina não toca.
    (19, 'T05 encerrou',                        'psicologo',  'encerrou',             365, 365,  null, 'encerrou'),
    (20, 'T05 inativo pago ontem',              'psicologo',  'inativo',                1, 1,    null, 'inativo'),
    (21, 'T05 contato',                         null,         'contato',              365, null, null, 'contato'),
    (22, 'T05 encaminhado',                     'psicologo',  'encaminhado',          365, null, null, 'encaminhado'),
    (23, 'T05 aguardando pagamento',            'psicologo',  'aguardando_pagamento', 365, null, null, 'aguardando_pagamento'),
    (24, 'T05 nao fechou',                      'psicologo',  'nao_fechou',           365, null, null, 'nao_fechou'),
    -- Ativo marcado pelo profissional não é inativado (aparece em "Conferir").
    (25, 'T05 reativado pelo profissional',     'psicologo',  'ativo',                100, 100,  null, 'ativo');

  insert into pacientes (
    profissional_id, nome, whatsapp, origem, status, status_desde, status_definido_por,
    motivo_nao_fechou, pausa_ate, ultimo_pagamento_em
  )
  select
    case c.especialidade when 'psicologo' then v_psicologo when 'psiquiatra' then v_psiquiatra end,
    c.nome,
    '5500' || lpad(c.n::text, 8, '0'),
    'whatsapp_margem',
    c.status,
    now() - make_interval(days => c.desde),
    'admin',
    case when c.status = 'nao_fechou' then 'sumiu'::motivo_nao_fechou end,
    v_hoje + c.pausa,
    now() - make_interval(days => c.pago)
  from t05_casos c;

  select array_agg(p.id) into v_ids from pacientes p join t05_casos c on c.nome = p.nome;

  -- Caso 25: quem pôs em ativo foi o profissional.
  update pacientes set status_definido_por = 'profissional'
  where id = any (v_ids) and nome = 'T05 reativado pelo profissional';

  -- Caso 16: saiu da pausa há 40 dias, antes da data marcada (que ainda está no futuro).
  insert into pacientes_historico (paciente_id, status_antes, status_depois, quem_mudou, criado_em)
  select p.id, 'pausa', 'ativo', 'profissional', now() - interval '40 days'
  from pacientes p
  where p.id = any (v_ids) and p.nome = 'T05 reativado cedo, saiu ha 40';

  select count(*) into v_hist_antes from pacientes_historico where paciente_id = any (v_ids);

  v_r1 := atualizar_status_pacientes();

  -- 1. Cada caso terminou no status esperado.
  select string_agg(c.nome || ': ficou ' || p.status || ', esperava ' || c.esperado, '; ' order by c.n)
    into v_erros
    from t05_casos c
    join pacientes p on p.nome = c.nome and p.id = any (v_ids)
    where p.status <> c.esperado;
  assert v_erros is null, v_erros;

  -- 2. As contagens incluem pelo menos os casos de teste (pode haver paciente real junto).
  --    ativo para inativo: 1, 4, 14, 16. pausa para ativo: 5, 12, 13. pausa para inativo: 11.
  --    sem prazo: 17, 18.
  assert (v_r1->>'ativo_para_inativo')::int >= 4, 'contagem ativo_para_inativo errada: ' || v_r1::text;
  assert (v_r1->>'pausa_para_ativo')::int >= 3, 'contagem pausa_para_ativo errada: ' || v_r1::text;
  assert (v_r1->>'pausa_para_inativo')::int >= 1, 'contagem pausa_para_inativo errada: ' || v_r1::text;
  assert (v_r1->>'sem_prazo')::int >= 2, 'contagem sem_prazo errada: ' || v_r1::text;

  -- 3. Uma linha de histórico por mudança, com quem = sistema.
  select count(*) into v_hist_depois from pacientes_historico where paciente_id = any (v_ids);
  assert v_hist_depois - v_hist_antes = 8,
    'esperava 8 linhas novas no histórico, vieram ' || (v_hist_depois - v_hist_antes);

  select count(*) into v_qtd
    from pacientes p
    join t05_casos c on c.nome = p.nome
    join pacientes_historico h on h.paciente_id = p.id and h.status_depois = p.status
    where p.id = any (v_ids) and c.esperado <> c.status
      and h.status_antes = c.status and h.quem_mudou = 'sistema' and p.status_definido_por = 'sistema';
  assert v_qtd = 8, 'histórico ou status_definido_por errado nas mudanças: ' || v_qtd || ' de 8';

  -- 4. Rodar de novo não muda nada.
  select count(*) into v_hist_antes from pacientes_historico;
  v_r2 := atualizar_status_pacientes();
  select count(*) into v_hist_depois from pacientes_historico;
  assert (v_r2->>'ativo_para_inativo')::int = 0
    and (v_r2->>'pausa_para_ativo')::int = 0
    and (v_r2->>'pausa_para_inativo')::int = 0,
    'a segunda rodada mudou alguém: ' || v_r2::text;
  assert v_hist_depois = v_hist_antes, 'a segunda rodada gravou histórico';

  -- 5. O job aparece em cron.job, uma vez só, mesmo agendando de novo (o rollback desfaz).
  perform cron.schedule('atualizar_status_pacientes', '0 6 * * *', 'select public.atualizar_status_pacientes();');
  select count(*) into v_qtd from cron.job where jobname = 'atualizar_status_pacientes';
  assert v_qtd = 1, 'esperava 1 job, vieram ' || v_qtd;
  assert exists (
    select 1 from cron.job
    where jobname = 'atualizar_status_pacientes'
      and schedule = '0 6 * * *'
      and command = 'select public.atualizar_status_pacientes();'
      and active
  ), 'job com horário, comando ou situação errados';

  -- 6. Só a service role executa a rotina.
  assert not has_function_privilege('anon', 'atualizar_status_pacientes()', 'execute'),
    'anon consegue executar atualizar_status_pacientes';
  assert not has_function_privilege('authenticated', 'atualizar_status_pacientes()', 'execute'),
    'authenticated consegue executar atualizar_status_pacientes';
  assert has_function_privilege('service_role', 'atualizar_status_pacientes()', 'execute'),
    'service_role não consegue executar atualizar_status_pacientes';

  raise notice 'T05: tudo certo. Primeira rodada: %', v_r1;
end $$;

rollback;

-- Depois de aplicar: o job tem que aparecer aqui, uma linha, 0 6 * * * e active = true.
select jobid, jobname, schedule, command, username, active
from cron.job
where jobname = 'atualizar_status_pacientes';

-- A partir do dia seguinte, para conferir se rodou (as contagens ficam em Logs > Postgres, procurar
-- por atualizar_status_pacientes):
-- select status, return_message, start_time from cron.job_run_details
-- where jobid = (select jobid from cron.job where jobname = 'atualizar_status_pacientes')
-- order by start_time desc limit 7;
