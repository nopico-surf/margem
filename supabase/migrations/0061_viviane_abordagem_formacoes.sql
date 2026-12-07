-- Viviane de Melo Ciza: abordagem e formações conforme o currículo que ela enviou.
update profissionais_cadastrados
set
  abordagem = 'Terapia Cognitivo-Comportamental.',
  formacoes = '[
    {"curso":"Psicologia","nivel":"Graduação","conclusao":null,"instituicao":"UNICESUMAR"},
    {"curso":"Farmácia","nivel":"Graduação","conclusao":null,"instituicao":"Universidade Campos de Andrade"},
    {"curso":"Ciências Biológicas","nivel":"Licenciatura","conclusao":null,"instituicao":"UNIASSELVI"},
    {"curso":"Saúde Mental e Psicopatologia","nivel":"Pós-graduação","conclusao":null,"instituicao":null},
    {"curso":"Terapia Cognitivo-Comportamental","nivel":"Pós-graduação","conclusao":null,"instituicao":null},
    {"curso":"Neuropsicologia e Intervenção Cognitiva","nivel":"Pós-graduação","conclusao":null,"instituicao":null},
    {"curso":"Intervenção ABA para Autismo e Deficiência Intelectual","nivel":"Pós-graduação em curso","conclusao":null,"instituicao":null},
    {"curso":"Terapia do Esquema","nivel":null,"conclusao":null,"instituicao":null},
    {"curso":"Avaliação em Pessoas com Suspeita de TEA","nivel":null,"conclusao":null,"instituicao":null},
    {"curso":"Psiquiatria, Psicofarmacologia e Psicopatologia","nivel":null,"conclusao":null,"instituicao":null},
    {"curso":"Técnico em Análise do Comportamento Aplicada (ABAT)","nivel":"Curso técnico","conclusao":null,"instituicao":"ABA Liberta"}
  ]'::jsonb
where id = 'b808ed3f-1c28-4df1-a37b-a697ecd1f1f6'; -- Viviane de Melo Ciza
