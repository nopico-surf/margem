# Revisão de conteúdo do Fôlego

Revisão clínica: o programa vai para os psicólogos e psiquiatras da Margem num Google Docs (decisão de nov/2026). Enquanto isso, a curadoria é interna e o nível decide o que acontece antes de o texto ir para produção (briefing N2, `docs/familia-briefings/folego-N0-a-N4.md`).

- **Nível 1:** bloqueado até o fundador ler em voz alta.
- **Nível 2:** sobe e é lido depois (conteúdo de módulo, ferramentas, blocos de voz, régua de realidade, textos de exercício).
- **Nível 3:** sobe sem leitura (rótulo de botão, título de card, confirmação, estado vazio, erro).

Quem escreve coloca na lista "a publicar". Quem lê move para "lido". Cada item leva data e nível. `[PENDÊNCIA DO FUNDADOR]` continua sendo bloqueio: é decisão, não revisão.

## A publicar

| Data | Nível | Texto | Onde está |
|---|---|---|---|
| 2026-12-22 | 1 | Prumo, resultado: GHB e poppers na Q-C. `AVISO_GHB`, `PARAR_GHB`, `CUIDADOS_GHB` (dose estreita, abstinência em horas, 192), `AVISO_POPPERS`, `CUIDADOS_POPPERS` (queda de pressão, sildenafila e tadalafila, metemoglobinemia, visão), "GHB" no `AVISO_MISTURA` e no texto de overdose da página de ajuda, e o bloco de poppers do módulo 1. Fontes: PsychonautWiki, TripSit e Ministério da Saúde, resumidas. Revisão do psiquiatra antes de publicar | `content/prumo/resultado-blocos.md`, `content/prumo/modulos/modulo-01.md`, `lib/prumo/ajuda.ts` |
| 2026-12-15 | 1 | Prumo, resultado (P1c-T07): parágrafo de K2, K9 e spice no `AVISO_NPS` (parar de uma vez, 192, opioide misturado em SP); rótulo de calmante citando barbitúricos, pregabalina, gabapentina e GHB; regra do aviso forte de abstinência (opioide sozinho não liga) | `content/prumo/resultado-blocos.md` (`AVISO_NPS`), `lib/prumo/diagnostico.ts` (`ROTULO_SUBSTANCIA`, `avisoAbstinencia`) |
| 2026-12-15 | 1 | Prumo, resultado (P1c-T07): `AVISO_TOLERANCIA` (título "Depois de um tempo sem usar" é proposta minha, a fila não trazia título), frase de pregabalina, gabapentina e GHB em `RD_REMEDIOS`, remédio psiquiátrico em `NICOTINA` e `RD_MACONHA` (a da maconha tem base fraca, relato de caso). Revisão do psiquiatra antes da P4 | `content/prumo/resultado-blocos.md` |
| 2026-12-15 | 1 | Prumo, resultado: espera de 15 minutos (fissura costuma passar em menos de uma hora), comestível até 4 horas, autoexclusão em gov.br/autoexclusaoapostas e 188 nas apostas | `content/prumo/resultado-blocos.md` (`NA_HORA_ESPERAR`, `RD_MACONHA`, `RD_APOSTAS`) |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 1: "Antes de escolher parar ou diminuir muito", o trecho de tolerância em "Se escorregar" (famílias opioide, calmante, remédio indefinido, NPS e outra) e o trecho de apostas com o 188 (3 blocos) | `content/prumo/modulos/modulo-01.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 3: "Se a vontade vier com vontade de se machucar" (188 e 192) (1 bloco) | `content/prumo/modulos/modulo-03.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 4: "Antes de escolher dias sem usar", os blocos por família com abstinência, tolerância e humor (álcool, calmantes, remédio indefinido, opioides, estimulantes, NPS) e "Quando o combinado terminar", com o 188 nas apostas (8 blocos) | `content/prumo/modulos/modulo-04.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 5: "No caso do álcool", "No caso dos calmantes", "No caso dos remédios", "No caso dos opioides" (mistura de depressores), "No caso de K2, K9, spice" (nitazeno) e "No caso das apostas" (autoexclusão) (6 blocos) | `content/prumo/modulos/modulo-05.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 6: "Responder ao pensamento" (188), "No caso dos opioides" (tolerância), "No caso da cocaína, do crack e de outros estimulantes" (humor depois de parar), "No caso das apostas" (dívida e 188) e "Onde buscar ajuda" (188) (5 blocos) | `content/prumo/modulos/modulo-06.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 7: "No caso das apostas" (dívida e 188) e "No caso do cigarro" (remédio do SUS) (2 blocos) | `content/prumo/modulos/modulo-07.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, módulo 8: "Quando buscar mais ajuda", e os blocos de família do álcool (mistura), calmantes (tolerância e abstinência), remédios, opioides (overdose), estimulantes (humor), empatógenos (calor), dissociativos (abstinência), inalantes, NPS e apostas (188) (11 blocos) | `content/prumo/modulos/modulo-08.md` |
| 2026-12-15 | 1 | Prumo, P2-T02, prompts do simulador: `feedback` e `personagem` (arquivos inteiros marcados nível 1) (2 arquivos) | `content/prumo/prompts/feedback.md`, `content/prumo/prompts/personagem.md` |
| 2026-11-24 | 1 | Página de segurança | `app/familia/seguranca/page.tsx` |
| 2026-11-24 | 1 | Plano de segurança | ainda não localizado no código (feito em 2026-11-30, ver a linha da T09 abaixo) |
| 2026-11-24 | 1 | Contatos de emergência do programa | `components/familia/ContatosEmergencia.tsx` |
| 2026-11-24 | 1 | `ALERTA_AUTOLESAO` | ainda não existe no código com esse nome |
| 2026-11-24 | 1 | `HISTORICO_AUTOLESAO` | ainda não existe no código com esse nome |
| 2026-11-24 | 1 | Pergunta de segurança do check-in | ainda não localizada no código |
| 2026-11-24 | 1 | `AVISO_ALCOOL_DIARIO` e `AVISO_ALCOOL_NAO_SEI` | ainda não existem no código com esses nomes |
| 2026-11-24 | 1 | Enunciado e perguntas do PHQ-4 | ainda não existem no código |
| 2026-11-24 | 1 | Qualquer texto novo sobre criança, internação, dívida com terceiro ou violência | briefings N9 e N10 |
| 2026-11-24 | 1 | Fichas 2, 4 e 6 da biblioteca do "agora" | briefing N8 |
| 2026-11-24 | 2 | Régua de realidade, 8 textos ("O que costuma acontecer nesta semana") | `content/familia/modulos/regua-realidade.md` |
| 2026-11-24 | 2 | Bloco de amostra da LP ("O que você vai aprender, na prática") | `app/familia/page.tsx` |
| 2026-11-24 | 2 | FAQ nova da LP | `app/familia/page.tsx` |
| 2026-11-24 | 2 | Trecho de apostas no módulo 7 (Jogadores Anônimos) | `content/familia/modulos/modulo-07.md` |
| 2026-11-30 | 1 | Textos de segurança do N13 (botões "Ver os contatos de emergência", exercício do módulo 1, FAQ da LP sobre segurança) | briefing N13 |
| 2026-11-30 | 2 | Demais textos do N13 (módulos 1, 3 a 8, resultado, cenários, prompt do retorno, FAQ, oferta e checkout) | briefing N13 |
| 2026-11-30 | 1 | Plano de segurança (T09): 5 passos, tela do plano salvo, números de emergência e links para ele nos 9 lugares | `lib/familia/plano-seguranca.ts`, `app/familia/seguranca/plano/` |
| 2026-11-30 | 1 | Tela do CVV e pergunta de segurança do check-in (T12) | `lib/familia/checkin.ts`, `app/familia/programa/checkin/` |
| 2026-11-30 | 1 | PHQ-4 do check-in (T12): abertura, enunciado e itens sem gênero marcado. É uma adaptação do texto validado: o psiquiatra precisa validar | `lib/familia/checkin.ts` |
| 2026-11-30 | 2 | Correções de texto da T01 (checkout, oferta, FAQ, módulos, cenários, prompt do retorno) | briefing N13, fila |
| 2026-11-30 | 2 | Cenários de treino da T03 e da T04 (`convite-para-ajuda`, `pedido-de-dinheiro`, `pedido-de-desculpa-pro-trabalho`) | `content/familia/cenarios/` |
| 2026-11-30 | 2 | Ferramentas do módulo 6 (T08): devolver, 8 passos e dinheiro | `lib/familia/devolver.ts`, `problema.ts`, `dinheiro.ts` |
| 2026-11-30 | 2 | Mensagens da T06 (e-mail e WhatsApp) e da T07 (e-mails da primeira sessão paga e telas de escolha) | `lib/familia/avisos.ts`, `app/api/familia/sessao/route.ts`, `components/familia/EscolherPsicologo.tsx` |
| 2026-11-30 | 2 | Telas da T10: configurações e privacidade, modo discreto e apagar a conta | `app/familia/programa/configuracoes/`, `app/familia/conta-apagada/` |
| 2026-12-07 | 1 | N15, T01: as 4 perguntas de segurança do diagnóstico e as opções (`agressao_fisica`, `medo_agressao`, `ameacas`, `pessoa_autolesao`). Aguardando leitura do fundador | `lib/familia/diagnostico.ts` |
| 2026-12-07 | 1 | N15, T01: primeira frase nova do `[SEGURANCA_PRIMEIRO]` ("Quando já houve agressão ou existe medo dela, ..."). Aguardando leitura do fundador | `content/familia/resultado-blocos.md` |
| 2026-12-07 | 1 | N15, T01: cartão "Um cuidado a mais" do painel (cautela sem `safety_mode`). Aguardando leitura do fundador | `app/familia/programa/PainelCliente.tsx` |
| 2026-12-07 | 1 | N15, T02: `[ALERTA_AUTOLESAO_PESSOA]` e os botões "Ligar para o 192", "Ligar para o 188" e "Ver psicólogo parceiro" (resultado, painel e devolutiva do check-in). Aguardando leitura do fundador | `content/familia/resultado-blocos.md`, `lib/familia/resultado.ts` (`TEXTOS_AUTOLESAO_PESSOA`) |
| 2026-12-07 | 1 | N15, T02: título "Um aviso importante" do cartão do painel. Aguardando leitura do fundador | `lib/familia/resultado.ts` (`TEXTOS_AUTOLESAO_PESSOA`), `app/familia/programa/PainelCliente.tsx` |
| 2026-12-07 | 1 | N15, T02: cartão discreto do painel para quem tem só o histórico ("Se {{apelido}} voltar a falar em se machucar, ..."). Aguardando leitura do fundador | `lib/familia/resultado.ts` (`TEXTOS_AUTOLESAO_PESSOA.painelHistorico`) |
| 2026-12-07 | 1 | N15, T03: tela "Em casa, nesta semana" do check-in e as 4 perguntas com as opções. Aguardando leitura do fundador | `lib/familia/checkin.ts` (`PERGUNTAS_CASA`), `app/familia/programa/checkin/CheckinCliente.tsx` |
| 2026-12-07 | 1 | N15, T03: cartão "A sua segurança vem primeiro" da devolutiva do check-in, com os botões. Aguardando leitura do fundador | `lib/familia/checkin.ts` (`casaSeguranca*`), `app/familia/programa/checkin/CheckinCliente.tsx` |
| 2026-12-07 | 1 | `[PENDÊNCIA DO FUNDADOR]` N15, T01, item 8: desbloquear os módulos em `safety_mode` só por um profissional parceiro. Esse fluxo não existe, e hoje nada desliga o `safety_mode` (nem o check-in, nem refazer o diagnóstico): os módulos 3, 4, 5, 6 e 8 e os treinos ficam fechados para sempre | `lib/familia/acesso-modulo.ts`, `app/api/familia/diagnostico/route.ts`, `app/api/familia/checkin/route.ts` |
| 2026-12-10 | 1 | Prumo, P1: as 3 perguntas de segurança do diagnóstico (`abstinencia`, `passou_mal`, `autolesao`) | `lib/prumo/diagnostico.ts` |
| 2026-12-10 | 1 | Prumo, P1: alertas e avisos do resultado (`ALERTA_AUTOLESAO_*`, `AVISO_*`) | `content/prumo/resultado-blocos.md` |
| 2026-12-10 | 1 | Prumo, P1: página Precisa de ajuda agora e contatos | `app/prumo/ajuda-agora/page.tsx`, `lib/prumo/ajuda.ts` |
| 2026-12-10 | 1 | Prumo, P1: redução de danos por substância (`RD_*`) | `content/prumo/resultado-blocos.md` |
| 2026-12-10 | 2 | Prumo, P1: demais blocos do resultado, LP e FAQ | `content/prumo/resultado-blocos.md`, `components/prumo/LpPrumo.tsx` |
| 2026-12-14 | 1 | Prumo, P1b: `AVISO_OPIOIDE`, `AVISO_TRAMADOL`, `AVISO_JA_TEVE`, `PARAR_OPIOIDE` e `AVISO_REMEDIO_INDEFINIDO` | docs/prumo/P1b-fila.md, seção "Os textos" |
| 2026-12-14 | 1 | Prumo, P1b: `AVISO_MISTURA`, `AVISO_SEROTONINA`, `AVISO_INALANTE`, `AVISO_ESTIMULANTE`, `AVISO_METANFETAMINA`, `AVISO_MDMA`, `AVISO_CETAMINA`, `AVISO_OXIDO_NITROSO`, `AVISO_PSICODELICO` e `AVISO_NPS` | docs/prumo/P1b-fila.md, seção "Os textos" |
| 2026-12-14 | 1 | Prumo, P1b: frase nova de privacidade da tela de resultado (T01, item 4) | docs/prumo/P1b-fila.md, T01 |
| 2026-12-14 | 1 | Prumo, P1b: os dois blocos novos da página "Precisa de ajuda agora?" (overdose de opioide e mistura; estimulante, MDMA e inalante) | `app/prumo/ajuda-agora/page.tsx`, docs/prumo/P1b-fila.md, T08 |
| 2026-12-14 | 2 | Prumo, P1b: `NICOTINA`, `AVISO_OUTRA`, `PARAR_METANFETAMINA`, `PARAR_CETAMINA` e todos os `CUIDADOS_*` (opioide, estimulante, metanfetamina, MDMA, psicodélico, cetamina, óxido nitroso, inalante e NPS) | docs/prumo/P1b-fila.md, seção "Os textos" |
| 2026-12-21 | 1 | Prumo, P3-T04, painel: cartão de alerta "Se estiver difícil agora" (autolesão) e demais textos de alerta | `lib/prumo/painel.ts` (`TEXTOS_PAINEL_PRUMO`) |
| 2026-12-21 | 1 | Prumo, P3-T06, diário: resposta "Usei e passei mal" e o cartão de alerta com o 192, antes de qualquer outra pergunta | `lib/prumo/diario.ts` (`TEXTOS_DIARIO_PRUMO`) |
| 2026-12-21 | 1 | Prumo, P3-T09, combinado de dias: tipos, avisos por família antes de salvar e textos da tela | `lib/prumo/combinado.ts` (`TEXTOS_AVISOS_COMBINADO`, `TEXTOS_COMBINADO_PRUMO`) |
| 2026-12-21 | 1 | Prumo, P3-T11, "Se escorregar": textos das três respostas (bem, passou mal, autolesão), avisos por família e o combinado depois | `lib/prumo/escorregar.ts` (`TEXTOS_ESCORREGAR_PRUMO`) |
| 2026-12-21 | 1 | Prumo, P3-T12, termos de risco do Prumo (treino e simulador) | `lib/prumo/risco.ts` (`TERMOS_RISCO_PRUMO`) |
| 2026-12-21 | 1 | Prumo, P3-T14, devolutivas do check-in: frases por sinal (autolesão, corpo, passou mal, PHQ, acima do combinado, vontade, feito) | `lib/prumo/checkin.ts` (`TEXTOS_CHECKIN_PRUMO`, `FRASES_CHECKIN_PRUMO`) |
| 2026-12-21 | 1 | Prumo, aviso da sessão com psicólogo parceiro | `lib/prumo/sessao.ts` (`TEXTOS_SESSAO_PRUMO`) |

## Para a revisão clínica (psicólogos e psiquiatras da Margem)

Dois pontos para levar junto com o Google Docs:

- **Amor-Exigente na lista de grupos** (módulo 7 e `lib/familia/rede.ts`): a abordagem dele é mais dura que a do programa.
- **"O atendimento é sigiloso"** (módulo 5): o sigilo tem limites quando quem usa é menor de idade.

## Publicado e não lido

Os módulos 1 a 8, os cenários e os prompts do simulador já estavam em produção quando o gate caiu. Entram aqui como nível 2.

| Data | Nível | Texto |
|---|---|---|
| 2026-11-24 | 2 | `content/familia/modulos/modulo-01.md` a `modulo-08.md` |
| 2026-11-24 | 2 | `content/familia/cenarios/*.md` |
| 2026-11-24 | 2 | `content/familia/prompts/*.md` |

## Lido

Nenhum item ainda.
