-- Verificação da migração 0068_acesso_profissional.sql (fila P1, T06). Rodar depois de aplicar a 0066 e
-- a 0068, inteiro, no editor SQL do Supabase (ele roda como postgres). Tudo acontece dentro de uma
-- transação que termina em rollback: nada fica gravado. Se algum teste falhar, o script para com a
-- mensagem do assert; se passar, aparece o aviso "T06: tudo certo".
--
-- Usuários simulados: `set local role authenticated` (ou anon) mais request.jwt.claims com o sub do
-- usuário, como o PostgREST faz com o token da sessão.
--
-- Cenário:
--   A  profissional ativo, e-mail cadastrado com maiúsculas e espaços (o login usa minúsculas)
--   B  profissional gratuito
--   C  profissional cancelado (o e-mail não vincula)
--   D  profissional ativo, mas o usuário dele não confirmou o e-mail (não vincula)
--   E1 e E2 dois cadastros ativos com o mesmo e-mail (não vincula nenhum)
--   X  usuário sem cadastro; Z usuário anônimo com o e-mail de B
--   Pacientes: A1 (A, ativo), A2 (A, contato), A3 (A, inativo), B1 (B, ativo). Um pagamento de A e um de B.

begin;

-- 0. Pré-condição -------------------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profissionais_cadastrados' and column_name = 'user_id'
  ) then
    raise exception 'A 0068 não foi aplicada: falta profissionais_cadastrados.user_id';
  end if;
end $$;

-- 1. Dados de teste (como postgres) --------------------------------------------------------------------

insert into auth.users (id, email, email_confirmed_at, is_anonymous) values
  ('00000000-0000-4000-8000-0000000006a0', 't06-a@teste.invalid', now(), false),
  ('00000000-0000-4000-8000-0000000006b0', 't06-b@teste.invalid', now(), false),
  ('00000000-0000-4000-8000-0000000006c0', 't06-cancelado@teste.invalid', now(), false),
  ('00000000-0000-4000-8000-0000000006d0', 't06-sem-confirmar@teste.invalid', null, false),
  ('00000000-0000-4000-8000-0000000006e0', 't06-repetido@teste.invalid', now(), false),
  ('00000000-0000-4000-8000-0000000006f0', 't06-ninguem@teste.invalid', now(), false),
  ('00000000-0000-4000-8000-0000000006f1', 't06-anonimo@teste.invalid', now(), true);

-- Z repete o e-mail de B. O auth.users só aceita e-mail repetido em conta SSO, por isso a marca.
update auth.users set is_sso_user = true, email = 't06-b@teste.invalid'
where id = '00000000-0000-4000-8000-0000000006f1';

insert into profissionais_cadastrados (id, nome, especialidade, status, email) values
  ('00000000-0000-4000-8000-00000000061a', 'Teste T06 A', 'psicologo', 'ativo', '  T06-A@Teste.Invalid '),
  ('00000000-0000-4000-8000-00000000061b', 'Teste T06 B', 'psiquiatra', 'gratuito', 't06-b@teste.invalid'),
  ('00000000-0000-4000-8000-00000000061c', 'Teste T06 C', 'psicologo', 'cancelado', 't06-cancelado@teste.invalid'),
  ('00000000-0000-4000-8000-00000000061d', 'Teste T06 D', 'psicologo', 'ativo', 't06-sem-confirmar@teste.invalid'),
  ('00000000-0000-4000-8000-0000000061e1', 'Teste T06 E1', 'psicologo', 'ativo', 't06-repetido@teste.invalid'),
  ('00000000-0000-4000-8000-0000000061e2', 'Teste T06 E2', 'psicologo', 'ativo', 't06-repetido@teste.invalid');

insert into pacientes (id, profissional_id, nome, whatsapp, origem, status, status_definido_por) values
  ('00000000-0000-4000-8000-0000000062a1', '00000000-0000-4000-8000-00000000061a', 'Paciente A1', '5511900000001', 'whatsapp_margem', 'encaminhado', 'admin'),
  ('00000000-0000-4000-8000-0000000062a2', '00000000-0000-4000-8000-00000000061a', 'Paciente A2', '5511900000002', 'whatsapp_margem', 'contato', 'admin'),
  ('00000000-0000-4000-8000-0000000062a3', '00000000-0000-4000-8000-00000000061a', 'Paciente A3', '5511900000003', 'whatsapp_margem', 'encaminhado', 'admin'),
  ('00000000-0000-4000-8000-0000000062b1', '00000000-0000-4000-8000-00000000061b', 'Paciente B1', '5511900000004', 'whatsapp_margem', 'encaminhado', 'admin');

-- Histórico: A1 e B1 passam a ativo, A3 a ativo e depois inativo.
select mudar_status_paciente('00000000-0000-4000-8000-0000000062a1', 'ativo', 'sistema');
select mudar_status_paciente('00000000-0000-4000-8000-0000000062b1', 'ativo', 'sistema');
select mudar_status_paciente('00000000-0000-4000-8000-0000000062a3', 'ativo', 'sistema');
select mudar_status_paciente('00000000-0000-4000-8000-0000000062a3', 'inativo', 'sistema');

insert into pagamentos_consulta (profissional_id, paciente_id, valor_centavos, repasse_centavos, primeira_consulta, asaas_cliente_id) values
  ('00000000-0000-4000-8000-00000000061a', '00000000-0000-4000-8000-0000000062a1', 15000, 12693, true, 'cus_teste_a'),
  ('00000000-0000-4000-8000-00000000061b', '00000000-0000-4000-8000-0000000062b1', 20000, 16924, true, 'cus_teste_b');

-- 2. Anon (sem login) não lê nem executa nada ----------------------------------------------------------

set local role anon;
select set_config('request.jwt.claims', '', true);

do $$
begin
  begin
    perform 1 from pacientes limit 1;
    assert false, 'anon leu pacientes';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from pacientes_historico limit 1;
    assert false, 'anon leu pacientes_historico';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from pagamentos_consulta limit 1;
    assert false, 'anon leu pagamentos_consulta';
  exception when insufficient_privilege then null;
  end;
  begin
    perform vincular_profissional();
    assert false, 'anon executou vincular_profissional';
  exception when insufficient_privilege then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'alta');
    assert false, 'anon executou profissional_mudar_status';
  exception when insufficient_privilege then null;
  end;
end $$;

-- 3. Profissional A ------------------------------------------------------------------------------------

reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006a0","role":"authenticated"}', true);

do $$
declare
  v_qtd int;
  v_id uuid;
  v_paciente pacientes;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  -- Antes de vincular, não vê nada.
  select count(*) into v_qtd from pacientes;
  assert v_qtd = 0, 'A viu pacientes antes de vincular: ' || v_qtd;

  -- Vincula pelo e-mail em minúsculas, sem espaços. Chamar de novo devolve o mesmo id.
  v_id := vincular_profissional();
  assert v_id = '00000000-0000-4000-8000-00000000061a', 'A não vinculou ao cadastro A';
  v_id := vincular_profissional();
  assert v_id = '00000000-0000-4000-8000-00000000061a', 'segunda chamada de A devolveu outro id';
  assert profissional_logado_id() = '00000000-0000-4000-8000-00000000061a', 'profissional_logado_id de A errado';

  -- Pacientes: só A1 e A3 (A2 está em contato; B1 é de B).
  select count(*) into v_qtd from pacientes;
  assert v_qtd = 2, 'A deveria ver 2 pacientes, viu ' || v_qtd;
  assert not exists (select 1 from pacientes where id = '00000000-0000-4000-8000-0000000062a2'), 'A viu paciente em contato';
  assert not exists (select 1 from pacientes where profissional_id <> '00000000-0000-4000-8000-00000000061a'), 'A viu paciente de outro profissional';

  -- Histórico: só de A1 e A3.
  select count(*) into v_qtd from pacientes_historico where paciente_id = '00000000-0000-4000-8000-0000000062b1';
  assert v_qtd = 0, 'A viu histórico de B';
  select count(*) into v_qtd from pacientes_historico where paciente_id = '00000000-0000-4000-8000-0000000062a2';
  assert v_qtd = 0, 'A viu histórico de paciente em contato';
  select count(*) into v_qtd from pacientes_historico;
  assert v_qtd = 3, 'A deveria ver 3 linhas de histórico (A1: 1, A3: 2), viu ' || v_qtd;

  -- Pagamentos: só o dele.
  select count(*) into v_qtd from pagamentos_consulta;
  assert v_qtd = 1, 'A deveria ver 1 pagamento, viu ' || v_qtd;
  assert not exists (select 1 from pagamentos_consulta where profissional_id <> '00000000-0000-4000-8000-00000000061a'), 'A viu pagamento de B';

  -- Colunas fora do combinado: ids do Asaas e quem do admin mudou o status.
  begin
    perform asaas_cliente_id from pagamentos_consulta limit 1;
    assert false, 'A leu asaas_cliente_id';
  exception when insufficient_privilege then null;
  end;
  begin
    perform asaas_cobranca_id from pagamentos_consulta limit 1;
    assert false, 'A leu asaas_cobranca_id';
  exception when insufficient_privilege then null;
  end;
  begin
    perform usuario_id from pacientes_historico limit 1;
    assert false, 'A leu pacientes_historico.usuario_id';
  exception when insufficient_privilege then null;
  end;

  -- Outras tabelas continuam fechadas: profissionais_cadastrados sem policy.
  select count(*) into v_qtd from profissionais_cadastrados;
  assert v_qtd = 0, 'A leu profissionais_cadastrados direto';

  -- Nenhuma escrita direta.
  begin
    update pacientes set status = 'alta' where id = '00000000-0000-4000-8000-0000000062a1';
    assert false, 'UPDATE direto em pacientes foi aceito';
  exception when insufficient_privilege then null;
  end;
  begin
    update pacientes set observacao = 'x' where id = '00000000-0000-4000-8000-0000000062a1';
    assert false, 'UPDATE direto da observação foi aceito';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into pacientes (profissional_id, nome, whatsapp, origem, status, status_definido_por)
    values ('00000000-0000-4000-8000-00000000061a', 'Intruso', '5511900000099', 'link_direto', 'ativo', 'profissional');
    assert false, 'INSERT direto em pacientes foi aceito';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from pacientes where id = '00000000-0000-4000-8000-0000000062a1';
    assert false, 'DELETE direto em pacientes foi aceito';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into pacientes_historico (paciente_id, status_depois, quem_mudou)
    values ('00000000-0000-4000-8000-0000000062a1', 'alta', 'profissional');
    assert false, 'INSERT direto em pacientes_historico foi aceito';
  exception when insufficient_privilege then null;
  end;
  begin
    update pagamentos_consulta set status = 'pago';
    assert false, 'UPDATE direto em pagamentos_consulta foi aceito';
  exception when insufficient_privilege then null;
  end;
  begin
    perform mudar_status_paciente('00000000-0000-4000-8000-0000000062a1', 'alta', 'admin');
    assert false, 'profissional chamou mudar_status_paciente direto';
  exception when insufficient_privilege then null;
  end;

  -- profissional_mudar_status: recusas.
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062b1', 'alta');
    assert false, 'A mudou o status de paciente de B';
  exception when no_data_found then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'nao_fechou');
    assert false, 'A pôs nao_fechou';
  exception when insufficient_privilege then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'aguardando_pagamento');
    assert false, 'A pôs aguardando_pagamento';
  exception when insufficient_privilege then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'inativo');
    assert false, 'A pôs inativo (inativo vem só da rotina)';
  exception when insufficient_privilege then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a2', 'ativo');
    assert false, 'A reativou paciente em contato';
  exception when insufficient_privilege then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'pausa', v_hoje + 91);
    assert false, 'pausa de 91 dias foi aceita';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'pausa', v_hoje);
    assert false, 'pausa até hoje foi aceita';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'pausa', null);
    assert false, 'pausa sem data foi aceita';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'alta', v_hoje + 10);
    assert false, 'data de pausa em alta foi aceita';
  exception when invalid_parameter_value then null;
  end;

  -- profissional_mudar_status: o que pode. Pausa de 90 dias, depois alta, depois Reativar (ativo).
  v_paciente := profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'pausa', v_hoje + 90);
  assert v_paciente.status = 'pausa' and v_paciente.pausa_ate = v_hoje + 90, 'pausa de 90 dias não gravou';
  assert v_paciente.status_definido_por = 'profissional', 'status_definido_por não é profissional';
  v_paciente := profissional_mudar_status('00000000-0000-4000-8000-0000000062a1', 'alta');
  assert v_paciente.status = 'alta', 'alta não gravou';
  v_paciente := profissional_mudar_status('00000000-0000-4000-8000-0000000062a3', 'ativo');
  assert v_paciente.status = 'ativo', 'Reativar de inativo não gravou';
  v_paciente := profissional_mudar_status('00000000-0000-4000-8000-0000000062a3', 'encerrou');
  assert v_paciente.status = 'encerrou', 'encerrou não gravou';

  -- O histórico registra quem = profissional (a coluna usuario_id é conferida como postgres, na seção 6).
  select count(*) into v_qtd from pacientes_historico
  where paciente_id = '00000000-0000-4000-8000-0000000062a1' and quem_mudou = 'profissional';
  assert v_qtd = 2, 'histórico do profissional em A1 deveria ter 2 linhas, tem ' || v_qtd;
end $$;

-- 4. Profissional B: não vê nada de A -------------------------------------------------------------------

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006b0","role":"authenticated"}', true);

do $$
declare
  v_qtd int;
begin
  assert vincular_profissional() = '00000000-0000-4000-8000-00000000061b', 'B não vinculou ao cadastro B';
  select count(*) into v_qtd from pacientes;
  assert v_qtd = 1, 'B deveria ver 1 paciente, viu ' || v_qtd;
  assert not exists (select 1 from pacientes where profissional_id = '00000000-0000-4000-8000-00000000061a'), 'B viu paciente de A';
  assert not exists (select 1 from pacientes_historico where paciente_id in (
    '00000000-0000-4000-8000-0000000062a1', '00000000-0000-4000-8000-0000000062a2', '00000000-0000-4000-8000-0000000062a3'
  )), 'B viu histórico de A';
  assert not exists (select 1 from pagamentos_consulta where profissional_id = '00000000-0000-4000-8000-00000000061a'), 'B viu pagamento de A';
  select count(*) into v_qtd from pagamentos_consulta;
  assert v_qtd = 1, 'B deveria ver 1 pagamento, viu ' || v_qtd;
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a3', 'alta');
    assert false, 'B mudou o status de paciente de A';
  exception when no_data_found then null;
  end;
end $$;

-- 5. Quem não vincula ----------------------------------------------------------------------------------

-- C: e-mail de profissional cancelado.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006c0","role":"authenticated"}', true);
do $$
declare
  v_qtd int;
begin
  assert vincular_profissional() is null, 'e-mail de profissional cancelado vinculou';
  assert profissional_logado_id() is null, 'cancelado tem profissional_logado_id';
  select count(*) into v_qtd from pacientes;
  assert v_qtd = 0, 'cancelado viu pacientes';
  select count(*) into v_qtd from pagamentos_consulta;
  assert v_qtd = 0, 'cancelado viu pagamentos';
  begin
    perform profissional_mudar_status('00000000-0000-4000-8000-0000000062a3', 'alta');
    assert false, 'cancelado mudou status';
  exception when insufficient_privilege then null;
  end;
end $$;

-- D: e-mail não confirmado.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006d0","role":"authenticated"}', true);
do $$
begin
  assert vincular_profissional() is null, 'e-mail não confirmado vinculou';
end $$;

-- E: dois cadastros com o mesmo e-mail.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006e0","role":"authenticated"}', true);
do $$
begin
  assert vincular_profissional() is null, 'e-mail repetido em dois cadastros vinculou';
end $$;

-- X: sem cadastro.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006f0","role":"authenticated"}', true);
do $$
declare
  v_qtd int;
begin
  assert vincular_profissional() is null, 'usuário sem cadastro vinculou';
  select count(*) into v_qtd from pacientes;
  assert v_qtd = 0, 'usuário sem cadastro viu pacientes';
end $$;

-- Z: anônimo com o mesmo e-mail de B.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006f1","role":"authenticated"}', true);
do $$
begin
  assert vincular_profissional() is null, 'usuário anônimo vinculou';
end $$;

-- 6. Conferências como postgres -------------------------------------------------------------------------

reset role;
select set_config('request.jwt.claims', '', true);

do $$
declare
  v_qtd int;
begin
  -- Nenhum vínculo indevido.
  select count(*) into v_qtd from profissionais_cadastrados
  where id in ('00000000-0000-4000-8000-00000000061c', '00000000-0000-4000-8000-00000000061d',
               '00000000-0000-4000-8000-0000000061e1', '00000000-0000-4000-8000-0000000061e2')
    and user_id is not null;
  assert v_qtd = 0, 'cadastro cancelado, não confirmado ou repetido ganhou user_id';

  -- Histórico do profissional com o usuário da sessão.
  select count(*) into v_qtd from pacientes_historico
  where paciente_id = '00000000-0000-4000-8000-0000000062a1'
    and quem_mudou = 'profissional'
    and usuario_id = '00000000-0000-4000-8000-0000000006a0';
  assert v_qtd = 2, 'histórico do profissional sem o usuario_id da sessão';

  -- A é cancelado: perde o acesso na hora, mesmo com user_id preenchido.
  update profissionais_cadastrados set status = 'cancelado' where id = '00000000-0000-4000-8000-00000000061a';
end $$;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000006a0","role":"authenticated"}', true);
do $$
declare
  v_qtd int;
begin
  assert profissional_logado_id() is null, 'A cancelado ainda tem profissional_logado_id';
  select count(*) into v_qtd from pacientes;
  assert v_qtd = 0, 'A cancelado ainda vê pacientes';
  assert vincular_profissional() is null, 'A cancelado vinculou de novo';
end $$;

reset role;

do $$ begin raise notice 'T06: tudo certo'; end $$;

rollback;
