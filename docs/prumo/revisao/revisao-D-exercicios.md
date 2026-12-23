# Revisão D: exercícios do programa logado

Base: `C:\Users\vitor\OneDrive\Documents\Margem`. Caminhos abaixo são relativos a ela.
Nenhum arquivo do repositório foi alterado. Nenhum teste foi rodado.

**Como ler**
- **[nível 1]**: texto de segurança ou de saúde. O "Novo" é proposta e só entra com o ok do dono.
- **[dono]**: mexe em algo que ele já decidiu, ou depende de decisão dele.
- **Compartilhado**: o texto mora em `lib/familia/*` e aparece também no Fôlego. A troca é só para o Prumo, sobrescrevendo em `lib/prumo/*`.
- Nomes usados: **combinado** é o da semana, **meta** é a do programa. A "meta pequena" da escala virou **cuidado da semana**, para não haver duas metas.

---

## 0. Leia primeiro: textos que prometem algo que a tela não tem

Conferido no código. Estes são mais graves que redação.

1. **Não existe onde marcar o combinado como cumprido.** `app/prumo/programa/PainelPrumo.tsx:262` tem a função `cartao()`, que desenha os cartões do combinado, da meta e do diário, mas ela não é chamada em lugar nenhum. Só ela permite marcar o dia do combinado (linha 208). O resumo do módulo mostra os dias, mas sem toque (`ModuloPrumo.tsx:173`). Mesmo assim, o combinado diz "marque no painel como foi", e o módulo 4 e o diário também mandam ao painel.
2. **O item "Minha meta" abre outra coisa.** Em Ferramentas, ele descreve a meta do programa ("Onde você quer chegar"), o selo "Não iniciado" olha a meta do programa, mas o link abre a meta pequena da semana (`lib/prumo/painel.ts`, `HREFS_PAINEL_PRUMO.meta` = `/escala?etapa=editar`).
3. **"Fica só na sua conta"** (telefone de quem chamar): fica também guardado no aparelho.
4. **"Nada é enviado até você salvar"** (resumo do mapa): o rascunho já vai para a conta meio segundo depois de cada resposta.
5. **"Dias, limite e o que fazer se quebrar"**: a tela do combinado não tem "o que fazer se quebrar".
6. **"Salvar e colocar no painel"** (resolver um problema): nada vai para o painel.
7. **Avaliar depois** (passo 8 do problema): pergunta "Como foi?" antes de a pessoa tentar, sem campo, e nada volta a perguntar.
8. **Rede de apoio:** quem só escreve os nomes perde tudo ao sair. Eles só são salvos junto de "Contar que mandei" ou "Contar que fui".

---

## 1. Ferramentas (lista de tudo)

Arquivo: `app/prumo/programa/ferramentas/FerramentasPrumo.tsx`

- `:73`
  - Atual: "Tudo o que você montou, num lugar só."
  - Novo: "Aqui ficam os exercícios, os registros e quem pode ajudar."
  - Motivo: a lista mostra também o que a pessoa ainda não começou.
- `:76`
  - Atual: "Precisa de ajuda agora"
  - Novo: "Precisa de ajuda agora?"
  - Motivo: em `painel.ts:388` o mesmo lugar tem interrogação.
- `:20`
  - Atual: "Meu plano para a vontade" / "Passos curtos para a hora da vontade"
  - Novo: "Meu plano para a vontade" / "Veja e mude os passos que aparecem na hora da vontade"
  - Motivo: abre a edição, não os passos.
- `:21`
  - Atual: "Se eu escorregar" / "O que fazer, passo a passo"
  - Novo: "Se eu escorregar" / "Usou quando não queria? Veja o que fazer agora"
  - Motivo: "escorregar" precisa de explicação para quem não leu o módulo 1.
- `:25`
  - Atual: "Meu plano"
  - Novo: "O que eu escolhi"
  - Motivo: já existem "meu plano para a vontade" e outros dois planos.
- `:27`
  - Atual: "Meu combinado" / "Dias, limite e o que fazer se quebrar"
  - Novo: "Meu combinado" / "O que você vai tentar nesta semana"
  - Motivo: descrevia algo que a tela não tem.
- `:28`
  - Atual: "Minha meta" / "Onde você quer chegar"
  - Novo: "Minha meta" / "O que você quer com o programa: entender, usar menos ou parar"
  - Motivo: "onde quer chegar" é vago. O link precisa ir para `/prumo/programa/meta`.
- `:28` (item a mais, para a tela que hoje abre no lugar errado)
  - Atual: não existe
  - Novo: "Cuidado da semana" / "Uma coisa pequena para fazer por você", com o link que hoje está em "Minha meta"
  - Motivo: sem ele, a tela some da lista quando o link for corrigido.
- `:29`
  - Atual: "Minhas frases" / "As que ajudam na hora"
  - Novo: "Frases para dizer não" / "Respostas prontas para quando oferecerem"
  - Motivo: "frases" de quê, "hora" de quê. É o título da própria tela.
- `:33`
  - Atual: "Registrar"
  - Novo: "Contar como foi"
  - Motivo: vale para o diário e para o check-in.
- `:35`
  - Atual: "Como foi hoje" / "Leva menos de 1 minuto"
  - Novo: "Diário" / "Conte se usou hoje, ontem ou anteontem"
  - Motivo: o painel diz 2 minutos para a mesma tela, e ela aceita três dias.
- `:36`
  - Atual: "Check-in da semana" / "Algumas perguntas curtas"
  - Novo: "Check-in da semana" / "Como foi a sua semana, em 2 minutos"
  - Motivo: diz para que serve e quanto leva (tempo já usado em `painel.ts`).
- `:40`
  - Atual: "Entender melhor"
  - Novo: "Entender e resolver"
  - Motivo: o grupo tem "Resolver um problema".
- `:42`
  - Atual: "Mapa do meu padrão" / "O que vem antes e o que o uso dá"
  - Novo: "Mapa do meu uso" / "O que vem antes, o que o uso resolve e o que ele custa"
  - Motivo: "meu padrão" não diz de quê.
- `:43`
  - Atual: "Resolver um problema" / "Um passo de cada vez"
  - Novo: "Resolver um problema" / "Escolha um problema e saia com um plano"
  - Motivo: mesmo vício de "um limite por vez": não informa nada.
- `:44`
  - Atual: "O que me faz bem" / "A lista de coisas que ajudam"
  - Novo: "O que me faz bem" / "2 coisas para lembrar na hora da vontade"
  - Motivo: diz quantas e quando voltam a aparecer.
- `:45`
  - Atual: "Dúvidas" / "Respostas curtas sobre a vontade e o programa"
  - Novo: manter
- `:51`
  - Atual: "Pessoas do meu apoio" / "Quem sabe e como falar com essa pessoa"
  - Novo: "Quem me apoia" / "Nomes, mensagens prontas e grupos"
  - Motivo: a tela não guarda contato nem "quem sabe".
- `:52`
  - Atual: "Ver psicólogo parceiro" / "Uma conversa para você, no seu ritmo"
  - Novo: "Ver psicólogo parceiro" / "Atendimento online, com valor social"
  - Motivo: frase bonita que não informa.
- `:53`
  - Atual: "Ver psiquiatra parceiro" / "Para conversar sobre medicação e o que o corpo sente"
  - Novo: "Ver psiquiatra parceiro" / "Para falar de remédio ou de como o corpo reage"
  - Motivo: palavras comuns.
- `:54`
  - Atual: "Configurações" / "Contato, dados e consentimentos", dentro do grupo "Apoio"
  - Novo: "Configurações" / "Seu contato, seus dados e sua conta", fora do grupo "Apoio"
  - Motivo: não é apoio, e "consentimentos" é termo jurídico.

---

## 2. Meta do programa

Arquivos: `lib/prumo/escala.ts`, `app/prumo/programa/meta/MetaPrumo.tsx`

- `lib/prumo/escala.ts:35`
  - Atual: "O que você quer agora?"
  - Novo: "Qual é a sua meta no programa?"
  - Motivo: "quer" o quê? Lido sozinho, não diz nada.
- `lib/prumo/escala.ts:36`
  - Atual: "Não tem resposta certa, e dá para mudar depois. A meta só serve para o programa falar do que faz sentido para você."
  - Novo: "Escolha a que mais combina com você hoje. Os textos de cada semana mudam um pouco de acordo com ela, e dá para trocar quando quiser."
  - Motivo: diz o que a resposta muda de verdade.
- `lib/prumo/escala.ts:37` "Salvar meta": manter.
- `lib/prumo/escala.ts:38`
  - Atual: "Meta salva. Você pode trocar quando quiser, em Configurações."
  - Novo: "Meta salva. Dá para trocar quando quiser, em Ferramentas."
  - Motivo: com o item 1.28 corrigido, é onde a pessoa procura. Sem a correção, manter.
- Opções ("Entender melhor o meu uso", "Usar com menos risco", "Usar menos", "Dar um tempo ou parar"): boas, manter.
- `MetaPrumo.tsx`, depois de salvar
  - Atual: nenhum botão
  - Novo: "Voltar ao início"
  - Motivo: hoje a tela termina sem saída.

---

## 3. Combinado da semana

Arquivos: `lib/prumo/combinado.ts`, `app/prumo/programa/combinado/CombinadoPrumo.tsx`

### 3.1 A escolha (a tela que o dono reprovou)

- `lib/prumo/combinado.ts:99` "O que você vai tentar nesta semana?": manter.
- `lib/prumo/combinado.ts:100`
  - Atual: "Pode ser um limite, como até 2 latas, ou alguns dias sem usar. Se ficar pesado, dá para escolher menos na semana que vem."
  - Novo: "Escolha uma opção. Dá para mudar depois."
  - Motivo: explicava as opções longe delas. A explicação vai para baixo de cada uma.
- `lib/prumo/combinado.ts:104`
  - Atual: "Dias sem usar"
  - Novo: "Ficar dias sem usar"
  - Linha de apoio, nova: "Você escolhe os dias. Por exemplo: segunda, terça e quarta."
  - Motivo: com verbo, vira ação.
- `lib/prumo/combinado.ts:105`
  - Atual: "Um limite por vez"
  - Novo: **"Usar menos por dia"**
  - Linha de apoio, nova: "Você escolhe o seu máximo. Por exemplo: até 2 latas."
  - Motivo: "limite" de quê, "por vez" como? "Ter um máximo por dia", da pesquisa, tem 5 palavras e passa do limite do CLAUDE.md.
- `lib/prumo/combinado.ts:106`
  - Atual: "Conversar com um médico sobre como diminuir"
  - Novo: "Falar com um médico"
  - Linha de apoio, nova: "Para diminuir aos poucos, com alguém acompanhando."
  - Motivo: 7 palavras num botão.
- `lib/prumo/combinado.ts:102` [nível 1]
  - Atual: "O primeiro passo aqui é conversar com um médico sobre como diminuir."
  - Novo: "Com o que você usa, parar de uma vez pode ser perigoso. Por isso, o primeiro passo é falar com um médico."
  - Motivo: hoje não diz por que as outras opções não aparecem.

Verbo por tipo de uso, quando a pessoa marcou só um [dono]:

| Marcou só | Dias | Máximo |
|---|---|---|
| Álcool | Ficar dias sem beber | Beber menos por dia |
| Apostas | Ficar dias sem apostar | Apostar menos por dia |
| Outra coisa, ou mais de uma | Ficar dias sem usar | Usar menos por dia |

### 3.2 O aviso antes da escolha (para quem tem sinal de abstinência)

- `lib/prumo/combinado.ts:100`, só neste caso
  - Atual: a mesma descrição, com nenhuma opção na tela ainda
  - Novo: "Antes de escolher, uma pergunta para a sua segurança."
  - Motivo: a tela fala de opções que só aparecem depois da resposta.
- `CombinadoPrumo.tsx:50` [nível 1]
  - Atual: "Com álcool, calmantes ou remédios para dor, parar de uma vez pode ser perigoso."
  - Novo, para quem bebe: "Parar de beber de uma vez pode ser perigoso."
  - Motivo: quem usa calmante ou remédio para dor nem chega aqui, vai direto ao médico.
- `CombinadoPrumo.tsx:51`
  - Atual: "Você já falou com um médico sobre isso?"
  - Novo: "Você já falou com um médico sobre parar ou diminuir?"
  - Motivo: "isso" depende da frase de cima.
- `CombinadoPrumo.tsx:52`
  - Atual: "Entender o porquê"
  - Novo: "Entender o perigo"
  - Motivo: porquê de quê?
- `lib/prumo/combinado.ts:119`
  - Atual: "Já falei com um médico"
  - Novo: "Já falei"
  - Motivo: a pergunta já diz com quem.
- `lib/prumo/combinado.ts:120`
  - Atual: "Vou falar com um médico antes"
  - Novo: "Ainda não, vou falar antes"
  - Motivo: responde à pergunta.
- `lib/prumo/combinado.ts:121` [nível 1]
  - Atual: "Prefiro começar diminuindo"
  - Novo: "Ainda não, quero só diminuir"
  - Motivo: não respondia se já falou com um médico. Ver pergunta 4.

### 3.3 Dias e máximo

- `CombinadoPrumo.tsx:49`
  - Atual: "Tipo", "Dias e limite", "Conferir"
  - Novo: "Escolher", "Detalhar", "Conferir"
  - Motivo: quem escolheu dias não tem limite, e quem vai ao médico não tem dias.
- `CombinadoPrumo.tsx:54`
  - Atual: "Quando vale o combinado?" (para os três tipos)
  - Novo, dias: "Em quais dias você não vai usar?"
  - Novo, máximo: "Escolha o seu máximo"
  - Novo, médico: "Com quem falar para diminuir"
  - Motivo: título de formulário. Na tela do médico nem há dias.
- `lib/prumo/combinado.ts:109`
  - Atual: "Escolha em quais dias da semana você não vai usar."
  - Novo: "Toque nos dias. Um só já vale."
  - Motivo: o título novo já faz a pergunta.
- `lib/prumo/combinado.ts:110`
  - Atual: "Escolha os dias e escreva o seu limite, com as suas palavras. Por exemplo: até 2 latas, só até meia-noite, até R$ 50."
  - Novo: "É o quanto você aceita usar, no máximo, em cada dia que marcar."
  - Motivo: os exemplos já estão nos botões embaixo do campo.
- `lib/prumo/combinado.ts:111` [nível 1]: manter.
- `CombinadoPrumo.tsx:55`
  - Atual: "Dias"
  - Novo, dias: "Dias sem usar"
  - Novo, máximo: "Em quais dias ele vale?"
  - Motivo: rótulo sozinho não diz o que marcar.
- `lib/prumo/combinado.ts:113`
  - Atual: "Meu limite"
  - Novo: "Qual é o seu máximo por dia?"
  - Motivo: "máximo" diz quantidade. "Limite" também é usado no módulo sobre outras pessoas.
- `CombinadoPrumo.tsx:56` [dono]
  - Atual: "até 2 latas", "só até meia-noite", "até R$ 50" (para todo mundo)
  - Novo: álcool "até 2 latas"; maconha "até 1 baseado"; cigarro "até 5 cigarros"; apostas "até R$ 50"; outras drogas, sem exemplo pronto
  - Motivo: quem aposta vê latas. Horário não é quantidade. Número para droga ilegal pode parecer dose segura.
- `CombinadoPrumo.tsx:57`
  - Atual: "Escolha pelo menos um dia. O resto do que você fez continua aqui."
  - Novo: "Escolha pelo menos um dia."
  - Motivo: a segunda frase não ajuda a corrigir.
- `CombinadoPrumo.tsx:58`
  - Atual: "Escreva o seu limite com as suas palavras, do jeito que fizer sentido."
  - Novo: "Escreva o seu máximo. Por exemplo: até 2 latas."
  - Motivo: erro tem de mostrar como acertar.
- `lib/prumo/combinado.ts:114` e `:115` ("Ver psiquiatra parceiro", "Ver UBS próxima"): manter.

### 3.4 Conferir e salvo

- `CombinadoPrumo.tsx:59`
  - Atual: "Confira o combinado"
  - Novo: "Confira o seu combinado"
  - Motivo: padroniza com "meu combinado".
- `CombinadoPrumo.tsx:62`, `:55` e a linha do limite sem rótulo
  - Atual: "Tipo" / "Dias sem usar" / "Dias" / "seg, ter, qua"
  - Novo, dias: "Nesta semana, vou ficar sem usar na segunda, na terça e na quarta."
  - Novo, máximo: "Na sexta e no sábado: até 2 latas."
  - Novo, médico: "Nesta semana, vou falar com um médico sobre como diminuir."
  - Motivo: uma frase se confere de uma vez. Se ficar em linhas, usar "O que vou tentar", "Em quais dias" e "Meu máximo".
- `CombinadoPrumo.tsx:61` "Dá para mudar quando precisar.": manter.
- `lib/prumo/combinado.ts:116` "Salvar combinado": manter.
- `lib/prumo/combinado.ts:117`
  - Atual: "Combinado salvo. Nos dias combinados, marque no painel como foi."
  - Novo, dias e máximo: "Combinado salvo. No check-in da semana, você conta como foi."
  - Novo, médico: "Combinado salvo. Agora é marcar a conversa com o médico."
  - Motivo: não há onde marcar (seção 0), e quem vai ao médico não tem dias. Se a marcação voltar: "Combinado salvo. Nos dias que você escolheu, marque se conseguiu."
- `CombinadoPrumo.tsx:63` a `:67`
  - Atual: "Salvo" / "Onde achar" / "No painel, no cartão do combinado. Dá para abrir de novo e mudar quando precisar." / "O que vem agora" / "Seguir o passo da semana e, nos dias combinados, marcar como foi."
  - Novo: uma frase só: "Ele fica em Ferramentas, em Meu combinado. Dá para mudar quando precisar."
  - Motivo: três jeitos de dizer a mesma coisa, e o cartão não existe no painel.
- `lib/prumo/combinado.ts:62`
  - Atual: "Para dar um tempo de verdade, dá para bloquear o seu CPF em todos os sites de aposta de uma vez, em gov.br/autoexclusaoapostas."
  - Novo: "Se quiser ajuda para cumprir, dá para bloquear o seu CPF em todos os sites de aposta de uma vez, em gov.br/autoexclusaoapostas."
  - Motivo: "de verdade" diz que o combinado da pessoa é de mentira.
- `lib/prumo/combinado.ts:59`, `:60`, `:61`, `:64` [nível 1]: manter.

---

## 4. Check-in da semana

Arquivos: `lib/prumo/checkin.ts`, `app/prumo/programa/checkin/CheckinPrumo.tsx`, `lib/familia/checkin.ts` (compartilhado)

O código olha hoje e os 6 dias anteriores. "Nesta semana" faz a pessoa pensar em segunda a domingo. Por isso as perguntas passam a dizer "nos últimos 7 dias".

- `lib/prumo/checkin.ts:50`
  - Atual: "Nesta semana você registrou {n} dias com uso. Está certo?"
  - Novo, nenhum: "No diário, você não marcou nenhum dia com uso nos últimos 7 dias. Está certo?"
  - Novo, um: "No diário, você marcou 1 dia com uso nos últimos 7 dias. Está certo?"
  - Novo, mais: "No diário, você marcou {n} dias com uso nos últimos 7 dias. Está certo?"
  - Motivo: hoje aparece "1 dias" e "0 dias", e não diz de onde vem o número.
- `:51` a `:53` ("Está certo", "Foram mais dias", "Foram menos dias"): manter.
- `:54`
  - Atual: "Em quantos dias, mais ou menos?"
  - Novo: "Em quantos dias você usou, mais ou menos?"
  - Motivo: pergunta inteira.
- `:55`
  - Atual: "Em quantos dias desta semana você usou?"
  - Novo: "Nos últimos 7 dias, em quantos você usou?"
  - Motivo: período certo.
- `:56`
  - Atual: "Nesta semana, a vontade ficou forte..."
  - Novo: "Nos últimos 7 dias, a vontade ficou forte?"
  - Motivo: frase pela metade, com reticências.
- `:26` a `:28`
  - Atual: "Nenhuma vez", "Alguns dias", "Quase todos os dias"
  - Novo: "Em nenhum dia", "Em alguns dias", "Em quase todos os dias"
  - Motivo: mesma medida nas três e responde à pergunta.
- `:57`
  - Atual: "Quanta confiança você tem de seguir o seu combinado na semana que vem?"
  - Novo: "Você acha que consegue seguir o seu combinado na semana que vem?"
  - Motivo: "quanta confiança você tem de" soa traduzido.
- `:58`
  - Atual: "Quanta confiança você tem de seguir a sua meta na semana que vem?"
  - Novo: "Você acha que consegue seguir a sua meta do programa na semana que vem?"
  - Motivo: idem, e diz qual meta.
- `:32` a `:35`
  - Atual: "Pouca", "Alguma", "Bastante", "Total"
  - Novo: "Acho difícil", "Talvez", "Acho que sim", "Com certeza"
  - Motivo: resposta que se fala.
- `:59` [nível 1]
  - Atual: "Nesta semana, você pensou em se machucar ou em não querer mais viver?"
  - Novo: "Nos últimos 7 dias, você teve pensamentos de se machucar ou de não querer mais viver?"
  - Motivo: as respostas dizem "Sim, e passaram rápido", que só combina com "pensamentos". A redação já é a do Fôlego.
- `:60` [nível 1]
  - Atual: "Nesta semana, quando ficou sem usar, o corpo reagiu, com tremor, suor forte, coração disparado ou confusão?"
  - Novo: "Nos últimos 7 dias, quando você ficou sem usar, o corpo reagiu? Por exemplo: tremor, suor forte, coração disparado ou confusão."
  - Motivo: pergunta curta, exemplo depois.
- `:61`
  - Atual: "Nesta semana, você passou mal por causa do uso?"
  - Novo: "Nos últimos 7 dias, você passou mal por causa do uso?"
- `lib/familia/checkin.ts:96`
  - Atual: "Como você está"
  - Novo: "Como você tem se sentido?"
  - Motivo: título sem pergunta, em cima de 4 perguntas.
- `lib/familia/checkin.ts:98` [nível 1]
  - Atual: "Estas 4 perguntas são as mesmas que muitos serviços de saúde usam para entender como alguém está se sentindo. (...)" (5 frases)
  - Novo: "São 4 perguntas que muitos serviços de saúde usam. Elas não dão diagnóstico. Servem para a gente saber quando sugerir uma conversa com um profissional."
  - Motivo: longo, e promete acompanhar "ao longo do tempo", o que o Prumo não mostra em tela nenhuma.
- `lib/familia/checkin.ts:99` e as 4 frases com as respostas: manter. É um questionário pronto, a palavra importa.
- `lib/familia/checkin.ts:41`, só na última pergunta
  - Atual: "Continuar"
  - Novo: "Enviar check-in"
  - Motivo: é o toque que salva.
- `lib/familia/checkin.ts:42`, só na tela das 4 perguntas
  - Atual: "Pular esta pergunta"
  - Novo: "Pular estas perguntas"

Retorno no fim:

- Título da tela
  - Atual: não existe
  - Novo: "Check-in feito"
  - Motivo: a tela começa direto num cartão solto.
- `lib/prumo/checkin.ts:77`
  - Atual: "Check-in feito. Até a semana que vem."
  - Novo: "Obrigado por contar. O próximo check-in é na semana que vem."
  - Motivo: evita repetir o título.
- `:73` [nível 1]
  - Atual: "Se acontecer de novo, ligue 192 se houver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte."
  - Novo: "Se você passar mal de novo e tiver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte, ligue 192."
  - Motivo: dois "se" na mesma frase, e "acontecer" o quê?
- `:75`
  - Atual: "Nesta semana ficou acima do combinado. Isso mostra o que ainda está pesado, e dá para deixar o combinado da semana que vem mais leve."
  - Novo: "Você usou em mais dias do que tinha combinado. Acontece. Se ficou pesado, combine menos dias na próxima semana."
  - Motivo: "isso mostra o que ainda está pesado" não informa.
- `:76`
  - Atual: "Foi uma semana de vontade forte. Deixe o seu plano para a vontade à mão nos próximos dias."
  - Novo: "A vontade veio forte em quase todos os dias. O seu plano para ela fica na aba Vontade, a qualquer hora."
  - Motivo: "à mão" onde?
- `:63`
  - Atual: "Contar que usei"
  - Novo: "Ver o que fazer"
  - Motivo: a pessoa acabou de contar. O botão abre os passos do escorregão.
- `:62` "Rever meu combinado": manter.
- `:64` "Abrir plano para vontade": ver pergunta 8.
- `:71`, `:72`, `:74` [nível 1]: manter.
- `CheckinPrumo.tsx:295`
  - Atual: "Semana {n} concluída com sucesso"
  - Novo: "Semana {n} concluída"
  - Motivo: "com sucesso" é mensagem de sistema.
- `CheckinPrumo.tsx:296`
  - Atual: "Você deu mais um passo. Isso conta."
  - Novo: "Você fez os 4 passos desta semana."
  - Motivo: frase de efeito que repete em toda conclusão.
- `CheckinPrumo.tsx:297`
  - Atual: "Ir para o início do programa"
  - Novo: "Voltar ao início"
  - Motivo: 6 palavras.

---

## 5. Diário

Arquivos: `lib/prumo/diario.ts`, `app/prumo/programa/diario/DiarioPrumo.tsx`

- `lib/prumo/painel.ts:348`
  - Atual: "Como foi hoje?"
  - Novo: "Como foi o dia?"
  - Motivo: a primeira pergunta é "sobre qual dia", com ontem e anteontem.
- `lib/prumo/diario.ts:103`
  - Atual: "Sobre qual dia?"
  - Novo: "Qual dia você quer registrar?"
- `:105`
  - Atual: "Neste dia, você usou?"
  - Novo: "Você usou neste dia?"
- `:17` a `:19`, só para apostas [dono]
  - Atual: "Não usei", "Usei", "Usei e passei mal"
  - Novo: "Não apostei", "Apostei"
  - Motivo: "usei" não serve para aposta, e "passei mal" abre aviso de intoxicação.
- `:25`
  - Atual: "Quantas doses, mais ou menos? Uma dose é uma lata de cerveja, uma taça de vinho ou uma dose de destilado."
  - Novo: "Quantas doses, mais ou menos? Conta como 1 dose: uma lata de cerveja, uma taça de vinho ou um copinho de cachaça, vodca ou uísque."
  - Motivo: "uma dose é uma dose" não explica.
- `:43` a `:47`
  - Atual: "Comparado ao que costuma usar, foi..." / "Menos que o costume", "O de sempre", "Mais que o costume"
  - Novo: "Foi mais ou menos do que você costuma usar?" / "Menos", "O de sempre", "Mais"
  - Motivo: frase pela metade e "que o costume" não se fala.
- `:111`
  - Atual: "Antes de usar, a vontade estava..."
  - Novo: "Antes de usar, como estava a vontade?"
- `:112`
  - Atual: "Salvar o registro"
  - Novo: "Salvar este dia"
  - Motivo: diz o que está salvando.
- `:113`
  - Atual: "Contar mais"
  - Novo: "Contar mais detalhes"
- `:116`
  - Atual: "Onde?"
  - Novo: "Onde você estava?"
- `:117`
  - Atual: "O que você sentia antes?"
  - Novo: "O que estava acontecendo antes?"
  - Motivo: as opções são situações ("Quando tenho dinheiro na mão"), não sentimentos.
- `:118`
  - Atual: "O que o uso resolveu na hora?"
  - Novo: "Na hora, usar ajudou em quê?"
- `:72`
  - Atual: "Sem ninguém"
  - Novo: "Só eu"
- `:85` "No celular": mostrar só para apostas.
- `:120`
  - Atual: "Você já registrou este dia. Salvar substitui o que estava."
  - Novo: "Você já registrou este dia. Se salvar de novo, vale o novo."
- `:121`
  - Atual: "Registrado."
  - Novo: "Dia registrado."
- `:122`
  - Atual: "Registrado. Anotar os dias difíceis também é o que deixa o seu mapa honesto."
  - Novo: "Dia registrado. Esses dias ajudam a ver o que se repete no seu uso."
  - Motivo: "mapa honesto" soa cobrança e não informa.
- `:108`, `:109`, `:110` [nível 1]: manter.
- `DiarioPrumo.tsx:45` a `:49`
  - Atual: "Salvo" / "Onde achar" / "No painel, no cartão de registro do dia. Dá para abrir o dia de novo e mudar." / "O que vem agora" / "Nada a fazer. O próximo passo da semana está no painel."
  - Novo: uma frase só: "Ele fica em Ferramentas, no Diário. Dá para mudar até 2 dias depois."
  - Motivo: o cartão não existe no painel, e "nada a fazer" não ajuda.
- `DiarioPrumo.tsx:51` "Registrar outro dia": manter.
- `DiarioPrumo.tsx:53`
  - Atual: "Escolha uma opção. Não usei já salva com um toque."
  - Novo: "Se tocar em \"Não usei\", já fica salvo."
  - Motivo: sem aspas, a frase não se entende.
- `DiarioPrumo.tsx:327`
  - Atual: "Registro concluído com sucesso" / "Semana {n} concluída com sucesso"
  - Novo: "Dia registrado" / "Semana {n} concluída"
- `DiarioPrumo.tsx:328`
  - Atual: "Você deu mais um passo. Isso conta."
  - Novo: "Falta só o check-in para fechar a semana."
  - Motivo: diz o que vem. Conferir no código que o passo 4 está mesmo pendente; se a semana fechou, usar "Você fez os 4 passos desta semana."
- `DiarioPrumo.tsx:329`
  - Atual: "Ir para o início do programa" / "Ir para a semana {n}"
  - Novo: "Voltar ao início" / "Ver semana {n}"
  - Motivo: até 4 palavras.

---

## 6. Situações que puxam a vontade (rótulos usados em 5 telas)

`lib/prumo/diagnostico.ts:258` a `:264`. Os rótulos foram escritos para "Quando a vontade costuma aparecer?". Reaproveitados, geram "Se for quando tenho dinheiro na mão" e "O que costuma vir antes: com estresse ou ansiedade".

Proposta: um segundo conjunto, só para os exercícios (diário, mapa, plano e escorregão). O diagnóstico fica como está.

| Atual | Novo, nos exercícios |
|---|---|
| Com estresse ou ansiedade | Estresse ou ansiedade |
| Com tristeza ou solidão | Tristeza ou solidão |
| Com certas pessoas ou em festas | Certas pessoas ou festas |
| Quando tenho dinheiro na mão | Dinheiro na mão |
| No fim do dia ou quando sobra tempo | Fim do dia ou tempo sobrando |
| Com cansaço, dor ou sem dormir | Cansaço, dor ou noite sem dormir |
| Não sei dizer | Não sei dizer |

- `lib/prumo/plano-vontade.ts:136`
  - Atual: "Se for {rótulo em minúscula}"
  - Novo: "Plano para: {rótulo em minúscula}"
  - Motivo: "Plano para: dinheiro na mão" se entende sozinho. O título antigo fica salvo no aparelho e é comparado no código, então a troca precisa aceitar os dois.
- `lib/prumo/diagnostico.ts:277` "A esperança de virar o jogo": mostrar só para apostas.

---

## 7. Vontade

Arquivos: `lib/prumo/plano-vontade.ts`, `vontade/VontadePrumo.tsx`, `vontade/EditarPlanoVontade.tsx`

### 7.1 Na hora da vontade

- `:212` "Estou com vontade agora": manter.
- `:214`
  - Atual: "A vontade forte costuma passar em menos de uma hora. Vamos atravessar juntos, um passo por vez."
  - Novo: "A vontade forte costuma passar em menos de uma hora. Faça um passo de cada vez."
  - Motivo: "atravessar juntos" promete companhia que a tela não dá.
- `:215`
  - Atual: "Começar"
  - Novo: "Ver primeiro passo"
- `:216` [nível 1]: manter.
- `:217` "Próximo passo": manter.
- `:218`
  - Atual: "Ir ao fim"
  - Novo: "Terminar os passos"
  - Motivo: fim de quê?
- `:221`
  - Atual: "Algo que você disse que te faz bem: {x} e {y}."
  - Novo: "Você contou que isto te faz bem: {x} e {y}."
- `:226`
  - Atual: "Passaram 15 minutos. Como está a vontade agora?"
  - Novo: "Passaram 15 minutos."
  - Motivo: a pergunta vem logo abaixo.
- `:227`
  - Atual: "Como foi?"
  - Novo: "Como está a vontade agora?"
  - Motivo: as respostas são "A vontade passou" e "Ainda estou com vontade".
- `:228`
  - Atual: "Sem certo ou errado. Isso só ajuda o seu plano a ficar melhor."
  - Novo: "Não tem certo ou errado. A resposta entra no seu mapa."
  - Motivo: a resposta não muda o plano, só entra na conta do mapa.
- `:188`
  - Atual: "Você atravessou. Isso também entra no seu mapa."
  - Novo: "Que bom que passou. Essa vez entra no seu mapa."
- `:190` [nível 1]
  - Atual: "Tudo bem. Faça mais um item da lista ou fale com alguém agora. Se estiver difícil demais, ligue 188 para conversar, a qualquer hora e de graça."
  - Novo: "Tudo bem. Repita os passos ou fale com alguém agora. Se estiver difícil demais, ligue 188 para conversar, a qualquer hora e de graça."
  - Motivo: não existe mais lista na tela.
- `:193`
  - Atual: "Ver de novo"
  - Novo: "Repetir os passos"
- `:260`
  - Atual: "Sugestão da Margem, que você já ajustou"
  - Novo: "Sugestão da Margem"
  - Motivo: a sugestão mostrada é a original, sem ajuste.
- `:259`
  - Atual: "O seu plano para este gatilho"
  - Novo: "O que você planejou fazer"
  - Motivo: "gatilho" é termo de consultório.
- `:265`
  - Atual: "Quem você escolheu para chamar"
  - Novo: "Quem você pode chamar agora"
- `:205`, como título na crise
  - Atual: "O seu motivo"
  - Novo: "Lembre por que você quer segurar"
- `:258`
  - Atual: "A sua frase"
  - Novo: "Diga para você"
- `:261` a `:264` ("Escrever motivo", "Escolher quem chamar", "Escrever frase", "Montar plano"): textos bons, no lugar errado. Ver seção 14, item 4.

**Os passos em si.** Na crise, cada passo aparece como título grande, e vários são preparação para antes ("Tenha uma resposta pronta", "Deixe pronta uma lista"), com até 40 palavras. Proposta de versão curta, só para esta tela (`content/prumo/resultado-blocos.md:187` a `:212`) [dono]:

| Bloco | Novo, na hora da vontade |
|---|---|
| ESPERAR | Espere 15 minutos antes de decidir. |
| MOTIVO | Leia o seu motivo em voz baixa. |
| ESTRESSE | Respire devagar por 5 minutos: conte até 4 para puxar o ar e até 6 para soltar. |
| TRISTEZA | Mande um "oi" para alguém. Não precisa falar do uso. |
| PESSOAS | Diga "hoje não, valeu" e vá para outro canto. Se insistirem, vá embora. |
| DINHEIRO | Fique longe do dinheiro agora: deixe o cartão com alguém ou em outro lugar. |
| TEDIO | Faça uma coisa já: saia de casa, ligue para alguém ou vá cozinhar. |
| CANSACO | Coma alguma coisa, tome água e deite um pouco. |
| NAO_SEI | Troque de lugar por alguns minutos: vá até a rua ou tome um banho. |

O texto atual continua servindo no resultado e na edição do plano.

### 7.2 Editar o plano

- `:233` "Meu plano para a vontade": manter.
- `:234`
  - Atual: "É isto que aparece nos primeiros 15 minutos da vontade. Escolha até 5, entre as sugestões ou os seus."
  - Novo: "Na hora da vontade, estes passos aparecem um por vez. Dá para ter até 5: os nossos ou os seus."
- `:235`
  - Atual: "Passos, na ordem em que aparecem"
  - Novo: "Seus passos, nesta ordem"
- `:238` "Sugestões para você ({n} de 5 escolhidos)": manter.
- `:240`
  - Atual: "Incluir pessoa"
  - Novo: "Adicionar pessoa"
  - Motivo: mesma palavra do botão "Adicionar" ao lado.
- `:242`
  - Atual: "Escrever passo"
  - Novo: "Escrever meu passo"
- `:243`
  - Atual: "Você já escolheu 5 passos. Para trocar um, toque nele e tire do plano. As sugestões voltam a aparecer."
  - Novo: "Você já tem 5 passos. Para trocar, toque em um deles e tire do plano."
- `:244`
  - Atual: "Ver prévia"
  - Novo: "Ver como fica"
- `:248`
  - Atual: "O que ajuda você nesse passo?"
  - Novo: "O que você vai fazer neste passo?"
- `:249`
  - Atual: "Frases curtas funcionam melhor na hora da vontade."
  - Novo: "Escreva curto. Por exemplo: tomar um banho."
- `:250` (o mesmo botão salva passo, motivo, pessoas e frase)
  - Atual: "Salvar este passo"
  - Novo: "Salvar passo", "Salvar motivo", "Salvar pessoas", "Salvar frase", conforme o campo
  - Motivo: quem escreve o motivo lê "salvar este passo".
- `:254`
  - Atual: "Outras partes do plano"
  - Novo: "O que mais entra no plano"
- `:255`
  - Atual: "Ainda não escrito"
  - Novo: "Ainda em branco"
- `:256`
  - Atual: "Escrever agora"
  - Novo: "Preencher"
  - Motivo: serve também para pessoas com telefone.
- `:196`
  - Atual: "Quando a vontade costuma vir"
  - Novo: "Quando a vontade costuma vir?"
- `:197`
  - Atual: "Vem preenchido do seu diagnóstico. Ajuste com as suas palavras."
  - Novo: "Já veio com o que você respondeu no início. Mude se quiser."
- `:203`
  - Atual: "Quem chamar (até 2)"
  - Novo: "Quem você pode chamar? (até 2 pessoas)"
- `:204`
  - Atual: "Nome e telefone de quem pode te ouvir nessa hora. Fica só na sua conta."
  - Novo: "Nome e telefone de quem pode te ouvir nessa hora. Fica guardado na sua conta e neste aparelho."
  - Motivo: a frase atual não é verdade.
- `:205` e `:206`
  - Atual: "O seu motivo" / "O que você quer proteger, com as suas palavras."
  - Novo: "Por que você quer segurar a vontade?" / "Por exemplo: minha filha, meu emprego, dormir bem."
  - Motivo: "proteger" é abstrato.
- `:207` e `:208`
  - Atual: "A frase para dizer a si" / "Vem preenchida do seu resultado."
  - Novo: "Uma frase para dizer a você" / "Já veio uma pronta. Troque pela sua, se quiser."
  - Motivo: "a si" não se fala.
- Sem uso em tela nenhuma, podem sair do arquivo: `:180` `agoraTitulo`, `:182`, `:186` `passouPergunta`, `:187` `desfechos`, `:198`, `:199`, `:202`, `:209`, `:210`.

---

## 8. Se eu escorregar

Arquivo: `lib/prumo/escorregar.ts`

O nome fica. A pesquisa apoia "escorregar", e ele já está no módulo 1.

- `:66` "Antes de tudo: como você está agora?": manter.
- `:68` [nível 1]
  - Atual: "Estou bem"
  - Novo: "Não estou passando mal"
  - Motivo: quem acabou de usar pode não estar bem e também não estar em perigo. Hoje não tem o que marcar.
- `:69`, `:70` [nível 1]: manter.
- `:73`, `:74`, `:79`, `:80`, `:93`, `:94` [nível 1]: manter.
- `:76`
  - Atual: "Ver passos"
  - Novo: "Ver o que fazer"
  - Motivo: serve a dois botões, e o diário já chama assim o mesmo destino.
- `:77`
  - Atual: "Estou melhor, continuar"
  - Novo: "Continuar, já melhorei"
  - Motivo: botão começa pelo verbo.
- `:85`
  - Atual: "Usar fora do combinado acontece com muita gente que está mudando. Uma escorregada não apaga o que você já fez. O que aconteceu diz mais sobre a situação do que sobre quem você é."
  - Novo: "Usar quando não queria acontece com muita gente que está mudando. Isso não apaga o que você já fez."
  - Motivo: a última frase é de efeito, e nem todo mundo tem combinado.
- `:87` (apostas): manter.
- `:90`
  - Atual: "Agora, três coisas: parar por aqui, sair do lugar onde está, se der, e falar com alguém."
  - Novo: "Três coisas para agora: pare por aqui, saia do lugar onde está, se der, e fale com alguém."
- `:91` "Abrir plano para vontade": ver pergunta 8.
- `:100`
  - Atual: "Se quiser, conte o que estava acontecendo antes. Isso entra no seu mapa."
  - Novo: "O que estava acontecendo antes? Ajuda a montar o seu mapa. O dia de hoje entra no diário como dia com uso."
  - Motivo: o código marca o dia mesmo quando a pessoa prefere não contar, e a tela não avisa.
- `:101` "Prefiro não contar agora": manter.
- `:103`
  - Atual: "E o combinado desta semana?"
  - Novo: "Quer mudar o combinado desta semana?"
- `:104`
  - Atual: "Deixar mais leve" / "Manter como está"
  - Novo: "Mudar meu combinado" / "Manter como está"
  - Motivo: o primeiro abre a tela do combinado, não deixa nada mais leve sozinho.
- `:106`: manter.

---

## 9. Como está a sua vida (notas) e cuidado da semana

Arquivos: `lib/familia/escala.ts` (compartilhado), `lib/prumo/escala.ts`, `app/prumo/programa/escala/EscalaPrumo.tsx`

### 9.1 As notas

- `lib/familia/escala.ts:30`
  - Atual: "Um tempo para olhar para você"
  - Novo: "Como está a sua vida hoje?"
  - Motivo: título bonito que não diz do que se trata.
- `lib/familia/escala.ts:31`
  - Atual: "Como está a sua vida agora"
  - Novo: "Como está a sua vida agora?"
- `lib/prumo/escala.ts:14`
  - Atual: "Em uns 2 minutos, você dá uma nota para 8 áreas da sua vida e escolhe por onde começar a se cuidar. Não tem resposta certa, e só você vê as notas."
  - Novo: "Dê uma nota para 8 áreas da sua vida, como sono, família e dinheiro. No fim, você escolhe uma para cuidar nesta semana. Leva uns 2 minutos, e só você vê as notas."
  - Motivo: "áreas da vida" precisa de exemplo.
- `EscalaPrumo.tsx:278` "Dar as notas": manter.
- `lib/prumo/escala.ts:13` (pergunta com legendas): manter, é decisão de 21/12.
- `lib/familia/escala.ts:13`
  - Atual: "Pense nos momentos com a família que não giram em torno do problema."
  - Novo: "Pense em como tem sido a convivência com a sua família."
  - Motivo: texto escrito para o familiar, sobrou no Prumo.
- `lib/familia/escala.ts:17`
  - Atual: "Pense na sua tranquilidade com as contas e com o seu próprio dinheiro."
  - Novo: "Pense em como você tem lidado com as contas e com o seu dinheiro."
- `lib/familia/escala.ts:18`
  - Atual: "Vida emocional"
  - Novo: "Emoções"
- `lib/familia/escala.ts:19`
  - Atual: "Sentido, do seu jeito" / "Pense no que te dá paz, propósito ou fé, do jeito que fizer sentido para você."
  - Novo: "Paz e fé" / "Pense no que te dá paz ou força, com ou sem religião."
  - Motivo: "sentido, do seu jeito" não se entende sozinho.
- `lib/familia/escala.ts:38`
  - Atual: "Como está a sua vida hoje"
  - Novo: "Suas notas"
- `lib/familia/escala.ts:39`
  - Atual: "Não dá para cuidar de tudo de uma vez, e nem precisa. A área com a nota mais baixa costuma ser um bom começo, mas quem escolhe é você."
  - Novo: "Escolha uma área para cuidar nesta semana. A de nota mais baixa costuma ser um bom começo."
- `lib/familia/escala.ts:40`
  - Atual: "Algumas notas sobem, outras descem, e tudo bem. O que importa é ver onde você precisa de cuidado agora."
  - Novo: "Compare com as notas da primeira vez. É comum umas subirem e outras descerem. Escolha uma área para cuidar agora."
- `lib/familia/escala.ts:41`
  - Atual: "Que bom ver a sua vida com notas altas, mesmo com tudo o que está acontecendo. Escolha uma área para manter esse cuidado nesta semana."
  - Novo: "Suas notas estão altas. Escolha uma área para continuar cuidando nesta semana."
- `lib/familia/escala.ts:42`
  - Atual: "Você deu uma nota bem baixa para {{area_nome}}. Carregar isso sem ajuda pesa muito. Uma conversa com um profissional, só para você, pode ajudar."
  - Novo: "Você deu uma nota bem baixa para {{area_nome}}. Conversar com um psicólogo pode ajudar com isso."
  - Motivo: "só para você" era do familiar.
- `EscalaPrumo.tsx:349`
  - Atual: "Comece por aqui: {área} · nota {n}"
  - Novo: "Sua nota mais baixa: {área}, nota {n}"
- `EscalaPrumo.tsx:352`
  - Atual: "Criar minha meta"
  - Novo: "Escolher um cuidado"

### 9.2 O cuidado da semana (hoje "meta") [dono]

- `lib/familia/escala.ts:47`
  - Atual: "Sua meta para esta semana"
  - Novo: "Um cuidado para esta semana"
  - Motivo: "meta" é a do programa.
- `EscalaPrumo.tsx:445` "Escolher outra área": manter.
- `EscalaPrumo.tsx:448`
  - Atual: "Uma meta pequena cumprida vale mais do que uma grande abandonada."
  - Novo: "Escolha uma coisa pequena, que dê para fazer até numa semana ruim."
  - Motivo: frase de efeito.
- `EscalaPrumo.tsx:449` e `lib/familia/escala.ts:62` a `:65`
  - Atual: "Entender o porquê" / "Por que \"caminhar 15 minutos na terça e na quinta\" funciona, e \"me cuidar mais\" não?" e mais dois parágrafos
  - Novo: "Ver como escolher" / "Prefira algo que dê para responder com fiz ou não fiz. \"Caminhar 15 minutos\" dá. \"Me cuidar mais\" não tem fim, e sempre parece pouco."
  - Motivo: três blocos para dizer uma coisa.
- `EscalaPrumo.tsx:456` a `:465`
  - Atual: "Uma meta que funciona é assim:" com três itens
  - Novo: remover. A tela de conferir já pergunta o mesmo.
- `EscalaPrumo.tsx:469` e `lib/familia/escala.ts:49`
  - Atual: "Sugestões. Toque para preencher, e depois mude as palavras do seu jeito." e "Toque num exemplo ou escreva do seu jeito."
  - Novo: só um: "Toque num exemplo ou escreva o seu."
- `lib/familia/escala.ts:48`
  - Atual: "O que você vai fazer"
  - Novo: "O que você vai fazer?"
- `lib/familia/escala.ts:50`
  - Atual: "Em quais dias da semana"
  - Novo: "Em quais dias você vai fazer?"
- `lib/familia/escala.ts:51`
  - Atual: "Em que momento do dia?"
  - Novo: "Em que parte do dia? (opcional)"
- `lib/familia/escala.ts:52`
  - Atual: "De 0 a 10, quanta certeza você tem de que consegue cumprir isso nesta semana?"
  - Novo: "De 0 a 10, quanta certeza você tem de que vai conseguir?"
- `lib/familia/escala.ts:54`
  - Atual: "Que tal deixar um pouco mais fácil? Uma meta que você tem certeza de que cumpre é o melhor começo. Dá para:"
  - Novo: "Que tal deixar mais fácil? Você pode:"
- `EscalaPrumo.tsx:546` e `:549`
  - Atual: "Ajustar minha meta" / "Manter meta"
  - Novo: "Deixar mais fácil" / "Manter como está"
- `lib/prumo/escala.ts:22` a `:25`: manter ("O que pode atrapalhar?" e "O que você faz se acontecer?" são bons e estão travados por teste). Acrescentar "(opcional)".
- `EscalaPrumo.tsx:576`
  - Atual: "Confira a sua meta"
  - Novo: "Confira o seu cuidado"
- `lib/familia/escala.ts:68`, `:69` e `lib/prumo/escala.ts:26` (perguntas em caixa de marcar)
  - Atual: "No fim da semana, dá para responder se você fez ou não?" / "Cabe na sua semana de verdade, mesmo num dia puxado?" / "Depende só de você?"
  - Novo: "No fim da semana, vou saber dizer se fiz" / "Cabe na minha semana, até num dia puxado" / "Depende só de mim"
  - Motivo: caixa se marca com afirmação, não com pergunta.
- `lib/familia/escala.ts:72`
  - Atual: "Quer ajustar? Uma meta menor e mais clara costuma funcionar melhor."
  - Novo: "Ficou algum sem marcar? Dá para deixar o cuidado menor ou mais claro."
  - Motivo: hoje aparece logo que a pessoa marca o primeiro (seção 14, item 9).
- `EscalaPrumo.tsx:613`
  - Atual: "Salvar minha meta"
  - Novo: "Salvar meu cuidado"
- `lib/familia/escala.ts:73`
  - Atual: "Meta salva. Ela fica no seu painel. A cada dia que você cumprir, toque no dia para marcar."
  - Novo: "Cuidado salvo. Se já fez hoje, toque no dia para marcar."
  - Motivo: não aparece no painel, e depois de sair desta tela não há como marcar.
- `EscalaPrumo.tsx:650` a `:653`
  - Atual: "Onde achar" / "No painel, no cartão da meta. (...)" / "O que vem agora" / "Voltar ao módulo e seguir o passo da semana. Nos dias combinados, toque no dia para marcar."
  - Novo: uma frase só: "Ele fica em Ferramentas, em Cuidado da semana. Dá para mudar quando precisar."
  - Motivo: "dias combinados" confunde com o combinado.
- `EscalaPrumo.tsx:659`
  - Atual: "Ver meu painel"
  - Novo: "Voltar ao início"
- `components/familia/DiasDaMeta.tsx:47` (leitor de tela)
  - Atual: "Dias da meta nesta semana"
  - Novo: "Dias que você escolheu nesta semana"

**Exemplos** (`lib/familia/escala.ts:114` a `:140`). Hoje trazem a frequência ("em 3 dias", "1 vez") e a tela seguinte pergunta os dias. No Prumo, tirar a frequência:

| Área | Novo |
|---|---|
| Sono e saúde | Beber um copo de água ao acordar · Deitar 30 minutos mais cedo · Fazer uma refeição sem celular · Caminhar 15 minutos |
| Família | Mandar uma mensagem carinhosa para um parente · Conversar 10 minutos com alguém da casa · Fazer uma refeição com a família · Ver um filme com alguém da família |
| Amizades | Mandar um "oi, sumi" para alguém · Ligar 10 minutos para uma pessoa amiga · Tomar um café com alguém · Marcar um encontro |
| Lazer | Ouvir 3 músicas de que eu gosto · Ver um episódio de uma série · Ler 5 páginas de um livro · Separar 1 hora para algo de que eu gosto |
| Trabalho ou estudo | Fazer uma pausa de 5 minutos · Organizar o meu espaço · Parar no horário · Anotar as 3 coisas mais importantes da semana |
| Dinheiro | Anotar tudo o que eu gastei no dia · Ver o saldo antes de comprar · Listar as contas do mês · Separar o dinheiro de uma conta |
| Emoções | Respirar devagar 3 vezes quando a ansiedade subir · Escrever 3 coisas boas do dia · Ficar 10 minutos em silêncio · Contar para alguém como eu estou |
| Paz e fé | Olhar o céu ou uma planta por 5 minutos · Fazer uma oração ou pensar no dia ao acordar · Escrever uma frase que me faz bem · Ler 15 minutos |

---

## 10. Mapa do uso e plano para uma situação

Arquivos: `lib/prumo/mapa.ts`, `app/prumo/programa/mapa/MapaPrumo.tsx`

### 10.1 A última vez

- `:289`, título grande nas 5 telas, com a pergunta pequena embaixo
  - Atual: título "Pense na última vez que você usou", pergunta "Onde você estava?"
  - Novo: título "Onde você estava?", e "Pense na última vez que você usou" como linha pequena acima
  - Motivo: a pergunta é o que muda e o que precisa ser lido.
- `:292`
  - Atual: "Com quem?"
  - Novo: "Com quem você estava?"
- `:293`
  - Atual: "O que você sentia logo antes?"
  - Novo: "O que estava acontecendo antes?"
  - Motivo: as opções são situações. Igual ao diário.
- `:294`
  - Atual: "O que o uso resolveu na hora?"
  - Novo: "Na hora, usar ajudou em quê?"
- `:295`
  - Atual: "E no dia seguinte, o que pesou?"
  - Novo: "No dia seguinte, o que ficou ruim?"
- `:297`
  - Atual: "Nada pesou"
  - Novo: "Nada ficou ruim", tirando "Nada ainda, mas me preocupa" desta tela
  - Motivo: as duas opções dizem quase o mesmo.
- `MapaPrumo.tsx:71` "Confira o que você contou": manter.
- `MapaPrumo.tsx:72`
  - Atual: "Toque em Editar para mudar uma resposta. Nada é enviado até você salvar."
  - Novo: "Toque em Editar para mudar uma resposta."
  - Motivo: a segunda frase não é verdade, e nem existe botão "Salvar".
- `MapaPrumo.tsx:74`
  - Atual: "Pulada"
  - Novo: "Sem resposta"

### 10.2 O mapa

- `:301`
  - Atual: "O seu mapa"
  - Novo: "Mapa do seu uso"
- `:310`
  - Atual: "O que ele tem cobrado: {x}."
  - Novo: "O que o uso tem custado: {x}."
  - Motivo: "ele" quem? O cartão é lido sozinho.
- `:308`, `:309`, `:312` e as frases da vontade (`:305` a `:307`): manter, com os rótulos novos da seção 6.
- `:314`
  - Atual: "Com mais alguns dias no diário, o mapa fica mais parecido com a sua rotina. Por enquanto, ele usa o que você contou no diagnóstico."
  - Novo: "Por enquanto, o mapa usa o que você respondeu até aqui. Com mais dias no diário, ele fica mais parecido com a sua rotina."
  - Motivo: ele também usa a última vez, não só o diagnóstico.
- `MapaPrumo.tsx:75`
  - Atual: "O que você contou fica guardado e dá para refazer quando quiser."
  - Novo: "Dá para refazer quando quiser."
- `:315`
  - Atual: "Montar plano"
  - Novo: "Montar um plano"

### 10.3 O plano

- `:316`, título nas 4 telas
  - Atual: "Um plano para um gatilho"
  - Novo: linha pequena "Plano para a próxima vez", com a pergunta como título
  - Motivo: "gatilho" sem explicação, e a pergunta ficava pequena.
- `:317`
  - Atual: "Qual destes você quer preparar primeiro?"
  - Novo: "Para qual situação você quer um plano?"
- `:318`
  - Atual: "Que jeito você quer tentar?"
  - Novo: "O que você prefere tentar?"
- `:134` a `:136`
  - Atual: "Evitar" / "Mudar o ambiente" / "Fazer outra coisa", com a explicação só depois do toque
  - Novo: "Ficar longe" ("Não chegar perto do que dá vontade.") / "Sair do lugar" ("Mudar de lugar quando a vontade vier.") / "Fazer outra coisa" ("Ocupar uns minutos até ela baixar."), com a explicação já à vista
  - Motivo: evitar o quê? A pessoa escolhe sem entender.
- `:319` "Da próxima vez que isso acontecer, o que você vai fazer?": manter.
- `:320`
  - Atual: "Ideias para começar. Toque em uma e ajuste do seu jeito."
  - Novo: "Toque numa ideia ou escreva a sua."
- `:322`
  - Atual: "O meu plano"
  - Novo: "O que eu vou fazer"
- `:323`
  - Atual: "De 1 a 10, quão difícil parece?"
  - Novo: "De 1 a 10, o quanto parece difícil?"
  - Motivo: "quão" não se fala.
- `:326`
  - Atual: "Parece puxado. Que tal um plano mais fácil? O melhor plano é o que cabe na sua semana."
  - Novo: "Parece difícil demais. Que tal voltar e escolher algo mais fácil?"
- `:327` "Salvar plano": manter.
- `:328`
  - Atual: "Plano salvo. Ele aparece também no seu plano para a vontade."
  - Novo: "Plano salvo. Ele vai aparecer na aba Vontade."

**Ideias prontas** (`SUGESTOES_PLANO`). As outras ficam, trocar só estas:

| Linha | Atual | Novo |
|---|---|---|
| `:148` | Separo 10 minutos no fim do trabalho antes de qualquer outra coisa. | No fim do trabalho, paro 10 minutos para respirar antes de sair. |
| `:176` | Deixo a vontade como uma onda e espero 15 minutos antes de decidir qualquer coisa. | Espero 15 minutos antes de decidir qualquer coisa. |
| `:182` | Por enquanto, não aceito convite de lugar onde o uso é o centro da noite. | Por enquanto, não vou a lugar onde todo mundo vai usar. |
| `:190` | Levo algo de que eu goste para ter um copo na mão. | Fico com um copo de água ou refrigerante na mão. |
| `:206` | Evito o caminho onde costumo gastar com isso. | Mudo de caminho para não passar onde costumo gastar com isso. |
| `:223` | Mudo a arrumação do cômodo onde costumo ficar parado. | Mudo os móveis do cômodo onde passo mais tempo. |
| `:237` | Evito decidir algo importante quando estou muito cansado(a). | Não decido nada importante quando o cansaço está grande. |

---

## 11. Resolver um problema e responder a um pensamento

Arquivos: `lib/familia/problema.ts` (compartilhado), `lib/prumo/problema.ts`, `app/prumo/programa/problema/ProblemaPrumo.tsx`

### 11.1 Resolver um problema

- `lib/familia/problema.ts:47`
  - Atual: "Um problema por vez"
  - Novo: "Qual problema você quer resolver?"
  - Motivo: é o mesmo defeito de "Um limite por vez".
- `lib/familia/problema.ts:48`
  - Atual: "Escolha algo pequeno e concreto, que acontece de verdade aí. Quanto menor, mais fácil de resolver."
  - Novo: "Escolha um problema pequeno, que esteja acontecendo agora. Em uns 5 minutos, você sai com um plano."
- `lib/familia/problema.ts:49`
  - Atual: "Ou escreva o seu"
  - Novo: manter
- `lib/familia/problema.ts:50`
  - Atual: "Ver o exemplo"
  - Novo: "Ver um exemplo"

Passos (`lib/familia/problema.ts:27` a `:43`):

| Passo | Atual (título / pergunta) | Novo (título / linha) |
|---|---|---|
| 1 | Deixar o problema do seu tamanho / Qual parte disso está ao seu alcance mudar? | O que depende de você? / Reescreva o problema só com a parte que você pode mudar. |
| 2 | Todas as ideias / Que ideias vêm à cabeça? Vale tudo, sem julgar. | O que dá para fazer? / Escreva todas as ideias que vierem. Vale qualquer uma. |
| 3 | Tirar o que não serve / Quais dessas são impossíveis ou cansam demais? | O que não dá para fazer? / Toque para riscar o que é impossível ou cansa demais. |
| 4 | Escolher uma / Qual dá para testar nesta semana? | Qual você vai testar? / Escolha uma para esta semana. |
| 5 | O que pode atrapalhar / O que pode dar errado? | O que pode atrapalhar? / Opcional. |
| 6 | Se atrapalhar / O que você faz se acontecer? | O que você faz se atrapalhar? / Opcional. |
| 7 | Virar tarefa / Quando você começa? Dia e hora. | Quando você começa? / Escolha o dia e a hora. |
| 8 | Avaliar depois / Como foi? O que você ajustaria? | Confira o seu plano / Se quiser mudar algo, volte. |

- `lib/familia/problema.ts:51` (nome do campo, igual em 4 passos)
  - Atual: "Sua resposta"
  - Novo: passo 1 "A parte que depende de mim"; passo 2 "Escreva uma ideia"; passo 5 "O que pode atrapalhar"; passo 6 "O que eu faço"
- `lib/familia/problema.ts:55`
  - Atual: "Seu plano"
  - Novo: "Seu plano para este problema"
- `lib/familia/problema.ts:57` a `:59`
  - Atual: "A ideia escolhida" / "O plano B" / "Quando começa"
  - Novo: "O que vou fazer" / "Se atrapalhar" / "Quando começo"
- `lib/familia/problema.ts:60`
  - Atual: "Salvar e colocar no painel"
  - Novo: "Salvar meu plano"
  - Motivo: 5 palavras, e não vai para o painel.
- `lib/prumo/problema.ts:17`
  - Atual: "Não é: nunca mais sentir vontade."
  - Novo: "Grande demais: nunca mais sentir vontade."
- `lib/prumo/problema.ts:19`
  - Atual: "Riscar: ficar no sofá esperando a vontade."
  - Novo: "Risquei: ficar no sofá esperando a vontade."
- `lib/prumo/problema.ts:24`: sai junto com o passo 8 antigo.
- `lib/prumo/problema.ts:10` "Não conseguir dormir sem usar" [nível 1]: ver pergunta 9.

### 11.2 Responder a um pensamento

- `lib/prumo/problema.ts:31` "Responder a um pensamento": manter.
- Explicação, abaixo do título
  - Atual: não existe
  - Novo: "Antes de usar, quase sempre passa uma frase pela cabeça. Escreva a sua e o que você diria de volta."
  - Motivo: a tela tem dois campos e nenhuma linha dizendo para quê.
- `lib/prumo/problema.ts:32`
  - Atual: "Qual pensamento costuma aparecer antes do uso?"
  - Novo: "Que frase costuma passar pela sua cabeça?", com o exemplo "Por exemplo: uma vez só não faz diferença." (já está no módulo 6)
- `lib/prumo/problema.ts:33`
  - Atual: "O que você responderia a esse pensamento?"
  - Novo: "O que você diria de volta?", com o exemplo "Por exemplo: na última vez, uma virou quantas?" (já está no módulo 6)
- `lib/prumo/problema.ts:34`
  - Atual: "Salvar"
  - Novo: "Salvar resposta"
- Depois de salvar
  - Atual: nenhuma confirmação, só troca o botão
  - Novo: "Resposta salva."

---

## 12. Quem me apoia

Arquivos: `lib/familia/rede.ts` (compartilhado), `lib/prumo/rede.ts`, `app/prumo/programa/rede/RedePrumoTela.tsx`

- `lib/familia/rede.ts:46`
  - Atual: "A sua rede de apoio"
  - Novo: "Quem me apoia"
  - Motivo: mesmo nome da lista de Ferramentas.
- `lib/familia/rede.ts:47`
  - Atual: "Quem pode estar com você"
  - Novo: "Em quem você confia?"
- `lib/familia/rede.ts:48`
  - Atual: "Dividir o peso com alguém de confiança alivia e ajuda a pensar com mais clareza. Não precisa contar tudo."
  - Novo: "Escreva 1 ou 2 nomes. Depois, mande uma mensagem para começar. Não precisa contar tudo."
  - Motivo: diz o que fazer.
- `lib/familia/rede.ts:49`
  - Atual: "Nome ou apelido 1 (só você vê)"
  - Novo: "Primeira pessoa" / "Segunda pessoa (opcional)", com "Só você vê." na linha de apoio
- `lib/familia/rede.ts:51`
  - Atual: "Uma mensagem para começar"
  - Novo: "Uma mensagem pronta para mandar"
- `lib/familia/rede.ts:53` e `:60`
  - Atual: "Contar que mandei" / "Contar que fui"
  - Novo: "Marcar que mandei" / "Marcar que fui"
  - Motivo: contar para quem?
- `lib/familia/rede.ts:54`
  - Atual: "Ver minhas mensagens"
  - Novo: "Ver meu apoio"
  - Motivo: abre nomes, mensagens e grupos.
- `lib/familia/rede.ts:55`
  - Atual: "Mandar outra"
  - Novo: "Mandar outra mensagem"
- `lib/familia/rede.ts:64`
  - Atual: "Dar outro passo"
  - Novo: "Voltar às mensagens"
  - Motivo: que passo?
- `lib/prumo/rede.ts:51` e `:52`
  - Atual: "Um grupo de apoio" / "Existem grupos de pessoas que passam pelo mesmo. Na primeira vez, você pode só ouvir e ver como é."
  - Novo: "Grupos e serviços gratuitos" / "Nos grupos, dá para só ouvir na primeira vez. CAPS AD e UBS são do SUS."
  - Motivo: a lista tem serviços, não só grupos.
- `lib/prumo/rede.ts:50`
  - Atual: "Ver serviços próximos" (também para AA, NA e JA)
  - Novo: "Ver no mapa"
- `lib/familia/rede.ts:58`, no cartão do Meu SUS Digital
  - Atual: "Ver reuniões"
  - Novo: "Abrir Meu SUS Digital"
  - Motivo: é um aplicativo de atendimento, não tem reunião.
- `lib/prumo/rede.ts:29`
  - Atual: "Grupos de ajuda mútua para quem quer parar de usar drogas, presenciais e online, sem custo."
  - Novo: "Grupos de pessoas que se ajudam a parar de usar drogas. Presenciais e online, sem custo."
  - Motivo: "ajuda mútua" não é palavra do dia a dia. O mesmo para `:28`.
- `lib/prumo/rede.ts:46` a `:49`: manter.

---

## 13. Frases e o que te faz bem

### 13.1 Frases para dizer não: `lib/prumo/frases.ts`

- `:44` "Frases para dizer não": manter.
- `:51`
  - Atual: "Toque nas que combinam com você."
  - Novo: "Toque nas que você usaria e salve. Elas ficam no fim desta tela."
- `:46` (nome do campo)
  - Atual: "Escrever a minha frase"
  - Novo: "Ou escreva a sua"
- `:47`
  - Atual: "Para pedir apoio:"
  - Novo: "Para pedir ajuda a alguém:"
- `:52` e `:53`
  - Atual: "Guardar frases" / "Guardada"
  - Novo: "Salvar frases" / "Salva"
  - Motivo: o programa inteiro usa "salvar".
- `:45` "Salvar esta frase": sem uso, pode sair.
- `:12` a `:17` [nível 1]: boas. F5 ("Não tô apostando mais") deveria aparecer só para apostas, e F2 ("Vou de água") só para quem bebe.

### 13.2 O que te faz bem: `lib/prumo/gosta.ts`

- `:8` "O que te faz bem": manter.
- `:9` e `:10`
  - Atual: "Pense em 2 coisas que você gosta de fazer sem usar. Ter isso à mão ajuda justamente nos dias mais difíceis." / "Pense no que você curtia antes."
  - Novo: "Escolha até 2 coisas que você gosta de fazer sem usar. Elas aparecem para você na hora da vontade. Se não vier nada, pense no que você curtia antes."
  - Motivo: diz para que serve, e junta o cartão solto.
- `:11` (o mesmo nome nos dois campos)
  - Atual: "O que te faz bem"
  - Novo: "Primeira coisa" / "Segunda coisa (opcional)"
- `:12`
  - Atual: "Algo concreto e fácil de fazer no dia a dia. Toque numa ideia ou escreva a sua."
  - Novo: "Algo fácil de fazer no dia a dia."
- `GostaPrumo.tsx:115`
  - Atual: "Sugestões. Toque para preencher, e depois mude as palavras do seu jeito."
  - Novo: "Toque numa ideia ou escreva a sua."
- `:23`
  - Atual: "Se enturmar"
  - Novo: "Ficar com gente"
- `:24`
  - Atual: "Alívio de um problema"
  - Novo: "Aliviar a cabeça"
  - Motivo: os outros grupos começam com verbo.
- `:26`
  - Atual: "Conseguir dormir" / "Quarto escuro e silencioso"
  - Novo: "Dormir melhor" / "Deixar o quarto escuro e silencioso"
- `:14` "Salvar minha lista": manter (decisão do dono).
- `:13`, `:15`, `:16`, `:17`: manter.

### 13.3 Palavra que vale para todas as telas

- "Voltar ao painel" (`combinado`, `checkin.ts:65`, `diario`, `escorregar.ts:107`, `modulo.ts` `voltar`)
  - Novo: "Voltar ao início"
  - Motivo: a pessoa nunca vê a palavra "painel". A aba se chama "Hoje".

---

## 14. Problemas de desenho dos exercícios

Em ordem de gravidade.

1. **Combinado sem retorno.** A pessoa escolhe os dias e nunca marca se conseguiu (seção 0). Precisa voltar para a aba Hoje ou para a própria tela do combinado.
2. **Dois cadastros de pessoas que não conversam.** Os 2 contatos do plano para a vontade têm telefone. Os 2 nomes da rede, não. A pessoa preenche duas vezes.
3. **Os nomes da rede se perdem** se ela não mandar mensagem nem for a um grupo. Falta um botão "Salvar nomes".
4. **Na hora da vontade, a tela manda preencher formulário.** Se falta motivo, frase ou contato, o passo vira "Escrever motivo". O certo é mostrar só a sugestão e deixar o cadastro para depois.
5. **O fim da crise junta duas coisas:** "Esperar 15 minutos" e "Como foi?" na mesma tela. A pergunta deveria vir depois da espera.
6. **Várias telas não avisam quando falha ao salvar:** combinado, meta, diário, notas e cuidado, mapa, problema, pensamento, rede e frases. O botão só para de carregar. O texto já existe: "Não deu para salvar agora. Tente de novo." (`painel.ts:385`).
7. **Linha de apoio na escolha do combinado.** Hoje são botões sem segunda linha. `ItemPrumo` já tem título e apoio, mas não tem estado de marcado. Sem mudar o componente, dá para pôr o exemplo na descrição da tela.
8. **O máximo do combinado pede duas coisas na mesma tela** (dias e quantidade). O dono pediu uma pergunta por vez.
9. **Conferir o cuidado:** ao marcar a primeira caixa, já aparece a mensagem de ajuste, porque as outras duas ainda estão vazias. Deveria aparecer só ao tentar salvar.
10. **Passo 3 do cuidado tem três perguntas** (certeza, o que atrapalha, o que fazer).
11. **Cartão de aviso sem explicação.** Quando o texto tem sinal de risco no mapa e no pensamento, aparecem só os botões "Ligar 188" e "Ligar 192". Falta uma frase. Sugestão: reaproveitar a já aprovada do escorregão.
12. **Quem usa conforme combinou não tem como dizer isso.** O diário só tem "usei" e "não usei". Para quem escolheu um máximo, "Usei até o meu máximo" e "Passei do meu máximo" dariam sentido ao combinado.
13. **Diário sem "não tinha vontade"** e sem "não ajudou em nada".
14. **Não dá para apagar uma frase salva**, e o limite de 30 falha sem aviso.
15. **"Responder a um pensamento" não tem onde rever** o que foi salvo.
16. **Notas da vida e pensamento não estão em Ferramentas.** Só se chega pelo módulo.
17. **Depois de salvar o cuidado, volta sempre ao módulo,** mesmo quem veio de Ferramentas.
18. **Horas fixas no plano do problema** (8, 12, 18, 20 e 22h). Falta "outra hora".

---

## 15. Perguntas para o dono

1. **Marcar o combinado:** volta para a aba Hoje, ou fica na tela do combinado? Recomendo a aba Hoje. Os textos 3.4 mudam conforme a resposta.
2. **"Cuidado da semana"** serve como nome da meta pequena da escala? Assim "meta" fica só para o programa.
3. **Apostas e bebida:** posso ter versões com "apostar" e "beber" para quem marcou só uma dessas? Hoje quem aposta lê "usei" em quase tudo.
4. [nível 1] Quem tem sinal de abstinência pode escolher **só diminuir sem ter falado com um médico**, como hoje? A opção continua ou sai?
5. [nível 1] Exemplos de máximo: só para álcool, maconha, cigarro e apostas, e **nenhum para outras drogas**? Recomendo assim, para não parecer dose segura.
6. [nível 1] Check-in: trocar a pergunta de segurança pela redação do Fôlego, que combina com as respostas?
7. [nível 1] Escorregão: trocar "Estou bem" por "Não estou passando mal"?
8. "Abrir plano para vontade" foi escolha sua. Posso trocar por **"Abrir plano da vontade"**? O atual soa cortado.
9. [nível 1] Tirar "Não conseguir dormir sem usar" dos exemplos de problema? Pode ser sinal de abstinência. E tirar os dois jogos de futebol de "O que te faz bem" para quem aposta?
10. Usar as versões curtas dos passos na hora da vontade (tabela 7.1)?
11. No escorregão, o dia entra no diário mesmo com "Prefiro não contar agora". Avisar, como propus, ou parar de gravar?
12. Juntar as pessoas da rede com os contatos do plano para a vontade?

---

## 16. Textos travados por teste

Mudam junto com o texto:

- `scripts/prumo-mapa.test.mjs:135`: "Se for quando tenho dinheiro na mão".
- `scripts/prumo-vontade.test.mjs`, teste `tituloDoGatilho`: "Se for com estresse ou ansiedade".

Só mudam se o texto for mexido (nas minhas propostas, não são):

- `scripts/prumo-escala.test.mjs:36` e `:37`: "O que pode atrapalhar?" e "O que você faz se acontecer?". Acrescentar "(opcional)" no próprio rótulo quebra; pôr na linha de apoio, não.
- `scripts/prumo-mapa.test.mjs:157`: "1 dia com uso e 3 sem". `:184` a `:186`: as três frases da vontade.
- `scripts/prumo-escorregar.test.mjs:76` a `:80`: "Ligar 188", "Ligar 192" e trechos dos três avisos.
- `scripts/prumo-vontade.test.mjs:135` a `:137`: os botões e o fim "ligue 188 para conversar, a qualquer hora e de graça."
- `scripts/prumo-vontade.test.mjs`, `opcoesNaHora`: "Comer alguma coisa", "Tomar um banho", "Sair do lugar onde estou", "Ligar para alguém".
- `scripts/prumo-diario.test.mjs`: as quatro faixas em reais.
- `scripts/prumo-painel.test.mjs:181` a `:186`: textos do painel.

Regras gerais: todos os testes recusam travessão e as palavras proibidas. O do mapa recusa também "seguid", "sequência" e porcentagem, e exige 3 ou 4 ideias por situação, até 120 letras. O do check-in chama `diasDiario(3)`, então ele continua sendo função.

Em `prumo-escorregar.test.mjs`, "passouMal" e "autolesao" usam os textos nível 1, que mantive.

---

## 17. Nomes de conceitos

| Coisa | Nome | Não usar |
|---|---|---|
| O da semana | combinado, "Meu combinado" | meta, limite |
| Tipos | "Ficar dias sem usar", "Usar menos por dia", "Falar com um médico" | "Um limite por vez" |
| Quantidade do combinado | máximo | limite |
| A do programa | meta, "Minha meta" | objetivo |
| A pequena, da escala | cuidado da semana | meta |
| Registro do dia | Diário; botão "Salvar este dia" | registro |
| Semanal | Check-in da semana | |
| Hora da vontade | aba Vontade; "Meu plano para a vontade" | |
| Usou quando não queria | "Se eu escorregar"; botão "Ver o que fazer" | "Contar que usei", "Ver passos", recaída |
| O que puxa a vontade | situação | gatilho |
| Mapa | "Mapa do meu uso" | "meu padrão" |
| Pessoas | "Quem me apoia" | rede de apoio, "Pessoas do meu apoio" |
| Frases | "Frases para dizer não" | "Minhas frases" como nome da tela |
| Gravar | Salvar | Guardar |
| Primeira tela | início ("Voltar ao início") | painel |

Em outros arquivos, para os outros revisores: `lib/prumo/modulo.ts` tem "Planejar gatilho", "Combinar um teste", "Ver meus gostos", "Trocar meta" e "Criar minha meta", que não batem com os nomes acima. Os módulos 1, 3 e 4 dizem que o plano e o combinado ficam "no painel". O módulo 8 cita "Usei fora do que combinei", botão que não existe.

---

## 18. Arquivos lidos

- `CLAUDE.md`, `docs/tom-de-voz.md`, `docs/prumo/prumo-desenho.md`, o briefing e `pesquisa-referencias.md`
- `app/prumo/programa/`: `combinado`, `meta`, `checkin`, `diario`, `vontade`, `escorregar`, `escala`, `mapa`, `problema`, `rede`, `frases`, `gosta`, `ferramentas` (telas e `page.tsx`), mais `PainelPrumo.tsx` e parte de `modulo/[n]/ModuloPrumo.tsx`
- `lib/prumo/`: `combinado`, `checkin`, `diario`, `plano-vontade`, `escorregar`, `escala`, `mapa`, `problema`, `rede`, `frases`, `gosta`, `painel`, `modulo`, `familias`, `ajuda`, `configuracoes`, `ferramentas-servidor`, `ferramentas-cliente`, e as opções de `diagnostico`
- `lib/familia/`: `escala`, `problema`, `rede`, `checkin`, `campo`
- `components/prumo/`: `ItemPrumo`, `TopoComProgresso`, `VoltarPrumo`, `LinkProfissional`, `MapaEmDegraus`, `BarraAbasPrumo`
- `components/familia/`: `DiasDaMeta`, `EscalaNota`
- `app/api/prumo/programa/*`: só devolvem códigos de erro, nenhum texto para a pessoa
- `content/prumo/resultado-blocos.md` (passos da vontade) e os exercícios dos 8 módulos
- `scripts/prumo-*.test.mjs` que conferem texto destas telas
