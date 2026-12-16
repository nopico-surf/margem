-- Prumo, programa logado (fila docs/prumo/P2-P4-fila.md, P3-T02). Tabelas prumo_* do programa de 8 semanas.
-- A fila pedia 0075; a 0075 já existia (repasse_motivo), por isso este arquivo é a 0076.
--
-- Mesmo padrão das 0040 a 0062 e das 0071 a 0073: user_id references auth.users (id) on delete cascade, RLS
-- ligado sem nenhuma policy e revoke all de anon e authenticated. Só a service role lê e grava, pelo route
-- handler, depois de conferir o token e acessoAoPrograma (lib/prumo/acesso.ts). O navegador nunca consulta
-- estas tabelas direto. Nada aqui lê nem escreve em tabela familia_*.
--
-- O diagnóstico do programa mora em prumo_perfis.respostas, gravado no aceite da P3-T03 a partir do aparelho.
-- Nunca é lido de prumo_estatisticas nem de prumo_contatos (0073): elas não têm vínculo com a pessoa, de propósito.
-- Nenhuma resposta, registro ou texto daqui vai para o Mixpanel, para o dataLayer ou para a IA (a IA do treino
-- recebe só as famílias e a meta, P3-T12).
--
-- Tabelas copiadas do Fôlego ("iguais a familia_*"): mesmas colunas e checks da migração original, sem coluna
-- nova, menos as três que a fila pede:
--   prumo_exercicios.dados (jsonb): respostas da etapa "Pense na última vez" do módulo 2 (P3-T08).
--   prumo_problemas.pensamento e .resposta: registro de pensamento do módulo 6 (P3-T13); nele problema e
--   escolhida ficam vazios, por isso as duas deixam de ser not null.
--
-- Apagar por programa (0074, apagar_programa): a função acha as tabelas na hora em que roda, pelo prefixo prumo_
-- e pela coluna user_id, então pega todas as tabelas novas sem mudança nela. A ordem de aplicação entre a 0074
-- e esta não importa; o roteiro abaixo precisa das duas aplicadas. Nenhuma tabela nova é referenciada por outra
-- (só referenciam auth.users e apoios), então a ordem de exclusão continua livre. prumo_limite_link não tem
-- user_id de propósito (só o hash do e-mail ou do IP) e não entra na função. prumo_acessos entra: apagar a conta
-- do Prumo tira o acesso; o registro do pagamento (apoios) fica, porque a referência vai de prumo_acessos para
-- apoios. Com linha em prumo_acessos e nenhuma outra, apagar o Fôlego devolve true e o usuário fica no Auth.
--
-- Liberar acesso à mão (gratuidade, P4-T05):
--   insert into prumo_acessos (user_id, liberado_em, origem) values ('<user_id>', now(), 'gratuidade');
--
-- Roteiro manual (Supabase de preview, SQL editor; não roda em npm test). <id> é o id de um usuário de teste
-- criado em Authentication > Users.
--   1. Uma linha em cada tabela nova:
--      insert into prumo_perfis (user_id, consentimento_dados_em, consentimento_dados_texto) values ('<id>', now(), 'teste');
--      insert into prumo_acessos (user_id, liberado_em, origem) values ('<id>', now(), 'gratuidade');
--      insert into prumo_progresso (user_id, modulo) values ('<id>', 1);
--      insert into prumo_exercicios (user_id, modulo, item, dados) values ('<id>', 2, 'ultima_vez', '{}');
--      insert into prumo_diario (user_id, dia, uso) values ('<id>', current_date, 'nao');
--      insert into prumo_vontades (user_id, desfecho) values ('<id>', 'passou');
--      insert into prumo_plano_vontade (user_id) values ('<id>');
--      insert into prumo_plano_gatilho (user_id, jeito, dificuldade) values ('<id>', 'evitar', 5);
--      insert into prumo_combinado (user_id, semana_inicio, tipo) values ('<id>', current_date, 'sem_usar');
--      insert into prumo_escorregadas (user_id, estado) values ('<id>', 'bem');
--      insert into prumo_checkins (user_id, seguranca) values ('<id>', 'nao');
--      insert into prumo_escala_vida (user_id, origem, notas) values ('<id>', 'modulo1', '{}');
--      insert into prumo_meta_semana (user_id, area, texto, dias, semana_inicio) values ('<id>', 'SONO', 'teste', array['seg'], current_date);
--      insert into prumo_frases (user_id, frase_antes_texto, frase_nova) values ('<id>', 'antes', 'nova');
--      insert into prumo_simulacoes (user_id, cenario) values ('<id>', 'pedir-apoio');
--      insert into prumo_problemas (user_id, pensamento, resposta) values ('<id>', 'pensamento', 'resposta');
--      insert into prumo_lista_gosta (user_id, itens) values ('<id>', array['caminhar']);
--      insert into prumo_rede (user_id) values ('<id>');
--      insert into prumo_avisos (user_id, tipo, referencia, canal) values ('<id>', 'acesso', 'acesso', 'email');
--   2. Linhas da conta por tabela prumo_ com user_id (todas 1, menos prumo_contatos e prumo_diagnosticos, 0):
--      select c.table_name,
--        (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from %I where user_id = %L', c.table_name, '<id>'), false, true, '')))[1]::text::int as linhas
--      from information_schema.columns c
--      join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
--      where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like 'prumo\_%' and t.table_type = 'BASE TABLE'
--      order by 1;
--   3. select apagar_programa('<id>', 'familia');   -- true (sobrou o Prumo); a consulta do passo 2 continua igual
--   4. select apagar_programa('<id>', 'prumo');     -- false (nada do Fôlego)
--      A consulta do passo 2 devolve 0 em todas as linhas.
--   5. Apagar o usuário de teste em Authentication > Users.
--
-- Idempotente: roda duas vezes sem erro (if not exists em tabela e índice; RLS e revoke repetidos não mudam nada).

-- Perfil do programa. Nasce no aceite da P3-T03. Um conjunto só de alertas de autolesão: é da própria pessoa
-- (no Fôlego há dois, self_harm_* do familiar e pessoa_autolesao_* da pessoa; aqui não).
create table if not exists prumo_perfis (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Vêm do login (nome e e-mail) e do aceite (WhatsApp, só se a pessoa ligar o aviso por WhatsApp).
  nome text check (char_length(nome) <= 100),
  email text check (char_length(email) <= 254),
  whatsapp text check (char_length(whatsapp) <= 20),
  -- Textos aceitos, gravados como estavam na tela (TEXTO_CONSENTIMENTO_*_PRUMO, lib/prumo/config.ts).
  consentimento_dados_em timestamptz not null,
  consentimento_dados_texto text not null,
  -- Treino com IA: opcional e desmarcado. Desligar grava false na hora (P3-T16).
  consentimento_ia boolean not null default false,
  consentimento_ia_em timestamptz,
  consentimento_ia_texto text,
  -- Conteúdos por e-mail: opcional e desmarcado.
  consentimento_comunicacoes boolean not null default false,
  consentimento_comunicacoes_em timestamptz,
  consentimento_comunicacoes_texto text,
  -- Contato humano breve nas semanas 1 e 3 (P3-T15, atrás de PRUMO_CONTATO_HUMANO_LIGADO).
  contato_humano boolean not null default false,
  contato_humano_em timestamptz,
  -- Avisos do módulo da semana (P3-T15). O WhatsApp começa desligado: a prévia aparece na tela bloqueada.
  avisos_email boolean not null default true,
  avisos_whatsapp boolean not null default false,
  -- Vai no link "Parar de receber estes avisos", que desliga o canal sem pedir login. Nunca sai no GET do perfil
  -- nem no "Baixar meus dados".
  token_avisos uuid not null default gen_random_uuid(),
  -- O diagnóstico, nos ids de lib/prumo/diagnostico.ts, mandado do aparelho no aceite (P3-T03).
  respostas jsonb check (jsonb_typeof(respostas) = 'object'),
  -- Primeira entrada no painel (P3-T04): base do check-in e do contato humano.
  inicio_em timestamptz,
  -- Meta do programa (P3-T05 e P3-T07). Nula até a pessoa escolher; vale a sugestão do diagnóstico.
  meta text check (meta in ('entender', 'menos_risco', 'diminuir', 'parar')),
  meta_em timestamptz,
  -- Liga com o diagnóstico, o "Se escorregar" ou o check-in; desliga só por um check-in que responde "Não".
  autolesao_alerta boolean not null default false,
  autolesao_alerta_em timestamptz,
  -- Liga com "voltaram várias vezes" ou no "Se escorregar", e não desliga sozinho.
  autolesao_historico boolean not null default false,
  -- Regra da P1c-T07, item 2 (nunca opioide sozinho).
  abstinencia_alerta boolean not null default false,
  passou_mal_alerta boolean not null default false,
  criado_em timestamptz not null default now()
);
create unique index if not exists prumo_perfis_token_avisos_idx on prumo_perfis (token_avisos);

-- Acesso ao programa. Separada do perfil de propósito: a compra (P4) acontece antes do aceite da P3-T03, quando
-- ainda não existe perfil. Lida por acessoAoPrograma (lib/prumo/acesso.ts).
create table if not exists prumo_acessos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  liberado_em timestamptz not null default now(),
  origem text not null check (origem in ('compra', 'gratuidade')),
  -- O Pix que liberou (P4-T02). Nulo na gratuidade. O apoio fica se a conta for apagada.
  apoio_id uuid references apoios (id) on delete set null
);

-- Igual a familia_progresso (0040).
create table if not exists prumo_progresso (
  user_id uuid not null references auth.users (id) on delete cascade,
  modulo int not null,
  iniciado_em timestamptz not null default now(),
  concluido_em timestamptz,
  primary key (user_id, modulo)
);

-- Igual a familia_exercicios (0041), mais dados.
create table if not exists prumo_exercicios (
  user_id uuid not null references auth.users (id) on delete cascade,
  modulo int not null,
  -- id do item no markdown do módulo (":::exercicio id=..."), ex.: ultima_vez, treino_amigo, pedido.
  item text not null,
  feito_em timestamptz not null default now(),
  -- Respostas do item, quando ele guarda alguma. Hoje só ultima_vez (P3-T08): chips, nunca texto livre.
  dados jsonb,
  primary key (user_id, modulo, item)
);

-- Diário de uso (P3-T06): um registro por dia, em até 3 toques, sem texto livre. Registrar de novo o mesmo dia
-- substitui o anterior.
create table if not exists prumo_diario (
  user_id uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  uso text not null check (uso in ('nao', 'sim', 'passou_mal')),
  -- Valor da opção da família principal (doses, faixa em reais ou comparado ao costume). Nulo com "Não usei".
  quantidade text,
  -- Antes de usar, a vontade estava: 0 fraca, 1 média, 2 forte, 3 muito forte.
  vontade smallint check (vontade between 0 and 3),
  -- "Contar mais sobre este dia" (opcional): chips de com quem, onde, o que sentia antes e o que o uso resolveu.
  contexto jsonb,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, dia)
);

-- Cada vez que o plano para a vontade foi usado até o fim, na forma "agora" (P3-T10).
create table if not exists prumo_vontades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quando timestamptz not null default now(),
  desfecho text not null check (desfecho in ('passou', 'ainda_nao', 'usei'))
);
create index if not exists prumo_vontades_user_idx on prumo_vontades (user_id, quando desc);

-- Plano para a vontade forte (P3-T10). Um por pessoa; editar substitui.
create table if not exists prumo_plano_vontade (
  user_id uuid primary key references auth.users (id) on delete cascade,
  quando text,
  -- Até 3 itens para os primeiros 15 minutos.
  na_hora jsonb not null default '[]'::jsonb,
  -- Até 2 contatos ({ nome, telefone }). Ficam só na conta.
  contatos jsonb not null default '[]'::jsonb,
  motivo text check (char_length(motivo) <= 280),
  frase text check (char_length(frase) <= 280),
  atualizado_em timestamptz not null default now()
);

-- Plano para um gatilho, fecho do módulo 2 (P3-T08). Um por pessoa; editar substitui.
create table if not exists prumo_plano_gatilho (
  user_id uuid primary key references auth.users (id) on delete cascade,
  gatilho text,
  jeito text check (jeito in ('evitar', 'ambiente', 'outra_coisa')),
  plano text check (char_length(plano) <= 280),
  dificuldade smallint check (dificuldade between 1 and 10),
  atualizado_em timestamptz not null default now()
);

-- Combinado da semana (P3-T09). medico = combinado de conversar com um médico sobre como diminuir.
create table if not exists prumo_combinado (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Segunda-feira da semana do combinado.
  semana_inicio date not null,
  tipo text not null check (tipo in ('sem_usar', 'limite', 'medico')),
  -- Dias combinados, de seg a dom.
  dias jsonb not null default '[]'::jsonb,
  -- O limite com as palavras da pessoa (tipo limite).
  limite text check (char_length(limite) <= 120),
  medico text check (medico in ('ja_falei', 'vou_falar')),
  -- Dias em que a pessoa marcou "Cumpri". Não existe registro de "falhei".
  dias_feitos jsonb not null default '[]'::jsonb,
  criado_em timestamptz not null default now(),
  primary key (user_id, semana_inicio)
);

-- "Se escorregar" (P3-T11). Sem texto livre.
create table if not exists prumo_escorregadas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quando timestamptz not null default now(),
  estado text not null check (estado in ('bem', 'passou_mal', 'autolesao')),
  -- Chips de gatilhos do passo 4 (opcional).
  antes jsonb,
  combinado text check (combinado in ('menos', 'manter'))
);
create index if not exists prumo_escorregadas_user_idx on prumo_escorregadas (user_id, quando desc);

-- Check-in semanal (P3-T14). O escore do PHQ nunca aparece na tela.
create table if not exists prumo_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  -- As perguntas que não são de segurança podem ser puladas: ficam nulas.
  dias_uso smallint check (dias_uso between 0 and 7),
  vontade text,
  confianca text,
  -- As 4 respostas do PHQ-4, de 0 a 3.
  phq jsonb,
  -- OPCOES_SEGURANCA do Fôlego. Sem "Pular esta pergunta".
  seguranca text not null check (seguranca in ('nao', 'sim_passou', 'sim_voltou')),
  -- 5b, só para PERGUNTA_CORPO (P3-T05), e 5c, só para quem usa substância.
  corpo_reagiu text,
  passou_mal text
);
create index if not exists prumo_checkins_user_idx on prumo_checkins (user_id, criado_em desc);

-- Igual a familia_escala_vida (0042).
create table if not exists prumo_escala_vida (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- modulo1: primeira vez; modulo7: refazer e comparar; painel: "Escolher outra área" no check-in.
  origem text not null check (origem in ('modulo1', 'modulo7', 'painel')),
  -- { "SONO": 1..10, ..., "SENTIDO": 1..10 }. TRABALHO pode ser null ("Não se aplica agora").
  notas jsonb not null,
  criado_em timestamptz not null default now()
);
create index if not exists prumo_escala_vida_user_idx on prumo_escala_vida (user_id, criado_em desc);

-- Igual a familia_meta_semana (0042).
create table if not exists prumo_meta_semana (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  area text not null check (area in ('SONO', 'FAMILIA', 'AMIZADES', 'LAZER', 'TRABALHO', 'DINHEIRO', 'EMOCIONAL', 'SENTIDO')),
  -- Texto da pessoa (até 120 caracteres): nunca vai pra IA nem pro Mixpanel.
  texto text not null check (char_length(texto) between 1 and 120),
  -- Dias marcados, de seg a dom. Pelo menos um.
  dias text[] not null check (cardinality(dias) >= 1 and dias <@ array['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom']),
  momento text check (momento in ('manha', 'tarde', 'noite')),
  confianca int check (confianca between 0 and 10),
  obstaculo_plano text check (char_length(obstaculo_plano) <= 280),
  -- Segunda-feira da semana da meta.
  semana_inicio date not null,
  -- ativa até o check-in; depois concluida (Fiz), parcial (Fiz em parte) ou nao_deu.
  status text not null default 'ativa' check (status in ('ativa', 'concluida', 'parcial', 'nao_deu')),
  dias_feitos date[] not null default '{}',
  motivo_nao_deu text check (motivo_nao_deu in ('tempo', 'energia', 'aconteceu_algo', 'esqueci', 'grande_demais', 'outro')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists prumo_meta_semana_user_idx on prumo_meta_semana (user_id, criado_em desc);
-- Uma meta ativa por pessoa.
create unique index if not exists prumo_meta_semana_ativa_idx on prumo_meta_semana (user_id) where status = 'ativa';

-- Igual a familia_frase_reescrita (0044). No Prumo, as frases para dizer não (P3-T12). Uma linha por frase.
create table if not exists prumo_frases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- F1 a F10 quando a pessoa escolheu uma das frases prontas; vazio quando escreveu a própria.
  frase_antes_id text check (frase_antes_id in ('F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10')),
  frase_antes_texto text not null check (char_length(frase_antes_texto) between 1 and 280),
  frase_nova text not null check (char_length(frase_nova) between 1 and 280),
  -- Itens marcados na conferência (1 a 6). Nenhum é obrigatório.
  conferencia int[] not null default '{}' check (conferencia <@ array[1, 2, 3, 4, 5, 6]),
  criada_em timestamptz not null default now()
);
create index if not exists prumo_frases_user_idx on prumo_frases (user_id, criada_em desc);

-- Igual a familia_simulacoes (0040). A conversa do treino nunca é gravada: só cenário, turnos e o retorno.
create table if not exists prumo_simulacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cenario text not null,
  turnos int not null default 0,
  -- JSON do retorno. Nulo enquanto não termina.
  feedback jsonb,
  -- A conversa parou por termo de risco ou porque a IA saiu do personagem.
  parou_por_seguranca boolean not null default false,
  criado_em timestamptz not null default now(),
  concluido_em timestamptz
);
create index if not exists prumo_simulacoes_user_idx on prumo_simulacoes (user_id, criado_em desc);

-- Igual a familia_problemas (0059), mais pensamento e resposta (registro de pensamento, P3-T13). No registro de
-- pensamento, problema e escolhida ficam nulos.
create table if not exists prumo_problemas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  problema text,
  ideias jsonb not null default '[]',
  riscadas jsonb not null default '[]',
  escolhida text,
  risco text not null default '',
  plano_b text not null default '',
  quando timestamptz,
  -- Passo 8, respondido no check-in.
  avaliacao text,
  pensamento text check (char_length(pensamento) <= 200),
  resposta text check (char_length(resposta) <= 200),
  criado_em timestamptz not null default now()
);
create index if not exists prumo_problemas_user_idx on prumo_problemas (user_id, criado_em desc);

-- Igual a familia_lista_gosta (0044). Uma lista por pessoa; editar substitui.
create table if not exists prumo_lista_gosta (
  user_id uuid primary key references auth.users (id) on delete cascade,
  itens text[] not null check (cardinality(itens) between 1 and 2),
  -- Busca do diário que abriu as ideias (relaxar, se divertir...), quando havia dado.
  busca_relacionada text,
  atualizado_em timestamptz not null default now()
);

-- Igual a familia_rede (0047). Os nomes são só pra pessoa ver: nunca vão pra IA nem pro Mixpanel.
create table if not exists prumo_rede (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Até 2 nomes ou apelidos de quem pode estar com a pessoa.
  nomes text[] not null default '{}' check (cardinality(nomes) <= 2),
  -- "Contar que mandei": [{ "mensagem": número da mensagem pronta, ou null, "quando": iso }]. Nunca o texto.
  mensagens jsonb not null default '[]'::jsonb,
  -- "Contar que fui": [{ "grupo": id do grupo, "quando": iso }].
  grupos jsonb not null default '[]'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- Igual a familia_avisos (0056), com o tipo contato_humano (P3-T15). Cada aviso sai uma vez por canal.
create table if not exists prumo_avisos (
  user_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('acesso', 'modulo', 'contato_humano')),
  -- Ex.: 'modulo-3', 'semana-1'. Para o aviso do acesso, 'acesso'.
  referencia text not null,
  canal text not null check (canal in ('email', 'whatsapp')),
  enviado_em timestamptz not null default now(),
  primary key (user_id, tipo, referencia, canal)
);

-- Limite de pedidos de link de entrada por e-mail (P3-T03, POST /api/prumo/conta/link). Uma linha por pedido,
-- contada por e-mail e por IP. chave é o hash SHA-256 do e-mail normalizado ou do IP: nunca o e-mail em claro,
-- sem user_id. A rota apaga as linhas com mais de 1 hora.
create table if not exists prumo_limite_link (
  chave text not null,
  criado_em timestamptz not null default now()
);
create index if not exists prumo_limite_link_chave_idx on prumo_limite_link (chave, criado_em);

alter table prumo_perfis enable row level security;
alter table prumo_acessos enable row level security;
alter table prumo_progresso enable row level security;
alter table prumo_exercicios enable row level security;
alter table prumo_diario enable row level security;
alter table prumo_vontades enable row level security;
alter table prumo_plano_vontade enable row level security;
alter table prumo_plano_gatilho enable row level security;
alter table prumo_combinado enable row level security;
alter table prumo_escorregadas enable row level security;
alter table prumo_checkins enable row level security;
alter table prumo_escala_vida enable row level security;
alter table prumo_meta_semana enable row level security;
alter table prumo_frases enable row level security;
alter table prumo_simulacoes enable row level security;
alter table prumo_problemas enable row level security;
alter table prumo_lista_gosta enable row level security;
alter table prumo_rede enable row level security;
alter table prumo_avisos enable row level security;
alter table prumo_limite_link enable row level security;

revoke all on table prumo_perfis from anon, authenticated;
revoke all on table prumo_acessos from anon, authenticated;
revoke all on table prumo_progresso from anon, authenticated;
revoke all on table prumo_exercicios from anon, authenticated;
revoke all on table prumo_diario from anon, authenticated;
revoke all on table prumo_vontades from anon, authenticated;
revoke all on table prumo_plano_vontade from anon, authenticated;
revoke all on table prumo_plano_gatilho from anon, authenticated;
revoke all on table prumo_combinado from anon, authenticated;
revoke all on table prumo_escorregadas from anon, authenticated;
revoke all on table prumo_checkins from anon, authenticated;
revoke all on table prumo_escala_vida from anon, authenticated;
revoke all on table prumo_meta_semana from anon, authenticated;
revoke all on table prumo_frases from anon, authenticated;
revoke all on table prumo_simulacoes from anon, authenticated;
revoke all on table prumo_problemas from anon, authenticated;
revoke all on table prumo_lista_gosta from anon, authenticated;
revoke all on table prumo_rede from anon, authenticated;
revoke all on table prumo_avisos from anon, authenticated;
revoke all on table prumo_limite_link from anon, authenticated;
