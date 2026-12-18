# Prumo: desenho do programa para quem usa

Documento de referência do programa da Margem para a própria pessoa que usa álcool, outras drogas ou faz apostas. Escrito pelo Claude em 10/12/2026, a pedido do fundador. As filas para o Claude Code saem daqui (a primeira é `docs/prumo/P1-fila.md`).

## 1. O que é

Um programa de 8 semanas, no mesmo formato do Fôlego, para quem quer mudar a relação com o uso. A pessoa escolhe a meta (entender, usar com menos risco, diminuir, dar um tempo ou parar) e aprende, uma semana por vez, a entender o próprio padrão, atravessar a vontade, dizer não, lidar com os pensamentos que puxam para o uso, montar uma vida que valha mais do que o uso e retomar depois de uma escorregada.

Nome provisório: **Prumo**. Rota: `/prumo`. Título da aba: "Prumo · Margem". Como no Fôlego, o nome não denuncia o assunto na tela. Trocar o nome é trocar a constante `NOME_PRUMO` e a pasta da rota [PENDÊNCIA DO FUNDADOR]. Outras opções que combinam com Fôlego: Chão, Terra Firme, Perto (as três sobraram da escolha do Fôlego), Rumo.

## 2. Base clínica

| Fonte | O que o Prumo pega | Licença |
|---|---|---|
| CRA, abordagem de reforço comunitário (manual do NIDA, Budney e Higgins) | Esqueleto: análise funcional do uso, teste de um tempo sem usar (*sobriety sampling*), escala de satisfação com a vida e metas, treino de recusa, comunicação, resolução de problemas, atividades que competem com o uso | Domínio público |
| TCC para o uso (manual do NIDA, Kathleen Carroll) | Ferramentas: lidar com a fissura, pensamentos que puxam para o uso, decisões que parecem sem importância, plano para situações de risco | Domínio público |
| Entrevista motivacional | Tom e começo do programa: balança do que o uso dá e do que cobra, meta escolhida pela pessoa | Princípios, sem texto copiado |
| Snow Control, CANreduce, Alcohol e-Health da OMS | Formato digital: diagnóstico com devolutiva, diário de uso, um módulo por semana, meta de reduzir ou parar, profissional como camada a mais | Só estrutura (são proprietários) |

O CRAFT, base do Fôlego, nasceu do CRA. Por isso os dois programas usam as mesmas ferramentas vistas de lados diferentes, e o Prumo espelha o Fôlego (seção 4).

Evidência que entra na LP, conferida em 10/12/2026: no ensaio da OMS do Alcohol e-Health (Brasil, México, Índia e Belarus; Schaub et al., JMIR 2021), entre quem respondeu ao acompanhamento, 25,6% de quem fez o programa saiu do padrão de risco em 6 meses, contra 12,7% do grupo controle. A perda de participantes foi alta (cerca de 60%), e a LP diz isso.

## 3. As 8 semanas

| Módulo | Título | Base | Ferramenta da semana (fila P3) |
|---|---|---|---|
| 1 | O que o uso resolve, e o que ele cobra | Entrevista motivacional, escala de satisfação do CRA | Escala de 8 áreas da vida e meta pequena (a mesma do Fôlego); escolha da meta do programa; começo do diário de uso |
| 2 | Entender o seu padrão | Análise funcional do CRA | Mapa do uso a partir do diário: gatilhos, o que vem antes, o que ganha na hora, o que cobra depois |
| 3 | Quando a vontade aperta | TCC de Carroll (fissura) | Plano para a vontade forte, salvo e sempre à mão (versão completa do que o resultado entrega de graça) |
| 4 | Um tempo combinado com você | Teste de um tempo do CRA, redução de danos | Combinado de dias sem usar ou de limite por vez, com check nos dias (a mesma mecânica dos dias da meta do Fôlego) |
| 5 | Dizer não e pedir o que você precisa | Treino de recusa e comunicação do CRA | Treino de conversa (o simulador do Fôlego, com cenários de oferta e de conversa com alguém próximo) e frases salvas |
| 6 | Os pensamentos que puxam para o uso | TCC de Carroll, resolução de problemas do CRA | Registro de pensamento e os 8 passos para resolver um problema (a mesma ferramenta do Fôlego) |
| 7 | Uma vida que valha mais do que o uso | Aconselhamento social e de lazer do CRA | Lista do que te faz bem e rede de apoio (a mesma ferramenta de rede do Fôlego) |
| 8 | Manter o que mudou, e se escorregar | Prevenção de recaída (Marlatt, Carroll) | Plano de continuidade e quando buscar mais ajuda |

## 4. Espelho com o Fôlego

1. **Mesmo formato de produto.** Diagnóstico grátis, resultado, 8 semanas, check-in semanal, profissional como camada paga, mesma régua de preço (R$ 37 a R$ 147, sugerido R$ 97, com acompanhamento 20% mais barato) e os mesmos 14 dias para pedir o dinheiro de volta. Mesmas telas e componentes.
2. **Mesma base clínica.** Mesmas ferramentas, com o nome e o tom alinhados: análise funcional, comunicação, reforço do que vai bem, resolução de problemas, escala de 8 áreas, rede de apoio.
3. **Conexão entre os dois.** Mais para a frente, o convite para ajuda que o familiar faz no Fôlego pode apontar para o Prumo. Regra que vale desde já: **nenhum dado passa de um programa para o outro sem consentimento explícito**, e nenhum dos dois revela que o outro existe na vida da pessoa.

Onde não espelha: fissura, pensamentos que puxam para o uso e recaída (módulos 4, 6 e 8) não têm par no Fôlego.

## 5. O que é grátis para sempre

Diagnóstico, resultado com o mapa do uso, o plano para quando a vontade apertar, os cuidados para usar com menos risco e a página "Precisa de ajuda agora?" com os contatos de emergência.

## 6. Segurança

Três perguntas de segurança no diagnóstico, com regra no código e texto fixo, nunca IA:

- **Pensamento de se machucar** (últimas duas semanas): alerta no topo do resultado, com 188, 192 e psicólogo parceiro. Texto mais urgente para "quase todos os dias".
- **Abstinência** (o corpo reage sem o uso, ou quase nunca fica sem): com álcool ou remédios (calmantes, para dormir ou para dor), aviso de que parar de uma vez pode ser perigoso e que o primeiro passo é um médico, com os psiquiatras parceiros logo abaixo. O mesmo aviso aparece para quem bebe ou usa remédio todos os dias, mesmo sem relatar sintoma. Com outras substâncias, aviso mais leve.
- **Já passou mal** (desmaio, convulsão, dor no peito, apagão): sinais de emergência do 192 e cuidados de redução de danos.

Os avisos ficam antes de qualquer plano no resultado, porque o plano pode sugerir dar um tempo.

## 7. Dados e privacidade

Como ficou (fila P1b, T01, decisão do fundador de 14/12/2026). As respostas do diagnóstico ficam no aparelho (localStorage), e o resultado sai delas, montado no navegador. Ao fechar a última pergunta, uma cópia das respostas vai para `prumo_estatisticas`, sem nome, e-mail, telefone, IP, user agent, cookie, id de sessão nem hora. A data fica só com o mês. O id da linha é aleatório, não sai do banco e não tem como ser ligado a alguém. Duas pessoas com as mesmas respostas no mesmo mês geram linhas iguais. A autolesão fica fora dessa cópia até a revisão jurídica.

O contato é outra coisa. Em `/prumo/entrar`, nome, e-mail e WhatsApp vão para `prumo_contatos`, ligados à conta anônima ou social de quem deixou, e nenhuma resposta do diagnóstico vai junto. A rota do contato e a da estatística não se encontram, e a estatística é gravada em outro momento, sem vínculo com o contato. O Mixpanel recebe só eventos `prumo_`, sem nenhuma resposta nem dado derivado delas. No diagnóstico e no resultado o GTM não carrega.

Como a cópia é estatística, ela não tem como ser apagada por pessoa. Quem quer apagar usa "Apagar as respostas deste aparelho", que só limpa o aparelho. Pendência do fundador com o jurídico: a ordem em que as linhas entram no banco pode aproximar uma estatística de um contato, então as leituras são sempre por mês e por resposta, nunca pela ordem.

Diferença do Fôlego, de propósito: no Fôlego quem responde fala de outra pessoa, por apelido. No Prumo a pessoa fala do próprio uso, que é dado de saúde dela. Por isso a resposta vai sem nenhum dado que identifique, e o contato vai à parte. O login entra quando o programa abrir (fila P3), com consentimento próprio, revisado pelo jurídico.

O aviso de novas vagas usa um grupo do WhatsApp (decisão do fundador em 11/12/2026). No grupo, as pessoas veem o número umas das outras. A tela não avisa isso (decisão do fundador em 18/12/2026). A recomendação continua sendo trocar por um canal [PENDÊNCIA DO FUNDADOR].

## 8. Filas

| Fila | O que entrega | Estado |
|---|---|---|
| P1 | Validação com vagas encerradas: LP, diagnóstico, resultado, página de ajuda, grupo do WhatsApp, medição | Pronta em `docs/prumo/P1-fila.md` |
| P1c | Correções do que está no ar: textos de privacidade, sessão própria, apagar por programa, aviso do grupo | `docs/prumo/P2-P4-fila.md` |
| P2 | Texto completo dos 8 módulos em `content/prumo/modulos`, no formato dos módulos do Fôlego, para a revisão clínica | Próxima |
| P3 | Programa com login: painel, módulos semanais, diário, mapa do uso, combinado de dias, plano de fissura, treino de recusa, check-in | Depois do sinal da validação; fila em `docs/prumo/P2-P4-fila.md` |
| P4 | Abrir vagas: checkout no padrão do Fôlego | Depois da P3; fila em `docs/prumo/P2-P4-fila.md` |

## 9. Revisão

Os textos da P1 são finais, escritos pelo Claude (decisão do fundador em 10/12/2026). Durante a validação, o fundador ajusta com o Gemini o que quiser mudar de tom, e a revisão clínica dos psicólogos e psiquiatras da Margem acontece antes de abrir vagas. Os textos de segurança (seção 6) são nivel-1 na régua de `docs/revisao-conteudo.md`: qualquer mudança neles passa pela leitura do fundador.
