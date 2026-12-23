# Revisão C: diagnóstico e resultado

Base: `C:\Users\vitor\OneDrive\Documents\Margem`, commit c19bbc4. Os caminhos são relativos a ela.
Nenhum arquivo do repositório foi alterado. Nenhum teste foi rodado e nenhuma tela foi aberta no navegador: tudo aqui vem da leitura do código e dos textos.

**Como ler**
- **[nível 1]**: texto de segurança. O "Novo" é proposta e só entra depois da leitura do dono.
- **[clínica]**: muda uma afirmação de saúde. Precisa do psiquiatra.
- **[dono]**: depende de uma decisão dele (seção "Perguntas para o dono").
- **[teste]**: um teste afirma o texto antigo (seção "Textos travados por teste").
- **[código]**: a troca não é só de texto.
- Nomes: **combinado** é o da semana, **meta** é a do programa, **máximo** no lugar de limite. Os dois tipos de combinado: **ficar dias sem usar** e **ter um máximo por dia**.
- Os textos de `resultado-blocos.md` marcados "Atual" foram copiados da linha por script. As linhas que não aparecem na lista estão em "Textos lidos e mantidos".

---

## 1. Problemas mais graves que redação

1. **A ajuda para quem pensa em se machucar fica atrás de um formulário.** Quem responde "Quase todos os dias" (`lib/prumo/diagnostico.ts:349`) não vê nada na hora. Ainda responde 2 perguntas e precisa dar nome, e-mail e WhatsApp em `/prumo/entrar` para só então ver o 188 e o 192. O botão só libera com os três campos (`app/prumo/entrar/EntrarPrumo.tsx:58` e `:136`).
2. **O passo da semana sugere parar para quem não pode parar sem médico.** `PASSO_DAR_UM_TEMPO` e `PASSO_PARAR` dependem só do objetivo (`lib/prumo/resultado.ts:282`). Quem usa calmante ou opioide e escolhe "Dar um tempo" recebe "escolha quantos dias quer testar sem usar, de 3 a 30". O texto só manda falar com médico "se o corpo reage". Dentro do programa, o combinado só deixa essa pessoa "conversar com um médico" (`lib/prumo/combinado.ts:27`).
3. **A página de cuidados não tem porta de entrada.** Nenhum link do site leva a `/prumo/cuidados`. Os 11 blocos `CUIDADOS_*` só aparecem lá, então hoje ninguém os lê.
4. **Lista de "menos risco" errada para dois grupos.** Cigarro e vape recebem a lista de "outras drogas" ("comece com pouco", "evite usar sem ninguém por perto"): era provisória e ficou (`lib/prumo/resultado.ts:52`). Quem marca Ritalina recebe a lista de remédio que dá sono.
5. **GHB marcado na pergunta de remédio não mostra o aviso de GHB.** O rótulo de calmante cita "GHB ou G", mas o aviso depende da pergunta "outra droga" (`lib/prumo/resultado.ts:178`).
6. **O aviso de abstinência se contradiz.** `resultado-blocos.md:48` diz que parar remédio para dor pode dar convulsão. `resultado-blocos.md:347` diz que em geral não ameaça a vida, e a regra do código concorda com `resultado-blocos.md:347`.
7. **Dois textos de poppers se contradizem.** `resultado-blocos.md:546` manda ligar 192 com lábios azulados ou falta de ar. `resultado-blocos.md:559` diz "procure atendimento, e ligue 192 se for forte".
8. **A frase de privacidade não bate com a tela.** Diz "o seu contato, se você deixar", mas o contato é obrigatório para ver o resultado. E "não tem data", mas o mês é guardado.

---

## 2. Diagnóstico

### 2.1 Topo e botões

- `app/prumo/diagnostico/DiagnosticoPrumo.tsx:120` **[código]**
  - Atual: "Voltar para a pergunta anterior"
  - Novo: "Voltar para o início"
  - Motivo: só na 1ª pergunta, em que a seta sai do diagnóstico. Nas outras, manter o atual.

- `app/prumo/diagnostico/DiagnosticoPrumo.tsx:125`
  - Atual: "Você pode marcar mais de uma."
  - Novo: "Pode marcar mais de uma."
  - Motivo: o mesmo aviso aparece escrito de dois jeitos.

- `app/prumo/diagnostico/DiagnosticoPrumo.tsx:147` "Continuar": manter. A tela seguinte é parte da mesma tarefa.

### 2.2 O que a pessoa usa

- `lib/prumo/diagnostico.ts:199` **[teste]**
  - Atual: "Quais dessas fazem parte do seu uso?"
  - Novo: "O que você usa?"
  - Motivo: frase torta para uma pergunta simples.

- `lib/prumo/diagnostico.ts:201` **[teste]**
  - Atual: "Pode marcar mais de uma."
  - Novo: "Marque tudo, começando pelo que mais te preocupa. Se você já parou, marque o que usava."
  - Motivo: a primeira opção marcada decide o resultado inteiro, e ninguém avisa.

- `lib/prumo/diagnostico.ts:104` **[teste]**
  - Atual: "Apostas"
  - Novo: "Apostas (bets, loteria, jogo do bicho)"
  - Motivo: o módulo 1 já diz que não são só as bets.

### 2.3 Qual remédio

- `lib/prumo/diagnostico.ts:206` "Qual tipo de remédio?": manter.

- `lib/prumo/diagnostico.ts:208` **[teste]**
  - Atual: "Se não souber o nome, tudo bem, dá para marcar 'não sei qual'."
  - Novo: "Pode marcar mais de um. Se não souber o nome, marque "Não sei qual"."
  - Motivo: não dizia que dá para marcar mais de um.

- `lib/prumo/diagnostico.ts:105` **[nível 1]** **[teste]** **[dono]**
  - Atual: "Calmante ou remédio para dormir (clonazepam, alprazolam, zolpidem, barbitúricos, pregabalina, gabapentina, GHB ou G)"
  - Novo: "Calmante ou remédio para dormir (Rivotril, alprazolam, zolpidem, pregabalina, gabapentina)"
  - Motivo: longo demais para botão. O GHB já está na outra pergunta, a única que mostra o aviso dele.

- `lib/prumo/diagnostico.ts:106` **[teste]**
  - Atual: "Remédio para dor com opioide (tramadol, codeína, morfina, oxicodona)"
  - Novo: "Remédio forte para dor (tramadol, codeína, morfina, oxicodona)"
  - Motivo: quase ninguém sabe o que é opioide. Os nomes resolvem.

- `lib/prumo/diagnostico.ts:107` **[teste]**
  - Atual: "Remédio para a atenção fora da receita (Ritalina, Venvanse)"
  - Novo: "Remédio para atenção (Ritalina, Venvanse), sem receita ou acima da dose"
  - Motivo: "fora da receita" tem dois sentidos.

### 2.4 Qual outra droga

- `lib/prumo/diagnostico.ts:214` **[teste]**
  - Atual: "Qual delas?"
  - Novo: "Qual outra droga?"
  - Motivo: "delas" quem? Não se entende sem a tela anterior.

- `lib/prumo/diagnostico.ts:111` **[teste]**
  - Atual: "Ecstasy, MD ou bala"
  - Novo: "Ecstasy, MD, MDMA ou bala"
  - Motivo: o resultado fala em MDMA, nome que não estava na opção.

- `lib/prumo/diagnostico.ts:115` **[teste]**
  - Atual: "Balão, o gás do riso"
  - Novo: "Balão (gás do riso)"
  - Motivo: mesmo formato das outras opções.

- `lib/prumo/diagnostico.ts:119` **[teste]** **[dono]**
  - Atual: "Algo que você não sabe o que era, ou "maconha sintética" (K2, K4)"
  - Novo: "Maconha sintética (K2, K4, K9) ou algo que você não sabe o que era"
  - Motivo: duas coisas numa opção só. A mais conhecida vem primeiro, com o K9 que o aviso já cita.

- `lib/prumo/diagnostico.ts:120` **[teste]**
  - Atual: "Outra"
  - Novo: "Outra, fora desta lista"
  - Motivo: "Outra" sozinho se confunde com "Outra droga", da tela anterior.

- `lib/prumo/diagnostico.ts:121` **[teste]**
  - Atual: "Não sei"
  - Novo: "Não sei ou prefiro não dizer"
  - Motivo: o resultado já fala em quem "preferiu não dizer", mas a opção não existia.

### 2.5 Frequência, tempo e momento

- `lib/prumo/diagnostico.ts:222` **[código]**
  - Atual: "Com que frequência isso acontece hoje?"
  - Novo: "Com que frequência você usa hoje?"
  - Motivo: "isso" o quê?

- `lib/prumo/diagnostico.ts:221`
  - Atual: sem texto
  - Novo: "Se usa mais de uma coisa, responda pela que você usa mais."
  - Motivo: linha de apoio nova. Quem marcou três coisas não sabe por qual responder.

- `lib/prumo/diagnostico.ts:233` **[código]**
  - Atual: "Há quanto tempo isso te preocupa?"
  - Novo: "Há quanto tempo o seu uso te preocupa?"
  - Motivo: "isso" o quê?

- `lib/prumo/diagnostico.ts:243`
  - Atual: "Hoje, sobre isso, você…"
  - Novo: "Qual frase combina mais com você hoje?"
  - Motivo: o título não emenda com as opções, que estão em "eu".

### 2.6 Vontade, o que busca e o que custou

- `lib/prumo/diagnostico.ts:256`
  - Atual: sem texto
  - Novo: "Comece pela situação mais comum. Pode marcar mais de uma."
  - Motivo: linha de apoio nova. A primeira marcada decide o plano, e ninguém avisa.

- `lib/prumo/diagnostico.ts:263`
  - Atual: "Com cansaço, dor ou sem dormir"
  - Novo: "Com cansaço, dor ou noite sem dormir"
  - Motivo: "com sem dormir" não emenda. Igual à revisão D.

- `lib/prumo/diagnostico.ts:269` **[código]**
  - Atual: "Na hora, o que isso mais resolve pra você?"
  - Novo: "O que você mais busca quando usa?"
  - Motivo: "Relaxar", "Esquecer" e "Conseguir dormir" não respondem a "o que resolve".

- `lib/prumo/diagnostico.ts:277` **[código]**
  - Atual: "A esperança de virar o jogo"
  - Novo: "Ganhar ou recuperar dinheiro"
  - Motivo: expressão vaga. Mostrar só para quem marcou apostas, como a revisão D também propõe.

- `lib/prumo/diagnostico.ts:283` **[código]**
  - Atual: "O que isso já tem cobrado de você?"
  - Novo: "O que o uso já te custou?"
  - Motivo: "isso tem cobrado" é difícil de entender.

- `lib/prumo/diagnostico.ts:289`
  - Atual: "Relações com quem eu gosto"
  - Novo: "Relação com quem é importante para mim"
  - Motivo: erro de português: seria "de quem eu gosto".

- `lib/prumo/diagnostico.ts:291`
  - Atual: "Nada ainda, mas me preocupa"
  - Novo: "Nada ainda, mas isso me preocupa"
  - Motivo: faltava o sujeito.

- `lib/prumo/diagnostico.ts:300`
  - Atual: "Tentei, mas não durou"
  - Novo: "Tentei, mas durou pouco"
  - Motivo: se confunde com "Consegui por um tempo".

- `lib/prumo/diagnostico.ts:301`
  - Atual: "Consegui por um tempo"
  - Novo: "Consegui por um bom tempo"
  - Motivo: separa da opção de cima.

### 2.7 Segurança

- `lib/prumo/diagnostico.ts:307` **[nível 1]**
  - Atual: "Quando você fica um dia ou mais sem usar, o corpo reage, com tremor, suor forte, coração disparado ou confusão?"
  - Novo: "Quando você fica um dia sem usar, o corpo reage?"
  - Motivo: 20 palavras num título. Os sinais vão para a linha de apoio, abaixo.

- `lib/prumo/diagnostico.ts:306` **[nível 1]**
  - Atual: sem texto
  - Novo: "Por exemplo: tremor, suor forte, coração disparado ou confusão."
  - Motivo: linha de apoio nova, com os sinais que saíram do título.

- `lib/prumo/diagnostico.ts:314` **[nível 1]**
  - Atual: "Sim"
  - Novo: "Sim, quase sempre"
  - Motivo: "Sim" e "Às vezes" se sobrepõem.

- `lib/prumo/diagnostico.ts:320` **[nível 1]** **[dono]**
  - Atual: "Nos últimos meses, você passou mal por causa do uso a ponto de ter medo, como desmaiar, ter convulsão, dor no peito ou não lembrar de nada?"
  - Novo: "Nos últimos meses, você passou mal por causa do uso?"
  - Motivo: pergunta de 27 palavras. "Últimos meses" ainda é vago (ver perguntas).

- `lib/prumo/diagnostico.ts:319` **[nível 1]**
  - Atual: sem texto
  - Novo: "Conta desmaio, convulsão, dor no peito ou não lembrar do que aconteceu."
  - Motivo: linha de apoio nova. Diz o que vale como "passar mal".

- `lib/prumo/diagnostico.ts:332` **[nível 1]** **[teste]**
  - Atual: "Nessa vez, alguém precisou te acordar ou te reanimar?"
  - Novo: "Quando isso aconteceu, alguém precisou te acordar ou te reanimar?"
  - Motivo: "nessa vez" aparece também para quem marcou "mais de uma vez".

- `lib/prumo/diagnostico.ts:343` a `:349` (pensar em se machucar): manter. Pergunta clara, com prazo.

### 2.8 Apoio e objetivo

- `lib/prumo/diagnostico.ts:354`
  - Atual: "Tem alguém com quem você pode contar nisso?"
  - Novo: "Você tem alguém com quem pode contar?"
  - Motivo: "contar nisso" não se fala.

- `lib/prumo/diagnostico.ts:372`
  - Atual: "Saber o que fazer quando a vontade aperta"
  - Novo: "Saber o que fazer na hora da vontade"
  - Motivo: mais curto e mais direto.

- `lib/prumo/diagnostico.ts:364` "O que você mais quer agora?" e as opções `:367` a `:371`: manter. São as mesmas palavras da meta do programa (revisão D). A opção "Diminuir" do módulo 1 deveria virar "Usar menos", para bater.

### 2.9 Para quem marcou só apostas **[código]** **[dono]**

Hoje a pessoa lê "uso" e "usar" do começo ao fim. O "isso" vago dos títulos atuais existe por causa dela. Ao trocar "isso" por "uso", é preciso um segundo título para esse caso.

| Pergunta | Título para só apostas |
|---|---|
| Frequência | Com que frequência você aposta hoje? |
| Tempo | Há quanto tempo as apostas te preocupam? |
| O que busca | O que você mais busca quando aposta? |
| O que custou | O que as apostas já te custaram? |
| Objetivo | Opções: "Entender melhor as minhas apostas", "Apostar com menos risco", "Apostar menos", "Dar um tempo", "Parar de vez", "Saber o que fazer na hora da vontade" |

Se essa variação não for feita agora, os títulos com **[código]** de 2.5 e 2.6 devem esperar.

---

## 3. Resultado, na ordem da tela

### 3.1 Título e abertura

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:128`
  - Atual: "Seu mapa do uso"
  - Novo: "Seu resultado"
  - Motivo: bate com o botão "Ver meu resultado", da tela anterior. O mapa é só uma parte da tela.

- `content/prumo/resultado-blocos.md:13` `ACOLHIMENTO_TEMPO_CURTO`
  - Atual: "Você percebeu cedo que isso está pedindo atenção, e isso conta muito. Mexer agora costuma ser mais leve do que depois que vira rotina."
  - Novo: "Você contou que essa preocupação é recente, e já parou para olhar. Mais abaixo está o que dá para fazer a partir de agora."
  - Motivo: "pedindo atenção" é vago. E não é verdade para quem usa há anos: a pergunta é há quanto tempo preocupa.

- `content/prumo/resultado-blocos.md:16` `ACOLHIMENTO_TEMPO_MEDIO`
  - Atual: "Meses convivendo com essa preocupação cansam qualquer pessoa. Você não precisa resolver tudo de uma vez: só olhar com calma e tentar de um jeito diferente."
  - Novo: "Você contou que se preocupa há meses, e isso cansa. Não precisa resolver tudo de uma vez: comece pelo passo desta semana, mais abaixo."
  - Motivo: "tentar de um jeito diferente" não diz qual jeito.

- `content/prumo/resultado-blocos.md:19` `ACOLHIMENTO_TEMPO_LONGO`
  - Atual: "Faz tempo que isso te preocupa, e carregar essa preocupação pesa. Se o que você tentou até aqui não durou, não foi falta de força de vontade: existe outro jeito, e dá para aprender."
  - Novo: "Você contou que se preocupa há mais de 2 anos, e carregar isso por tanto tempo pesa. Se você já tentou mudar e não durou, não foi fraqueza sua. Dá para tentar de novo, com um plano e com apoio."
  - Motivo: "existe outro jeito, e dá para aprender" soa como promessa.

- `content/prumo/resultado-blocos.md:22` `ACOLHIMENTO_EXTRA_AINDA_NAO_SEI`
  - Atual: "Não saber ainda se quer mudar também é um bom lugar para começar. Aqui ninguém decide por você."
  - Novo: "Você ainda não sabe se quer mudar, e tudo bem. Aqui ninguém decide por você."
  - Motivo: frase de efeito no começo.

- `content/prumo/resultado-blocos.md:25` `ACOLHIMENTO_EXTRA_VOLTOU`
  - Atual: "E voltar a usar depois de um tempo sem não apaga o que você conseguiu. Isso acontece com muita gente no caminho."
  - Novo: "Você tinha parado e voltou. Isso acontece com muita gente e não apaga o tempo que você conseguiu ficar sem."
  - Motivo: difícil de ler: "voltar a usar depois de um tempo sem não apaga".

### 3.2 Alerta de quem pensou em se machucar

- `content/prumo/resultado-blocos.md:33` `ALERTA_AUTOLESAO_AS_VEZES` **[nível 1]**
  - Atual: "Você contou que, nas últimas semanas, pensou em se machucar ou em não querer mais viver. Que bom que você contou. Isso é sério, e você não precisa atravessar isso sem companhia."
  - Novo: "Você contou que, nas últimas semanas, pensou em se machucar ou em não querer mais viver. Que bom que você contou. Isso é sério, e você não precisa passar por isso sem ajuda."
  - Motivo: "atravessar sem companhia" soa traduzido.

- `content/prumo/resultado-blocos.md:34` `ALERTA_AUTOLESAO_AS_VEZES` **[nível 1]**
  - Atual: "Falar sobre isso ajuda. O CVV atende de graça, a qualquer hora, pelo 188, por telefone ou por chat. E vale procurar um profissional o quanto antes."
  - Novo: "Falar com alguém ajuda. O CVV conversa com você de graça, a qualquer hora, pelo telefone 188 ou pelo chat em cvv.org.br/chat. Procure também um psicólogo ou psiquiatra o quanto antes."
  - Motivo: falava em chat sem dizer onde. O endereço já está na página de ajuda.

- `content/prumo/resultado-blocos.md:38` `ALERTA_AUTOLESAO_FREQUENTE` **[nível 1]**
  - Atual: "Você contou que tem pensado quase todos os dias em se machucar ou em não querer mais viver. Isso é sério, e você merece ajuda agora, não depois."
  - Novo: "Você contou que pensa quase todos os dias em se machucar ou em não querer mais viver. Isso é sério, e dá para ter ajuda agora."
  - Motivo: "agora, não depois" é frase de efeito.

- `content/prumo/resultado-blocos.md:40` `ALERTA_AUTOLESAO_FREQUENTE` **[nível 1]**
  - Atual: "Se tiver usado ou for usar, evite ficar sem ninguém por perto: o uso pode deixar esses pensamentos mais fortes."
  - Novo: "Se você usou ou for usar, fique com alguém por perto: o uso pode deixar esses pensamentos mais fortes."
  - Motivo: "evite ficar sem ninguém" tem duas negativas.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:141` **[nível 1]**
  - Atual: "Ligar para o 188"
  - Novo: "Ligar 188"
  - Motivo: igual a "Ligar 192", logo abaixo.

### 3.3 Mapa

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:153`
  - Atual: "Seu mapa do uso"
  - Novo: "Mapa do seu uso"
  - Motivo: o mesmo nome da tela do programa (revisão D). Aqui é só o rótulo do leitor de tela.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:46`
  - Atual: "O que costuma vir antes"
  - Novo: "Quando a vontade aparece"
  - Motivo: antes de quê?

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:50`
  - Atual: "O que o uso resolve na hora"
  - Novo: "O que o uso te dá"
  - Motivo: "resolve" pede interpretação. É o mesmo nome das revisões A e E.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:54`
  - Atual: "O que ele tem cobrado"
  - Novo: "O que o uso já te custou"
  - Motivo: "ele" quem? O título é lido sozinho.

### 3.4 Avisos: título, botões e os três primeiros

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:159`
  - Atual: "Antes de qualquer plano"
  - Novo: "Cuidados para o seu caso"
  - Motivo: não diz o assunto. E não serve para quem só marcou cigarro.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:116`
  - Atual: "Ver emergência"
  - Novo: "Ver ajuda agora"
  - Motivo: ninguém "vê emergência". O botão abre a página "Precisa de ajuda agora?".

- `lib/prumo/limite-avisos.ts:51` "Ver outros cuidados (3)": manter.

- `content/prumo/resultado-blocos.md:48` `AVISO_ABSTINENCIA_ALCOOL_REMEDIOS` **[nível 1]** **[clínica]**
  - Atual: "Você contou que usa todos os dias, que o corpo reage quando fica sem ou que quase nunca fica sem. Com álcool, calmantes ou remédios para dor, parar de uma vez por conta própria pode ser perigoso, com tremores, confusão e até convulsão. Antes de diminuir muito ou dar um tempo, fale com um [médico](#profissionais:psiquiatra), numa UBS ou com um [psiquiatra parceiro](#profissionais:psiquiatra): dá para parar com segurança."
  - Novo: "Você contou que usa quase todos os dias ou que o corpo reage quando fica sem. Com álcool, calmante e algumas outras substâncias, parar de uma vez pode causar tremor, confusão e até convulsão. Antes de parar ou diminuir muito, fale com um [médico](#profissionais:psiquiatra), na UBS ou com um [psiquiatra parceiro](#profissionais:psiquiatra), para fazer isso com mais segurança."
  - Motivo: tira "remédios para dor", que contradiz a linha 347. "dá para parar com segurança" era promessa.

- `content/prumo/resultado-blocos.md:51` `AVISO_ABSTINENCIA_OUTRAS` **[nível 1]**
  - Atual: "Você contou que o corpo reage quando fica sem usar, ou que quase nunca fica sem. Isso pode deixar os primeiros dias mais difíceis, com irritação, cansaço, sono bagunçado e uma vontade mais forte. Um profissional pode ajudar a atravessar esse começo com mais segurança."
  - Novo: "Você contou que o corpo reage quando fica sem usar, ou que quase nunca fica sem. Os primeiros dias podem vir com irritação, cansaço, sono ruim e mais vontade. Se ficar pesado, um médico ou um psicólogo pode ajudar."
  - Motivo: "atravessar esse começo" é vago.

- `content/prumo/resultado-blocos.md:54` `AVISO_PASSOU_MAL` **[nível 1]**
  - Atual: "Você contou que já passou mal por causa do uso. Se acontecer de novo, com você ou com alguém por perto, ligue 192: dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte são sinais de emergência. Se for usar, evite usar sem ninguém por perto e evite misturar substâncias, principalmente com álcool."
  - Novo: "Você contou que já passou mal por causa do uso. Se acontecer de novo, ligue 192: dificuldade para respirar, desmaio, convulsão, dor no peito e confusão forte são emergência. Se for usar, fique com alguém por perto e não misture substâncias, principalmente com álcool."
  - Motivo: duas ideias na mesma frase e dupla negativa.

- **Títulos novos para os três avisos acima** **[nível 1]** **[teste]** **[código]** **[dono]**
  - Atual: sem título (`lib/prumo/resultado.ts:201` e `:217`)
  - Novo: "Não pare de uma vez por conta própria", "Os primeiros dias podem ser mais difíceis", "Se você passar mal de novo"
  - Motivo: são os únicos avisos sem título, e os mais importantes. Todos os outros têm.

### 3.5 Plano para a vontade

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:180`
  - Atual: "Seu plano para quando a vontade apertar"
  - Novo: "Seu plano para a vontade"
  - Motivo: o nome que o programa usa ("Meu plano para a vontade", revisão D).

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:66`
  - Atual: "Meu plano para quando a vontade apertar"
  - Novo: "Meu plano para a vontade"
  - Motivo: título do texto copiado, igual ao da tela.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:181`
  - Atual: "Quando ela costuma aparecer"
  - Novo: "Quando a vontade costuma aparecer"
  - Motivo: "ela" quem?

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:189`
  - Atual: "Uma frase para dizer a você"
  - Novo: "Uma frase para repetir na hora"
  - Motivo: "dizer a você" soa traduzido.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:71` **[código]**
  - Atual: "plano.recusa.frase"
  - Novo: "Se alguém oferecer: + a frase"
  - Motivo: no texto copiado, a frase de recusa vem sem dizer para que serve.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:183` "O que fazer na hora", `:193` "Se alguém oferecer", `:200` "Copiar plano" e "Plano copiado": manter.

- `content/prumo/resultado-blocos.md:167` `QUANDO_ESTRESSE`
  - Atual: "Você contou que a vontade costuma vir com estresse ou ansiedade. Nesses momentos, o corpo pede alívio rápido, e o uso é o atalho que ele já conhece."
  - Novo: "Você contou que a vontade costuma vir com estresse ou ansiedade. Nessas horas, o corpo quer alívio rápido, e usar é o jeito que ele já conhece."
  - Motivo: "o atalho que ele já conhece" é metáfora.

- `content/prumo/resultado-blocos.md:170` `QUANDO_TRISTEZA`
  - Atual: "Você contou que a vontade costuma vir com tristeza ou solidão. Nesses momentos, o uso parece companhia, mesmo que depois a sensação volte mais forte."
  - Novo: "Você contou que a vontade costuma vir com tristeza ou solidão. Nessas horas, usar parece companhia, mas depois a tristeza pode voltar mais forte."
  - Motivo: "a sensação" não dizia qual.

- `content/prumo/resultado-blocos.md:173` `QUANDO_PESSOAS`
  - Atual: "Você contou que a vontade costuma vir com certas pessoas ou em festas. Ali, o uso já faz parte do ambiente, e dizer não parece mais difícil do que é."
  - Novo: "Você contou que a vontade costuma vir com certas pessoas ou em festas. Nesses lugares, muita gente usa ou oferece, e fica mais difícil dizer não."
  - Motivo: "dizer não parece mais difícil do que é" diminui a dificuldade da pessoa.

- `content/prumo/resultado-blocos.md:176` `QUANDO_DINHEIRO`
  - Atual: "Você contou que a vontade costuma vir quando tem dinheiro na mão. Dinheiro disponível encurta o caminho entre a vontade e o uso."
  - Novo: "Você contou que a vontade costuma vir quando tem dinheiro na mão. Com dinheiro por perto, fica rápido passar da vontade para o uso."
  - Motivo: "encurta o caminho" é abstrato.

- `content/prumo/resultado-blocos.md:179` `QUANDO_TEDIO`
  - Atual: "Você contou que a vontade costuma vir no fim do dia ou quando sobra tempo. O vazio pede alguma coisa, e o uso ocupa esse lugar rápido."
  - Novo: "Você contou que a vontade costuma vir no fim do dia ou quando sobra tempo. Sem nada para fazer, usar vira o programa mais fácil."
  - Motivo: "o vazio pede alguma coisa" soa bonito e não informa.

- `content/prumo/resultado-blocos.md:182` `QUANDO_CANSACO`
  - Atual: "Você contou que a vontade costuma vir com cansaço, dor ou noites sem dormir. O corpo pede descanso, e o uso promete isso."
  - Novo: "Você contou que a vontade costuma vir com cansaço, dor ou noite sem dormir. O corpo precisa de descanso, e usar parece um jeito rápido de conseguir."
  - Motivo: "o uso promete isso" é frase de efeito.

- `content/prumo/resultado-blocos.md:185` `QUANDO_NAO_SEI`
  - Atual: "Você ainda não sabe quando a vontade aparece. Nos próximos dias, repare no que estava acontecendo logo antes dela: onde, com quem, sentindo o quê. Isso já é o começo do seu plano."
  - Novo: "Você ainda não sabe quando a vontade aparece. Nos próximos dias, quando ela vier, anote três coisas: onde você estava, com quem e o que estava sentindo."
  - Motivo: agora diz o que fazer e quantas coisas anotar.

- `content/prumo/resultado-blocos.md:188` `NA_HORA_ESPERAR` **[nível 1]** **[código]**
  - Atual: "Espere 15 minutos antes de decidir e veja de novo como está. A vontade vem em ondas: sobe, chega no pico e costuma passar em menos de uma hora, mesmo quando parece que não vai passar."
  - Novo: "Espere 15 minutos antes de decidir. A vontade sobe e desce, como uma onda, e costuma passar em menos de uma hora."
  - Motivo: a mesma ideia estava dita três vezes. Mantém os 15 minutos, usados em todo o programa.

- `content/prumo/resultado-blocos.md:191` `NA_HORA_MOTIVO` **[código]**
  - Atual: "Lembre do seu motivo. Vale deixar escrito no celular, com as suas palavras, o que você quer proteger."
  - Novo: "Leia o seu motivo: o que você quer proteger. Deixe escrito no celular, com as suas palavras. Por exemplo: "meu sono", "meus filhos" ou "o dinheiro do aluguel"."
  - Motivo: "motivo" de quê? Faltava exemplo.

- `content/prumo/resultado-blocos.md:194` `NA_HORA_ESTRESSE` **[código]**
  - Atual: "Faça alguma coisa com o corpo por 5 minutos: respirar devagar, contando até 4 para puxar o ar e até 6 para soltar, ou andar um pouco."
  - Novo: "Mexa o corpo por 5 minutos: ande um pouco ou respire devagar. Puxe o ar contando até 4 e solte contando até 6."
  - Motivo: frase longa, com a instrução no meio.

- `content/prumo/resultado-blocos.md:200` `NA_HORA_PESSOAS` **[código]**
  - Atual: "Tenha uma resposta pronta para quando oferecerem e um copo de outra coisa na mão. Se ficar difícil, vale ir embora mais cedo."
  - Novo: "Use a frase pronta para dizer não. Se for bebida, fique com um copo de outra coisa na mão. Se ficar difícil, vá embora mais cedo."
  - Motivo: o copo só serve para bebida. A frase pronta está logo abaixo, no mesmo cartão.

- `content/prumo/resultado-blocos.md:203` `NA_HORA_DINHEIRO` **[código]**
  - Atual: "Deixe menos dinheiro à mão nos dias de risco: tire o cartão da carteira ou deixe o dinheiro numa conta que não fica no seu celular."
  - Novo: "Não compre nem transfira nada nos próximos 15 minutos. Se der, deixe o cartão ou o dinheiro com alguém de confiança."
  - Motivo: o atual é preparo para outro dia, não algo para fazer na hora.

- `content/prumo/resultado-blocos.md:206` `NA_HORA_TEDIO` **[código]**
  - Atual: "Deixe pronta uma lista curta do que fazer quando sobrar tempo: sair, ligar para alguém, ver um episódio, cozinhar."
  - Novo: "Faça uma coisa simples por 15 minutos: sair para andar, ligar para alguém, cozinhar ou ver um episódio."
  - Motivo: na hora da vontade, ninguém monta lista.

- `content/prumo/resultado-blocos.md:209` `NA_HORA_CANSACO` **[código]**
  - Atual: "Cuide do que o corpo está pedindo: comer alguma coisa, tomar água, deitar mais cedo. Se a dor ou a falta de sono são frequentes, vale falar com um médico."
  - Novo: "Cuide do que o corpo está pedindo: coma alguma coisa, tome água ou deite mais cedo. Se a dor ou a falta de sono são frequentes, fale com um médico."
  - Motivo: agora em instrução direta.

- `content/prumo/resultado-blocos.md:212` `NA_HORA_NAO_SEI` **[código]**
  - Atual: "Quando a vontade aparecer, troque de lugar por alguns minutos: sair do cômodo, ir até a rua, tomar um banho."
  - Novo: "Saia de onde você está por alguns minutos: troque de cômodo, vá até a rua ou tome um banho."
  - Motivo: agora em instrução direta.

- `content/prumo/resultado-blocos.md:215` `FRASE_AINDA_NAO_SEI`
  - Atual: ""Eu não preciso decidir nada agora. Só preciso passar por esta vontade.""
  - Novo: ""Não preciso decidir nada agora. Vou esperar essa vontade passar.""
  - Motivo: "passar por esta vontade" não se fala.

- `content/prumo/resultado-blocos.md:218` `FRASE_QUER_DIMINUIR`
  - Atual: ""Hoje eu fico no meu combinado. A vontade passa, e o próximo passo continua sendo meu.""
  - Novo: ""Hoje eu fico no que combinei comigo. Essa vontade passa.""
  - Motivo: "o próximo passo continua sendo meu" é frase de efeito. E a pessoa ainda não fez um combinado.

- `content/prumo/resultado-blocos.md:221` `FRASE_QUER_PARAR`
  - Atual: ""É uma onda. Ela sobe e passa, e eu já atravessei outras.""
  - Novo: ""Essa vontade sobe e passa. Eu já passei por outras.""
  - Motivo: "É uma onda" não se entende sem a explicação.

- `content/prumo/resultado-blocos.md:224` `FRASE_MANTENDO`
  - Atual: ""Dia bom também pede cuidado. Eu sei o que funcionou até aqui.""
  - Novo: ""Já deu certo até aqui. Vou fazer de novo o que funcionou.""
  - Motivo: "Dia bom também pede cuidado" não ajuda na hora da vontade.

- `content/prumo/resultado-blocos.md:227` `FRASE_VOLTOU`
  - Atual: ""Usei, e isso não apaga o caminho. Agora eu paro aqui e volto ao meu plano.""
  - Novo: ""Eu já consegui ficar sem antes. Agora eu espero essa vontade passar.""
  - Motivo: dizia "Usei" num plano para antes de usar.

- `content/prumo/resultado-blocos.md:230` `RECUSA`
  - Atual: "Diga não com firmeza e sem se explicar demais: quanto mais justificativa, mais espaço para insistirem."
  - Novo: "Diga não de um jeito curto. Quanto mais você explica, mais a pessoa insiste."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:231` `RECUSA`
  - Atual: ""Hoje não, valeu. Tô de boa com isso aqui.""
  - Novo: ""Hoje não, valeu. Tô de boa.""
  - Motivo: "com isso aqui" só funciona com um copo na mão.

### 3.6 Um passo para esta semana

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:207` "Um passo para esta semana": manter.

- `content/prumo/resultado-blocos.md:295` `PASSO_ENTENDER`
  - Atual: "Nesta semana, repare em três momentos em que a vontade aparecer: onde você estava, com quem, sentindo o quê. Não precisa mudar nada ainda, só reparar."
  - Novo: "Repare em três vezes em que a vontade aparecer e anote no celular: onde você estava, com quem e o que estava sentindo. Não precisa mudar nada ainda."
  - Motivo: faltava dizer onde anotar.

- `content/prumo/resultado-blocos.md:298` `PASSO_RISCOS`
  - Atual: "Escolha um dos cuidados acima e use na próxima vez. Um só já faz diferença."
  - Novo: "Escolha um cuidado da lista de menos risco, mais abaixo, e siga na próxima vez."
  - Motivo: dizia "acima", mas a lista fica abaixo e fechada em "Ver detalhes".

- `content/prumo/resultado-blocos.md:301` `PASSO_USAR_MENOS` **[clínica]** **[dono]**
  - Atual: "Escolha um combinado pequeno para esta semana, como um dia a menos ou um limite por vez, e anote no celular. No fim da semana, veja como foi, sem se julgar."
  - Novo: "Escolha um combinado para esta semana: ficar dias sem usar ou ter um máximo por dia. Por exemplo: não usar na segunda e na terça, ou até 2 latas por dia. Anote no celular e, no fim da semana, veja como foi."
  - Motivo: aqui estava o "um limite por vez". Agora são os dois tipos de combinado do programa, com exemplo. Não mostrar para calmante, opioide, remédio que não sabe qual e álcool com o corpo reagindo (pergunta 2).

- `content/prumo/resultado-blocos.md:304` `PASSO_DAR_UM_TEMPO` **[clínica]** **[dono]**
  - Atual: "Escolha quantos dias quer testar sem usar, de 3 a 30, e marque no calendário. Se o corpo reage quando você fica sem, fale com um médico antes de começar."
  - Novo: "Escolha em quais dias desta semana você vai ficar sem usar e marque no calendário. Por exemplo: segunda, terça e quarta. Se o corpo reage quando você fica sem, fale com um médico antes de começar."
  - Motivo: "de 3 a 30 dias" não cabe em "um passo para esta semana", nem no combinado do programa. Mesma ressalva: depende da pergunta 2.

- `content/prumo/resultado-blocos.md:307` `PASSO_PARAR` **[clínica]** **[dono]**
  - Atual: "Conte para uma pessoa de confiança que você decidiu parar, ou procure um profissional para ter apoio desde o começo. Se o corpo reage quando você fica sem, fale com um médico antes de parar."
  - Novo: "Conte para alguém de confiança que você decidiu parar, ou fale com um profissional para ter apoio desde o começo. Se o corpo reage quando você fica sem, fale com um médico antes de parar."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:310` `PASSO_VONTADE`
  - Atual: "Copie o seu plano para quando a vontade apertar e deixe no celular, num lugar fácil de achar. Use na próxima vez, e repare no que ajudou."
  - Novo: "Toque em "Copiar plano", cole nas notas do celular e use quando a vontade vier. Depois, anote o que ajudou."
  - Motivo: agora diz como copiar e onde guardar.

### 3.7 "Ver detalhes"

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:213` **[dono]**
  - Atual: "Ver detalhes"
  - Novo: "Ver mais do resultado"
  - Motivo: detalhes de quê? O melhor é tirar a lista de menos risco daqui (seção 5).

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:214`
  - Atual: "O que joga a seu favor"
  - Novo: "O que já ajuda você"
  - Motivo: expressão de efeito.

- `content/prumo/resultado-blocos.md:62` `FAVOR_QUER_MUDAR`
  - Atual: "Você já sabe que quer mudar alguma coisa. Esse é o ponto de partida mais forte que existe."
  - Novo: "Você já sabe que quer mudar. Isso ajuda a escolher por onde começar."
  - Motivo: "o ponto de partida mais forte que existe" é exagero.

- `content/prumo/resultado-blocos.md:65` `FAVOR_MANTENDO`
  - Atual: "Você já conseguiu diminuir ou parar. O que funcionou até aqui é informação valiosa para o que vem agora."
  - Novo: "Você já conseguiu diminuir ou parar. O que funcionou até aqui continua servindo."
  - Motivo: "informação valiosa" é linguagem de relatório.

- `content/prumo/resultado-blocos.md:68` `FAVOR_TENTANDO`
  - Atual: "Você está tentando agora. Ter um plano para os momentos difíceis pode fazer essa tentativa durar mais."
  - Novo: "Você está tentando agora. Um plano para os momentos difíceis pode ajudar essa tentativa a durar mais."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:71` `FAVOR_JA_CONSEGUIU`
  - Atual: "Você já ficou um tempo sem usar ou usando menos. Isso mostra que mudar é possível para você, mesmo depois de uma volta."
  - Novo: "Você já ficou um tempo sem usar ou usando menos. Dá para tentar de novo com o que você aprendeu."
  - Motivo: "depois de uma volta" não se entende, e aparece para quem não voltou.

- `content/prumo/resultado-blocos.md:74` `FAVOR_TEM_APOIO`
  - Atual: "Você tem com quem contar. Apoio de gente próxima é uma das coisas que mais ajudam a mudança a durar."
  - Novo: "Você tem com quem contar. Ter alguém por perto ajuda muito quando fica difícil."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:77` `FAVOR_PERCEBEU_CEDO`
  - Atual: "Você percebeu cedo: quanto antes a gente mexe num hábito, mais fácil fica mudar o rumo."
  - Novo: "Faz pouco tempo que isso te preocupa, e você já veio olhar."
  - Motivo: "mexe num hábito" e "mudar o rumo" são vagos, e "mais fácil" é promessa.

- `content/prumo/resultado-blocos.md:80` `FAVOR_SABE_O_QUE_RESOLVE`
  - Atual: "Você já sabe o que isso resolve na hora. Isso é meio caminho para achar outros jeitos de cuidar disso."
  - Novo: "Você já sabe o que busca quando a vontade vem. Assim fica mais fácil achar outra coisa que também ajude."
  - Motivo: "isso", "disso" e "meio caminho" na mesma frase.

- `content/prumo/resultado-blocos.md:83` `FAVOR_ESTA_BUSCANDO`
  - Atual: "Você veio buscar outro jeito, em vez de deixar como está. Isso já é um passo, mesmo que ainda não pareça."
  - Novo: "Você respondeu tudo e parou para pensar no assunto. Isso já é um passo."
  - Motivo: "mesmo que ainda não pareça" sobra.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:221`
  - Atual: "Ponto de atenção"
  - Novo: "Bom saber"
  - Motivo: linguagem de relatório.

- `content/prumo/resultado-blocos.md:91` `ATENCAO_AINDA_NAO_SEI`
  - Atual: "Não precisa decidir nada agora. O primeiro passo é olhar com honestidade o que isso te dá e o que cobra, sem pressa e sem se cobrar."
  - Novo: "Você não precisa decidir nada agora. Por enquanto, repare no que o uso te dá e no que ele te custa."
  - Motivo: "olhar com honestidade" e "sem se cobrar" pesam sem ajudar.

- `content/prumo/resultado-blocos.md:94` `ATENCAO_QUER_DIMINUIR`
  - Atual: "Diminuir funciona melhor com um combinado concreto do que com a ideia de "usar menos". Quanto, quando e onde: quanto mais claro, mais fácil de cumprir e de perceber se está dando certo."
  - Novo: "Diminuir fica mais fácil com um combinado claro do que com a ideia de "usar menos". Diga os dias e a quantidade. Por exemplo: só no sábado, até 2 latas."
  - Motivo: faltava exemplo.

- `content/prumo/resultado-blocos.md:97` `ATENCAO_QUER_PARAR`
  - Atual: "Parar só na força de vontade costuma não durar, porque o uso resolvia alguma coisa. Ajuda mais ter um plano para os momentos difíceis e outros jeitos de cuidar do que o uso resolvia."
  - Novo: "Parar só na força de vontade costuma durar pouco. Ajuda mais saber o que fazer na hora da vontade e achar outras formas de ter o que você buscava no uso."
  - Motivo: "o que o uso resolvia" estava repetido duas vezes.

- `content/prumo/resultado-blocos.md:100` `ATENCAO_MANTENDO`
  - Atual: "Manter costuma ser mais difícil do que começar, principalmente quando a vida aperta ou quando bate a confiança de que agora está tudo sob controle. Vale manter o plano por perto mesmo nos dias bons."
  - Novo: "Manter também dá trabalho, principalmente quando a vida aperta ou quando parece que já está tudo resolvido. Deixe o plano por perto mesmo nos dias bons."
  - Motivo: tira a comparação "mais difícil do que começar", que desanima.

- `content/prumo/resultado-blocos.md:103` `ATENCAO_VOLTOU`
  - Atual: "Depois de uma volta, é comum pensar "já estraguei tudo, então tanto faz". É esse pensamento que costuma fazer uma escorregada virar semanas de uso. Dá para retomar hoje, sem esperar a segunda-feira."
  - Novo: "Quem volta a usar costuma pensar "já estraguei tudo, então tanto faz". Esse pensamento pode fazer uma escorregada virar semanas de uso. Dá para retomar hoje, sem esperar a segunda-feira."
  - Motivo: "uma volta" não se entende.

- `content/prumo/resultado-blocos.md:111` `TITULO_GANHO_USO`
  - Atual: "O que o uso resolve, e o que ele cobra"
  - Novo: "O que o uso te dá e o que ele te custa"
  - Motivo: "resolve" e "cobra" pedem interpretação. É o mesmo nome das revisões A e E.

- `content/prumo/resultado-blocos.md:114` `TITULO_GANHO_APOSTAS`
  - Atual: "O que a aposta resolve, e o que ela cobra"
  - Novo: "O que a aposta te dá e o que ela te custa"
  - Motivo: igual.

- `content/prumo/resultado-blocos.md:117` `GANHO_RELAXAR`
  - Atual: "Você contou que, na hora, isso te ajuda a relaxar ou a desligar a cabeça. Faz sentido: depois de um dia pesado, todo mundo quer uma saída rápida."
  - Novo: "Você contou que busca relaxar ou desligar a cabeça. Depois de um dia pesado, todo mundo quer uma saída rápida."
  - Motivo: tira "isso". O texto serve para uso e para apostas.

- `content/prumo/resultado-blocos.md:120` `GANHO_ESQUECER`
  - Atual: "Você contou que, na hora, isso ajuda a esquecer o que dói. Faz sentido buscar alívio quando alguma coisa machuca, e esse alívio é real, mesmo que dure pouco."
  - Novo: "Você contou que busca esquecer o que dói. Esse alívio é real, mesmo que dure pouco."
  - Motivo: a mesma ideia estava dita duas vezes.

- `content/prumo/resultado-blocos.md:123` `GANHO_SOCIAL`
  - Atual: "Você contou que isso te deixa mais à vontade com as pessoas. Faz sentido: se sentir parte de um grupo é uma necessidade de qualquer pessoa."
  - Novo: "Você contou que busca ficar mais à vontade com as pessoas. Todo mundo quer se sentir parte de um grupo."
  - Motivo: "é uma necessidade de qualquer pessoa" soa de manual.

- `content/prumo/resultado-blocos.md:126` `GANHO_ENERGIA`
  - Atual: "Você contou que isso te dá energia ou ajuda a aguentar o ritmo. Faz sentido, principalmente quando a rotina pede mais do que dá para dar."
  - Novo: "Você contou que busca energia para aguentar o ritmo. Dá para entender, principalmente quando a rotina pede mais do que você consegue dar."
  - Motivo: "pede mais do que dá para dar" trava a leitura.

- `content/prumo/resultado-blocos.md:129` `GANHO_DORMIR`
  - Atual: "Você contou que isso te ajuda a dormir. Faz sentido querer descansar, e noites ruins pesam em tudo."
  - Novo: "Você contou que busca conseguir dormir. Dá para entender: noite ruim pesa em tudo."
  - Motivo: mais curto.

- `content/prumo/resultado-blocos.md:132` `GANHO_VIRAR_O_JOGO`
  - Atual: "Você contou que o que pesa é a esperança de virar o jogo. Faz sentido querer resolver a vida de uma vez, principalmente quando o dinheiro aperta."
  - Novo: "Você contou que busca ganhar ou recuperar dinheiro. Dá para entender a vontade de resolver tudo de uma vez, principalmente quando o dinheiro aperta."
  - Motivo: "o que pesa é a esperança de virar o jogo" é confuso.

- `content/prumo/resultado-blocos.md:135` `GANHO_NAO_SEI`
  - Atual: "Você não sabe dizer o que isso resolve, e tudo bem. Muita gente só descobre quando começa a reparar nos momentos em que a vontade aparece."
  - Novo: "Você ainda não sabe dizer o que busca, e tudo bem. Muita gente só percebe quando começa a reparar nas horas em que a vontade aparece."
  - Motivo: igual aos outros.

- `content/prumo/resultado-blocos.md:138` `CUSTOS_TITULO`
  - Atual: "O que você contou que isso tem cobrado"
  - Novo: "O que já te custou"
  - Motivo: o título de cima já diz o assunto.

- `content/prumo/resultado-blocos.md:153` `CUSTO_RISCOS`
  - Atual: "Situações de risco."
  - Novo: "Situações de risco, como dirigir depois de usar."
  - Motivo: sozinho, "situações de risco" não diz nada. O exemplo é o da opção.

- `content/prumo/resultado-blocos.md:156` `CUSTO_NADA_AINDA`
  - Atual: "Você contou que isso ainda não cobrou nada, mas que te preocupa. Prestar atenção antes do prejuízo é um jeito inteligente de se cuidar."
  - Novo: "Você contou que ainda não perdeu nada com isso, mas que te preocupa. Dá para cuidar agora, antes que custe."
  - Motivo: "jeito inteligente de se cuidar" soa condescendente.

- `content/prumo/resultado-blocos.md:159` `GANHO_FECHO`
  - Atual: "Isso resolve rápido, mas por pouco tempo, e depois costuma cobrar. Parar sem cuidar do que o uso resolvia é o que mais leva a voltar. Por isso o caminho não passa só por tirar o uso: passa por achar outros jeitos de cuidar disso."
  - Novo: "O alívio vem rápido e dura pouco. Se você só tira o uso e não põe nada no lugar, a vontade tende a voltar. Por isso vale ir achando outras coisas que também te deem o que você busca."
  - Motivo: tinha "não é só X, é Y", "isso" e "disso".

### 3.8 Lista de menos risco

- `content/prumo/resultado-blocos.md:239` `RD_TITULO_USO` **[nível 1]**
  - Atual: "Se for usar, um jeito de usar com menos risco"
  - Novo: "Se for usar, com menos risco"
  - Motivo: "usar" aparecia duas vezes.

- `content/prumo/resultado-blocos.md:242` `RD_TITULO_APOSTAS` **[nível 1]**
  - Atual: "Se for apostar, um jeito de apostar com menos risco"
  - Novo: "Se for apostar, com menos risco"
  - Motivo: igual.

- `content/prumo/resultado-blocos.md:245` `RD_INTRO_USO` **[nível 1]**
  - Atual: "Mudar leva tempo, e enquanto isso o que importa é você ficar bem. Se for usar, estes cuidados diminuem os riscos."
  - Novo: "Se for usar, estes cuidados diminuem os riscos."
  - Motivo: "Mudar leva tempo, e enquanto isso" só enrola.

- `content/prumo/resultado-blocos.md:248` `RD_INTRO_APOSTAS` **[nível 1]**
  - Atual: "Mudar leva tempo, e enquanto isso o que importa é proteger você e o seu dinheiro. Se for apostar, estes cuidados diminuem o prejuízo."
  - Novo: "Se for apostar, estes cuidados diminuem o prejuízo."
  - Motivo: igual.

- `content/prumo/resultado-blocos.md:252` `RD_ALCOOL` **[nível 1]**
  - Atual: "Combine com você, antes, quanto vai beber, e conte as doses."
  - Novo: "Decida antes qual é o seu máximo e conte as doses. Uma dose é uma lata de cerveja, uma taça de vinho ou uma dose de destilado."
  - Motivo: "dose" não era explicada. A definição é a do diário (lib/prumo/diario.ts:25).

- `content/prumo/resultado-blocos.md:258` `RD_MACONHA` **[nível 1]**
  - Atual: "Comece com pouco. Com comestíveis, o efeito pode levar até 4 horas para chegar inteiro: não repita antes disso."
  - Novo: "Comece com pouco. Se for comer (brigadeiro, biscoito), o efeito pode levar até 4 horas para chegar inteiro: não repita antes disso."
  - Motivo: "comestíveis" é termo traduzido.

- `content/prumo/resultado-blocos.md:267` `RD_COCAINA_CRACK` **[nível 1]**
  - Atual: "Combine antes um limite e dê intervalos, porque a vontade de usar mais costuma crescer durante o uso."
  - Novo: "Decida antes qual é o seu máximo e faça pausas: a vontade de usar mais costuma crescer durante o uso."
  - Motivo: "limite" vira "máximo".

- `content/prumo/resultado-blocos.md:272` `RD_REMEDIOS` **[nível 1]**
  - Atual: "Evite usar sem ninguém por perto."
  - Novo: "Use com alguém por perto."
  - Motivo: "evite sem ninguém" tem duas negativas.

- `content/prumo/resultado-blocos.md:277` `RD_OUTRAS_DROGAS` **[nível 1]**
  - Atual: "Evite usar sem ninguém por perto, e combine com alguém o que fazer se você passar mal."
  - Novo: "Use com alguém por perto e combine com essa pessoa o que fazer se você passar mal."
  - Motivo: igual.

- `content/prumo/resultado-blocos.md:283` `RD_APOSTAS` **[nível 1]**
  - Atual: "Defina antes quanto pode perder, e pare quando chegar nesse valor."
  - Novo: "Decida antes quanto aceita perder, e pare quando chegar nesse valor."
  - Motivo: "pode perder" parece autorização.

### 3.9 Avisos por substância

#### Opioides e remédio que a pessoa não sabe qual é

- `content/prumo/resultado-blocos.md:319` `AVISO_OPIOIDE_TITULO` **[nível 1]**
  - Atual: "Sobre opioide, três coisas antes de qualquer plano"
  - Novo: "Remédio forte para dor, heroína e fentanil: os cuidados"
  - Motivo: "três coisas antes de qualquer plano" não diz nada.

- `content/prumo/resultado-blocos.md:322` `AVISO_OPIOIDE` **[nível 1]**
  - Atual: "Você contou que usa opioide, como tramadol, codeína, morfina, oxicodona, heroína ou fentanil. O perigo maior é a respiração ficar lenta demais, e isso fica bem mais provável quando o opioide se mistura com álcool, calmante, remédio para dormir ou cetamina."
  - Novo: "Você contou que usa remédio forte para dor (como tramadol, codeína ou morfina), heroína ou fentanil. São todos opioides. O maior perigo é a respiração ficar lenta demais, e misturar com álcool, calmante, remédio para dormir ou cetamina aumenta muito esse risco."
  - Motivo: explica a palavra opioide, que volta em outros avisos.

- `content/prumo/resultado-blocos.md:323` `AVISO_OPIOIDE` **[nível 1]**
  - Atual: "Depois de alguns dias sem usar, o corpo perde parte da tolerância. A dose de antes pode ser demais, e esse é o momento de maior risco, inclusive para quem decidiu parar e escorregou."
  - Novo: "Depois de alguns dias sem usar, o corpo desacostuma, e a dose de antes pode ser demais. É o momento de maior risco, também para quem decidiu parar e escorregou."
  - Motivo: "perde parte da tolerância" é termo técnico.

- `content/prumo/resultado-blocos.md:324` `AVISO_OPIOIDE` **[nível 1]**
  - Atual: "Se a respiração ficar muito lenta ou com pausas, se a pessoa não acordar quando chamam, ou se lábios e pontas dos dedos ficarem arroxeados, é emergência: ligue 192, deite a pessoa de lado e fique junto até a ajuda chegar. Vale combinar isso com alguém de confiança antes."
  - Novo: "É emergência se a respiração ficar muito lenta ou com pausas, se a pessoa não acordar quando chamam ou se os lábios ou as pontas dos dedos ficarem arroxeados. Ligue 192, deite a pessoa de lado e fique junto até a ajuda chegar. Combine isso antes com alguém de confiança."
  - Motivo: o aviso de emergência vem primeiro, e a ação ganha frase própria.

- `content/prumo/resultado-blocos.md:328` `AVISO_TRAMADOL_TITULO` **[nível 1]**
  - Atual: "Se é tramadol"
  - Novo: "Se for tramadol"
  - Motivo: mais natural.

- `content/prumo/resultado-blocos.md:331` `AVISO_TRAMADOL` **[nível 1]**
  - Atual: "O tramadol pode causar convulsão mesmo na dose da bula. Misturado com alguns antidepressivos, pode causar a síndrome serotoninérgica, com tremor, febre, diarreia e agitação."
  - Novo: "O tramadol pode causar convulsão mesmo na dose da bula. Junto com alguns antidepressivos, pode causar uma reação grave (síndrome serotoninérgica), com tremor, febre, diarreia e agitação."
  - Motivo: o nome técnico vinha sem explicação.

- `content/prumo/resultado-blocos.md:332` `AVISO_TRAMADOL` **[nível 1]**
  - Atual: "Se você toma antidepressivo, conte para quem prescreve. Convulsão, ou febre com agitação, é 192."
  - Novo: "Se você toma antidepressivo, conte para o médico que receitou. Com convulsão, ou febre com agitação, ligue 192."
  - Motivo: "é 192" não diz o que fazer.

- `content/prumo/resultado-blocos.md:339` `AVISO_JA_TEVE` **[nível 1]**
  - Atual: "Ter passado por isso é o sinal mais forte de que pode acontecer de novo, e a próxima vez pode ser mais grave. Antes de qualquer plano, vale uma conversa com um [médico](#profissionais:psiquiatra), e o [psiquiatra parceiro](#profissionais:psiquiatra) é o caminho mais curto."
  - Novo: "Quem já passou por isso corre mais risco de passar de novo, e a próxima vez pode ser mais grave. Antes de mudar o uso, fale com um [médico](#profissionais:psiquiatra), na UBS, no CAPS AD ou com um [psiquiatra parceiro](#profissionais:psiquiatra)."
  - Motivo: "o caminho mais curto" vendia o parceiro num aviso de segurança.

- `content/prumo/resultado-blocos.md:340` `AVISO_JA_TEVE` **[nível 1]**
  - Atual: "Combine com alguém de confiança o que fazer se acontecer: ligar 192, deitar a pessoa de lado e ficar junto."
  - Novo: "Combine com alguém de confiança o que fazer se acontecer: ligar 192, deitar você de lado e ficar junto até a ajuda chegar."
  - Motivo: "deitar a pessoa de lado": a pessoa é quem lê.

- `content/prumo/resultado-blocos.md:344` `PARAR_OPIOIDE_TITULO` **[nível 1]**
  - Atual: "Se você quer parar ou dar um tempo"
  - Novo: "Se você pensa em parar com o opioide"
  - Motivo: não dizia qual substância. E aparece também para quem não marcou que quer parar.

- `content/prumo/resultado-blocos.md:347` `PARAR_OPIOIDE` **[nível 1]**
  - Atual: "Parar opioide de uma vez, depois de uso diário, costuma ser muito desconfortável: suor, dor no corpo, diarreia e noites sem dormir por alguns dias. Em geral isso não ameaça a vida como a retirada de calmante. O risco está no depois, porque é comum voltar para aliviar o mal-estar, e voltar depois de dias sem usar é quando a dose de antes pode ser demais."
  - Novo: "Depois de uso diário, parar de uma vez costuma ser muito ruim por alguns dias: suor, dor no corpo, diarreia e noites sem dormir. Em geral isso não ameaça a vida, como pode acontecer com calmante. O maior risco vem depois: muita gente volta a usar para aliviar o mal-estar, e a dose de antes pode ser demais para o corpo."
  - Motivo: parágrafo difícil de seguir.

- `content/prumo/resultado-blocos.md:348` `PARAR_OPIOIDE` **[nível 1]**
  - Atual: "O que mais reduz o risco de morte, segundo os estudos, é o tratamento com remédio feito com [médico](#profissionais:psiquiatra), com metadona ou buprenorfina. O acesso varia muito de cidade para cidade, e o [psiquiatra parceiro](#profissionais:psiquiatra) e o CAPS AD avaliam o que existe perto de você."
  - Novo: "O que mais reduz o risco de morte, segundo os estudos, é o tratamento com metadona ou buprenorfina, receitado por [médico](#profissionais:psiquiatra). O acesso muda muito de uma cidade para outra. O CAPS AD e o [psiquiatra parceiro](#profissionais:psiquiatra) podem ver o que existe perto de você."
  - Motivo: frase longa.

- `content/prumo/resultado-blocos.md:349` `PARAR_OPIOIDE` **[nível 1]**
  - Atual: "Se você quer um tempo sem usar, vale planejar com um [médico](#profissionais:psiquiatra) antes de começar."
  - Novo: "Se você quer ficar um tempo sem usar, planeje com um [médico](#profissionais:psiquiatra) antes de começar."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:364` `AVISO_REMEDIO_INDEFINIDO_TITULO` **[nível 1]**
  - Atual: "Quando você não sabe qual é o remédio"
  - Novo: "Se você não sabe qual é o remédio"
  - Motivo: igual aos outros títulos.

- `content/prumo/resultado-blocos.md:367` `AVISO_REMEDIO_INDEFINIDO` **[nível 1]**
  - Atual: "Enquanto não se sabe qual é, vale o cuidado dos dois tipos mais comuns. Se for calmante ou remédio para dormir, parar de uma vez pode causar convulsão, então a retirada precisa de médico. Se for remédio para dor com opioide, o risco maior é a respiração ficar lenta demais, principalmente junto com álcool."
  - Novo: "Enquanto você não sabe qual é, siga os cuidados dos dois tipos mais comuns. Se for calmante ou remédio para dormir, parar de uma vez pode causar convulsão: só pare com médico. Se for remédio forte para dor, a respiração pode ficar lenta demais, principalmente junto com álcool."
  - Motivo: agora diz o que fazer em cada caso.

- `content/prumo/resultado-blocos.md:368` `AVISO_REMEDIO_INDEFINIDO` **[nível 1]**
  - Atual: "O caminho mais curto é levar a caixa, ou uma foto dela, numa consulta. Com o nome na mão, a orientação fica muito mais precisa."
  - Novo: "Leve a caixa, ou uma foto dela, a uma consulta na UBS. Sabendo o nome, dá para orientar melhor."
  - Motivo: "com o nome na mão" e "o caminho mais curto" são enfeite. O módulo 1 já manda à UBS.

- `content/prumo/resultado-blocos.md:369` `AVISO_REMEDIO_INDEFINIDO` **[nível 1]**
  - Atual: "Respiração muito lenta, pessoa que não acorda, ou convulsão: 192."
  - Novo: "Respiração muito lenta, pessoa que não acorda ou convulsão: ligue 192."
  - Motivo: "192" solto não diz o que fazer.

#### Estimulantes e metanfetamina

- `content/prumo/resultado-blocos.md:373` `AVISO_ESTIMULANTE_TITULO` **[nível 1]**
  - Atual: "Sobre estimulante"
  - Novo: "Cocaína, crack e outros estimulantes: quando ligar 192"
  - Motivo: "Sobre estimulante" não diz nada.

- `content/prumo/resultado-blocos.md:376` `AVISO_ESTIMULANTE` **[nível 1]**
  - Atual: "Dor no peito, falta de ar, batimento muito acelerado, convulsão, pele muito quente com confusão, fala enrolada ou fraqueza de um lado do corpo são emergência, mesmo em pessoa jovem e sem problema de saúde antes: ligue 192."
  - Novo: "Ligue 192 se tiver dor no peito, falta de ar, coração muito acelerado, convulsão, pele muito quente com confusão, fala enrolada ou fraqueza de um lado do corpo. Pode acontecer com gente jovem e sem problema de saúde."
  - Motivo: a ação vinha só no fim.

- `content/prumo/resultado-blocos.md:377` `AVISO_ESTIMULANTE` **[nível 1]**
  - Atual: "Depois do uso vem a descida, com tristeza funda e muito cansaço. Se aparecerem pensamentos de se machucar, ligue 188 ou 192 e fique com alguém por perto."
  - Novo: "Quando o efeito passa, podem vir uma tristeza forte e muito cansaço. Se pensar em se machucar, ligue 188 ou 192 e fique com alguém por perto."
  - Motivo: "a descida" é gíria sem explicação.

- `content/prumo/resultado-blocos.md:381` `AVISO_METANFETAMINA_TITULO` **[nível 1]**
  - Atual: "Sobre metanfetamina"
  - Novo: "Metanfetamina: quando buscar ajuda"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:384` `AVISO_METANFETAMINA` **[nível 1]**
  - Atual: "Com metanfetamina, o efeito dura muitas horas, e o que mais pesa são os dias sem dormir e sem comer. Nessa fase pode aparecer desconfiança forte, a sensação de que estão vigiando você, vozes ou coisas que mais ninguém vê. Isso é efeito da substância, costuma melhorar com sono e descanso, mas em algumas pessoas dura mais."
  - Novo: "O efeito dura muitas horas, e o que mais pesa são os dias sem dormir e sem comer. Nessa fase podem aparecer uma desconfiança forte, a sensação de que tem alguém vigiando, vozes ou coisas que mais ninguém vê. Costuma melhorar com sono e descanso, mas em algumas pessoas demora mais."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:385` `AVISO_METANFETAMINA` **[nível 1]**
  - Atual: "Se isso acontecer, procure uma UPA ou ligue 192, principalmente se vier agitação forte ou pensamento de se machucar. Fique com alguém por perto até passar."
  - Novo: "Se isso acontecer, vá a uma UPA ou ligue 192, principalmente com agitação forte ou pensamento de se machucar. Fique com alguém por perto até passar."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:388` `PARAR_METANFETAMINA_TITULO`
  - Atual: "Se você quer parar ou dar um tempo da metanfetamina"
  - Novo: "Se você quer parar com a metanfetamina"
  - Motivo: mais curto.

- `content/prumo/resultado-blocos.md:391` `PARAR_METANFETAMINA`
  - Atual: "Parar metanfetamina não traz risco de vida pela abstinência, mas os primeiros dias trazem muito sono, cansaço e humor baixo. É nessa fase que pensamentos de se machucar podem aparecer, então vale passar esse período com alguém por perto. Se aparecerem, 188 ou 192."
  - Novo: "Parar não costuma ameaçar a vida, mas os primeiros dias trazem muito sono, cansaço e tristeza. É nessa fase que pode vir pensamento de se machucar. Fique com alguém por perto e, se vier, ligue 188 ou 192."
  - Motivo: "risco de vida pela abstinência" e "humor baixo" são termos técnicos.

- `content/prumo/resultado-blocos.md:392` `PARAR_METANFETAMINA` **[clínica]**
  - Atual: "Não há remédio aprovado para a dependência de metanfetamina. Uma combinação de naltrexona e bupropiona ajudou parte das pessoas em um ensaio grande publicado em 2021, e alguns psiquiatras a usam fora da bula. A base continua sendo a terapia e o reforço dos dias sem usar, que é o que o Prumo faz."
  - Novo: "Ainda não existe remédio aprovado para isso. A base do tratamento é a terapia, com psicólogo ou no CAPS AD."
  - Motivo: dizia que terapia "é o que o Prumo faz", e a oferta diz que o Prumo não é atendimento. O estudo de 2021 não ajuda quem lê.

#### Ecstasy, MD ou bala

- `content/prumo/resultado-blocos.md:416` `AVISO_MDMA_TITULO` **[nível 1]**
  - Atual: "Sobre ecstasy, MD ou bala"
  - Novo: "Ecstasy, MD ou bala: os dois maiores riscos"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:419` `AVISO_MDMA` **[nível 1]**
  - Atual: "Você contou que usa MDMA. Dois riscos aparecem mais com ele do que com outros estimulantes, e os dois são de vida: a temperatura do corpo subir demais, e o sódio do sangue cair demais por beber água demais de uma vez."
  - Novo: "Ecstasy, MD e bala são nomes do MDMA. Os dois maiores riscos ameaçam a vida: o corpo esquentar demais, e o sódio do sangue cair demais por beber muita água de uma vez."
  - Motivo: a pessoa marcou "bala" e lia "você usa MDMA".

- `content/prumo/resultado-blocos.md:420` `AVISO_MDMA` **[nível 1]**
  - Atual: "Por isso o cuidado fica no meio. Água aos poucos e pausa em lugar fresco, sem desidratar e sem encharcar."
  - Novo: "Por isso, beba água aos poucos, sem exagerar, e faça pausas em lugar fresco."
  - Motivo: "o cuidado fica no meio" e "sem encharcar" não se entendem.

- `content/prumo/resultado-blocos.md:421` `AVISO_MDMA` **[nível 1]**
  - Atual: "Pele muito quente com confusão, convulsão, rigidez no corpo, ou dor de cabeça forte com vômito e sonolência, é 192. Diga para quem atender que foi MDMA, porque o atendimento muda."
  - Novo: "Ligue 192 com pele muito quente e confusão, convulsão, corpo rígido, ou dor de cabeça forte com vômito e sonolência. Avise que foi MDMA, porque o atendimento muda."
  - Motivo: a ação vem primeiro.

- `content/prumo/resultado-blocos.md:435` `AVISO_SEROTONINA_TITULO` **[nível 1]**
  - Atual: "Sobre misturar MDMA com tramadol ou com antidepressivo"
  - Novo: "MDMA com tramadol ou com antidepressivo"
  - Motivo: "Sobre misturar" sobra.

- `content/prumo/resultado-blocos.md:438` `AVISO_SEROTONINA` **[nível 1]**
  - Atual: "MDMA e tramadol mexem os dois na serotonina, e antidepressivo também. Juntos, podem causar a síndrome serotoninérgica, com tremor, rigidez, febre, agitação e confusão, e ela pode ser grave."
  - Novo: "MDMA, tramadol e antidepressivo mexem na serotonina, uma substância do cérebro. Juntos, podem causar uma reação grave (síndrome serotoninérgica), com tremor, corpo rígido, febre, agitação e confusão."
  - Motivo: termos sem explicação.

- `content/prumo/resultado-blocos.md:439` `AVISO_SEROTONINA` **[nível 1]**
  - Atual: "Se você toma antidepressivo, conte isso para quem prescreve antes de qualquer plano."
  - Novo: "Se você toma antidepressivo, conte para o médico que receitou."
  - Motivo: "quem prescreve" e "antes de qualquer plano" sobram.

- `content/prumo/resultado-blocos.md:440` `AVISO_SEROTONINA` **[nível 1]**
  - Atual: "Febre com agitação, tremor ou rigidez depois de usar é 192."
  - Novo: "Febre com agitação, tremor ou corpo rígido depois de usar: ligue 192."
  - Motivo: "é 192" não diz o que fazer.

#### LSD, cogumelo, ayahuasca e DMT

- `content/prumo/resultado-blocos.md:444` `AVISO_PSICODELICO_TITULO` **[nível 1]**
  - Atual: "Sobre LSD, cogumelo, ayahuasca e DMT"
  - Novo: "LSD, cogumelo, ayahuasca e DMT: cuidados na hora"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:447` `AVISO_PSICODELICO` **[nível 1]**
  - Atual: "O risco maior aqui não costuma ser o corpo, é o que acontece em volta: queda, acidente, trânsito, decisão tomada no meio do efeito. Lugar conhecido e alguém sóbrio por perto mudam mais o resultado do que qualquer outra coisa."
  - Novo: "O maior risco costuma ser acidente durante o efeito: queda, trânsito ou uma decisão tomada na hora errada. Lugar conhecido e alguém sóbrio por perto ajudam muito."
  - Motivo: era "não é X, é Y".

- `content/prumo/resultado-blocos.md:448` `AVISO_PSICODELICO` **[nível 1]**
  - Atual: "Duas situações pedem atenção de verdade. Em quem tem esquizofrenia ou transtorno bipolar, ou histórico disso na família, pode desencadear uma crise. E o que é vendido como LSD nem sempre é LSD: existe substância parecida, no mesmo papel, que faz mal em dose muito menor."
  - Novo: "Mais dois cuidados. Se você ou alguém da família tem esquizofrenia ou transtorno bipolar, o uso pode provocar uma crise. E o que vendem como LSD nem sempre é LSD: existe outra substância, no mesmo papel, que faz mal em dose muito menor."
  - Motivo: "pode desencadear" vinha sem dizer o quê.

- `content/prumo/resultado-blocos.md:449` `AVISO_PSICODELICO` **[nível 1]**
  - Atual: "Se o medo não passar, ou se vier agitação forte e fala desconexa que continua depois do efeito, procure uma UPA ou ligue 192."
  - Novo: "Se o medo não passar, ou se a agitação forte e a fala sem sentido continuarem depois do efeito, vá a uma UPA ou ligue 192."
  - Motivo: "fala desconexa" é termo técnico.

#### Cetamina

- `content/prumo/resultado-blocos.md:463` `AVISO_CETAMINA_TITULO` **[nível 1]**
  - Atual: "Sobre cetamina"
  - Novo: "Cetamina: cuidados na hora e com a bexiga"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:466` `AVISO_CETAMINA` **[nível 1]**
  - Atual: "Você contou que usa cetamina. O efeito tira a noção do corpo e da dor, então o risco imediato é se machucar sem perceber, cair ou se afogar em banho ou piscina. Misturada com álcool, opioide ou calmante, a respiração pode ficar lenta demais, e isso é 192."
  - Novo: "A cetamina tira a noção do corpo e da dor. Na hora, o risco é se machucar sem perceber, cair ou se afogar no banho ou na piscina. Com álcool, opioide ou calmante, a respiração pode ficar lenta demais: nesse caso, ligue 192."
  - Motivo: "e isso é 192" não diz o que fazer.

- `content/prumo/resultado-blocos.md:467` `AVISO_CETAMINA` **[nível 1]**
  - Atual: "Com uso frequente, o que mais aparece é a bexiga: vontade de urinar o tempo todo, ardência, sangue na urina e dor na barriga. Tem nome, cistite por cetamina, e costuma melhorar quando o uso diminui ou para. Se já está acontecendo, vale consultar um urologista e contar o uso com clareza, porque o tratamento muda."
  - Novo: "Com uso frequente, o problema mais comum é na bexiga: vontade de urinar o tempo todo, ardência, sangue na urina e dor na barriga. Costuma melhorar quando o uso diminui ou para. Se você já sente isso, procure um urologista e conte do uso, porque o tratamento muda."
  - Motivo: "Tem nome, cistite por cetamina" não ajuda quem lê.

- `content/prumo/resultado-blocos.md:468` `AVISO_CETAMINA` **[nível 1]**
  - Atual: "Se você usa cetamina ou escetamina prescrita por médico, a dúvida é com quem prescreve."
  - Novo: "Se você usa cetamina ou escetamina com receita, tire as dúvidas com o médico que receitou."
  - Motivo: "a dúvida é com quem prescreve" é seco.

- `content/prumo/resultado-blocos.md:471` `PARAR_CETAMINA_TITULO`
  - Atual: "Se você quer parar ou dar um tempo da cetamina"
  - Novo: "Se você quer parar com a cetamina"
  - Motivo: mais curto.

- `content/prumo/resultado-blocos.md:474` `PARAR_CETAMINA`
  - Atual: "Parar cetamina em geral não traz risco para a vida, mas a vontade e o humor baixo pesam nas primeiras semanas. Não há remédio com eficácia estabelecida para a dependência de cetamina, e os estudos mostram que recaída é comum."
  - Novo: "Parar em geral não ameaça a vida, mas a vontade e a tristeza podem pesar nas primeiras semanas. Ainda não existe remédio que comprovadamente ajude, e voltar a usar é comum."
  - Motivo: "eficácia estabelecida" é termo técnico, e "recaída" não se usa no Prumo.

- `content/prumo/resultado-blocos.md:475` `PARAR_CETAMINA`
  - Atual: "Por isso o plano para a vontade e o apoio de perto fazem a diferença. Se houver sintoma de bexiga, o urologista entra junto."
  - Novo: "Por isso ajuda ter um plano para a vontade e gente por perto. Se você sente algum problema na bexiga, procure também um urologista."
  - Motivo: "o urologista entra junto" não se entende.

#### GHB

- `content/prumo/resultado-blocos.md:490` `AVISO_GHB_TITULO` **[nível 1]**
  - Atual: "Sobre GHB"
  - Novo: "GHB: os riscos e quando ligar 192"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:493` `AVISO_GHB` **[nível 1]**
  - Atual: "Você contou que usa GHB, o G. A diferença entre a dose que relaxa e a que apaga é muito pequena, e ela muda de um frasco para outro, porque a concentração varia. Por isso passa mal até quem usa há anos."
  - Novo: "A dose de GHB (ou G) que relaxa e a que apaga são quase iguais, e a força muda de um frasco para outro. Por isso, até quem usa há anos passa mal."
  - Motivo: mais curto.

- `content/prumo/resultado-blocos.md:494` `AVISO_GHB` **[nível 1]**
  - Atual: "O risco é dormir fundo, parar de responder, a respiração ficar lenta e o vômito ir para o pulmão. Misturado com álcool, calmante, opioide ou cetamina, isso fica bem mais provável."
  - Novo: "O risco é dormir fundo, parar de responder, respirar devagar demais e o vômito ir para o pulmão. Com álcool, calmante, opioide ou cetamina, isso fica bem mais provável."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:495` `AVISO_GHB` **[nível 1]**
  - Atual: "Se a pessoa não acordar quando chamam, tiver a respiração lenta ou com pausas, vomitar sem acordar ou tiver convulsão: ligue 192, deite de lado e fique junto. Diga que foi GHB, porque isso muda o atendimento."
  - Novo: "Ligue 192 se a pessoa não acordar quando chamam, respirar devagar ou com pausas, vomitar sem acordar ou tiver convulsão. Deite a pessoa de lado, fique junto e avise que foi GHB, porque o atendimento muda."
  - Motivo: a ação vem primeiro.

- `content/prumo/resultado-blocos.md:496` `AVISO_GHB` **[nível 1]**
  - Atual: "Se você usa várias vezes ao dia, parar de uma vez pode causar tremor, ansiedade forte, confusão e convulsão em poucas horas, e isso pode ser grave. Procure um [médico](#profissionais:psiquiatra), uma UPA ou o CAPS AD antes de parar."
  - Novo: "Se você usa várias vezes ao dia, parar de uma vez pode causar tremor, ansiedade forte, confusão e convulsão em poucas horas, e isso pode ser grave. Antes de parar, procure um [médico](#profissionais:psiquiatra), uma UPA ou o CAPS AD."
  - Motivo: a orientação ficava no fim.

- `content/prumo/resultado-blocos.md:500` `PARAR_GHB_TITULO` **[nível 1]**
  - Atual: "Se você quer parar ou dar um tempo do GHB"
  - Novo: "Se você quer parar com o GHB"
  - Motivo: mais curto.

- `content/prumo/resultado-blocos.md:503` `PARAR_GHB` **[nível 1]**
  - Atual: "O GHB é diferente de quase tudo aqui. Quem usa várias vezes ao dia, inclusive de madrugada para conseguir dormir, pode ter a reação do corpo poucas horas depois da última dose, e ela pode virar convulsão e confusão. Por isso, parar de uma vez é arriscado, e o caminho seguro é com um [médico](#profissionais:psiquiatra), muitas vezes com uma internação curta para a retirada."
  - Novo: "Quem usa várias vezes ao dia, até de madrugada para conseguir dormir, pode passar mal poucas horas depois da última dose, com confusão e convulsão. Por isso, não pare de uma vez por conta própria. O caminho seguro é com um [médico](#profissionais:psiquiatra), muitas vezes com uma internação curta."
  - Motivo: "é diferente de quase tudo aqui": aqui onde?

- `content/prumo/resultado-blocos.md:504` `PARAR_GHB` **[nível 1]**
  - Atual: "Se o uso é de vez em quando, como em fins de semana, em geral não há essa reação, e dá para dar um tempo. Depois de dias sem usar, o corpo perde parte da tolerância, e voltar com a dose de antes é um dos momentos mais perigosos."
  - Novo: "Se você usa de vez em quando, como em fins de semana, em geral não há essa reação, e dá para dar um tempo. Depois de dias sem usar, o corpo desacostuma, e voltar com a dose de antes é muito perigoso."
  - Motivo: "perde parte da tolerância" é termo técnico.

- `content/prumo/resultado-blocos.md:505` `PARAR_GHB` **[nível 1]**
  - Atual: "Tremor, suor, coração disparado, noites sem dormir ou ver coisas que não estão lá: vá a uma UPA ou ligue 192."
  - Novo: "Com tremor, suor, coração disparado, noites sem dormir ou se você vir coisas que não estão lá, vá a uma UPA ou ligue 192."
  - Motivo: mais direto.

#### Balão e poppers

- `content/prumo/resultado-blocos.md:521` `AVISO_OXIDO_NITROSO_TITULO` **[nível 1]**
  - Atual: "Sobre balão, o gás do riso"
  - Novo: "Balão (gás do riso): o dano nos nervos"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:524` `AVISO_OXIDO_NITROSO` **[nível 1]**
  - Atual: "Parece inofensivo porque passa em um minuto, e tem um dano que se acumula sem avisar. O gás desativa a vitamina B12 do corpo, e sem ela a capa que protege os nervos vai se desfazendo."
  - Novo: "O efeito passa em um minuto, e por isso parece leve. Mas o gás atrapalha a vitamina B12, que protege os nervos, e o dano vai se somando sem avisar."
  - Motivo: "a capa que protege os nervos vai se desfazendo" assusta e não ajuda.

- `content/prumo/resultado-blocos.md:525` `AVISO_OXIDO_NITROSO` **[nível 1]**
  - Atual: "O sinal é formigamento ou dormência nos pés e nas mãos, que vai subindo, com fraqueza nas pernas e desequilíbrio ao andar. Se isso aparecer, procure um médico e conte do uso, porque o exame de B12 no sangue pode vir normal mesmo assim. Quanto mais cedo, maior a chance de voltar ao normal."
  - Novo: "O sinal é formigamento ou dormência nos pés e nas mãos, fraqueza nas pernas e desequilíbrio ao andar. Se aparecer, procure um médico e conte do uso, porque o exame de B12 pode dar normal mesmo assim. Quanto mais cedo, maior a chance de voltar ao normal."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:526` `AVISO_OXIDO_NITROSO` **[nível 1]**
  - Atual: "Na hora do uso, o risco é faltar oxigênio. Sentado, nunca com máscara ou saco no rosto, e nunca sozinho."
  - Novo: "Na hora, o risco é faltar oxigênio. Sente antes de usar, nunca use máscara ou saco no rosto e fique com alguém por perto."
  - Motivo: frase sem verbo, e "sentado" e "sozinho" marcam gênero.

- `content/prumo/resultado-blocos.md:540` `AVISO_POPPERS_TITULO` **[nível 1]**
  - Atual: "Sobre poppers"
  - Novo: "Poppers: queda de pressão e remédio para ereção"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:543` `AVISO_POPPERS` **[nível 1]**
  - Atual: "Você contou que usa poppers. O efeito passa em poucos minutos, mas ele derruba a pressão de uma vez: tontura, desmaio e queda são o risco na hora."
  - Novo: "O efeito passa em poucos minutos, mas derruba a pressão de uma vez. Na hora, o risco é ter tontura, desmaiar e cair."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:544` `AVISO_POPPERS` **[nível 1]**
  - Atual: "O perigo maior é misturar com remédio para ereção, como sildenafila (Viagra) ou tadalafila (Cialis). Juntos, a pressão pode cair demais, com desmaio e problema no coração. Quem usa esses remédios não deve usar poppers no mesmo dia."
  - Novo: "O perigo maior é misturar com remédio para ereção, como Viagra (sildenafila) ou Cialis (tadalafila). A pressão pode cair demais, com desmaio e problema no coração. Não use os dois no mesmo dia."
  - Motivo: o nome conhecido vem primeiro.

- `content/prumo/resultado-blocos.md:545` `AVISO_POPPERS` **[nível 1]**
  - Atual: "Poppers nunca deve ser engolido, porque é tóxico. Se alguém bebeu, ligue 192."
  - Novo: "Nunca beba poppers, porque é tóxico. Se alguém bebeu, ligue 192."
  - Motivo: "nunca deve ser engolido" é voz de bula.

- `content/prumo/resultado-blocos.md:546` `AVISO_POPPERS` **[nível 1]**
  - Atual: "Lábios, unhas ou pele azulados ou acinzentados, falta de ar, dor de cabeça forte ou cansaço de repente depois do uso podem ser sinal de que o sangue está levando pouco oxigênio: é 192."
  - Novo: "Ligue 192 se, depois do uso, os lábios, as unhas ou a pele ficarem azulados ou acinzentados, ou se vier falta de ar, dor de cabeça forte ou cansaço de repente. Pode ser pouco oxigênio no sangue."
  - Motivo: a ação vem primeiro.

- `content/prumo/resultado-blocos.md:547` `AVISO_POPPERS` **[nível 1]**
  - Atual: "O uso frequente também pode afetar a visão. Se ficar embaçada ou com uma mancha no centro, procure um oftalmologista e conte do uso."
  - Novo: "Usar com frequência também pode afetar a visão. Se ela ficar embaçada ou com uma mancha no centro, procure um oftalmologista e conte do uso."
  - Motivo: mais simples.

#### Lança-perfume, loló, cola e tinner

- `content/prumo/resultado-blocos.md:563` `AVISO_INALANTE_TITULO` **[nível 1]**
  - Atual: "Sobre lança-perfume, loló, cola e tinner"
  - Novo: "Lança-perfume, loló, cola e tinner: o risco no coração"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:566` `AVISO_INALANTE` **[nível 1]**
  - Atual: "Esta é a que mais engana, porque parece leve e é barata. O risco principal é o coração: o solvente deixa o batimento sensível, e um susto ou uma corrida logo depois pode parar o coração. Isso tem nome, morte súbita por inalante, e acontece em pessoa jovem e saudável, inclusive numa primeira vez."
  - Novo: "Parece leve e é barato, mas o maior risco é grave: o solvente deixa o coração sensível, e um susto ou uma corrida logo depois pode fazer ele parar. Acontece até com gente jovem e saudável, inclusive na primeira vez."
  - Motivo: "Esta é a que mais engana": esta qual? O nome técnico não ajuda.

- `content/prumo/resultado-blocos.md:567` `AVISO_INALANTE` **[nível 1]**
  - Atual: "O outro risco é faltar oxigênio, e ele cresce muito com saco plástico ou lugar fechado."
  - Novo: "O outro risco é faltar oxigênio, que cresce muito com saco plástico ou em lugar fechado."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:568` `AVISO_INALANTE` **[nível 1]**
  - Atual: "Se alguém desmaiar, ligue 192 e diga que foi inalante, porque isso muda o atendimento. E não corra atrás nem assuste quem está sob efeito: o susto é parte do risco."
  - Novo: "Se alguém desmaiar, ligue 192 e diga que foi inalante, porque o atendimento muda. Não corra atrás nem assuste quem está sob efeito."
  - Motivo: a explicação do susto já veio antes.

#### Maconha sintética, mistura, "outra" e cigarro

- `content/prumo/resultado-blocos.md:583` `AVISO_NPS_TITULO` **[nível 1]**
  - Atual: "Quando você não sabe o que era"
  - Novo: "Maconha sintética, ou algo que você não sabe o que era"
  - Motivo: metade de quem vê este cartão marcou K2 ou K9.

- `content/prumo/resultado-blocos.md:586` `AVISO_NPS` **[nível 1]**
  - Atual: "Você marcou algo que não dá para nomear, ou uma "maconha sintética" do tipo K2 ou K4. Essas substâncias mudam de fórmula o tempo todo, e a mesma embalagem pode ter força muito diferente de uma vez para outra."
  - Novo: "O que vendem como K2, K4, K9 ou "maconha sintética" muda de fórmula o tempo todo. A mesma embalagem pode vir muito mais forte de uma vez para outra. O mesmo vale para o que você não sabe o que era."
  - Motivo: "algo que não dá para nomear" é vago.

- `content/prumo/resultado-blocos.md:587` `AVISO_NPS` **[nível 1]**
  - Atual: "Na prática, não existe dose segura conhecida, o efeito pode vir muito mais forte do que o esperado, e convulsão e agitação forte aparecem bem mais do que com a maconha."
  - Novo: "Não existe dose segura conhecida. O efeito pode vir muito mais forte do que o esperado, e convulsão e agitação forte aparecem bem mais do que com a maconha."
  - Motivo: "Na prática" sobra.

- `content/prumo/resultado-blocos.md:588` `AVISO_NPS` **[nível 1]**
  - Atual: "Convulsão, dor no peito, confusão forte ou agitação que não passa é 192."
  - Novo: "Convulsão, dor no peito, confusão forte ou agitação que não passa: ligue 192."
  - Motivo: "é 192" não diz o que fazer.

- `content/prumo/resultado-blocos.md:589` `AVISO_NPS` **[nível 1]**
  - Atual: "Se você usa K2, K9 ou spice com frequência, parar de uma vez pode trazer uma reação forte do corpo, com coração disparado, tremor, ideias estranhas e até convulsão: procure um CAPS AD ou uma UBS antes, e ligue 192 se for forte. Em São Paulo, já foram achados opioides muito fortes misturados nessas ervas: sonolência forte ou respiração lenta é caso de 192."
  - Novo: "Se você usa K2, K9 ou spice com frequência, parar de uma vez pode causar coração disparado, tremor, ideias estranhas e até convulsão. Procure antes um CAPS AD ou uma UBS, e ligue 192 se for forte. Em São Paulo, já acharam opioides muito fortes misturados nessas ervas: sonolência forte ou respiração lenta é caso de 192."
  - Motivo: frase longa. Mantém os trechos que o teste confere.

- `content/prumo/resultado-blocos.md:612` `AVISO_MISTURA_TITULO` **[nível 1]**
  - Atual: "Sobre misturar"
  - Novo: "Cuidado ao misturar o que você marcou"
  - Motivo: "Sobre misturar" não diz nada.

- `content/prumo/resultado-blocos.md:615` `AVISO_MISTURA` **[nível 1]**
  - Atual: "Você marcou mais de uma substância que reduz a respiração ou a consciência: álcool, calmante, GHB, remédio para dor, cetamina, balão ou inalante. Somadas, uma potencializa a outra, e é a combinação mais ligada a overdose."
  - Novo: "Você marcou mais de uma substância que deixa a respiração lenta ou faz apagar: álcool, calmante, GHB, remédio forte para dor, cetamina, balão ou inalante. Juntas, uma aumenta o efeito da outra. É a combinação mais ligada a overdose."
  - Motivo: "potencializa" e "reduz a consciência" são técnicos. "Remédio para dor" incluía dipirona.

- `content/prumo/resultado-blocos.md:619` `AVISO_OUTRA_TITULO`
  - Atual: "Sobre o que você marcou"
  - Novo: "Cuidados que valem para qualquer substância"
  - Motivo: "Sobre o que você marcou" não diz nada.

- `content/prumo/resultado-blocos.md:622` `AVISO_OUTRA`
  - Atual: "Você marcou algo que não está na nossa lista, ou preferiu não dizer o que é. Tudo bem, e dá para seguir assim."
  - Novo: "Você marcou algo que não está na nossa lista, ou preferiu não dizer o que é, e tudo bem."
  - Motivo: "dá para seguir assim" sobra.

- `content/prumo/resultado-blocos.md:623` `AVISO_OUTRA`
  - Atual: "O que vale para qualquer substância: não usar sozinho, não misturar com álcool, começar com pouco quando não se sabe a força, e combinar com alguém o que fazer se der errado."
  - Novo: "Use com alguém por perto, não misture com álcool, comece com pouco quando não souber a força e combine com alguém o que fazer se você passar mal."
  - Motivo: "usar sozinho" marca gênero, e "se der errado" é vago.

- `content/prumo/resultado-blocos.md:624` `AVISO_OUTRA`
  - Atual: "Dor no peito, convulsão, respiração muito lenta, pessoa que não acorda ou confusão forte é 192. Pensamento de se machucar é 188, a qualquer hora, de graça. Para falar com alguém sobre o uso, o CAPS AD da sua cidade atende de graça e na maioria dos lugares sem encaminhamento."
  - Novo: "Dor no peito, convulsão, respiração muito lenta, pessoa que não acorda ou confusão forte: ligue 192. Se pensar em se machucar, ligue 188, de graça e a qualquer hora. Para falar do uso, procure o CAPS AD da sua cidade: é de graça e, na maioria dos lugares, não precisa de encaminhamento."
  - Motivo: "é 192" e "é 188" não dizem o que fazer.

- `content/prumo/resultado-blocos.md:628` `AVISO_TOLERANCIA_TITULO` **[nível 1]**
  - Atual: "Depois de um tempo sem usar"
  - Novo: "Se voltar a usar depois de uns dias sem"
  - Motivo: não dizia que o aviso é sobre voltar a usar.

- `content/prumo/resultado-blocos.md:631` `AVISO_TOLERANCIA` **[nível 1]**
  - Atual: "Depois de dias sem usar, a mesma quantidade pesa mais no corpo. Se voltar, use bem menos do que antes, nunca sem alguém por perto e nunca junto de álcool, opioide ou outro remédio que dá sono. Sonolência forte ou respiração lenta: ligue 192."
  - Novo: "Depois de dias sem usar, a mesma quantidade pesa mais no corpo. Se voltar, use bem menos do que antes, com alguém por perto e sem misturar com álcool, opioide ou remédio que dá sono. Sonolência forte ou respiração lenta: ligue 192."
  - Motivo: três "nunca" e "sem" na mesma frase. Mantém a frase que o teste confere.

- `content/prumo/resultado-blocos.md:602` `NICOTINA_TITULO`
  - Atual: "Sobre cigarro e vape"
  - Novo: "Cigarro e vape: o SUS ajuda a parar de graça"
  - Motivo: título sem assunto.

- `content/prumo/resultado-blocos.md:605` `NICOTINA`
  - Atual: "Aqui não existe emergência, existe um caminho que funciona e é de graça. O SUS trata quem quer parar de fumar pelo Programa Nacional de Controle do Tabagismo, com grupo de acompanhamento e remédio sem custo."
  - Novo: "O SUS ajuda quem quer parar de fumar, de graça, com grupo e remédio."
  - Motivo: era "não existe X, existe Y", com nome de programa.

- `content/prumo/resultado-blocos.md:606` `NICOTINA`
  - Atual: "O que o SUS oferece hoje: adesivo de nicotina de 7, 14 e 21 mg, goma de mascar de 2 mg e bupropiona. A porta de entrada é a UBS mais perto da sua casa, e o tratamento mais intenso dura cerca de três meses, com acompanhamento por um ano."
  - Novo: "Procure a UBS mais perto da sua casa. O tratamento pode ter adesivo de nicotina, goma de mascar e um remédio chamado bupropiona. Os primeiros três meses são mais intensos, e o acompanhamento segue por um ano."
  - Motivo: as doses em mg não ajudam quem lê.

- `content/prumo/resultado-blocos.md:607` `NICOTINA` **[dono]**
  - Atual: "A vareniclina, que aparece bastante na internet, não faz parte do que o SUS entrega hoje."
  - Novo: cortar a linha
  - Motivo: fala de um remédio que a pessoa não vai receber e não diz o que fazer.

### 3.10 Privacidade e apagar respostas

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:270` **[teste]** **[jurídico]**
  - Atual: "As suas respostas não ficam com o seu nome. O que você respondeu é guardado sem nada que identifique você, só para a gente entender o que as pessoas estão vivendo e melhorar o programa. O seu contato, se você deixar, fica separado disso e serve só para avisar das vagas."
  - Novo: "As suas respostas ficam neste aparelho. A Margem guarda uma cópia sem nome e sem contato, só para entender o que as pessoas vivem e melhorar o programa. O seu contato fica separado das respostas e serve só para avisar das vagas."
  - Motivo: "se você deixar" não é verdade: o contato é obrigatório.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:274` **[jurídico]**
  - Atual: "Apagar mesmo? O resultado some deste aparelho. A cópia que a Margem guarda como estatística não tem o seu nome, contato nem data, por isso não tem como ser achada nem apagada."
  - Novo: "Quer apagar as respostas? O resultado some deste aparelho. A cópia que a Margem guarda não tem nome nem contato, só o mês, por isso não dá para achar nem apagar a sua."
  - Motivo: o mês é guardado, então "nem data" não está certo.

- `app/prumo/resultado/ResultadoPrumoVisao.tsx:277` e `:286` "Apagar respostas", `:280` "Manter as respostas": manter.

---

## 4. Página de cuidados (`/prumo/cuidados`)

Hoje nenhum link leva até ela. Os textos são os melhores da minha parte: concretos e em lista. Mudo só o que é vago, marca gênero ou se contradiz.

- `app/prumo/cuidados/CuidadosPrumo.tsx:31`
  - Atual: "Cuidados"
  - Novo: "Se for usar, com menos risco"
  - Motivo: "Cuidados" sozinho não diz de quê. É o mesmo nome da lista do resultado.

- `content/prumo/resultado-blocos.md:355` `CUIDADOS_OPIOIDE`
  - Atual: "Não misture com álcool, calmante, remédio para dormir ou cetamina. Somados, eles reduzem a respiração uns dos outros."
  - Novo: "Não misture com álcool, calmante, remédio para dormir ou cetamina: juntos, eles deixam a respiração mais lenta."
  - Motivo: "Somados, eles reduzem uns dos outros" trava.

- `content/prumo/resultado-blocos.md:356` `CUIDADOS_OPIOIDE`
  - Atual: "Avise alguém de confiança antes, ou use com alguém por perto. O que mais pesa é ninguém perceber a tempo."
  - Novo: "Avise alguém de confiança antes, ou use com alguém por perto. O maior perigo é ninguém perceber a tempo."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:360` `CUIDADOS_OPIOIDE`
  - Atual: "Se o opioide é de receita, use como o médico indicou e conte quando a dose já não faz efeito."
  - Novo: "Se o remédio é de receita, use como o médico indicou e avise se a dose parar de fazer efeito."
  - Motivo: mais direto.

- `content/prumo/resultado-blocos.md:398` `CUIDADOS_ESTIMULANTE`
  - Atual: "Beba água aos poucos e faça pausa em lugar fresco. Calor e esforço somados ao estimulante são o que mais leva gente para a emergência."
  - Novo: "Beba água aos poucos e faça pausas em lugar fresco. Calor e esforço junto com o estimulante são o que mais leva gente para a emergência."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:400` `CUIDADOS_ESTIMULANTE`
  - Atual: "Dois estimulantes juntos somam o esforço do coração, e isso vale para cocaína com MDMA e com remédio para a atenção."
  - Novo: "Não junte dois estimulantes, como cocaína com MDMA ou com remédio para atenção: o coração faz o esforço dos dois."
  - Motivo: não dizia o que fazer.

- `content/prumo/resultado-blocos.md:408` `CUIDADOS_METANFETAMINA`
  - Atual: "Combine antes de começar a hora de parar e a quantidade. Depois de horas ligado, o julgamento já mudou."
  - Novo: "Decida antes a hora de parar e a quantidade. Depois de horas sob efeito, fica mais difícil decidir bem."
  - Motivo: "o julgamento já mudou" é abstrato.

- `content/prumo/resultado-blocos.md:409` `CUIDADOS_METANFETAMINA`
  - Atual: "Durma e coma entre uma sessão e outra, mesmo sem vontade."
  - Novo: "Durma e coma entre um uso e outro, mesmo sem vontade."
  - Motivo: "sessão" destoa do resto.

- `content/prumo/resultado-blocos.md:410` `CUIDADOS_METANFETAMINA`
  - Atual: "Beba água aos poucos e fique em lugar fresco. A metanfetamina esquenta o corpo, e a temperatura muito alta é um dos riscos graves."
  - Novo: "Beba água aos poucos e fique em lugar fresco. A metanfetamina esquenta o corpo, e temperatura muito alta pode ser grave."
  - Motivo: mais simples.

- `content/prumo/resultado-blocos.md:412` `CUIDADOS_METANFETAMINA` **[clínica]**
  - Atual: "Se o uso acontece em encontros sexuais, PrEP e PEP são oferecidas de graça pelo SUS, e vale testar HIV, sífilis e hepatites com regularidade."
  - Novo: "Se você usa em encontros sexuais, o SUS oferece de graça a PrEP e a PEP, remédios que protegem contra o HIV. Faça também testes de HIV, sífilis e hepatites com regularidade."
  - Motivo: PrEP e PEP vinham sem explicação.

- `content/prumo/resultado-blocos.md:424` `CUIDADOS_MDMA_TITULO`
  - Atual: "Se você vai usar MDMA"
  - Novo: "Se você vai usar ecstasy, MD ou bala"
  - Motivo: os nomes que a pessoa marcou.

- `content/prumo/resultado-blocos.md:428` `CUIDADOS_MDMA`
  - Atual: "Água aos poucos ao longo da noite, e pausa fora da pista de tempos em tempos."
  - Novo: "Beba água aos poucos ao longo da noite e saia da pista de tempos em tempos para descansar."
  - Motivo: frase sem verbo.

- `content/prumo/resultado-blocos.md:430` `CUIDADOS_MDMA`
  - Atual: "Deixe tempo entre um uso e outro. Usos muito próximos cobram mais do humor nos dias seguintes."
  - Novo: "Deixe tempo entre um uso e outro. Usar em dias muito próximos piora mais o humor depois."
  - Motivo: "cobram do humor" é abstrato.

- `content/prumo/resultado-blocos.md:431` `CUIDADOS_MDMA`
  - Atual: "Os dias de baixa depois costumam vir, e eles passam. Vale não decidir nada importante neles."
  - Novo: "Nos dias seguintes pode vir tristeza, e ela passa. Evite decidir algo importante nesses dias."
  - Motivo: "dias de baixa" é vago.

- `content/prumo/resultado-blocos.md:455` `CUIDADOS_PSICODELICO`
  - Atual: "Escolha o lugar e a companhia antes. Casa conhecida e alguém sóbrio por perto valem mais do que qualquer outro cuidado aqui."
  - Novo: "Escolha antes um lugar conhecido e alguém sóbrio para ficar com você. É o cuidado que mais ajuda aqui."
  - Motivo: a mesma ideia estava dita duas vezes.

- `content/prumo/resultado-blocos.md:457` `CUIDADOS_PSICODELICO`
  - Atual: "Nada de volante, escada, água nem altura durante o efeito."
  - Novo: "Não dirija e fique longe de escada, água e altura durante o efeito."
  - Motivo: frase sem verbo.

- `content/prumo/resultado-blocos.md:458` `CUIDADOS_PSICODELICO`
  - Atual: "Se você toma remédio para o humor ou para a cabeça, fale com quem prescreve antes."
  - Novo: "Se você toma remédio psiquiátrico, fale antes com o médico que receitou."
  - Motivo: "remédio para a cabeça" pode ser lido como dor de cabeça.

- `content/prumo/resultado-blocos.md:459` `CUIDADOS_PSICODELICO`
  - Atual: "Se o medo apertar, mude de lugar, sente, beba água e lembre que passa. Pedir ajuda não estraga nada."
  - Novo: "Se o medo apertar, mude de lugar, sente e beba água. O efeito passa. Se precisar, peça ajuda."
  - Motivo: "Pedir ajuda não estraga nada" é frase de efeito.

- `content/prumo/resultado-blocos.md:481` `CUIDADOS_CETAMINA`
  - Atual: "Use em lugar seguro, sentado ou deitado, com alguém sóbrio por perto."
  - Novo: "Use em lugar seguro, sem ficar em pé, com alguém sóbrio por perto."
  - Motivo: "sentado ou deitado" marca gênero.

- `content/prumo/resultado-blocos.md:484` `CUIDADOS_CETAMINA`
  - Atual: "Decida a quantidade antes de começar e evite repetir no meio do efeito, quando o julgamento já mudou."
  - Novo: "Decida a quantidade antes de começar e evite repetir no meio do efeito, quando fica mais difícil decidir bem."
  - Motivo: "o julgamento já mudou" é abstrato.

- `content/prumo/resultado-blocos.md:511` `CUIDADOS_GHB`
  - Atual: "Não misture com álcool, calmante, opioide nem cetamina. É a combinação mais ligada a overdose com GHB."
  - Novo: "Não misture com álcool, calmante, opioide nem cetamina. São as misturas mais ligadas a overdose com GHB."
  - Motivo: eram quatro misturas chamadas de "a combinação".

- `content/prumo/resultado-blocos.md:515` `CUIDADOS_GHB`
  - Atual: "Fique deitado ou sentado, longe de escada, água e volante."
  - Novo: "Não fique em pé nem perto de escada, água ou volante."
  - Motivo: "deitado ou sentado" marca gênero.

- `content/prumo/resultado-blocos.md:517` `CUIDADOS_GHB` **[clínica]**
  - Atual: "Quem apagou costuma acordar em algumas horas, mas ligue 192 se não acordar, se a respiração ficar lenta, se vomitar sem acordar ou se tiver convulsão."
  - Novo: "Se você apagar, quem estiver junto deve deitar você de lado e ligar 192 se você não acordar, se a respiração ficar lenta, se vomitar sem acordar ou se tiver convulsão."
  - Motivo: "costuma acordar em algumas horas" pode fazer alguém esperar em vez de ligar.

- `content/prumo/resultado-blocos.md:532` `CUIDADOS_OXIDO_NITROSO`
  - Atual: "Sentado, sempre. A maior parte dos acidentes é queda e batida de cabeça."
  - Novo: "Sente antes de usar. A maior parte dos acidentes é queda e batida de cabeça."
  - Motivo: "Sentado, sempre" marca gênero.

- `content/prumo/resultado-blocos.md:533` `CUIDADOS_OXIDO_NITROSO`
  - Atual: "Nunca com saco plástico ou máscara no rosto, e nunca direto do cilindro grande."
  - Novo: "Não use saco plástico nem máscara no rosto, e nunca inale direto do cilindro grande."
  - Motivo: frase sem verbo.

- `content/prumo/resultado-blocos.md:534` `CUIDADOS_OXIDO_NITROSO`
  - Atual: "Um por vez, com pausa para respirar ar normal entre eles."
  - Novo: "Use um balão de cada vez e respire ar normal entre um e outro."
  - Motivo: outro "um por vez": um o quê?

- `content/prumo/resultado-blocos.md:535` `CUIDADOS_OXIDO_NITROSO`
  - Atual: "Nunca sozinho e nunca em lugar fechado."
  - Novo: "Fique com alguém por perto e nunca use em lugar fechado."
  - Motivo: "sozinho" marca gênero.

- `content/prumo/resultado-blocos.md:553` `CUIDADOS_POPPERS`
  - Atual: "Sentado, nunca em pé. A queda de pressão pode fazer desmaiar."
  - Novo: "Sente antes de usar. A queda de pressão pode fazer desmaiar."
  - Motivo: "sentado" marca gênero.

- `content/prumo/resultado-blocos.md:555` `CUIDADOS_POPPERS`
  - Atual: "Só inalar, direto do frasco. Sem engolir e sem deixar o líquido na pele, que pode queimar."
  - Novo: "Inale direto do frasco. Não engula e não deixe o líquido na pele, que pode queimar."
  - Motivo: agora em instrução direta.

- `content/prumo/resultado-blocos.md:556` `CUIDADOS_POPPERS`
  - Atual: "Longe de fogo e de cigarro: pega fogo com facilidade."
  - Novo: "Fique longe de fogo e de cigarro: poppers pega fogo com facilidade."
  - Motivo: frase sem verbo.

- `content/prumo/resultado-blocos.md:559` `CUIDADOS_POPPERS` **[clínica]**
  - Atual: "Lábios ou pele azulados, falta de ar ou visão embaçada: procure atendimento, e ligue 192 se for forte."
  - Novo: "Lábios ou pele azulados, ou falta de ar: ligue 192. Visão embaçada: procure atendimento."
  - Motivo: dizia "192 se for forte", e o aviso do resultado manda ligar sempre.

- `content/prumo/resultado-blocos.md:574` `CUIDADOS_INALANTE`
  - Atual: "Nunca com saco plástico na boca ou no nariz, e nunca em lugar fechado."
  - Novo: "Nunca use com saco plástico na boca ou no nariz, nem em lugar fechado."
  - Motivo: frase sem verbo.

- `content/prumo/resultado-blocos.md:575` `CUIDADOS_INALANTE`
  - Atual: "Nunca sozinho."
  - Novo: "Fique com alguém por perto."
  - Motivo: "sozinho" marca gênero.

- `content/prumo/resultado-blocos.md:576` `CUIDADOS_INALANTE`
  - Atual: "Sentado, longe de janela, escada, água e trânsito."
  - Novo: "Sente antes de usar, longe de janela, escada, água e trânsito."
  - Motivo: "sentado" marca gênero.

- `content/prumo/resultado-blocos.md:577` `CUIDADOS_INALANTE`
  - Atual: "Nada de correr, dançar forte ou levar susto logo depois de usar."
  - Novo: "Não corra nem dance forte logo depois de usar, e evite levar susto."
  - Motivo: agora em instrução direta.

- `content/prumo/resultado-blocos.md:578` `CUIDADOS_INALANTE`
  - Atual: "Longe de fogo e de cigarro: boa parte desses produtos pega fogo com facilidade."
  - Novo: "Fique longe de fogo e de cigarro: boa parte desses produtos pega fogo com facilidade."
  - Motivo: frase sem verbo.

- `content/prumo/resultado-blocos.md:579` `CUIDADOS_INALANTE`
  - Atual: "Se alguém desmaiar, 192, e diga que foi inalante."
  - Novo: "Se alguém desmaiar, ligue 192 e diga que foi inalante."
  - Motivo: "192" solto não diz o que fazer.

- `content/prumo/resultado-blocos.md:596` `CUIDADOS_NPS`
  - Atual: "Nunca sozinho, e de preferência com alguém que não vá usar."
  - Novo: "Fique com alguém por perto, de preferência alguém que não vá usar."
  - Motivo: "sozinho" marca gênero.

- `content/prumo/resultado-blocos.md:599` `CUIDADOS_NPS`
  - Atual: "Se algo sair diferente do esperado, procure atendimento cedo. Aqui não vale esperar para ver."
  - Novo: "Se sentir algo diferente do esperado, procure atendimento logo, sem esperar para ver."
  - Motivo: mais direto.

---

## 5. Problemas de desenho dos exercícios

Os oito mais graves estão na seção 1. Estes são os outros.

1. **A lista de "menos risco" fica escondida em "Ver detalhes".** É o conteúdo mais útil da tela para quem vai usar de qualquer jeito, e o passo da semana manda a pessoa até ela. Sugestão: tirar de lá e mostrar aberta, logo depois do plano.
2. **Avisos de segurança em carrossel lateral.** Parte deles fica fora da tela, e nada garante que a pessoa arraste. O dono aprovou o carrossel em 21/12. Sugestão: empilhar os de nível 1 e deixar o carrossel para os outros.
3. **Vários avisos marcados como nível 1 no texto não são nível 1 no código.** Opioide, estimulante e parar GHB, por exemplo, podem cair em "Ver outros cuidados" quando há muitos avisos (`lib/prumo/limite-avisos.ts:17`).
4. **`estagio` e `objetivo` perguntam quase a mesma coisa** e aceitam respostas que se contradizem: "Quero parar" em uma e "Usar com menos risco" na outra. A seção "Bom saber" segue a primeira e o passo da semana segue a segunda.
5. **Faltam respostas.** Frequência não tem opção para quem já parou, embora exista "Já diminuí ou parei". "O que você busca" não tem prazer ou diversão, nem aliviar o mal-estar de ficar sem. "Quando a vontade aparece" não tem comemoração.
6. **"Não sei dizer" e "Nada ainda" podem ser marcados junto com outras opções.** Deveriam desmarcar as demais.
7. **O plano mistura dois tempos.** Junta o que fazer na hora com o que preparar antes. As propostas da seção 3.5 deixam só o que se faz na hora.
8. **O resultado repete as respostas até quatro vezes:** nos botões do mapa, em "Você contou que a vontade costuma vir", em "Você contou que busca" e na lista do que custou.
9. **O diagnóstico começa sem dizer nada.** A primeira tela é uma pergunta sobre drogas, sem dizer quantas são (vai de 11 a 16) nem o que acontece com as respostas.
10. **O link "médico" leva ao mesmo lugar que "psiquiatra parceiro".** Os dois abrem os psiquiatras da Margem, mesmo quando o texto fala em UBS. Sugestão: "médico" sem link.
11. **"Sobre misturar MDMA com tramadol" aparece para quem marcou qualquer remédio forte para dor**, porque a pergunta não separa o tramadol (`lib/prumo/resultado.ts:160`).
12. **Se "Copiar plano" falhar, nada acontece** (`app/prumo/resultado/ResultadoPrumoVisao.tsx:77`). A pessoa acha que copiou.
13. **`lib/prumo/risco.ts`** não tem texto visível, mas a lista de termos merece revisão clínica à parte.

---

## 6. Perguntas para o dono

**Decisões** (a recomendação vem primeiro)

1. Quem responde que pensou em se machucar deve ver o 188 e o 192 na hora, antes do formulário de contato? **Recomendo sim.**
2. Para calmante, opioide, remédio que não sabe qual e álcool com o corpo reagindo, o passo da semana pode virar "fale com um médico"? **Recomendo sim.** Proposta: "Marque uma conversa com um médico sobre como diminuir, na UBS ou com um psiquiatra parceiro. Leve o nome do que você usa e quanto usa por dia."
3. De onde a pessoa deve chegar à página de cuidados? **Recomendo** um botão "Ver mais cuidados" embaixo da lista de menos risco.
4. A lista de menos risco pode sair de "Ver detalhes" e ficar aberta? **Recomendo sim.**
5. Fazemos títulos próprios para quem marcou só apostas? **Recomendo sim.** Sem isso, parte dos títulos do diagnóstico precisa continuar com "isso".
6. Os avisos de nível 1 podem sair do carrossel e ficar empilhados? **Recomendo sim.**
7. Os três avisos sem título podem ganhar os títulos da seção 3.4? **Recomendo sim.**
8. Incluímos as opções que faltam ("Já parei", "Sentir prazer ou me divertir", "Para comemorar")? **Recomendo** começar por "Já parei". Mexe também na estatística.
9. Separamos "maconha sintética" de "algo que você não sabe o que era"? **Recomendo sim.** São duas situações.
10. Se "Copiar plano" falhar, pode aparecer "Não deu para copiar. Toque e segure o texto para copiar."? **Recomendo sim.**
11. Quem escreve a lista de menos risco para cigarro, vape e Ritalina? Hoje os três recebem a lista errada. Não inventei uma.

**Para o psiquiatra**

12. Tirar "remédios para dor" do aviso de convulsão está certo?
13. "Nos últimos meses", na pergunta de passar mal, são quantos meses?
14. GHB: podemos tirar "quem apagou costuma acordar em algumas horas"?
15. Poppers: lábios azulados ou falta de ar é sempre 192?
16. Metanfetamina: podemos tirar o trecho do estudo de 2021 e dos remédios fora da bula?
17. Barbitúrico pode sair do rótulo de calmante, ou entra com um nome conhecido?
18. Um exemplo como "até 2 latas por dia" pode ser lido como quantidade segura?

**Para o jurídico**

19. As duas frases de privacidade (`app/prumo/resultado/ResultadoPrumoVisao.tsx:270` e `:274`). Pode entrar também que a resposta sobre se machucar não vai na cópia?

---

## 7. Textos travados por teste

- `scripts/prumo-diagnostico.test.mjs:172` a `:201`: todos os rótulos das três perguntas de substância.
- `scripts/prumo-diagnostico.test.mjs:325` a `:332`: títulos e apoios dessas três perguntas.
- `scripts/prumo-diagnostico.test.mjs:336` e `:339`: título e opções da pergunta de reanimação.
- `scripts/prumo-estatistica.test.mjs:428` e `:445`: a frase de privacidade inteira. O mesmo teste proíbe dizer que as respostas ficam **só** no aparelho; a proposta não diz isso.
- `scripts/prumo-resultado.test.mjs:686`: os três primeiros avisos sem título. Se ganharem título, muda aqui também.
- `scripts/prumo-resultado.test.mjs:763` e `:764`: trechos do aviso de K2 e K9. A proposta mantém os três trechos.
- `scripts/prumo-resultado.test.mjs:773`: "Depois de dias sem usar, a mesma quantidade pesa mais no corpo.". Mantido.
- `scripts/prumo-resultado.test.mjs:790` a `:794`: linhas 261, 274 e 608 dos blocos. Mantidas.
- Também conferem formato: 5 itens em apostas, 3 parágrafos no alerta frequente, 2 linhas em `RECUSA`. Tudo mantido.

**Cuidado ao trocar os textos `NA_HORA_*`.** O programa reconhece os passos dos planos já salvos comparando o texto inteiro (`lib/prumo/plano-vontade.ts:69`). Se o texto mudar sem aceitar também o antigo, os planos salvos perdem os atalhos de motivo, contatos e frase. Nenhum teste pega isso.

---

## 8. Nomes de conceitos

| Coisa | Nome que usei | Não usar |
|---|---|---|
| O da semana | combinado | meta, limite |
| Tipos de combinado | ficar dias sem usar, ter um máximo por dia | um limite por vez |
| Quantidade | máximo | limite |
| A do programa | meta | objetivo |
| Tela de resultado | Seu resultado | Seu mapa do uso |
| Mapa | Mapa do seu uso | Seu mapa do uso |
| Situação da vontade | quando a vontade aparece | gatilho, o que vem antes |
| Lado bom do uso | o que o uso te dá. Na pergunta: "O que você mais busca quando usa?" | o que resolve |
| Lado ruim do uso | o que o uso te custa, já te custou | o que cobra, o que pesou |
| Plano | plano para a vontade | plano para quando a vontade apertar |
| Usou de novo | voltar a usar, escorregar | uma volta, recaída |
| Lista de cuidados | Se for usar, com menos risco | um jeito de usar com menos risco |
| Emergência | Ligar 188, Ligar 192, Ver ajuda agora | Ver emergência, Buscar ajuda, Ligar para o 188 |
| Opioide de farmácia | remédio forte para dor | remédio para dor |
| Tolerância | o corpo desacostuma | perde a tolerância |
| Companhia | com alguém por perto | sem ninguém por perto, sozinho |

**Onde ainda não bate com a revisão D**
- Tipos de combinado: ela usa "Usar menos por dia". Usei "ter um máximo por dia", como o coordenador pediu.
- Mapa: ela mantém "O que o uso resolve na hora" e troca o outro por "O que o uso tem custado". Proponho "O que o uso te dá" e "O que o uso já te custou", como nas revisões A e E. Falta trocar no mapa do programa (`lib/prumo/mapa.ts:308` a `:310`).
- Título do módulo 1: a revisão A propõe "Escolher a sua meta", e a E propõe "O que o uso te dá e o que ele te custa". Precisa escolher um. O título do resultado (linha 111) não depende dessa escolha.
- Rótulos das situações: ela propõe um segundo conjunto, sem "Com" e "Quando", só para os exercícios. Combina com o que propus aqui.

---

## 9. Textos lidos e mantidos em `resultado-blocos.md`

- `:35` `ALERTA_AUTOLESAO_AS_VEZES`: "Se a vontade de se machucar ficar forte, ligue 192 ou vá a um pronto-socorro. Se puder, ch..."
- `:39` `ALERTA_AUTOLESAO_FREQUENTE`: "Ligue 188 agora para conversar com o CVV, de graça e a qualquer hora. Se sentir que pode s..."
- `:141` `CUSTO_SAUDE`: "A saúde ou o sono."
- `:144` `CUSTO_DINHEIRO`: "O dinheiro."
- `:147` `CUSTO_TRABALHO`: "O trabalho ou o estudo."
- `:150` `CUSTO_RELACOES`: "As relações com quem você gosta."
- `:197` `NA_HORA_TRISTEZA`: "Mande mensagem para alguém, mesmo que seja só um "oi". Não precisa falar do uso."
- `:251` `RD_ALCOOL`: "Coma antes e beba água entre uma dose e outra."
- `:253` `RD_ALCOOL`: "Não misture com calmantes, remédios para dormir ou outras drogas."
- `:254` `RD_ALCOOL`: "Não dirija e não volte de carona com quem bebeu."
- `:257` `RD_MACONHA`: "Prefira momentos em que não tem nada importante para fazer depois."
- `:259` `RD_MACONHA`: "Evite misturar com álcool, que aumenta o mal-estar."
- `:260` `RD_MACONHA`: "Não dirija sob efeito."
- `:261` `RD_MACONHA`: "Se você fuma e toma remédio psiquiátrico, avise o médico antes de parar ou diminuir muito."
- `:264` `RD_COCAINA_CRACK`: "Evite misturar com álcool: juntos, os dois pesam mais no coração."
- `:265` `RD_COCAINA_CRACK`: "Beba água, coma e durma antes e depois."
- `:266` `RD_COCAINA_CRACK`: "Use o seu próprio material, sem dividir canudo ou cachimbo."
- `:270` `RD_REMEDIOS`: "Nunca misture com álcool ou com outras drogas que dão sono: juntos, podem parar a respiraç..."
- `:271` `RD_REMEDIOS`: "Não aumente a dose por conta própria."
- `:273` `RD_REMEDIOS`: "Para diminuir ou parar, faça isso aos poucos, com um médico."
- `:274` `RD_REMEDIOS`: "Pregabalina, gabapentina e GHB também podem parar a respiração quando misturados com álcoo..."
- `:278` `RD_OUTRAS_DROGAS`: "Comece com pouco, principalmente se a substância ou a origem forem novas para você."
- `:279` `RD_OUTRAS_DROGAS`: "Evite misturar substâncias, inclusive com álcool."
- `:280` `RD_OUTRAS_DROGAS`: "Beba água aos poucos, descanse e se alimente."
- `:284` `RD_APOSTAS`: "Nunca aposte para recuperar o que perdeu."
- `:285` `RD_APOSTAS`: "Não aposte com o dinheiro das contas nem com dinheiro emprestado."
- `:286` `RD_APOSTAS`: "Se quiser dar um tempo, bloqueie o seu CPF em todos os sites de aposta de uma vez, em gov...."
- `:287` `RD_APOSTAS`: "Se uma perda pesar demais, ligue 188 para conversar, a qualquer hora e de graça."
- `:336` `AVISO_JA_TEVE_TITULO`: "Você contou que alguém já precisou te acordar ou te reanimar"
- `:352` `CUIDADOS_OPIOIDE_TITULO`: "Se você vai usar opioide"
- `:357` `CUIDADOS_OPIOIDE`: "Depois de um tempo sem usar, comece com uma parte pequena da dose de antes."
- `:358` `CUIDADOS_OPIOIDE`: "Produto de origem desconhecida pode ter outra substância dentro, inclusive fentanil, que é..."
- `:359` `CUIDADOS_OPIOIDE`: "Não divida seringa, canudo nem cachimbo."
- `:395` `CUIDADOS_ESTIMULANTE_TITULO`: "Se você vai usar estimulante"
- `:399` `CUIDADOS_ESTIMULANTE`: "Evite misturar com álcool. Com cocaína, a mistura forma uma terceira substância que dura m..."
- `:401` `CUIDADOS_ESTIMULANTE`: "Não divida canudo, cachimbo nem seringa."
- `:402` `CUIDADOS_ESTIMULANTE`: "Coma e durma entre um uso e outro, mesmo sem vontade."
- `:405` `CUIDADOS_METANFETAMINA_TITULO`: "Se você vai usar metanfetamina"
- `:411` `CUIDADOS_METANFETAMINA`: "Não divida cachimbo, canudo nem seringa. Com seringa, use uma nova a cada vez."
- `:427` `CUIDADOS_MDMA`: "O que é vendido como MDMA nem sempre é MDMA, e a dose varia muito de um comprimido para ou..."
- `:429` `CUIDADOS_MDMA`: "Não misture com antidepressivo, com tramadol nem com outro estimulante."
- `:452` `CUIDADOS_PSICODELICO_TITULO`: "Se você vai usar psicodélico"
- `:456` `CUIDADOS_PSICODELICO`: "Comece com pouco, principalmente se for de origem desconhecida, e não repita no meio do ef..."
- `:478` `CUIDADOS_CETAMINA_TITULO`: "Se você vai usar cetamina"
- `:482` `CUIDADOS_CETAMINA`: "Fique longe de água, escada, janela e volante enquanto durar o efeito."
- `:483` `CUIDADOS_CETAMINA`: "Não misture com álcool, opioide nem calmante."
- `:485` `CUIDADOS_CETAMINA`: "Deixe dias entre um uso e outro. Quanto mais frequente, maior o risco para a bexiga."
- `:486` `CUIDADOS_CETAMINA`: "Urina com sangue, dor forte ao urinar ou dor de barriga forte e repetida: procure a UBS ou..."
- `:508` `CUIDADOS_GHB_TITULO`: "Se você vai usar GHB"
- `:512` `CUIDADOS_GHB`: "Meça com seringa, nunca no gole nem no olho. Uma diferença pequena de volume muda tudo, e..."
- `:513` `CUIDADOS_GHB`: "O efeito leva de 15 a 30 minutos para chegar. Espere pelo menos duas horas antes de pensar..."
- `:514` `CUIDADOS_GHB`: "Use com alguém sóbrio por perto, que saiba o que fazer se você apagar: deitar de lado e li..."
- `:516` `CUIDADOS_GHB`: "Não deixe a bebida sem vigiar e não aceite bebida de quem você não conhece."
- `:529` `CUIDADOS_OXIDO_NITROSO_TITULO`: "Se você vai usar balão"
- `:536` `CUIDADOS_OXIDO_NITROSO`: "Formigamento nos pés ou nas mãos, fraqueza nas pernas ou desequilíbrio: procure um médico..."
- `:550` `CUIDADOS_POPPERS_TITULO`: "Se você vai usar poppers"
- `:554` `CUIDADOS_POPPERS`: "Não use no mesmo dia de sildenafila, tadalafila ou outro remédio para ereção."
- `:557` `CUIDADOS_POPPERS`: "Evite se tem problema de coração, pressão baixa, anemia ou glaucoma."
- `:558` `CUIDADOS_POPPERS`: "Espere o efeito passar antes de repetir e deixe dias entre um uso e outro."
- `:571` `CUIDADOS_INALANTE_TITULO`: "Se você vai usar inalante"
- `:592` `CUIDADOS_NPS_TITULO`: "Se você vai usar algo que não sabe o que é"
- `:595` `CUIDADOS_NPS`: "Comece com uma quantidade bem menor do que você usaria de qualquer coisa conhecida, e espe..."
- `:597` `CUIDADOS_NPS`: "Guarde a embalagem. Se precisar de atendimento, ela ajuda quem vai te atender."
- `:598` `CUIDADOS_NPS`: "Não misture com nada, nem com álcool."
- `:608` `NICOTINA`: "Se você toma remédio psiquiátrico, avise o médico antes de parar ou diminuir muito o cigar..."
- `:616` `AVISO_MISTURA`: "Respiração lenta, pessoa que não acorda ou lábios arroxeados: ligue 192."

---

## 10. Arquivos lidos

- Regras: `CLAUDE.md`, `docs/tom-de-voz.md`, `docs/prumo/prumo-desenho.md`, parte de `docs/revisao-conteudo.md`, o briefing, a pesquisa de referências e parte da revisão D.
- `lib/prumo`: diagnostico, resultado, familias, perfil, risco, limite-avisos, ajuda, cuidados, lp, vagas, oferta, combinado, plano-vontade, mapa, diario, escorregar, respostas-cliente, config.
- `app/prumo`: diagnostico (2 arquivos), resultado (3 arquivos), entrar/EntrarPrumo, cuidados (2 arquivos), layout.
- `content/prumo/resultado-blocos.md`, inteiro. `content/prumo/modulos/modulo-01.md`, em parte.
- `components/prumo`: OfertaPrumo, VagasPrumo, ItemPrumo, LinkProfissional, MapaEmDegraus, CarrosselAvisos, TopoComProgresso, CuidadosAjudaAgora, BotaoCanalFaq, CabecalhoPrumo.
- Testes: prumo-diagnostico, prumo-resultado, prumo-limite-avisos e prumo-cuidados. Nos de estatística, vontade, mapa e diário, só busquei os textos antigos.
- `perfil.ts`, `familias.ts` e `risco.ts` não têm texto visível para a pessoa.
