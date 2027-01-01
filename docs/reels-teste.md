# Reels de teste (Trial Reels)

Registro do que a automação posta como Trial Reel no Instagram `@somos_margem_` (Metricool, brand 8305621). Serve pra não repetir muito o mesmo tema e pra comparar a variante com o original.

## Regras

- 3 reels diferentes por dia, às 12h, 13h e 14h (America/Sao_Paulo), tipo `TRIAL_REEL`.
- Rotina semanal (desde 28/12/2026): roda toda segunda às 15h e deixa agendados todos os dias até a terça da semana seguinte (segunda 28/12 cobre até terça 5/1; segunda 4/1 cobre 6/1 a 12/1). Antes era diária.
- Escolha só entre o top 15 por alcance (IGRE11) dos últimos 45 dias (antes era top 10).
- Fora: tema ligado a data (eleição, dia comemorativo, retrospectiva semanal) e convite pro grupo do Fôlego.
- Não repetir tema que já teve 2 posts ou mais nos últimos 30 dias, nem tema postado nos últimos 7 dias.
- Variante: ou borda ou figurinha, nunca as duas no mesmo vídeo. Vale o vídeo todo. Gerada por `margem-reels/scripts/variante-teste.cjs`.
- Borda (regra de 16/12, medida nas referências do Instagram): o vídeo é REDUZIDO a 80% (864x1536) e fica centralizado numa moldura grossa (108 px nas laterais, 192 px em cima e embaixo), cantos RETOS, SEM linha fina. A moldura tem a cor da paleta da Margem (`docs/spec-visual.md`) com manchas suaves em outros tons de verde da Margem, que variam de vídeo para vídeo. Cor diferente da última vez.
- Figurinha (regra de 16/12, medida na referência do Instagram): simula o adesivo "Responder comentário": cartão branco (~54% da largura) no lado esquerdo, a ~60% da altura, avatar cinza no canto superior esquerdo, pergunta em minúsculas, preta e semibold, quebrando em até 3 linhas (a pergunta precisa ser longa, uns 70 a 80 caracteres, tirada do roteiro), e embaixo, em cinza pequeno, "Respondendo a usuario" (sem @, nome genérico sorteado entre 5). Qualquer figurinha, de qualquer dia, sai nesse modelo.
- Hospedagem: o Metricool só baixa por URL pública, e o conector do Drive não sobe arquivo acima de uns 7 MB nem compartilha arquivo vindo do Drive do computador. Por isso o vídeo sobe no bucket `reels-teste-temp` do Supabase (`margem-reels/scripts/supabase-temp.cjs up`), o Metricool copia pro servidor dele ao agendar e o arquivo é apagado do Supabase logo depois (`rm`). Os arquivos do Drive de teste já foram apagados.
- O plano do dia é gravado aqui antes de agendar. Sem objeção até as 12h, vai direto.

## Já postado (Metricool, 15/11 a 15/12)

Alcance | salvamentos | compartilhamentos do melhor post do tema.

| Tema | Posts no período | Melhor post |
|---|---|---|
| Rabisco: cocaína + cetamina (CK) | 1 (mais 1 sem alcance) | 5.492 \| 77 \| 317 |
| Rabisco: cocaína + álcool | 1, em 14/12 | 3.254 \| 30 \| 110 |
| MDMA, a droga do amor (Dora) | 6 ou mais, entre 3/12 e 10/12 | 2.796 \| 45 \| 134 |
| Ayahuasca (Dora) | 3, em 23/11 | 2.521 \| 27 \| 47 |
| Cocaína, cérebro leva meses (Dora) | 3, em 24/11 | 2.057 \| 44 \| 58 |
| K9 (Dora) | 1, em 18/11 | 2.193 \| 29 \| 51 |
| Tina (Dora) | 5, entre 23/11 e 10/12 | 1.118 \| 10 \| 13 |
| Cogumelo, não desliga o cérebro | 1, em 10/12 | 1.064 \| 13 \| 16 |
| Maconha faz rir | 1, em 6/12 | 1.150 \| 5 \| 5 |
| Resumo da semana (cita 24/11) | 1 | fora: ligado a data |

Limite: a lista cobre os posts com mais alcance. Posts sem tema identificado não entraram na conta.

## 16/12/2026 (primeiro dia, a confirmar)

Ninguém objetou ainda. Os horários de hoje já passaram.

| Horário | Tema | Por que | Original | Variante |
|---|---|---|---|---|
| 12h | Rabisco: cocaína + cetamina | maior número de compartilhamentos da conta, 1 post | `rabisco-01-a-sem-checklist-sem-caps.mp4` | borda `brand-primary-700` / `brand-secondary-300` |
| 13h | K9 (Dora) | 1 post há quase um mês, 51 compartilhamentos | `k9-v2.mp4` | figurinha "K9 é só uma maconha mais forte?" |
| 14h | Cogumelo, não desliga o cérebro | 1 post, tema distinto dos outros dois | `cogumelo-v1-r3.mp4` | borda `brand-primary-500` / `neutral-0` |

Variantes em `margem-reels/out/teste/2026-12-16/`, já reencodadas. Não confirmei qual versão de K9 e de cogumelo foi a publicada, então usei a mais leve.

Legenda: a do post original, na ordem da skill `legenda-margem`.

## Mapa tema → arquivo

Pasta `C:\Users\vitor\margem-reels\out`. A rotina acrescenta uma linha quando confirma um arquivo novo. Só valem versões finais, nunca `-bruto`, `-antes-` ou `preview`.

| Tema | Arquivo |
|---|---|
| Rabisco: cocaína + cetamina | `rabisco-01-a-sem-checklist-sem-caps.mp4` |
| K9 (Dora) | `k9-v2.mp4` |
| Cogumelo, não desliga o cérebro | `cogumelo-v1-r3.mp4` |
| Maconha faz rir (Dora) | `maconha-a2.mp4` |
| Ayahuasca (Dora) | `ayahuasca-90-a.mp4` |
| Cocaína, cérebro leva meses (Dora) | `cocaina-cerebro.mp4` |
| K9 (Dora), versão de 18/11 | `k9-final.mp4` |
| Ansiedade (Dora) | `ansiedade.mp4` |
| Prensado não é flor prensada (Substância 3D) | `substancia-3d-v1a.mp4` |

## Registro diário

### 2026-12-16 (agendado em 15/12 às 20h26)
- 12h: Rabisco cocaína + cetamina, `rabisco-01-a-sem-checklist-sem-caps.mp4`, borda `brand-primary-700` / `brand-secondary-300`, post 470336418
- 13h: K9 (Dora), `k9-v2.mp4`, figurinha "K9 é só uma maconha mais forte?", post 470336459
- 14h: Cogumelo não desliga o cérebro, `cogumelo-v1-r3.mp4`, borda `brand-primary-500` / `neutral-0`, post 470336512
- Resultado (7 dias): a preencher em 23/12

### 2026-12-17 (plano gravado em 16/12)
- 12h: pulado, já existe um rascunho "Cogumelo" (post 471567236, draft) nesse horário.
- 13h: Maconha faz rir, `maconha-a2.mp4` (confirmei só 1080x1920 com áudio; não sei qual versão foi publicada, usei a mais leve), figurinha "Por que a maconha faz rir?", motivo: 1 post em 6/12 (1.150 alcance, 5 salvamentos, 5 compartilhamentos), único tema com arquivo e legenda original que passa nas regras. Legenda do post de 6/12 22:56.
- 14h: nenhum. Sobraram só temas fora das regras: cogumelo, MDMA, tina, K9, cetamina, cocaína + álcool e ansiedade (postados nos últimos 7 dias); ayahuasca, cocaína no cérebro e psicoterapia (2 ou mais posts nos últimos 30 dias); poppers (3 posts já agendados pra 17/12 às 18h, 19h e 20h). Sem tema com legenda original e arquivo final confirmado, não agendei por completar.
- Agendado em 16/12 às 15h07: 13h post 471598271 (mídia copiada pelo Metricool, arquivo apagado do Supabase). Variante em `margem-reels/out/teste/2026-12-17/13h-maconha-figurinha.mp4`.
- REPLANEJADO em 16/12 às 16h: a Margem deixou o Metricool e passou a agendar pelo Flux (projeto 41108). Dono pediu os 3 horários, então relaxei a regra de repetição só neste dia. Posts no Flux, convertidos em Reel de Teste (feed desmarcado, teste marcado) pelo navegador:
  - 12h: Ansiedade (Dora), `ansiedade.mp4`, borda `#067550` / `#cdff66`, post 1912298 (grupo 910141). Já tinha 1 post em 11/12.
  - 13h: Maconha faz rir, figurinha "Por que a maconha faz rir?" no modelo comentário do Instagram (vídeo `13h-maconha-figurinha2.mp4`, mídia trocada às 16h27), post 1912301 (grupo 910143). O post 471598271 do Metricool precisa ser apagado pra não duplicar.
  - 14h: Psicoterapia (Dora), `psicoterapia-A.mp4`, borda `#242925` / `#7ce5b0`, post 1912303 (grupo 910145). Teve 4 posts em 19/11.
  - Variantes em `margem-reels/out/teste/2026-12-17/`.
- Resultado (7 dias): a preencher em 24/12

### 2026-12-17 (extra, 11h, a pedido do dono)
- 11h: Prensado não é flor prensada (Substância 3D), V1A (gancho "Prensado não é flor prensada") com cor nova (fundo #012A1C, chão #055C40, anel e bloco da capa #AFFF46), `margem-reels/out/teste/2026-12-17/11h-prensado-cor-v1a.mp4`, sem borda nem figurinha, post Flux 1917433 (grupo 912735), mídia 4235464. Legenda do post de 16/12 (1914700). ERRO: saiu às 11h como reel normal, no feed, porque o Reel de Teste não foi ligado antes da hora (navegador sem login). Não conta como teste.
- 15h: refeito com outra cor (fundo #055C40, chão #03422C, anel e bloco da capa #FFFFFF), `margem-reels/out/teste/2026-12-17/15h-prensado-cor2-v1a.mp4`, post Flux 1919798 (grupo 913953), mídia 4240077. Feed desmarcado e Reel de Teste ligado pelo Chrome, conferido depois de recarregar o editor.
- Resultado (7 dias): a preencher em 24/12 (só o das 15h é teste)

### 2026-12-16 (extra, fora das 12h, 13h e 14h, a pedido do dono)
- 21h: Prensado vs flor (Substância 3D), V2B com cor nova (fundo #171B18, chão #055C40, anel e bloco da capa #AFFF46), `margem-reels/out/substancia-3d-v2b-cor.mp4`, sem borda nem figurinha, post Flux 1914700 (grupo 911510). Feed desmarcado e Reel de Teste ligado pelo navegador. A V2B original saiu às 19h (post 1912138).
- Resultado (7 dias): a preencher em 23/12

### 2026-12-18 (plano gravado em 17/12 às 15h10, REFEITO às 18h a pedido do dono: só reels de maior resultado, repetição liberada)
- 12h: Rabisco cocaína + cetamina, `rabisco-01-a-sem-checklist-sem-caps.mp4`, figurinha "O que é CK, cocaína com cetamina?", motivo: melhor post da conta (6.035 alcance, 83 salvamentos, 334 compartilhamentos). Legenda do post de 10/12 15:10. Post 1922620 (grupo 915363, mídia 4250096): AGENDADO para 12h, feed desligado e Reel de Teste ligado, conferido reabrindo o editor.
- 13h: Rabisco cocaína + álcool, `rabisco-02-a.mp4`, borda `#055c40` / `#e2ff97`, motivo: 3.776 alcance, 35 salvamentos, 119 compartilhamentos (14/12) e 7.022 de alcance em 15/12. Legenda do post de 15/12. Post 1922621 (grupo 915364, mídia 4250100): AGENDADO para 13h, feed desligado e Reel de Teste ligado, conferido reabrindo o editor (17/12 às 18h20).
- 14h: MDMA, a droga do amor (Dora), `mdma.mp4`, figurinha "Por que o MDMA é a droga do amor?", motivo: 2.908 alcance, 47 salvamentos, 137 compartilhamentos (3/12). Legenda do post de 6/12 22:27. Post 1922622 (grupo 915365, mídia 4250104): AGENDADO para 14h, feed desligado e Reel de Teste ligado, conferido reabrindo o editor (17/12 às 18h20).
- Os rascunhos de LSD, Família e Mochila foram substituídos (mídia e legenda trocadas nos mesmos posts). Os 3 arquivos antigos continuam na pasta das variantes.
- Variantes em `margem-reels/out/teste/2026-12-18/`.
- Ordem certa para os pendentes: agendar primeiro (flux_update_post com schedule_at) e converter no editor depois, porque agendar zera feed e teste. O campo de texto do editor mostra a legenda ANTIGA do rascunho: redigitar a legenda certa antes de clicar em Continuar. O agendamento dos dois últimos foi barrado uma vez pelo classificador de permissão e feito depois que o dono mandou seguir.
- Resultado (7 dias), alcance | salvamentos | compartilhamentos, preenchido em 28/12: 12h CK (figurinha) 1.433 | 8 | 9; 13h cocaína + álcool (borda) 1.150 | 0 | 1; 14h MDMA (figurinha) 1.152 | 7 | 10.

### 2026-12-19 (plano gravado em 18/12, rotina diária; top 10 por alcance dos últimos 45 dias)
- Top 10 (IGRE11): 7.519 (cocaína + álcool, 15/12), 6.151 (CK, 10/12), 4.655 (4/11, legenda só "Segue", sem tema), 3.887 (cocaína + álcool, 14/12), 3.076 (poppers, 17/12), 2.950 (MDMA, 3/12), 2.549 (ayahuasca, 23/11), 2.222 (K9, 18/11), 2.187 (maconha faz rir, 2/12), 2.130 (cocaína no cérebro, 24/11).
- Rodízio: CK, cocaína + álcool e MDMA saíram em 18/12; K9 foi testado em 16/12 e maconha em 17/12; ayahuasca e cocaína no cérebro nunca entraram em teste. Por isso: ayahuasca, cocaína no cérebro e K9 (3 temas diferentes).
- 12h: Ayahuasca (Dora), `ayahuasca-90-a.mp4`, figurinha "A ayahuasca é considerada droga?", motivo: 2.549 alcance, 29 salvamentos, 47 compartilhamentos (23/11), nunca testada. Legenda do post de 23/11 15:07.
- 13h: Cocaína, cérebro leva meses (Dora), `cocaina-cerebro.mp4`, borda `#242925` / `#7ce5b0`, motivo: 2.130 alcance, 45 salvamentos, 69 compartilhamentos (24/11), nunca testada. Legenda do post de 24/11 13:20.
- 14h: K9 (Dora), `k9-final.mp4` (versão de 18/11, 138 s), borda `#1fb87c` / `#ffffff`, motivo: 2.222 alcance, 29 salvamentos, 51 compartilhamentos (18/11); último teste em 16/12 foi figurinha, agora borda. Legenda do post de 18/11 15:00.
- Variantes em `margem-reels/out/teste/2026-12-19/`.
- Posts Flux, AGENDADOS (18/12 às ~15h12), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar (agendar zerou as opções e foram religadas): 12h post 1934186 (grupo 921046, mídia 4264566); 13h post 1934187 (grupo 921047, mídia 4264568); 14h post 1934188 (grupo 921048, mídia 4264584). Nenhum rascunho pendente.
- Resultado (7 dias), alcance | salvamentos | compartilhamentos, preenchido em 28/12: 12h ayahuasca (figurinha) 1.202 | 10 | 12; 13h cocaína no cérebro (borda) 1.316 | 15 | 5; 14h K9 (borda) 1.031 | 4 | 3.

### 2026-12-20 (plano gravado em 18/12, execução com data alvo; top 10 por alcance dos últimos 45 dias)
- Top 10 (IGRE11): 7.519 (cocaína + álcool, 15/12), 6.151 (CK, 10/12), 3.887 (cocaína + álcool, 14/12), 3.076 (Prensado não é flor prensada, 17/12 18h), 2.950 (MDMA, 3/12), 2.549 (ayahuasca, 23/11), 2.222 (K9, 18/11), 2.187 (maconha faz rir, 2/12), 2.130 (cocaína no cérebro, 24/11), 1.902 (ansiedade, 25/11). Obs: o item "poppers 3.076" do plano de 19/12 era na verdade o Prensado; poppers (1.150) está fora do top 10.
- Rodízio: CK, cocaína + álcool e MDMA testados em 18/12; ayahuasca, cocaína no cérebro e K9 em 19/12. Os testados há mais tempo: ansiedade (17/12, borda), maconha (17/12, figurinha) e Prensado (17/12 15h, só cor). Por isso esses 3 (temas diferentes).
- 12h: Ansiedade (Dora), `ansiedade.mp4` (não confirmei qual versão foi a publicada, usei a principal), figurinha "Ansiedade dá sintoma no corpo?", motivo: 1.902 alcance, 24 salvamentos, 16 compartilhamentos (25/11); último teste foi borda. Legenda do post de 25/11 15:53.
- 13h: Maconha faz rir, `maconha-a2.mp4`, borda `#055c40` / `#e2ff97`, motivo: 2.187 alcance, 26 salvamentos, 26 compartilhamentos (2/12); último teste foi figurinha. Legenda do post de 2/12 18:18.
- 14h: Prensado não é flor prensada (Substância 3D), `substancia-3d-v1a.mp4` (versão original V1A, 89 s; não confirmei se o post de 17/12 18h usou a cor nova), figurinha "Prensado é só flor amassada?", motivo: 3.076 alcance, 29 salvamentos, 92 compartilhamentos (17/12 18h). Legenda do post de 17/12 18h.
- Variantes em `margem-reels/out/teste/2026-12-20/`.
- Posts Flux, AGENDADOS (18/12 às ~15h25), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar (agendar zerou as opções e foram religadas): 12h post 1934448 (grupo 921167, mídia 4265054); 13h post 1934449 (grupo 921168, mídia 4265064); 14h post 1934450 (grupo 921169, mídia 4265070). Nenhum rascunho pendente.
- Resultado (7 dias), alcance | salvamentos | compartilhamentos, preenchido em 28/12: 12h ansiedade (figurinha) 537 | 7 | 5; 13h maconha (borda) 1.090 | 8 | 6; 14h Prensado (figurinha) 1.503 | 4 | 10.

### 2026-12-21 (segunda; plano gravado em 18/12, execução com data alvo; top 10 por alcance dos últimos 45 dias)
- Top 10 (IGRE11): 7.519 (cocaína + álcool, 15/12), 6.151 (CK, 10/12), 3.887 (cocaína + álcool, 14/12), 3.076 (Prensado, 17/12), 2.950 (MDMA, 3/12), 2.549 (ayahuasca, 23/11), 2.222 (K9, 18/11), 2.187 (maconha, 2/12), 2.130 (cocaína no cérebro, 24/11), 1.902 (ansiedade, 25/11).
- Rodízio: os testados há mais tempo são CK, cocaína + álcool e MDMA (18/12). Os outros 6 já rodaram em 19 e 20/12. Por isso esses 3 (temas diferentes), com variante trocada em relação a 18/12.
- 12h: Rabisco cocaína + cetamina, `rabisco-01-a-sem-checklist-sem-caps.mp4`, borda `#067550` / `#cdff66` (último teste foi figurinha), motivo: 6.151 alcance, 83 salvamentos, 335 compartilhamentos (10/12). Legenda do post 1922620 (10/12 15:10).
- 13h: Rabisco cocaína + álcool, `rabisco-02-a.mp4`, figurinha "Cocaína com álcool é mais perigoso?" (último teste foi borda), motivo: 7.519 alcance, 31 salvamentos, 78 compartilhamentos (15/12). Legenda do post 1922621.
- 14h: MDMA (Dora), `mdma.mp4`, borda `#242925` / `#7ce5b0` (último teste foi figurinha), motivo: 2.950 alcance, 47 salvamentos, 137 compartilhamentos (3/12). Legenda do post 1922622.
- Variantes em `margem-reels/out/teste/2026-12-21/`.
- Posts Flux, AGENDADOS (18/12 às ~15h40), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar: 12h post 1934675 (grupo 921290, mídia 4265367); 13h post 1934676 (grupo 921291, mídia 4265373); 14h post 1934681 (grupo 921293, mídia 4265377). Nenhum rascunho pendente.
- Resultado (7 dias), alcance | salvamentos | compartilhamentos, preenchido em 28/12: 12h CK (borda) 1.185 | 5 | 5; 13h cocaína + álcool (figurinha) 1.177 | 2 | 12; 14h MDMA (borda) 1.408 | 7 | 5.

### 2026-12-22 (terça; plano gravado em 21/12, execução diária; top 10 por alcance dos últimos 45 dias, consulta de 21/12)
- Top 10 (IGRE11, consulta de 21/12): 8.978 (15/12 16h55), 8.259 (Prensado, 17/12 18h), 6.352 (CK, 10/12), 4.196 (cocaína + álcool, 14/12), 3.028 (MDMA, 3/12), 2.570 (ayahuasca, 23/11), 2.237 (K9, 18/11), 2.210 (maconha, 2/12), 2.187 (cocaína no cérebro, 24/11), 1.933 (ansiedade, 25/11). Os números de alcance desta consulta são mais altos que os gravados nos dias anteriores; usei os desta consulta.
- Rodízio: ayahuasca, cocaína no cérebro e K9 têm o último teste mais antigo do top 10 (19/12). Ansiedade, maconha e Prensado foram testados em 20/12; CK, cocaína + álcool e MDMA em 18/12 e 21/12. Por isso esses 3 (temas diferentes), com variante trocada em relação ao último teste de cada um.
- 12h: Ayahuasca (Dora), `ayahuasca-90-a.mp4`, borda `#1fb87c` / `#ffffff` (último teste foi figurinha, em 19/12), motivo: 2.570 alcance, 30 salvamentos, 47 compartilhamentos (23/11). Legenda do post de 23/11 15:07.
- 13h: Cocaína, cérebro leva meses (Dora), `cocaina-cerebro.mp4`, figurinha "Quanto tempo o cérebro leva?" (último teste foi borda, em 19/12), motivo: 2.187 alcance, 47 salvamentos, 69 compartilhamentos (24/11). Legenda do post de 24/11 13:20.
- 14h: K9 (Dora), `k9-final.mp4` (versão de 18/11), figurinha "Por que a K9 engana tanto?" (último teste foi borda, em 19/12; a figurinha de 16/12 tinha outra pergunta), motivo: 2.237 alcance, 29 salvamentos, 51 compartilhamentos (18/11). Legenda do post de 18/11 15:00.
- Variantes em `margem-reels/out/teste/2026-12-22/`.
- Posts Flux, AGENDADOS (21/12 às ~15h15), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar (agendar zerou as opções e foram religadas): 12h post 1954187 (grupo 930346, mídia 4293271); 13h post 1954189 (grupo 930348, mídia 4293272); 14h post 1954191 (grupo 930349, mídia 4293290). Nenhum rascunho pendente.
- Resultado (7 dias): a preencher em 29/12

### 2026-12-23 (quarta; plano gravado em 22/12, execução diária; top 10 por alcance dos últimos 45 dias, consulta de 22/12)
- Top 10 (IGRE11, consulta de 22/12): 9.232 (cocaína + álcool, 15/12 16h55), 8.548 (Prensado, 17/12 18h), 6.442 (CK, 10/12), 4.235 (cocaína + álcool, 14/12), 3.054 (MDMA, 3/12), 2.577 (ayahuasca, 23/11), 2.243 (K9, 18/11), 2.213 (maconha, 2/12), 2.193 (cocaína no cérebro, 24/11), 1.943 (ansiedade, 25/11).
- Rodízio: ayahuasca, cocaína no cérebro e K9 foram testados em 22/12; CK, cocaína + álcool e MDMA em 21/12. Os testados há mais tempo são ansiedade, maconha e Prensado (20/12). Por isso esses 3 (temas diferentes), com variante trocada em relação a 20/12.
- 12h: Ansiedade (Dora), `ansiedade.mp4`, borda `#055c40` / `#e2ff97` (último teste foi figurinha, em 20/12), motivo: 1.943 alcance, 24 salvamentos, 16 compartilhamentos (25/11). Legenda do post 1934448.
- 13h: Maconha faz rir, `maconha-a2.mp4`, figurinha "Por que dá risada sem motivo?" (último teste foi borda, em 20/12; a figurinha de 17/12 tinha outra pergunta), motivo: 2.213 alcance, 27 salvamentos, 26 compartilhamentos (2/12). Legenda do post 1934449.
- 14h: Prensado não é flor prensada (Substância 3D), `substancia-3d-v1a.mp4`, borda `#1fb87c` / `#ffffff` (último teste foi figurinha, em 20/12), motivo: 8.548 alcance, 54 salvamentos, 194 compartilhamentos (17/12 18h). Legenda do post 1934450.
- Variantes em `margem-reels/out/teste/2026-12-23/`.
- Posts Flux, AGENDADOS (22/12 à noite), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar: 12h post 1965423 (grupo 935649, mídia 4311765); 13h post 1965424 (grupo 935650, mídia 4311768); 14h post 1965425 (grupo 935651, mídia 4311769). Nenhum rascunho pendente. O botão Agendar da tela travou nos das 13h e 14h (sem erro); agendei pela API (flux_update_post com schedule_at). Agendar zerou o Reel de Teste do das 13h: religado e salvo depois.
- Resultado (7 dias): a preencher em 30/12

### 2026-12-24 (quinta; plano gravado em 23/12, execução diária; top 10 por alcance dos últimos 45 dias, consulta de 23/12)
- Top 10 (IGRE11): 9.544 (cocaína + álcool, 15/12 16h55), 8.758 (Prensado, 17/12 18h), 6.528 (CK, 10/12), 4.243 (cocaína + álcool, 14/12), 3.117 (MDMA, 3/12), 2.584 (ayahuasca, 23/11), 2.249 (K9, 18/11), 2.231 (maconha, 2/12), 2.207 (cocaína no cérebro, 24/11), 1.959 (ansiedade, 25/11).
- Rodízio: ansiedade, maconha e Prensado foram testados em 23/12; ayahuasca, cocaína no cérebro e K9 em 22/12. Os testados há mais tempo são CK, cocaína + álcool e MDMA (21/12). Por isso esses 3 (temas diferentes), com variante trocada em relação a 21/12.
- 12h: Rabisco cocaína + cetamina, `rabisco-01-a-sem-checklist-sem-caps.mp4`, figurinha "A cocaína abafa a cetamina?" (último teste foi borda, em 21/12), motivo: 6.528 alcance, 83 salvamentos, 340 compartilhamentos (10/12). Legenda do post 1934675 no formato de 22/12.
- 13h: Rabisco cocaína + álcool, `rabisco-02-a.mp4`, borda `#1fb87c` / `#ffffff` (último teste foi figurinha, em 21/12), motivo: 9.544 alcance, 42 salvamentos, 101 compartilhamentos (15/12). Legenda do post 1934676 no formato de 22/12.
- 14h: MDMA (Dora), `mdma.mp4`, figurinha "Por que o MDMA dá carinho?" (último teste foi borda, em 21/12; a figurinha de 18/12 tinha outra pergunta), motivo: 3.117 alcance, 48 salvamentos, 153 compartilhamentos (3/12). Legenda do post 1934681 no formato de 22/12.
- Variantes em `margem-reels/out/teste/2026-12-24/`.
- Posts Flux, AGENDADOS (23/12 às ~8h35), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar (agendar zerou as opções e foram religadas): 12h post 1972181 (grupo 938612, mídia 4322092); 13h post 1972182 (grupo 938613, mídia 4322094); 14h post 1972183 (grupo 938614, mídia 4322097). Nenhum rascunho pendente.
- Resultado (7 dias): a preencher em 31/12

### 2026-12-25 (sexta; plano gravado em 23/12, execução com data alvo; números de alcance da consulta de 23/12)
- Rodízio: ayahuasca, cocaína no cérebro e K9 (testados em 22/12), com variante trocada em relação a 22/12.
- 12h: Ayahuasca (Dora), `ayahuasca-90-a.mp4`, figurinha "A ayahuasca é só um chá?" (último teste foi borda), motivo: 2.584 alcance, 30 salvamentos, 47 compartilhamentos (23/11). Legenda do post 1954187 no formato de 22/12.
- 13h: Cocaína, cérebro leva meses (Dora), `cocaina-cerebro.mp4`, borda `#055c40` / `#e2ff97` (último teste foi figurinha), motivo: 2.207 alcance, 47 salvamentos, 69 compartilhamentos (24/11). Legenda do post 1954189 no formato de 22/12.
- 14h: K9 (Dora), `k9-final.mp4`, borda `#067550` / `#cdff66` (último teste foi figurinha), motivo: 2.249 alcance, 29 salvamentos, 51 compartilhamentos (18/11). Legenda do post 1954191 no formato de 22/12.
- Variantes em `margem-reels/out/teste/2026-12-25/`.
- Posts Flux, AGENDADOS (23/12 às ~14h), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor: 12h post 1975848 (grupo 940342, mídia 4328414); 13h post 1975849 (grupo 940343, mídia 4328416); 14h post 1975854 (grupo 940346, mídia 4328417). Nenhum rascunho pendente.
- Resultado (7 dias): a preencher em 1/1

### 2026-12-26 (sábado; plano gravado em 23/12, execução com data alvo)
- Rodízio: ansiedade, maconha e Prensado (testados em 23/12), com variante trocada em relação a 23/12.
- 12h: Ansiedade (Dora), `ansiedade.mp4`, figurinha "Por que a ansiedade acorda de madrugada?" (último teste foi borda), motivo: 1.959 alcance, 24 salvamentos, 16 compartilhamentos (25/11). Legenda do post 1965423 no formato de 22/12.
- 13h: Maconha faz rir, `maconha-a2.mp4`, borda `#242925` / `#7ce5b0` (último teste foi figurinha), motivo: 2.231 alcance, 27 salvamentos, 26 compartilhamentos (2/12). Legenda do post 1965424 no formato de 22/12.
- 14h: Prensado não é flor prensada (Substância 3D), `substancia-3d-v1a.mp4`, figurinha "Prensado é a mesma coisa que flor?" (último teste foi borda), motivo: 8.758 alcance, 54 salvamentos, 194 compartilhamentos (17/12 18h). Legenda do post 1965425 no formato de 22/12.
- Variantes em `margem-reels/out/teste/2026-12-26/`.
- Posts Flux, AGENDADOS (23/12 às ~14h), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor: 12h post 1975855 (grupo 940347, mídia 4328419); 13h post 1975856 (grupo 940348, mídia 4328420); 14h post 1975857 (grupo 940349, mídia 4328422). Nenhum rascunho pendente.
- Resultado (7 dias): a preencher em 2/1

### 2026-12-27 (domingo; plano gravado em 23/12, execução com data alvo)
- Rodízio: CK, cocaína + álcool e MDMA (testados em 24/12), com variante trocada em relação a 24/12.
- 12h: Rabisco cocaína + cetamina, `rabisco-01-a-sem-checklist-sem-caps.mp4`, borda `#242925` / `#7ce5b0` (último teste foi figurinha), motivo: 6.528 alcance, 83 salvamentos, 340 compartilhamentos (10/12). Legenda do post 1972181.
- 13h: Rabisco cocaína + álcool, `rabisco-02-a.mp4`, figurinha "Por que o álcool entra junto com a cocaína?" (último teste foi borda), motivo: 9.544 alcance, 42 salvamentos, 101 compartilhamentos (15/12). Legenda do post 1972182.
- 14h: MDMA (Dora), `mdma.mp4`, borda `#067550` / `#cdff66` (último teste foi figurinha), motivo: 3.117 alcance, 48 salvamentos, 153 compartilhamentos (3/12). Legenda do post 1972183.
- Variantes em `margem-reels/out/teste/2026-12-27/`.
- Posts Flux, AGENDADOS (23/12 às ~14h), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor: 12h post 1975868 (grupo 940354, mídia 4328424); 13h post 1975869 (grupo 940355, mídia 4328426); 14h post 1975870 (grupo 940356, mídia 4328429). Nenhum rascunho pendente.
- Resultado (7 dias): a preencher em 3/1

### 2026-12-28 (segunda; plano gravado em 23/12, execução com data alvo)
- Rodízio: ayahuasca, cocaína no cérebro e K9 (testados em 25/12), com variante trocada em relação a 25/12.
- 12h: Ayahuasca (Dora), `ayahuasca-90-a.mp4`, borda `#055c40` / `#e2ff97` (último teste foi figurinha), motivo e legenda iguais aos de 25/12.
- 13h: Cocaína, cérebro leva meses (Dora), `cocaina-cerebro.mp4`, figurinha "Por que o cérebro demora a se recuperar?" (último teste foi borda), motivo e legenda iguais aos de 25/12.
- 14h: K9 (Dora), `k9-final.mp4`, figurinha "O que tem dentro da K9?" (último teste foi borda), motivo e legenda iguais aos de 25/12.
- Variantes em `margem-reels/out/teste/2026-12-28/`. A figurinha do K9 saiu com 67 MB (acima do limite de 50 MB do bucket) e foi reencodada a crf 27 / maxrate 2,5M (38 MB).
- Posts Flux, AGENDADOS (23/12 às ~14h), todos com feed desligado e Reel de Teste ligado, conferido reabrindo o editor: 12h post 1975882 (grupo 940363, mídia 4328431); 13h post 1975885 (grupo 940365, mídia 4328434); 14h post 1975892 (grupo 940369, mídia 4328435). Nenhum rascunho pendente.
- Resultado (7 dias): a preencher em 4/1
- Dicas de execução (23/12): o editor do Flux está em `flux.reportei.com/post/<asset_group_id>/edit`, e as opções ficam em "Outras preferências" (`#share_to_feed` e `#trial_reel`); Continuar salva e volta ao calendário sem mexer em legenda nem agendamento. Desde 28/12 sempre pelo navegador do app (Flux logado nele), nunca pelo Chrome. O upload do `supabase-temp.cjs` cai com ECONNRESET nesta máquina: subir com `curl --data-binary` (limite do bucket: 50 MB).

### 2026-12-24 (execução das 15h, D = 25/12)
- Nada a agendar: o Flux já tinha os 3 posts de 25/12 às 12h, 13h e 14h (1975848, 1975849, 1975854, status scheduled), do plano gravado em 23/12. Pulei os três horários.
- Resultado de 7 dias de 16/12 e 17/12: a consulta do Metricool (IGRE02/11/12/21/23, 16 a 18/12) não traz linhas nos horários dos Trial Reels (12h a 14h), então não deu para ligar alcance, salvamentos e compartilhamentos às variantes. Fica pendente, a conferir no Instagram ou no Flux.

### 2026-12-25 (execução das 15h, D = 26/12)
- Nada a agendar: o Flux já tinha os 3 posts de 26/12 às 12h, 13h e 14h (1975855, 1975856, 1975857, status scheduled), do plano gravado em 23/12. Também já estavam agendados 27/12 (1975868, 1975869, 1975870) e 28/12 (1975882, 1975885, 1975892). Por isso não criei as tarefas de domingo e segunda da regra da sexta, que só encontrariam tudo pronto.
- Resultado de 7 dias (16/12 a 18/12) segue pendente: a consulta do Metricool não traz linhas nos horários dos Trial Reels, conferir no Instagram ou no Flux.

### 2026-12-26 (execução das 15h, D = 27/12)
- Nada a agendar: o Flux já tinha os 3 posts de 27/12 às 12h, 13h e 14h (1975868, 1975869, 1975870, status scheduled), do plano gravado em 23/12. Pulei os três horários. Hoje é sábado, então a regra da sexta não se aplica. Também já estão agendados 28/12 (1975882, 1975885, 1975892).
- Resultado de 7 dias segue pendente: a consulta do Metricool não traz linhas nos horários dos Trial Reels, conferir no Instagram ou no Flux.

### 2026-12-27 (execução das 15h, rodou às 17h05, D = 28/12)
- Nada a agendar: o Flux já tinha os 3 posts de 28/12 às 12h, 13h e 14h (1975882, 1975885, 1975892, status scheduled), do plano gravado em 23/12. Pulei os três horários. Hoje é domingo, então a regra da sexta não se aplica.
- Resultado de 7 dias segue pendente: nas consultas anteriores o Metricool não trouxe linhas nos horários dos Trial Reels, conferir no Instagram ou no Flux.

### Plano de 29/12 a 5/1 (gravado em 28/12, primeira execução da rotina semanal; top 15 por alcance, consulta de 28/12, 45 dias)
- Top 15 (IGRE11): 10.636 (cocaína + álcool, 15/12), 9.432 (Prensado, 17/12), 7.555 (NBOMe vs LSD, 25/12), 6.860 (CK, 10/12), 4.382 (cocaína + álcool, 14/12), 3.269 (MDMA, 3/12), 3.085 (NBOMe vs LSD, 25/12), 2.598 (ayahuasca, 23/11), 2.279 (cocaína no cérebro, 24/11), 2.276 (K9, 18/11), 2.270 (maconha faz rir, 2/12), 2.167 (Rabisco Prumo cocaína, 18/12), 2.135 (poppers, 17/12), 2.030 (ceia vs rave, 21/12: fora, ligado a data), 2.011 (crack redução de danos, 22/12). Ansiedade (1.995) ficou fora do top 15.
- 12 temas elegíveis, 2 vezes cada em 8 dias, nunca o mesmo tema duas vezes no mesmo dia, variante alternando borda e figurinha e trocada na segunda vez. Os 4 temas nunca testados (NBOMe vs LSD, poppers, crack, Rabisco Prumo cocaína) abrem a semana.
- 29/12: 12h NBOMe vs LSD (borda), 13h poppers (figurinha), 14h crack (borda)
- 30/12: 12h Rabisco Prumo cocaína (figurinha), 13h Prensado (borda), 14h maconha faz rir (figurinha)
- 31/12: 12h CK (borda), 13h cocaína + álcool (figurinha), 14h MDMA (borda)
- 1/1: 12h ayahuasca (figurinha), 13h cocaína no cérebro (borda), 14h K9 (figurinha)
- 2/1: 12h NBOMe vs LSD (figurinha), 13h poppers (borda), 14h crack (figurinha)
- 3/1: 12h Rabisco Prumo cocaína (borda), 13h Prensado (figurinha), 14h maconha (borda)
- 4/1: 12h CK (figurinha), 13h cocaína + álcool (borda), 14h MDMA (figurinha)
- 5/1: 12h ayahuasca (borda), 13h cocaína no cérebro (figurinha), 14h K9 (borda)
- Arquivos agora em `margem-reels/reels/2026/<mês>/<dia_tema>/video/` (a pasta `out/` foi esvaziada). Cores de borda e perguntas das figurinhas ficam no registro de cada dia, escolhidas na execução e diferentes da última vez daquele tema.
- Posts Flux, AGENDADOS em 28/12 (conferidos por flux_list_posts: 24 scheduled, nenhum rascunho; feed desligado e Reel de Teste ligado, conferidos reabrindo o editor depois de agendar). Variantes em `margem-reels/out/teste/<data>/`. Formato: horário, tema, arquivo, variante, post.
  - 29/12: 12h NBOMe vs LSD, `substancia-3d-nbome-vs-lsd-selo-lsd-ou-nbome.mp4`, borda `#067550`/`#cdff66`, 1992441 | 13h poppers, `poppers-ondas-diferentes.mp4`, figurinha "Poppers e loló dão a mesma onda?", 1992431 | 14h crack, `crack-rd-mito-nao-parar-nao-se-cuida.mp4`, borda `#242925`/`#7ce5b0`, 1992432
  - 30/12: 12h Rabisco Prumo cocaína, `prumo-rabisco-cocaina-festa-acabou-vontade-pode-ficar.mp4`, figurinha "A vontade é defeito seu?", 1992433 | 13h Prensado, `substancia-3d-prensado-vs-flor-nao-e-flor-prensada.mp4`, borda `#055c40`/`#e2ff97`, 1992439 | 14h maconha faz rir, `maconha-faz-rir-de-qualquer-coisa.mp4` (o maconha-a2 não existe mais; escolha pelo título), figurinha "Por que o riso pega em grupo?", 1992440
  - 31/12: 12h CK, `rabisco-cocaina-cetamina-calvin-klein-sem-checklist-sem-caps.mp4`, borda `#067550`/`#cdff66`, 1992406 | 13h cocaína + álcool, `rabisco-cocaina-alcool-ela-corta-a-bebida.mp4` (o rabisco-02-a não existe mais; escolha menos certa), figurinha "O que é cocaetileno?", 1992407 | 14h MDMA, `mdma-droga-do-amor.mp4`, borda `#1fb87c`/`#ffffff`, 1992497
  - 1/1: 12h ayahuasca, `ayahuasca-90-a.mp4`, figurinha "Ayahuasca é droga?", 1992498 | 13h cocaína no cérebro, `cocaina-cerebro.mp4`, borda `#055c40`/`#e2ff97`, 1992499 | 14h K9, `k9-final.mp4`, figurinha "K9 é maconha sintética?", 1992500
  - 2/1: 12h NBOMe vs LSD, `substancia-3d-nbome-vs-lsd-por-que-vendido-como-lsd.mp4`, figurinha "Por que NBOMe vira selo de LSD?", 1992486 | 13h poppers, `poppers-qual-faz-mais-mal.mp4`, borda `#055c40`/`#e2ff97`, 1992473 | 14h crack, `crack-rd-da-pra-se-cuidar-sem-parar.mp4`, figurinha "Dá pra se cuidar sem parar?", 1992474
  - 3/1: 12h Rabisco Prumo cocaína, `prumo-rabisco-cocaina-vontade-volta-na-mesma-hora.mp4`, borda `#242925`/`#7ce5b0`, 1992487 | 13h Prensado, mesmo arquivo de 30/12, figurinha "Quanto THC tem num prensado?", 1992475 | 14h maconha, mesmo arquivo de 30/12, borda `#055c40`/`#e2ff97`, 1992479
  - 4/1: 12h CK, mesmo arquivo de 31/12, figurinha "Por que misturam CK na festa?", 1992489 | 13h cocaína + álcool, mesmo arquivo de 31/12, borda `#242925`/`#7ce5b0`, 1992492 | 14h MDMA, mesmo arquivo, figurinha "MDMA foi criado pra festa?", 1992493
  - 5/1: 12h ayahuasca, borda `#067550`/`#cdff66`, 1992494 | 13h cocaína no cérebro, figurinha "O que ajuda o cérebro a voltar?", 1992495 | 14h K9, borda `#055c40`/`#e2ff97`, 1992496
  - Legendas no formato atual (Prumo em segundo, psicólogos antes das fontes). As de NBOMe e Rabisco Prumo cocaína passaram de 2.200 caracteres e foram encurtadas (frases do corpo e 1 ou 2 fontes). Rabisco Prumo cocaína usou a versão C em 30/12 e a B em 3/1 (ganchos diferentes).
  - Resultado (7 dias): a preencher a partir de 5/1

### 2026-12-28 (execução da rotina semanal, segunda conferência do dia)
- Nada a agendar: o Flux tem os 24 Trial Reels de 29/12 a 5/1 às 12h, 13h e 14h, todos agendados, nenhum rascunho.
- O Metricool devolve o horário (IGRE02) em UTC: 12h, 13h e 14h aparecem como 15h, 16h e 17h. Por isso as execuções anteriores não achavam os Trial Reels. Para o resultado, somar 3 horas.
- Extras de 17/12 (números acumulados até 28/12): 12h ansiedade 58 | 0 | 0; 14h psicoterapia 110 | 0 | 0; 15h Prensado (cor) 9.432 | 60 | 205. O post que o top 15 chama de "Prensado 17/12 18h" é esse Trial das 15h. O 13h maconha de 17/12 e os três de 16/12 não aparecem no Metricool.
- Os resultados preenchidos hoje são os acumulados na data da consulta, não exatamente no 7º dia.

<!-- modelo
### AAAA-MM-DD
- 12h: tema, arquivo, variante (borda, figurinha), URL no Metricool
- 13h: ...
- 14h: ...
- Resultado (7 dias): alcance, salvamentos, compartilhamentos por variante
-->

### 2026-12-29, pedido do Vitor em 28/12 (fora da rotina semanal)
- Três versões do reel Substância 3D cerveja vs maconha, sem variante de borda ou figurinha (as três já são versões diferentes), legenda de cada versão em `margem-reels/reels/2026/dezembro/substancia_3d/24_12_substancia_3d_cerveja_vs_maconha/postar/`.
- Posts Flux, AGENDADOS em 28/12, feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar (agendar zerou as opções, converti de novo depois):
  - 18h30: "Por que cerveja pode e maconha não?", post 1992880 (grupo 948560, mídia 4355671)
  - 19h00: "O que decide o que é legal, cerveja ou maconha?", post 1992881 (grupo 948561, mídia 4355672)
  - 19h30: "Cerveja é droga?", post 1992882 (grupo 948562, mídia 4355673)
- Resultado (7 dias): a preencher em 5/1

### 2026-12-28 (extra, a pedido do dono: ep. 3 Prumo com o Rabisco, álcool, as 3 versões)
- 18h30: versão A (desligar), `prumo-rabisco-alcool-efeito-passa-e-o-depois.mp4`, post Flux 1992887 (grupo 948567, mídia 4355696).
- 19h: versão B (hora), `prumo-rabisco-alcool-vontade-de-beber-volta-na-mesma-hora.mp4`, post 1992888 (grupo 948568, mídia 4355697).
- 19h30: versão C (contraste), `prumo-rabisco-alcool-efeito-passa-ansiedade-fica.mp4`, post 1992889 (grupo 948569, mídia 4355699).
- Arquivos em `margem-reels/reels/2026/dezembro/prumo_rabisco/21_12_prumo_rabisco_alcool/video/`. Sem borda nem figurinha: as três versões já diferem em cor e peça do canto. Legenda no formato da skill `legenda-margem` de 22/12 (1 por versão, 2.061 a 2.123 caracteres), com parágrafo do Prumo e dos psicólogos, SAMU 192 e CAPS AD no corpo. Texto novo, sem passar pelo leitor-sem-contexto.
- AGENDADOS em 28/12 às ~10h50, feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de agendar (agendar zerou as opções e foram religadas e salvas). Nenhum rascunho pendente. Às 18h30 há também um Short do YouTube (post 1985337), outra rede.
- Resultado (7 dias): a preencher em 04/01

### 2026-12-30 (extra, a pedido do dono: Hormônio e Cabeça, depressão, 3 versões)
- 18h15 "existe um hormônio", post 1999899 (grupo 951846, mídia 4367182). 18h45 "depois do parto", post 1999900 (grupo 951847, mídia 4367184). 19h15 "culpa dos hormônios", post 1999901 (grupo 951848, mídia 4367185). Sem borda nem figurinha. Feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de salvar.
- Arquivos em `margem-reels/reels/2026/dezembro/hormonio_e_cabeca/28_12_hormonio_e_cabeca_depressao/`.
- Três cópias com defeito (posts 1999870, 1999871, 1999872) apagadas em 29/12, com o ok do dono.
- Aprendizado: no `flux_create_post`, mandar `media_ids` e `caption` no nível de cima, não só dentro de `posts[]`. Do outro jeito o editor do Flux mostra "É necessário adicionar pelo menos uma mídia ou texto" e não deixa salvar o Reel de Teste.
- Resultado (7 dias): a preencher em 06/01

### 2027-01-04 e 2027-01-06 (extra, a pedido do dono em 30/12; álcool + maconha na segunda, dry x ice x haxixe na quarta)
- 4/1: 18h15 "o álcool sobe o THC", post 2004126 (grupo 953825, mídia 4373438). 18h45 "juntas pioram mais", post 2004127 (grupo 953826, mídia 4373440). 19h15 "dois volumes", post 2004128 (grupo 953827, mídia 4373443). Arquivos em `margem-reels/reels/2026/dezembro/rabisco/27_12_rabisco_alcool_maconha/`.
- 6/1: 18h15 "mesma coisa", post 2004129 (grupo 953828, mídia 4373447). 18h45 "o que muda", post 2004130 (grupo 953829, mídia 4373449). 19h15 "dry e ice são haxixe", post 2004131 (grupo 953830, mídia 4373445). Arquivos em `margem-reels/reels/2026/dezembro/substancia_3d/24_12_substancia_3d_dry_vs_ice_vs_haxixe/`.
- Sem borda nem figurinha. Feed desligado e Reel de Teste ligado, conferido reabrindo o editor depois de salvar.
- As legendas de dry x ice x haxixe passavam de 2.200 caracteres: saiu a frase do site de análise de cannabis, saiu "Terpenes and Testing" das fontes, e as fontes ficaram só com autor e ano.
- Aprendizado: `flux_create_post` aceita `options.trial_graduation_strategy: "MANUAL"` e já cria o post como Reel de Teste. No editor falta só desligar "Compartilhar no feed".
- Resultado (7 dias): a preencher em 11/01 e 13/01
- Mudança de 30/12, a pedido do dono: álcool + maconha saiu de 4/1 e foi para quarta, 6/1, às 19h45 (2004126), 20h15 (2004127) e 20h45 (2004128), depois de dry x ice x haxixe. A segunda, 4/1, fica para o Prumo da maconha.
- Prumo com o Rabisco, maconha, AGENDADO em 30/12 para 4/1 como Reel de Teste, fora do feed: 18h15 "ritual do fim do dia" (2004226, grupo 953867), 18h45 "vontade volta na mesma hora" (2004227, grupo 953868), 19h15 "efeito passa, ritual fica" (2004228, grupo 953869). Arquivos em `margem-reels/reels/2026/dezembro/prumo_rabisco/22_12_prumo_rabisco_maconha/video/`. Legendas passadas para o formato atual da `legenda-margem` e encurtadas para caber em 2.200 caracteres. Resultado (7 dias): a preencher em 11/01.

### 2027-01-01 (extra, a pedido do dono em 30/12; Habla mesmo, cogumelo, 3 versões)
- 18h15 "Conselhos tóxicos pra usar cogumelo do jeito certo", post 2006984 (grupo 955067, mídia 4378305). 18h45 "Cogumelo. No sábado é droga, na segunda é biohacking", post 2006989 (grupo 955070, mídia 4378319). 19h15 "O lado obscuro da microdose de cogumelo", post 2007001 (grupo 955073, mídia 4378323).
- Com capa própria (imagens enviadas pelo dono). Feed desligado e Reel de Teste ligado, conferido reabrindo o editor. Mesma legenda nas três.
- Vídeos originais na pasta Downloads do dono.
- Resultado (7 dias): a preencher em 08/01

### 2027-01-01 (extra, pedido na hora; Habla mesmo, cogumelo, versão nova)
- 20h47 "O lado obscuro da microdose de cogumelo", post 2014070 (grupo 958838, mídia 4391395), publicado na hora pelo Flux com `trial_graduation_strategy: "MANUAL"` e a capa do 2007001. https://www.instagram.com/reel/DhrBDikAe17/
- Legenda das três versões das 18h15 às 19h15, com "online e gratuito" no parágrafo do Prumo.
- Resultado (7 dias): a preencher em 08/01
