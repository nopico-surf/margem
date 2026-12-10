-- Verificação da migração 0066_pacientes.sql (fila P1, T02). Rodar depois de aplicar a migração, inteiro,
-- no editor SQL do Supabase. Tudo acontece dentro de uma transação que termina em rollback: nada fica
-- gravado. Se algum teste falhar, o bloco para com a mensagem do assert; se passar, aparece o aviso
-- "T02: tudo certo".

begin;

do $$
declare
  v_id uuid;
  v_paciente pacientes;
  v_hist pacientes_historico;
  v_qtd int;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  insert into pacientes (nome, whatsapp, origem, status, status_definido_por)
  values ('Teste T02', '5511999999999', 'whatsapp_margem', 'contato', 'admin')
  returning id into v_id;

  -- 1. mudar_status_paciente grava o histórico com antes e depois certos.
  v_paciente := mudar_status_paciente(v_id, 'encaminhado', 'admin', null, null, null);
  assert v_paciente.status = 'encaminhado', 'status não mudou para encaminhado';
  assert v_paciente.status_definido_por = 'admin', 'status_definido_por errado';

  select count(*) into v_qtd from pacientes_historico where paciente_id = v_id;
  select * into v_hist from pacientes_historico where paciente_id = v_id;
  assert v_qtd = 1, 'esperava 1 linha no histórico, veio ' || v_qtd;
  assert v_hist.status_antes = 'contato', 'status_antes errado: ' || coalesce(v_hist.status_antes::text, 'nulo');
  assert v_hist.status_depois = 'encaminhado', 'status_depois errado';
  assert v_hist.quem_mudou = 'admin', 'quem_mudou errado';

  -- Segunda mudança: antes e depois da nova linha.
  perform mudar_status_paciente(v_id, 'aguardando_pagamento', 'sistema', null, null, null);
  select * into v_hist from pacientes_historico where paciente_id = v_id and status_depois = 'aguardando_pagamento';
  assert v_hist.status_antes = 'encaminhado', 'status_antes da segunda mudança errado';
  assert v_hist.quem_mudou = 'sistema', 'quem_mudou da segunda mudança errado';

  -- Chamada que não muda nada não grava histórico.
  perform mudar_status_paciente(v_id, 'aguardando_pagamento', 'sistema', null, null, null);
  select count(*) into v_qtd from pacientes_historico where paciente_id = v_id;
  assert v_qtd = 2, 'chamada sem mudança gravou histórico';

  -- nao_fechou exige um motivo do enum, grava no paciente e no histórico.
  begin
    perform mudar_status_paciente(v_id, 'nao_fechou', 'admin', null, null, null);
    assert false, 'nao_fechou sem motivo foi aceito';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform mudar_status_paciente(v_id, 'nao_fechou', 'admin', null, 'qualquer coisa', null);
    assert false, 'nao_fechou com motivo fora da lista foi aceito';
  exception when invalid_parameter_value then null;
  end;
  v_paciente := mudar_status_paciente(v_id, 'nao_fechou', 'admin', null, 'rede_publica', null);
  assert v_paciente.motivo_nao_fechou = 'rede_publica', 'motivo_nao_fechou não gravado no paciente';

  -- Pagamento confirmado vence: sai de nao_fechou para ativo e o motivo do paciente é limpo.
  v_paciente := mudar_status_paciente(v_id, 'ativo', 'sistema', null, null, null);
  assert v_paciente.motivo_nao_fechou is null, 'motivo_nao_fechou ficou depois de sair de nao_fechou';
  select * into v_hist from pacientes_historico where paciente_id = v_id and status_depois = 'ativo';
  assert v_hist.status_antes = 'nao_fechou', 'status_antes de nao_fechou para ativo errado';

  -- Pausa: exige data depois de hoje e até 90 dias.
  begin
    perform mudar_status_paciente(v_id, 'pausa', 'profissional', null, null, null);
    assert false, 'pausa sem data foi aceita';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform mudar_status_paciente(v_id, 'pausa', 'profissional', null, null, v_hoje + 91);
    assert false, 'pausa de 91 dias foi aceita';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform mudar_status_paciente(v_id, 'alta', 'profissional', null, null, v_hoje + 10);
    assert false, 'pausa_ate aceita fora de pausa';
  exception when invalid_parameter_value then null;
  end;
  v_paciente := mudar_status_paciente(v_id, 'pausa', 'profissional', null, null, v_hoje + 90);
  assert v_paciente.pausa_ate = v_hoje + 90, 'pausa_ate não gravada';
  assert v_paciente.status_definido_por = 'profissional', 'status_definido_por da pausa errado';

  -- 2. O check de 280 caracteres recusa observação maior e aceita 280.
  begin
    update pacientes set observacao = repeat('a', 281) where id = v_id;
    assert false, 'observação de 281 caracteres foi aceita';
  exception when check_violation then null;
  end;
  update pacientes set observacao = repeat('a', 280) where id = v_id;

  -- WhatsApp só com dígitos e 55 na frente.
  begin
    insert into pacientes (nome, whatsapp, origem, status, status_definido_por)
    values ('Teste T02 b', '11999999999', 'link_direto', 'contato', 'admin');
    assert false, 'WhatsApp sem 55 foi aceito';
  exception when check_violation then null;
  end;

  -- 3. Só a service role executa as funções, e RLS está ligado nas duas tabelas.
  assert not has_function_privilege('anon', 'mudar_status_paciente(uuid, status_paciente, quem_mudou, uuid, text, date)', 'execute'),
    'anon consegue executar mudar_status_paciente';
  assert not has_function_privilege('authenticated', 'mudar_status_paciente(uuid, status_paciente, quem_mudou, uuid, text, date)', 'execute'),
    'authenticated consegue executar mudar_status_paciente';
  assert has_function_privilege('service_role', 'mudar_status_paciente(uuid, status_paciente, quem_mudou, uuid, text, date)', 'execute'),
    'service_role não consegue executar mudar_status_paciente';
  assert (select relrowsecurity from pg_class where oid = 'public.pacientes'::regclass), 'RLS desligado em pacientes';
  assert (select relrowsecurity from pg_class where oid = 'public.pacientes_historico'::regclass), 'RLS desligado em pacientes_historico';

  -- prazo_dias igual ao lib/pacientes/regras.ts.
  assert prazo_dias('psicologo') = 30 and prazo_dias('assistente_social') = 30 and prazo_dias('psiquiatra') = 90,
    'prazo_dias diferente da fila';

  raise notice 'T02: tudo certo';
end $$;

rollback;
