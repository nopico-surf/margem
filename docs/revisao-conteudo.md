# Revisão de conteúdo do Fôlego

Revisão clínica: o programa vai para os psicólogos e psiquiatras da Margem num Google Docs (decisão de nov/2026). Enquanto isso, a curadoria é interna e o nível decide o que acontece antes de o texto ir para produção (briefing N2, `docs/familia-briefings/folego-N0-a-N4.md`).

- **Nível 1:** bloqueado até o fundador ler em voz alta.
- **Nível 2:** sobe e é lido depois (conteúdo de módulo, ferramentas, blocos de voz, régua de realidade, textos de exercício).
- **Nível 3:** sobe sem leitura (rótulo de botão, título de card, confirmação, estado vazio, erro).

Quem escreve coloca na lista "a publicar". Quem lê move para "lido". Cada item leva data e nível. `[PENDÊNCIA DO FUNDADOR]` continua sendo bloqueio: é decisão, não revisão.

## A publicar

| Data | Nível | Texto | Onde está |
|---|---|---|---|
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
