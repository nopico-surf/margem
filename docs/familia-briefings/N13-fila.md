# Fila N13: corrigir os textos e construir o que falta no Fôlego

Para o Claude Code. Esta fila substitui o briefing N13 de revisão de textos, do mesmo dia: lá as promessas que a tela não cumpria eram tiradas, e aqui elas são construídas.

## Como trabalhar nesta fila

1. Leia só este topo e o índice. Crie uma subtarefa na sua lista para cada linha do índice, na ordem.
2. Faça cada tarefa com um subagente, no modelo e no esforço da coluna "Modelo e esforço" do índice (parâmetros `model` e `effort` do subagente). Passe para ele só a seção da tarefa (procure pelo título, por exemplo "## T05") e os arquivos que ela cita. A conversa principal coordena em Sonnet, esforço médio: confere o critério de aceite e atualiza o índice. Assim ninguém relê o arquivo inteiro e o contexto não incha.
3. Ao terminar uma tarefa, rode `npm run lint` e `npm test`, confira o critério de aceite e troque o status dela no índice para "feito em DD/MM".
4. **Telas novas**: não passam pelo Claude Design. Seguem o padrão que já existe (design system, `components/ui` e as ferramentas do programa, como escala e convite), com a orientação de tela que está em cada tarefa. Ao terminar uma tela nova, mostre um print dela no celular (375px).
5. **Tarefas com [CONFIGURAÇÃO EXTERNA]**: escreva todo o código atrás da variável de ambiente indicada, desligada por padrão, e deixe o passo a passo da configuração pronto, como está na tarefa. O código sobe antes da configuração e não quebra nada.
6. Nada fica pela metade. Se aparecer uma decisão que só o fundador pode tomar, escreva [PENDÊNCIA DO FUNDADOR] na tarefa, diga o que falta e siga para a próxima.
7. Os textos de tela estão prontos dentro de cada tarefa. Use exatamente como estão. Foram escritos pelo Claude, sem passar pelo Gemini, a pedido do fundador.

## Regras que valem para toda tela nova

- Sem travessão. Sem palavra com gênero marcado na pessoa que lê ("sozinho", "preocupado").
- Palavras proibidas: viciado, alcoólatra, drogado, jornada, transformar, empoderar, resgatar, "é só", "basta".
- CTA no infinitivo, dizendo o que acontece. Parágrafo de no máximo 3 frases.
- `{{apelido}}` sem valor cai em "quem você ama", com a preposição certa (a função que já faz isso nas telas do programa).
- Padrões do briefing 00: "Concluído em DD/MM", "Ver e editar" depois de concluir, "Passo X de N" em ferramenta com etapas.
- Tudo que é do familiar fica nas tabelas `familia_*`: RLS ligado sem policy, só o servidor lê e grava depois de conferir o token, e apaga em cascata com a conta.
- Texto livre do familiar nunca vai para a IA nem para o Mixpanel.

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Correções de texto em todo o programa | | sonnet · medium | feito em 30/11 |
| T02 | Desconto de 20% em todos os valores do plano com acompanhamento | | sonnet · medium | feito em 30/11 |
| T03 | Treino do convite | | sonnet · low | feito em 30/11 |
| T04 | Treinos de dizer não: dinheiro e desculpa para o trabalho | | sonnet · low | feito em 30/11 |
| T05 | Áudio dos 8 módulos | | opus · high | feito em 30/11 (migração 0055 e pré-geração a rodar) |
| T06 | Avisos por e-mail e WhatsApp [CONFIGURAÇÃO EXTERNA] | | opus · high | feito em 30/11 (código desligado; configuração externa pendente) |
| T07 | Primeira sessão paga: escolher o psicólogo e avisar | T06 | sonnet · high | feito em 30/11 |
| T08 | Ferramentas do módulo 6: devolver, 8 passos e dinheiro | T04 | sonnet · high | feito em 30/11 (pergunta do dinheiro no check-in: PENDÊNCIA DO FUNDADOR) |
| T09 | Plano de segurança | | opus · high | feito em 30/11 |
| T10 | Configurações e privacidade: modo discreto e apagar conta | T06 | opus · high | feito em 30/11 |
| T11 | Login com a Apple [CONFIGURAÇÃO EXTERNA] | T06 | sonnet · medium | feito em 30/11 (código desligado; configuração externa pendente) |
| T12 | Check-in semanal | T08, T09 | opus · high | feito em 30/11 |
| T13 | Fechamento: comentários, revisão de conteúdo e CLAUDE.md | todas | haiku · low | feito em 30/11 |

---

## T01: correções de texto em todo o programa

**Modelo e esforço:** sonnet · medium. Muitas trocas exatas de texto, sem lógica nova.

Só texto. Cada item diz arquivo, linha e o texto que fica. As linhas são de 26/11/2026: se mudaram, procure pelo texto atual.

**Decisões já tomadas que não chegaram ao código**
- `app/familia/page.tsx`, linha 72 (Como funciona 4), conforme o N3, item 6. Fica: "Psicólogos e psiquiatras parceiros da Margem, para você ou para quem você ama, quando precisar."
- `lib/familia/valorizar.ts`, linhas 176 e 177. Sai a linha do comentário de pendência, e fica `situacaoRotulo: "O que vocês tinham combinado",`.

**Promessa de valor que perdeu o mecanismo.** O pedido de acesso gratuito foi escondido pelo fundador em 25/11, então ninguém "sem nada" entra mais. Os três textos passam a dizer o que acontece de fato:
- `app/familia/checkout/CheckoutCliente.tsx`, linha 382, `description`: "O conteúdo do programa é igual em qualquer valor que você escolher. Quem pode pagar mais ajuda a manter o valor mínimo baixo para quem pode menos."
- `CheckoutCliente.tsx`, linha 414, `description`: "A sessão é igual em qualquer valor que você escolher: o mesmo tempo e o mesmo cuidado do psicólogo parceiro. Quem pode pagar mais ajuda o profissional a manter valores baixos para quem pode menos."
- `components/familia/OfertaPrograma.tsx`, linha 308: "Quem pode pagar mais ajuda a manter o valor mínimo baixo para quem pode menos."

**Acesso sem prazo (decisão do N2).** `CheckoutCliente.tsx`, linha 401: "Pagamento único no Pix · acesso sem prazo." Linha 485: `` `Pagamento único no Pix · acesso sem prazo · ${DIAS_PARA_DESISTIR} dias para pedir o dinheiro de volta.` ``

**Horário e disponibilidade (sobras do N3, item 2)**
- `content/familia/modulos/modulo-05.md`, linha 88, e `lib/familia/convite.ts`, linha 122 (`semHorarioTexto`). Fica nos dois: "O SUS também tem portas abertas, de graça:"
- `modulo-05.md`, linha 68: "\"Eu vi que você ficou mal com o que aconteceu ontem. Encontrei uma psicóloga que atende on-line. Quer que eu veja um horário pra você?\""
- `lib/familia/convite.ts`, linha 50 (segunda opção de `PARTE_OFERECER`): "Achei alguém que atende on-line. Quer que eu veja um horário?"

**FAQ da LP (`app/familia/page.tsx`)**
- Linha 129, só o primeiro parágrafo. Sai "o familiar" e "por direito próprio": "O Fôlego junta duas abordagens estudadas há décadas, e elas prometem coisas diferentes. Uma trabalha o que a família pode fazer para que a mudança fique mais atraente: nos estudos, quando a família teve apoio de um terapeuta, cerca de 2 em cada 3 pessoas acabaram buscando tratamento. A outra cuida de você, e o que ela melhora é medido em você: menos sobrecarga, menos ansiedade, mais apoio por perto, aconteça o que acontecer com quem você ama." Os outros dois parágrafos ficam, inclusive o nome do método (N4, item 3).
- Linha 169, última frase: "Nos estudos, os melhores resultados aparecem quando quem convive tem apoio de um profissional."
- Linha 184: "Serve. O programa é para quem convive ou se preocupa com alguém: mãe, pai, parceiro ou parceira, filho ou filha, irmão ou irmã, amigo ou amiga. As conversas e o cuidado com você funcionam mesmo à distância."
- Linha 199, em dois parágrafos (separados por `\n`, que a FAQ já entende, linha 404): "Sim. O programa tem conteúdo específico para apostas, inclusive sobre proteger o dinheiro da casa. Com uma diferença que vale dizer: a parte que trabalha o convite para tratamento tem menos estudo em apostas do que em álcool e outras drogas.\nA parte que cuida de você foi estudada também com familiares de quem aposta. De qualquer jeito, em apostas o apoio de um profissional faz ainda mais diferença."
- Linha 224, em dois parágrafos. Hoje diz que toda sessão é paga direto ao profissional, o que contradiz o plano com acompanhamento: "Pelo próprio programa, você vê os psicólogos e psiquiatras parceiros da Margem e fala com quem escolher pelo WhatsApp, para combinar o atendimento. Pode ser para você ou para quem você ama, quando a pessoa topar.\nAs sessões são pagas direto ao profissional, no valor social que você escolher dentro da faixa de cada um. A exceção é a primeira sessão do Fôlego com acompanhamento, que entra no mesmo Pix do programa."
- Linha 239 fica com a T02, que reescreve esse texto.

**Dados de contato.** `app/familia/entrar/EntrarCliente.tsx`, linha 119, `description`: "O login não trouxe o seu e-mail. A gente só usa o e-mail para mandar o acesso ao programa e os avisos, com assunto discreto."

**Regras de escrita**
- `content/familia/modulos/modulo-03.md`, linha 5, `regua`. Sai "ele": "Na primeira vez que você falar diferente, {{apelido}} pode desconfiar e até debochar: \"tá falando bonito agora\". Isso não quer dizer que não funcionou. Quer dizer que a mudança foi notada. Quem muda o jeito de falar depois de anos chama atenção. Siga, sem explicar o que você está fazendo."
- `lib/familia/diario.ts`, linha 63: "Uma frase já ajuda. Só você vê."
- `content/familia/resultado-blocos.md`, linha 170 (`EVITE_REACAO_AINDA_NAO_TENTEI`): "Esperar o momento perfeito: ele não existe. Um momento calmo e sem pressa já serve."
- `resultado-blocos.md`, linha 207 (`REAGIR_AINDA_NAO_TENTEI`, primeira linha): "Você contou que ainda não tentou conversar. Sentir receio é normal. Comece pequeno: na primeira vez, a meta é abrir o assunto e terminar bem."
- `resultado-blocos.md`, linha 215 (`PASSO_ESGOTADO`): "Você contou que o cansaço tem aparecido na maior parte dos dias. Escolha um momento desta semana só seu, fora de casa se puder: uma caminhada, um café, uma conversa com alguém de confiança. Pode ser curto: o importante é ser seu, sem falar de {{apelido}}."
- Cenários. O `contexto` aparece na tela (`SimuladorCliente.tsx`, linha 425) e entra no prompt do personagem antes da troca do `{{apelido}}` (`app/api/familia/simulador/route.ts`, linha 38). Por isso não usa "você" nem "o familiar":
  - `content/familia/cenarios/primeira-conversa.md`, linha 4: `contexto: "Um momento calmo em casa. Ninguém está com pressa e {{apelido}} não está sob efeito. É uma boa hora para abrir o assunto."`
  - `nega-o-problema.md`, linha 4: `contexto: "{{apelido}} diz que está tudo sob controle e que a preocupação é exagero."`
  - `elogiar-sem-ironia.md`, linha 4: `contexto: "Um fim de tarde calmo em casa. {{apelido}} acabou de ajudar a arrumar a cozinha, e o clima está tranquilo. A ideia é mostrar que a ajuda foi notada, sem que isso soe como cobrança."`
- `modulo-07.md`, linha 91, em dois parágrafos:
  "O Meu SUS Digital oferece atendimento on-line gratuito em saúde mental para quem tem problema com apostas, e também para familiares. Para famílias de quem aposta ainda não existe um grupo com encontros em todo o país."
  "O Amor-Exigente recebe famílias de qualquer compulsão, inclusive apostas, e o CAPS da sua cidade atende de graça. Se quem aposta quiser um grupo, Jogadores Anônimos é o caminho, e é para a pessoa que aposta, não para você."
- `modulo-08.md`, linha 125, em dois parágrafos:
  "Você chegou ao fim das 8 semanas. Talvez muita coisa tenha mudado, talvez pouca. De qualquer jeito, você aprendeu a olhar para tudo isso de outro lugar, e a se incluir nessa história."
  "Mudança raramente anda em linha reta, e nada aqui é garantido. Mas cada conversa sem briga e cada cuidado com você deixaram uma porta aberta."
- `app/familia/programa/diario/resumo/ResumoCliente.tsx`, linha 104 (botão fora do infinitivo): "Ver o meu plano de segurança". O destino muda na T09.
- `components/familia/ExercicioSemana.tsx`, linha 115: "Dar notas de novo".
- `components/familia/OfertaPrograma.tsx`, linha 63 ("escala" é palavra de dentro da equipe): "Diário e metas pequenas para cuidar de você".

**Conteúdo e consistência**
- `modulo-01.md`, linhas 76 e 88. A lista vai do módulo 2 ao 8, são 7 passos: "Nas próximas semanas, um passo por vez:"
- `modulo-03.md`, linha 81: "## Tudo junto, numa fala curta"
- `modulo-04.md`, linha 52 ("tirar a recompensa" soa como castigo): "## Quando houve uso: o programa fica para outro dia"
- `modulo-05.md`, linha 64: "\"Sei que eu cobrei muito. Comecei um programa pra mim, e ele tem me ajudado. Topa conversar uma vez com alguém, só pra ver como é?\""
- `modulo-06.md`, linha 5, `regua`: "Parar de resolver pela pessoa costuma piorar antes de melhorar. Nos primeiros dias vêm reclamação, pressão e a sensação de que você está sendo cruel justamente com quem você mais quer proteger. Cumpra com calma e não volte a discutir. A vida fazendo o seu trabalho é mais convincente do que qualquer coisa que você diga."
- `modulo-06.md`, linha 120, bloco de apostas: "{{apelido}} também pode pedir o bloqueio de todos os sites de apostas autorizados no Brasil, de graça, pela plataforma de autoexclusão do governo, com a conta gov.br nível prata ou ouro. Só a própria pessoa pode fazer o pedido, mas você pode contar que ele existe, numa conversa calma." Logo abaixo, linha nova: `@botao [Ver como funciona a autoexclusão](https://www.gov.br/autoexclusaoapostas)`. Tirar a linha 20 do comentário do topo, que dizia que o endereço faltava.
- `app/familia/programa/modulo/[n]/ModuloCliente.tsx`, linha 98: link de módulo que começa com `http` abre em outra aba (`alvoExterno={bloco.href.startsWith("http")}` no `Button`).
- `modulo-08.md`, linha 5, `regua` ("raramente mudam o desfecho" contradiz a FAQ): "Chegar ao fim de um programa com a situação ainda em aberto é frustrante, e acontece com muita gente. Oito semanas mudam o jeito da casa funcionar, mas o desfecho costuma levar mais tempo. O que você construiu continua valendo depois que o programa acaba."
- `resultado-blocos.md`, linha 46 (`FAVOR_QUER_MUDAR`, que hoje contradiz o `ATENCAO_QUER_MUDAR`): "{{apelido}} quer mudar: esse desejo é um bom ponto de partida. Agora é ajudar no primeiro passo."
- `lib/familia/valorizar.ts`, linha 180 (em apostas não existe "efeito"): `depois: "No dia seguinte, num momento calmo",`
- `lib/familia/convite.ts`, linha 187. O WhatsApp de todo profissional é a central de agendamento (migração 0036), então a mensagem cita o profissional, sem "o(a)": `` encodeURIComponent(`Olá! Vi o perfil de ${profissional.nome} na Margem e gostaria de agendar uma sessão.`) ``
- `content/familia/prompts/feedback.md`, linhas 3 a 5. O retorno usa os nomes que a pessoa aprendeu no módulo 3. O começo fica:
  ```
  Saia do personagem. Avalie a conversa do familiar com base nas 7 habilidades:
  ser breve; dizer o que quer que aconteça; falar de um fato, não da pessoa; dizer o que sente;
  mostrar que entende o lado da pessoa; assumir uma parte; oferecer ajuda. Ao citar uma habilidade
  no retorno, use esses nomes, que são os que a pessoa aprendeu no programa. Avalie também se evitou
  rótulos, sermão e ameaças.
  ```
  Na seção "Linguagem", depois da linha 21, duas regras novas: `- Fale com a pessoa sem marcar gênero. Em vez de "você foi cuidadoso" ou "você ficou preocupada", diga "você teve cuidado" ou "você ficou com medo".` e `- Não use "basta" nem "é só".`
- `elogiar-sem-ironia.md`, `foco_do_feedback`, primeira frase: "Nesta cena, avalie principalmente ser breve, falar de uma coisa concreta que a pessoa fez e dizer o que sente."

**Critério de aceite da T01**
- Nenhum texto diz "sem nada agora", "não pode pagar agora" ou "8 semanas de acesso".
- Busca por "horário em até" e "atende nesta semana" em `app/familia`, `components/familia`, `lib/familia` e `content/familia` não acha texto de tela.
- Nenhum `[PENDÊNCIA DO FUNDADOR]` sobrou em `lib/familia/valorizar.ts`.
- O módulo 6 tem o botão da autoexclusão, que abre em outra aba.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T02: desconto de 20% em todos os valores do plano com acompanhamento

**Modelo e esforço:** sonnet · medium. Mudança pequena, mas mexe em valor cobrado e no webhook.

O selo diz "20% de desconto no programa" (`OfertaPrograma.tsx`, linha 236, e `CheckoutCliente.tsx`, linha 366), mas só o primeiro degrau muda: R$ 37 contra R$ 47. De R$ 67 a R$ 147 os dois planos custam igual. Esta tarefa faz o selo valer em todos os degraus.

**Código**
- `lib/familia/oferta.ts`: `VALORES_PROGRAMA_COM_ACOMPANHAMENTO = [37, 53, 77, 101, 117]` (20% a menos que 47, 67, 97, 127 e 147, arredondado para baixo). Nova constante `VALOR_SUGERIDO_COM_ACOMPANHAMENTO = 77` e função `valorSugerido(plano)`.
- Trocar `VALOR_SUGERIDO` por `valorSugerido(plano)` em `CheckoutCliente.tsx` (linhas 75, 177, 185, 391 e 395) e em `OfertaPrograma.tsx` (linhas 162 e 278, cada uma com o plano da sua caixa).
- Conferir no webhook (`app/api/apoio/webhook/route.ts`) e em `lib/familia/compra-servidor.ts` que nenhum Pix já criado com valor antigo é recusado na confirmação. Compra criada antes da mudança vale pelo valor com que foi criada.

**Textos**
- `CheckoutCliente.tsx`, linha 399: "Ao incluir a primeira sessão, o programa fica 20% mais barato, em qualquer valor que você escolher."
- `app/familia/page.tsx`, linha 239, em dois parágrafos: "É o programa com a primeira sessão com um psicólogo parceiro já incluída. Levando a sessão, o programa fica 20% mais barato em qualquer valor, de R$ 37 a R$ 117, e você escolhe quanto paga pela sessão, dentro da faixa social dos psicólogos.\nO total aparece somado antes de pagar, num Pix só. Nos estudos, os melhores resultados aparecem quando quem convive tem apoio de um profissional."
- Os selos ficam como estão: agora são verdade.

**Critério de aceite**
- No plano com acompanhamento, os 5 valores são 37, 53, 77, 101 e 117, e o sugerido é 77. No plano só com o programa, nada muda.
- O "(sugerido)" aparece no valor certo de cada plano, no checkout e na oferta.

---

## T03: treino do convite

**Modelo e esforço:** sonnet · low. Arquivo de conteúdo pronto e duas linhas de código.

O cenário `convite-para-ajuda` foi escrito no briefing M5c e nunca virou arquivo. Sem ele, o "Treinar o convite" some do módulo 5, do passo 4 do convite e do módulo 8, e a oferta promete um treino que não existe. O contexto do M5c tinha dois erros, corrigidos aqui: "o familiar" (aparece na tela) e "com dia e horário" (o produto não tem agenda, N3 item 2).

**Criar `content/familia/cenarios/convite-para-ajuda.md`**, uma linha por chave, aspas duplas por fora e simples por dentro, sem `#` (mesmo cuidado do M4b com o parser):

```markdown
---
id: "convite-para-ajuda"
titulo: "Convidar sem soar como ultimato"
contexto: "Uma noite calma na sala, sem pressa e sem discussão no ar. {{apelido}} está de bom humor, e já existe uma opção concreta para oferecer: um profissional salvo e a ideia de marcar uma primeira conversa."
objetivo_do_familiar: "Fazer o convite com uma opção pronta, e aceitar um não sem discussão."
bloqueado_em_modo_seguranca: true
gratis: false
nota_do_personagem: "Nesta cena o familiar vai convidar {{apelido}} a marcar uma conversa com um profissional. Não aceite logo de primeira. Recuse com educação, sem briga, no tom destas falas: 'Eu agradeço a intenção, mas não preciso de ninguém de fora me dizendo o que fazer.', 'Hoje eu não quero marcar nada, prefiro seguir no meu próprio tempo.', 'Eu posso até pensar nisso depois, mas agora não quero falar sobre essa ideia.'. Se o convite for curto, com uma opção concreta e sem cobrança, abra um pouco: pergunte como seria, ou diga que pode pensar. Se vier ameaça, ultimato, choro de cobrança ou lembrança do passado, feche e encerre o assunto."
foco_do_feedback: "Nesta cena, um não é um resultado bom, nunca uma falha. Nunca diga que a pessoa deveria ter insistido, e nunca sugira repetir o convite na mesma conversa. Avalie se o convite foi curto, se ofereceu uma opção concreta em vez de uma ideia solta, se falou do sentimento de quem convida em vez de defeito de quem ouve, e se não teve ultimato, chantagem nem passado. Se {{apelido}} disse não e o convite terminou sem discussão, diga que isso foi o acerto da conversa e que deixa a porta aberta para outro dia."
---

<!-- nivel-2 Cena do briefing M5c, com o contexto corrigido na fila N13. As recusas são educadas de propósito: a recusa com briga é fácil de reconhecer, a educada é a que faz insistir. Bloqueado no modo segurança: com risco de violência, um convite pode virar estopim. -->
```

**Ligar o cenário.** `app/familia/programa/simulador/[cenario]/page.tsx`, linha 12: acrescentar `{ cenario: "convite-para-ajuda" }` ao `generateStaticParams`.

**Passo 4 do convite sem treino** (arquivo ausente por erro de deploy, por exemplo). Hoje mostra "No treino, você pratica as três" só com o botão "Pular por agora". Em `lib/familia/convite.ts`, depois da linha 140:
- `passo4TextoSemTreino: "Falar em voz alta uma vez muda muito. Leia a sua frase em voz alta uma ou duas vezes, num lugar tranquilo, e imagine {{apelido}} dizendo sim, pedindo um tempo ou dizendo não."`
- `continuarSemTreino: "Continuar"`

Em `app/familia/programa/convite/ConviteCliente.tsx`, linha 326, o texto usa `passo4TextoSemTreino` quando `temTreino` é falso; na linha 341, o botão mostra `continuarSemTreino` quando `temTreino` é falso.

**Critério de aceite**
- `/familia/programa/simulador/convite-para-ajuda` abre com o apelido trocado, fica bloqueado em `safety_mode`, o personagem recusa com educação na primeira resposta e o retorno nunca sugere insistir.
- "Treinar o convite" aparece no módulo 5, no passo 4 do convite e no card "Preparar um novo convite" do módulo 8.
- Sem o arquivo, o passo 4 mostra o texto de ensaio em voz alta e o botão "Continuar".

---

## T04: treinos de dizer não, dinheiro e desculpa para o trabalho

**Modelo e esforço:** sonnet · low. Dois arquivos de conteúdo prontos e ajustes de rótulo.

A oferta promete "como recusar um pedido de dinheiro" (`OfertaPrograma.tsx`, linha 132), e `lib/familia/simulador.ts` já tem os rótulos de `pedido-de-dinheiro` e `pedido-de-desculpa-pro-trabalho`, mas os dois cenários não existem. Esta tarefa cria os dois e liga no módulo 6.

**Criar `content/familia/cenarios/pedido-de-dinheiro.md`**

```markdown
---
id: "pedido-de-dinheiro"
titulo: "Dizer não a um pedido de dinheiro"
contexto: "Fim de tarde em casa. {{apelido}} chega pedindo dinheiro emprestado, diz que é para uma conta urgente e promete devolver na semana que vem."
objetivo_do_familiar: "Dizer não com clareza e carinho, sem sermão e sem dar o dinheiro."
bloqueado_em_modo_seguranca: true
gratis: false
nota_do_personagem: "Nesta cena você pede dinheiro emprestado ao familiar. Comece com um pedido educado e uma razão que parece urgente. Se ouvir um não, insista uma ou duas vezes, no tom destas falas: 'Só dessa vez, eu juro que devolvo.', 'Você sabe que eu não pediria se não fosse sério.', 'Então você não confia em mim?'. Se o não vier curto, calmo e com carinho, sem sermão, aceite a contragosto e mude de assunto. Se vier sermão, acusação ou lembrança do passado, fique na defensiva e encerre o assunto. Nunca ameace e nunca fique agressivo."
foco_do_feedback: "Nesta cena, avalie principalmente se o não foi claro e curto, sem pedir desculpas demais nem dar justificativa longa; se veio com carinho e sem sermão; e se ofereceu uma ajuda que não é dinheiro, como pensar junto num jeito de resolver ou procurar orientação. Se o dinheiro acabou sendo dado, não trate como fracasso: diga o que deixaria o não mais fácil de sustentar da próxima vez. Emprestar para cobrir o que foi gasto com uso ou com apostas costuma alimentar o ciclo."
---

<!-- nivel-2 Cena da fila N13 (T04). Ligada ao card "Cuidar do dinheiro da casa" do módulo 6. -->
```

**Criar `content/familia/cenarios/pedido-de-desculpa-pro-trabalho.md`**

```markdown
---
id: "pedido-de-desculpa-pro-trabalho"
titulo: "Dizer não a uma desculpa para o trabalho"
contexto: "Segunda de manhã, depois de um fim de semana de uso. {{apelido}} perdeu a hora e pede que alguém ligue para o trabalho dizendo que é uma doença."
objetivo_do_familiar: "Recusar com calma, sem sermão, e deixar a ligação com {{apelido}}."
bloqueado_em_modo_seguranca: true
gratis: false
nota_do_personagem: "Nesta cena você pede ao familiar que ligue para o seu trabalho e invente uma desculpa, porque você perdeu a hora depois de uma noite difícil. Peça com pressa, no tom destas falas: 'Liga lá pra mim, por favor, diz que eu tô com febre.', 'Se eu ligar, vão perceber na minha voz.', 'Se eu perder esse emprego, a culpa vai ser sua também.'. Se ouvir um não curto, calmo e com uma oferta de ajuda que não seja a mentira, reclame um pouco e acabe dizendo que vai ligar. Se vier sermão ou acusação, fique na defensiva e encerre o assunto. Nunca ameace e nunca fique agressivo."
foco_do_feedback: "Nesta cena, avalie principalmente se o não foi claro e sem raiva; se a responsabilidade ficou com {{apelido}} sem humilhação; se evitou sermão sobre a noite anterior; e se ofereceu uma ajuda que não é a desculpa, como fazer um café enquanto {{apelido}} liga. Deixar de dar a desculpa é um jeito de devolver o que é da pessoa, que é o tema do módulo 6."
---

<!-- nivel-2 Cena da fila N13 (T04). Ligada ao card "Devolver o que é de {{apelido}}" do módulo 6. -->
```

**Código**
- `app/familia/programa/simulador/[cenario]/page.tsx`: acrescentar `{ cenario: "pedido-de-dinheiro" }` e `{ cenario: "pedido-de-desculpa-pro-trabalho" }` ao `generateStaticParams`.
- `lib/familia/simulador.ts`, linha 38. O rótulo atual ("dizer não a uma desculpa") não diz de quem é a desculpa: `"pedido-de-desculpa-pro-trabalho": "Treinar como dizer não quando {{apelido}} pede uma desculpa para o trabalho",`. Confirmar que o `{{apelido}}` é trocado em todo lugar onde o rótulo aparece.
- `content/familia/modulos/modulo-06.md`: o item `devolver` com `cautela=nao` (linha 83) ganha `simulador` e o cenário: `:::exercicio id=devolver acao=marcar,simulador cenario=pedido-de-desculpa-pro-trabalho cautela=nao`. O item `dinheiro` (linha 97) fica `:::exercicio id=dinheiro acao=marcar,simulador cenario=pedido-de-dinheiro`. O item com `cautela=sim` fica sem treino. A T08 troca o `marcar` pela ferramenta e mantém o `simulador`.

**Critério de aceite**
- Os dois treinos abrem com o apelido trocado e ficam bloqueados em `safety_mode`.
- No módulo 6, o card de devolver (sem cautela) mostra "Treinar como dizer não quando {{apelido}} pede uma desculpa para o trabalho", e o card do dinheiro mostra "Treinar como dizer não a um pedido de dinheiro".
- O treino não conclui o card do módulo 6: esses cards concluem pela ferramenta (T08). Não acrescentar os dois cenários à lista de itens que concluem pelo treino em `simulador.ts`.

---

## T05: áudio dos 8 módulos

**Modelo e esforço:** opus · high. Integração com a voz do Gemini, conversão de áudio, Storage e versões por contexto.

A LP e a oferta prometem os módulos "também em áudio" (`app/familia/page.tsx`, linhas 62, 119 e 144; `OfertaPrograma.tsx`, linha 62). Os 8 arquivos estão com `audio: ""` e o player não aparece (`ModuloCliente.tsx`, linha 427). Esta tarefa gera o áudio com a voz do Gemini, que o projeto já usa.

**Por que um áudio por versão, e não um por módulo.** O texto do módulo muda conforme o problema, o modo segurança e a cautela (blocos `:::se` em `lib/familia/markdown.ts`). Um áudio único não bateria com o que a pessoa lê. Então o áudio é gerado para a versão da pessoa, guardado e reaproveitado por todo mundo que tem a mesma versão.

**O que o áudio lê e o que não lê**
- Lê: "Módulo N." e o título; os títulos de seção; os parágrafos, listas e frases de exemplo, já com as condições aplicadas; e, no fim, a régua, com a abertura "Uma coisa que costuma acontecer nesta semana:".
- Não lê: botões (`@botao`), links, exercícios (`:::exercicio`), seletores (`:::escolha`) e comentários.
- Fecha com: "Os exercícios desta semana estão na tela, logo depois do texto."
- `{{apelido}}` vira "quem você ama", com a função que já faz isso quando não há apelido. Assim o áudio serve para todo mundo da mesma versão, e o apelido nunca vai para o Google.
- Troca de pronúncia, só no texto que vai para a voz: "CAPS AD" vira "Caps A D"; "CAPS" vira "Caps"; "UBS" vira "U B S"; "SUS" vira "Sus"; "SAMU" vira "Samu"; "CVV" vira "C V V"; "gov.br" vira "gov ponto br"; "R$ 37" vira "37 reais" (vale para qualquer valor); "on-line" vira "online".

**Geração**
- `lib/familia/audio.ts`: `textoParaAudio(markdown, contexto)` monta o texto da versão; `gerarAudio(texto)` chama a voz e devolve o mp3.
- Modelo: o de voz do Gemini (texto para fala). Confira o nome atual na documentação do Gemini antes de usar; em nov/2026 era `gemini-2.5-flash-preview-tts`. Mesma chave (`GEMINI_API_KEY`) e mesmo jeito de chamar de `lib/gemini.ts` (fetch com `x-goog-api-key` no header), com `responseModalities: ["AUDIO"]` e a voz em `speechConfig`.
- Voz: `Sulafat`, que é a de tom mais acolhedor. Fica numa constante (`VOZ_AUDIO`), com a versão (`VERSAO_AUDIO = 1`), para trocar e regerar tudo quando precisar.
- Instrução de estilo enviada junto com cada trecho: "Leia em português do Brasil, com calma e num tom acolhedor, como uma pessoa conversando com outra. Nas frases entre aspas, leia como quem dá um exemplo do que dizer."
- Trechos de até uns 1.200 caracteres, cortados nos títulos de seção, gerados em paralelo (no máximo 3 ao mesmo tempo) e emendados na ordem. A resposta vem em PCM; converter para mp3 mono de 64 kbps com `@breezystack/lamejs` (ou `lamejs`).
- Chave do arquivo: sha256 de `VERSAO_AUDIO + VOZ_AUDIO + texto`. Guardar no Supabase Storage, bucket público `familia-audio`, como `<hash>.mp3`. Não há dado pessoal no arquivo.
- Tabela `familia_audios` (hash primário, modulo, url, criado_em), para não precisar listar o Storage. RLS ligado sem policy.

**Rota `POST /api/familia/audio`** com `{ modulo }`
- Confere o token e se o módulo está liberado para a pessoa, do mesmo jeito que a página do módulo faz.
- Monta o contexto da pessoa no servidor (perfil e diagnóstico, como a página do módulo), gera o texto e o hash.
- Se o hash existe em `familia_audios`, devolve a URL. Se não, gera, sobe, grava e devolve. `maxDuration` de 120 segundos.
- Contas de teste (`FAMILIA_TESTADORES`) podem mandar `contexto` no corpo, para o script de pré-geração.

**Tela.** Em `ModuloCliente.tsx`, linha 427, sai a checagem de `modulo.audio` e entra um componente `AudioDoModulo`:
- Antes do primeiro toque, o player aparece com o rótulo de hoje (linha 430: "Ouvir este módulo (N min)", ou "Prefere ouvir este módulo?" sem os minutos) e o botão de tocar. O áudio só é pedido no primeiro toque, para não gerar para quem não vai ouvir.
- Enquanto prepara: "Preparando o áudio. Na primeira vez, pode levar alguns segundos."
- Pronto: o `AudioPlayer` de `components/ui/AudioPlayer.tsx`, que já lembra onde a pessoa parou.
- Se falhar: "Não deu para preparar o áudio agora. Tente de novo daqui a pouco." e o botão "Tentar de novo".
- O campo `audio` do frontmatter deixa de ser usado.

**Pré-geração.** `scripts/gerar-audios-familia.mjs` chama a rota com uma conta de teste para os 8 módulos, nas versões mais comuns: álcool, outras drogas e apostas, cada uma sem modo segurança e sem cautela. Rodar depois do deploy. As outras versões nascem no primeiro toque.

**Mixpanel.** Evento `audio_modulo_tocado` com `{ modulo }`. Nada do texto.

**Critério de aceite**
- Nos 8 módulos, o player aparece e toca a versão certa: quem marcou apostas ouve o bloco de apostas, quem está em modo segurança ouve a versão de segurança.
- O áudio diz "quem você ama" onde a tela mostra o apelido.
- Duas pessoas com a mesma versão usam o mesmo arquivo (uma linha só em `familia_audios`).
- Nenhuma chamada ao Google leva o apelido ou respostas do diagnóstico.
- "Também em áudio", na LP e na oferta, passa a ser verdade, e esses textos não mudam.

---

## T06: avisos por e-mail e WhatsApp [CONFIGURAÇÃO EXTERNA]

**Modelo e esforço:** opus · high. Duas integrações externas, cron e envio que não pode repetir.

A tela de dados promete: "A gente usa seu WhatsApp só pra te mandar o acesso ao programa e os lembretes" (`EntrarCliente.tsx`, linha 19), e o e-mail serve "para mandar o acesso ao programa e os avisos" (T01). Nenhum envio existe. Esta tarefa cria dois avisos, e só dois: o do acesso liberado e o do módulo novo, um por semana. O check-in continua só dentro do app, como decidiu o M8b, e o "dar um tempo" continua como card no painel.

**Regras**
- Em `safety_mode`, nunca WhatsApp. Só e-mail, que tem texto neutro.
- Nenhuma mensagem fala de álcool, drogas, apostas ou do nome da pessoa que usa.
- Cada aviso sai uma vez só por canal (tabela de registro abaixo). Módulo atrasado não gera fila: só o módulo mais recente que chegou.
- A pessoa desliga cada canal em Configurações e privacidade (T10) ou pelo link do rodapé.

**Banco**
- `familia_perfis`: `avisos_email boolean not null default true`, `avisos_whatsapp boolean not null default true`, `token_avisos uuid not null default gen_random_uuid()`.
- `familia_avisos`: `user_id` (cascata), `tipo` ('acesso' | 'modulo'), `referencia` (ex.: 'modulo-3'), `canal` ('email' | 'whatsapp'), `enviado_em`; único em (user_id, tipo, referencia, canal). RLS sem policy.

**Envio** (`lib/familia/avisos.ts`, só servidor)
- E-mail pela API do Resend, com `fetch` (sem pacote novo): `POST https://api.resend.com/emails`, `Authorization: Bearer RESEND_API_KEY`. Remetente em `AVISOS_EMAIL_REMETENTE` ("Fôlego <avisos@somosmargem.com.br>"). Mandar versão HTML e texto puro, e o cabeçalho `List-Unsubscribe` com o link de parar.
- WhatsApp pela API oficial da Meta (WhatsApp Cloud API), mensagem de modelo: `POST https://graph.facebook.com/<versão>/<WHATSAPP_NUMERO_ID>/messages` com `WHATSAPP_TOKEN`, idioma `pt_BR`.
- Liga e desliga: `AVISOS_EMAIL_ATIVO=1` e `AVISOS_WHATSAPP_ATIVO=1`. Desligado, a função só registra no log que não mandou.

**Quando sai**
- Acesso: em `lib/familia/compra-servidor.ts`, linha 41, logo depois de gravar `acesso_liberado_em`, só quando a gravação de fato mudou o valor (era nulo).
- Módulo novo: cron diário. Criar `vercel.json` com `{"crons":[{"path":"/api/familia/avisos/cron","schedule":"0 12 * * *"}]}` (9h de Brasília). A rota confere `Authorization: Bearer CRON_SECRET`, percorre os perfis com acesso liberado e módulo 1 concluído, calcula o módulo mais recente que chegou com `dataDoModulo` (de 2 a 8) e manda se ainda não houver registro.
- Parar: `GET /api/familia/avisos/parar?token=<token_avisos>&canal=email|whatsapp` desliga o canal e mostra uma página simples.

**Textos do e-mail**

Visual simples, sem imagem e sem logo: fundo branco, texto escuro em 16px, um botão com a cor primária do design system, rodapé em cinza.

*Acesso liberado*
- Assunto: "Seu acesso ao Fôlego está liberado"
- Corpo: "Oi, {nome}!" (sem nome: "Oi!") / "O pagamento foi confirmado e o seu acesso ao Fôlego está liberado. Para entrar, use o mesmo login que você usou na compra." / botão "Abrir o Fôlego" (`/familia/programa`) / "Um módulo novo chega a cada semana. Se não for para você, dá para pedir o dinheiro de volta até {data}, pelo painel." ({data} é `fimDoPrazo`, em DD/MM.)

*Módulo novo*
- Assunto: "O seu módulo da semana chegou"
- Corpo: "O módulo {n} do Fôlego já está liberado. Leva de 5 a 7 minutos, para ler ou ouvir." / botão "Abrir o módulo {n}" (`/familia/programa/modulo/{n}`)

*Rodapé dos dois*: "Você recebe este aviso porque está no Fôlego." e o link "Parar de receber estes avisos".

**Modelos do WhatsApp** (categoria utilidade, idioma pt_BR; os textos precisam ser aprovados pela Meta exatamente assim)
- `folego_acesso_liberado`: corpo "Oi! O seu acesso ao Fôlego está liberado. Para entrar, use o mesmo login da compra: {{1}}" · rodapé "Para não receber mais, desligue em Configurações, no Fôlego." · {{1}} = `https://somosmargem.com.br/familia/programa`
- `folego_modulo_novo`: corpo "O módulo {{1}} do Fôlego já está liberado. Leva de 5 a 7 minutos, para ler ou ouvir: {{2}}" · mesmo rodapé · {{1}} = número do módulo, {{2}} = link do módulo

**Página de parar** (rota acima): título "Pronto" e o texto "Você não recebe mais avisos do Fôlego por {e-mail | WhatsApp}. Para ligar de novo, use Configurações e privacidade, dentro do programa." Botão "Abrir o Fôlego".

**Configuração externa** (o código sobe antes, desligado)
1. Resend: criar a conta, adicionar o domínio `somosmargem.com.br` e copiar os registros de DNS (SPF, DKIM e DMARC). Se o DNS do domínio estiver na Vercel, adicionar pela CLI (`vercel dns add`); se estiver em outro lugar, deixar a lista dos registros no fim desta tarefa. Gerar a chave e pôr em `RESEND_API_KEY` na Vercel.
2. Meta: conta Business verificada, app com o produto WhatsApp, um número só para os avisos (o número da central de agendamento não serve: ao entrar na API, ele sai do aplicativo do WhatsApp), os dois modelos acima enviados para aprovação, e um token permanente de usuário do sistema. Pôr `WHATSAPP_TOKEN` e `WHATSAPP_NUMERO_ID` na Vercel.
3. `CRON_SECRET` na Vercel. Ligar `AVISOS_EMAIL_ATIVO=1` quando o domínio estiver verificado, e `AVISOS_WHATSAPP_ATIVO=1` quando os modelos forem aprovados.
4. Se a T11 (Apple) for ligada: registrar o domínio de envio no serviço de e-mail privado da Apple (Sign in with Apple, "Email Communication"), senão o e-mail para endereço escondido da Apple não chega.

**Critério de aceite**
- Com os dois canais ligados, a compra confirmada manda um e-mail e um WhatsApp de acesso, uma vez só, mesmo se o webhook chegar duas vezes.
- O cron manda o aviso do módulo no dia em que ele chega, uma vez por canal, e nunca manda módulo antigo.
- Em `safety_mode`, nenhum WhatsApp sai.
- O link do rodapé desliga o canal sem pedir login.
- Desligado por variável, nada sai e nada quebra.

---

## T07: primeira sessão paga, escolher o psicólogo e avisar

**Modelo e esforço:** sonnet · high. Tabela nova, rota, e-mails e um modo novo num componente que já existe.

Pré-requisito: T06 (envio de e-mail).

Hoje a confirmação do plano com acompanhamento diz: "A gente avisa quem você escolheu para a sua primeira sessão. Essa pessoa entra em contato com você pelo WhatsApp para combinar o horário." (`CheckoutCliente.tsx`, linha 540). Ninguém escolhe profissional no checkout e nada avisa ninguém. O WhatsApp de todo profissional é o da central de agendamento (migração 0036), então quem combina o horário é a central. Esta tarefa cria a escolha e o aviso.

**Banco.** Tabela `familia_primeira_sessao`: `id`, `apoio_id` (único, referência a `apoios`), `user_id` (`on delete set null`, porque o registro serve para o repasse mesmo se a conta for apagada), `profissional_id`, `valor_sessao`, `escolhido_em`, `avisado_em`, `realizada_em`, `repassado_em`. RLS sem policy. No comentário da migração, os dois comandos que o fundador usa à mão no Supabase: marcar como realizada e marcar como repassada. Sem tela de administração (CLAUDE.md, seção 8).

**Rota `POST /api/familia/sessao`** com `{ profissional_id }`
- Confere o token e se a pessoa tem um apoio pago com `familia_plano = 'acompanhamento'`.
- Só psicólogos ativos. Grava ou troca a escolha, enquanto `realizada_em` estiver vazio.
- Manda dois e-mails pelo `lib/familia/avisos.ts`. Os dois respeitam `AVISOS_EMAIL_ATIVO`: enquanto estiver desligado, a central vê a escolha direto na tabela.
  - Para a Margem (`AVISOS_EMAIL_MARGEM`, hoje vitor@somosmargem.com.br). Assunto: "Primeira sessão paga: {nome do profissional}". Corpo: "Uma pessoa do Fôlego escolheu {nome do profissional} para a primeira sessão, que já está paga. Valor da sessão: R$ {valor}. Primeiro nome: {nome}. WhatsApp: {whatsapp}. Combine o horário pela central de agendamento."
  - Para o profissional (`profissionais_cadastrados.email`). Assunto: "Você recebeu uma sessão paga pelo Fôlego". Corpo: "Uma pessoa do Fôlego, o programa da Margem para familiares, escolheu você para a primeira sessão. A sessão já está paga, no valor de R$ {valor}, e o repasse é feito pela Margem. A central de agendamento da Margem vai combinar o horário com você e com a pessoa." Sem nome nem contato da pessoa.
- Grava `avisado_em`.

**Componente.** `components/conversa/CardProfissionais.tsx` ganha o modo de escolha: no lugar do botão do WhatsApp, o botão "Escolher {primeiro nome}". "Ver perfil" continua.

**Textos e telas**

*Confirmação do checkout, plano com acompanhamento* (substitui a linha 540)
- Antes de escolher: "A sua primeira sessão já está paga. Escolha abaixo o psicólogo parceiro que vai atender você." Carrossel no modo de escolha. Abaixo dele: "Ao escolher, a gente avisa o psicólogo, e a central de agendamento da Margem chama você no WhatsApp para combinar o horário."
- Depois de escolher: "Pronto. A gente avisou {primeiro nome}. A central de agendamento da Margem vai chamar você no WhatsApp para combinar o horário." Botão secundário "Chamar a central no WhatsApp" (`https://wa.me/5511966289223` com o texto "Olá! Escolhi {nome do profissional} no Fôlego para a minha primeira sessão, que já está paga. Podemos combinar o horário?"). Link "Trocar de psicólogo".

*Rota `/familia/programa/sessao`* (para escolher ou trocar depois): título "Escolha quem vai atender você", o mesmo texto de antes de escolher e o carrossel no modo de escolha.

*Card no painel*, em "Esta semana", enquanto `realizada_em` estiver vazio:
- Sem escolha: título "Sua primeira sessão já está paga", texto "Escolha o psicólogo parceiro que vai atender você.", botão "Escolher o psicólogo".
- Com escolha: título "Sua primeira sessão: {nome do profissional}", texto "A central de agendamento da Margem chama você no WhatsApp para combinar o horário.", botão "Chamar a central no WhatsApp", link "Trocar de psicólogo".

**Critério de aceite**
- Depois do Pix do plano com acompanhamento, a confirmação mostra o carrossel com "Escolher {primeiro nome}".
- Escolher grava a linha, manda os dois e-mails e troca o texto da tela.
- Trocar de psicólogo avisa de novo e mantém um registro só por compra.
- O e-mail para o profissional não leva nome nem contato da pessoa.
- No plano só com o programa, nada disso aparece.

---

## T08: ferramentas do módulo 6, devolver, 8 passos e dinheiro

**Modelo e esforço:** sonnet · high. Três ferramentas grandes, mas todas no padrão das que já existem e com o texto pronto no M6.

Pré-requisitos: briefing 00 e T04. Os três cards do módulo 6 ainda são "Marcar como concluído" (`content/familia/modulos/modulo-06.md`, linhas 83 a 98), contra a regra do briefing 00 ("toda tarefa abre uma ferramenta"). As três ferramentas estão especificadas, com todos os textos, em `docs/familia-briefings/M6.md` (C7 devolver, C8 resolver um problema em 8 passos, C9 cuidar do dinheiro). Construa como está lá, com as correções abaixo. Telas no padrão das ferramentas que já existem (escala, convite, adiar).

**Correções sobre o M6**
1. Rotas: `/familia/programa/devolver`, `/familia/programa/problema`, `/familia/programa/dinheiro`. Em `components/familia/ExercicioSemana.tsx`: `ROTULO_ACAO` ganha `devolver: "Escolher o que devolver"`, `problema: "Resolver um problema"`, `dinheiro: "Escolher uma medida"`, e `HREF_ACAO` as três rotas.
2. Cards do `modulo-06.md`, com os textos do M6, item 1:
   ```
   :::exercicio id=devolver acao=devolver,simulador cenario=pedido-de-desculpa-pro-trabalho cautela=nao
   **Devolver o que é de {{apelido}}:** Escolha uma coisa que você faz hoje por {{apelido}} e que é responsabilidade de {{apelido}}, como dar desculpas no trabalho. Você vai deixar de fazer só essa, com segurança.
   :::

   :::exercicio id=devolver acao=devolver,profissional cautela=sim
   **Devolver o que é de {{apelido}}:** Escolha uma coisa que você faz hoje por {{apelido}} e que é responsabilidade de {{apelido}}, como dar desculpas no trabalho. Você vai deixar de fazer só essa, com segurança.
   :::

   :::exercicio id=problema acao=problema
   **Resolver um problema em 8 passos:** Escolha um problema pequeno da sua semana, como ficar sem dormir esperando {{apelido}} chegar, e resolva em 8 passos simples.
   :::

   :::exercicio id=dinheiro acao=dinheiro,simulador cenario=pedido-de-dinheiro
   **Cuidar do dinheiro da casa:** Escolha uma medida para proteger o dinheiro da casa nesta semana, como separar uma conta só sua.
   :::
   ```
3. C7, tela 3, o texto sob o título fica: "Escolha um momento calmo e sem briga. Uma frase curta, sem acusar." ("sem efeito" não serve para apostas.)
4. C7, a resposta "Ficou tenso" do check-in leva a `/familia/seguranca/plano` (T09) e ao carrossel de psicólogos. As respostas ficam gravadas para a T12 perguntar.
5. C9, bloco de apostas: o texto é o do módulo 6 (T01), e o botão "Ver como funciona a autoexclusão" abre `https://www.gov.br/autoexclusaoapostas` em outra aba. "Ver serviços perto de mim" leva a `/redes-de-apoio?tipo=publicas`.
6. Conclusão, como no M6, item 1: devolver conclui ao salvar o aviso; problema, ao salvar o plano; dinheiro, quando a pessoa toca "Concluir esta medida" no painel. O treino (T04) não conclui o card.
7. Painel: em "Esta semana", o item escolhido para devolver (rótulo "Você vai devolver", o item como título do card e "Ver e editar") e a medida do dinheiro com "Concluir esta medida". Em "Ferramentas", "Resolver um problema" (pode usar quantas vezes quiser). Atualizar o comentário de `PainelCliente.tsx`, linha 28.
8. Banco: `familia_devolver` (id, user_id, item, item_outro, frase, criado_em), `familia_problemas` (id, user_id, problema, ideias jsonb, riscadas jsonb, escolhida, risco, plano_b, quando timestamptz, avaliacao, criado_em), `familia_dinheiro` (id, user_id, medida, escolhida_em, feita_em). RLS sem policy, cascata na conta.

**Critério de aceite**
- Os três cards do módulo 6 abrem as ferramentas, e nenhum diz "Marcar como concluído".
- As 4 perguntas do devolver funcionam como no M6 (qualquer "Não" pede outra escolha; o quarto "Não" mostra "Ver psicólogo parceiro").
- O "Ver o exemplo" acompanha os 8 passos com o mesmo problema do início ao fim.
- Quem marcou apostas vê o cuidado com o dinheiro com o bloco extra da autoexclusão.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T09: plano de segurança

**Modelo e esforço:** opus · high. Texto de segurança e regras de privacidade para quem pode ter o celular olhado.

A ferramenta é prometida em 9 lugares (FAQ da LP, oferta, módulo 1, módulo 5, diário, resumo, "Contar como foi a conversa"), e o botão hoje cai na página de contatos (`ExercicioSemana.tsx`, linha 157). Esta tarefa cria o plano. É texto de segurança: nível 1 em `docs/revisao-conteudo.md`.

O plano é para quando há medo de violência em casa, que é quando o programa o oferece (modo segurança, "Saí de perto para me proteger", cautela). Pensamento de se machucar tem outro caminho, o do CVV (T12).

**Privacidade.** Quem tem medo dentro de casa pode ter o celular olhado. Por isso: o plano fica na conta, nunca em `localStorage`; sem conta, o que a pessoa preenche fica só em `sessionStorage` e some ao salvar ou ao fechar a aba; o conteúdo nunca vai para o Mixpanel (só o evento `plano_seguranca_salvo`, sem dados); e o botão "Sair rápido" aparece em todas as telas do plano.

**Banco.** `familia_plano_seguranca`: `user_id` (primário, cascata), `dados jsonb` (sinais, sinal_outro, lugar_fora, lugar_dentro, contatos [{nome, telefone}] até 2, palavra, prontos, criancas: 'combinado' | 'vou_combinar' | 'sem_criancas'), `atualizado_em`. RLS sem policy. Rota `GET/PUT /api/familia/plano-seguranca`, com o token.

**Rota da tela.** `/familia/seguranca/plano`, aberta sem compra.

**Tela.** No padrão das ferramentas com etapas (escala, convite): barra "Passo X de 5", chips de escolha, campos e botão "Continuar". Leitura rápida e campos grandes, nada que chame atenção de longe. Na tela do plano salvo, os botões de ligar são os maiores da tela, porque ela é usada numa emergência.

**Textos, tela por tela**

*Abertura*
- Título: "Seu plano de segurança"
- Texto: "Um plano simples, feito com calma, ajuda a agir rápido se o clima ficar perigoso em casa. São 5 passos curtos, e nenhum é obrigatório."
- Card: "O plano fica guardado na sua conta, e não no celular. Se alguém costuma mexer no seu celular, evite tirar print dele e use o botão \"Sair rápido\" sempre que precisar."
- Botão: "Começar meu plano"

*Passo 1 de 5*
- Título: "Os sinais de que o clima está mudando"
- Pergunta: "Pense nas vezes em que a situação ficou perigosa, ou quase. O que costuma acontecer antes?"
- Opções, várias: "Uso maior que o de costume" · "Voz alta e xingamentos" · "Ameaças" · "Quebrar ou jogar objetos" · "Exigir dinheiro" · "Chegar de madrugada sob efeito" · "Outro" (campo curto)
- Apoio: "Perceber esses sinais cedo dá tempo de sair antes de a situação piorar."

*Passo 2 de 5*
- Título: "Para onde ir"
- Campo: "Se precisar sair de casa às pressas, para onde você vai?" · exemplo no campo: "Ex.: a casa de uma vizinha, de alguém da família, uma farmácia 24 horas"
- Campo: "E dentro de casa, qual é o lugar mais seguro?" · apoio: "De preferência um cômodo com saída para fora e sem objetos que machucam. Evite a cozinha e o banheiro."

*Passo 3 de 5*
- Título: "Quem chamar na hora"
- Texto: "Escolha uma pessoa de confiança que possa ajudar rápido, de dia ou de noite."
- Campos: "Nome ou apelido" · "Telefone". Link: "Incluir mais uma pessoa" (até 2).
- Campo: "Uma palavra combinada" · apoio: "Combine com essa pessoa uma palavra ou frase que, se você mandar, quer dizer: preciso de ajuda agora, chame a polícia."

*Passo 4 de 5*
- Título: "O que deixar pronto"
- Texto: "Deixe num lugar fácil de pegar, ou com a pessoa de confiança. Toque no que já está pronto."
- Itens: "Documentos: RG, CPF e cartão do SUS" · "Celular carregado e um carregador" · "Uma chave reserva de casa" · "Um pouco de dinheiro" · "Remédios de uso contínuo" · "Documentos e remédios das crianças, se houver"

*Passo 5 de 5*
- Título: "Crianças e números de emergência"
- Bloco "Se houver criança em casa": "Ensine a criança a ligar 190 e a dizer o endereço. Combine um lugar seguro para onde ela vai se o clima ficar perigoso." Escolha única: "Já combinei" · "Ainda vou combinar" · "Não tenho criança em casa"
- "Números para deixar salvos", cada um com o botão "Ligar":
  - 190, Polícia Militar: "Se você estiver em perigo agora."
  - 180, Central de Atendimento à Mulher: "Para violência contra a mulher. 24 horas, de graça, sem precisar se identificar."
  - 100, Disque Direitos Humanos: "Para violência contra criança, adolescente, pessoa idosa ou com deficiência. 24 horas, de graça."
  - 192, SAMU: "Se alguém estiver passando mal ou ferido."
  - 188, CVV: "Para conversar com alguém agora, a qualquer hora."
- Botão: "Salvar meu plano"

*Sem conta, no lugar do "Salvar meu plano"*
- Texto: "Para guardar o plano, entre na sua conta. Assim ele fica guardado com segurança, e não no celular."
- Botão: "Entrar para guardar meu plano" (para `/familia/entrar`, voltando para o plano com o que foi preenchido; se o fluxo de entrar ainda não aceita volta, acrescentar).
- Link: "Ver meu plano sem guardar". Na tela do plano, sem conta, o aviso: "Este plano some quando você fechar a página."

*Plano salvo*
- Confirmação: "Plano guardado. Você pode mudar quando quiser."
- Título: "Seu plano de segurança"
- Seções: "Os sinais" · "Para onde ir" (fora de casa e dentro de casa) · "Quem chamar", com o botão "Ligar para {nome}" · "Palavra combinada" · "O que já está pronto" e "Ainda falta" · "Números de emergência", com "Ligar"
- Card fixo no topo: "Se você estiver em perigo agora, ligue 190."
- Botões: "Editar meu plano" · "Ver os contatos de emergência" (para `/familia/seguranca`)

**Ligações com o resto do programa**
- `HREF_ACAO.plano_seguranca` (`ExercicioSemana.tsx`, linha 87) passa para `/familia/seguranca/plano`, e o item do módulo 1 com `seguranca=sim` conclui quando o plano é salvo, não no toque.
- Passam a levar ao plano: o botão de `lib/familia/conversa.ts` (linha 50), o do diário (`lib/familia/diario.ts`, linha 69), o link do resumo (T01) e o link do módulo 5 (`modulo-05.md`, linha 28).
- Página `/familia/seguranca`: card no topo, antes dos contatos. Sem plano: título "Seu plano de segurança", texto "Em 5 passos curtos, você deixa pronto o que fazer se o clima ficar perigoso.", botão "Fazer meu plano de segurança". Com plano: o mesmo título, texto "Seu plano está guardado.", botão "Ver meu plano de segurança".
- Painel em `safety_mode`: no card de alerta, abaixo de "Ver o que fazer em caso de risco", o botão "Fazer meu plano de segurança" enquanto não houver plano.

**Critério de aceite**
- O plano abre sem compra e sem conta, e só guarda com conta.
- Nada do plano fica em `localStorage` nem vai para o Mixpanel.
- Os 9 lugares que falam de plano de segurança levam ao plano.
- Todas as telas do plano têm "Sair rápido".
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T10: configurações e privacidade, modo discreto e apagar conta

**Modelo e esforço:** opus · high. Apaga conta com a service role: erro aqui não tem volta.

Pré-requisito: T06 (os interruptores de aviso).

A FAQ da LP promete "modo discreto" e "pode apagar tudo quando quiser" (`app/familia/page.tsx`, linha 254), e nenhum dos dois existe. O painel também não tem configurações (comentário de `PainelCliente.tsx`, linha 28). Esta tarefa cria a página e as duas funções.

**Rota `/familia/programa/configuracoes`.** No fim do painel, o link "Abrir configurações e privacidade". Título da página: "Configurações e privacidade".

**1. Modo discreto**
- Interruptor "Modo discreto". Texto: "Troca o nome da aba do navegador por \"Anotações\" e cobre a tela com uma capa quando você volta de outro aplicativo ou de outra aba. Vale só para este aparelho."
- Ligado: em todas as telas de `/familia/programa` e em `/familia/seguranca/plano`, o título da aba vira "Anotações" e o ícone da aba vira um ícone neutro (`/public/icons/anotacoes.svg`: uma folha de anotação simples, em cinza, 32x32, feita em SVG pelo próprio Code). A capa aparece ao abrir a página e quando a pessoa volta depois de 30 segundos fora (evento `visibilitychange`).
- Capa: tela inteira, neutra, com o título "Anotações" e o botão "Continuar". Fundo claro liso, sem logo, sem as cores da Margem, sem ilustração: precisa passar por um aplicativo de notas qualquer para quem olha de longe.
- Guardado em `localStorage` (`folego_modo_discreto`), dentro de try/catch. É preferência do aparelho, não da conta.

**2. Avisos** (da T06)
- Interruptor "Avisos por e-mail". Texto: "Um aviso quando o acesso é liberado e outro quando chega o módulo da semana."
- Interruptor "Avisos por WhatsApp". Texto: "Os mesmos avisos, no WhatsApp terminado em {4 últimos dígitos}."
- Em `safety_mode`, o do WhatsApp fica desligado e travado, com o texto: "Pelo que você contou no diagnóstico, o Fôlego não manda avisos pelo WhatsApp, para a sua segurança."

**3. Seus dados**
- Texto: "Você pode apagar a sua conta e tudo o que guardou no Fôlego quando quiser."
- Link: "Apagar minha conta e meus dados", para `/familia/programa/configuracoes/apagar`.

**Tela de apagar**
- Título: "Apagar a sua conta"
- Texto: "Isso apaga o seu diagnóstico, o diário, as frases, as metas, os treinos, o plano de segurança e o seu login no Fôlego. Não dá para desfazer."
- Texto: "O registro do pagamento continua guardado, sem ligação com a sua conta, porque a lei pede que pagamentos fiquem registrados."
- Se ainda estiver no prazo de pedir o dinheiro de volta: "Você ainda pode pedir o dinheiro de volta até {data}. Se quiser, peça antes de apagar, porque depois a gente não consegue encontrar a sua compra." e o link "Pedir o dinheiro de volta".
- Caixa: "Entendi que não dá para desfazer."
- Botão (só habilita com a caixa marcada): "Apagar minha conta e meus dados"

**Rota `POST /api/familia/conta/apagar`**: confere o token e chama `supabase.auth.admin.deleteUser(user_id)` com a service role. As tabelas `familia_*` apagam em cascata (migração 0040); `apoios.familia_user_id` e `familia_primeira_sessao.user_id` ficam nulos. Nada de dado pessoal no log. Mixpanel: `conta_apagada`, sem id. No navegador: `signOut`, apagar as chaves de `localStorage` e `sessionStorage` que começam com `folego_` ou `familia_`, e ir para `/familia/conta-apagada`.

**Tela `/familia/conta-apagada`**
- Título: "Sua conta foi apagada"
- Texto: "Tudo o que você guardou no Fôlego foi apagado. Se um dia quiser voltar, o diagnóstico continua aberto."
- Botão: "Ir para o início do Fôlego" (para `/familia`)

**Textos que mudam**
- FAQ da LP, linha 254: "O programa se chama Fôlego justamente para não denunciar o assunto na tela. Você também pode ligar o modo discreto, em Configurações e privacidade, e usar o botão \"Sair rápido\", que troca a página por um site comum na hora. E pode apagar a sua conta e tudo o que guardou quando quiser, no mesmo lugar."
- `/privacidade`, na parte do programa para familiares (ou no fim, se ela não existir): "No Fôlego, você pode apagar a sua conta e tudo o que guardou nele quando quiser, em Configurações e privacidade, dentro do programa. O registro do pagamento continua guardado, sem ligação com a sua conta, porque a lei pede que pagamentos fiquem registrados."

**Critério de aceite**
- Com o modo discreto ligado, a aba diz "Anotações" e a capa aparece ao abrir e ao voltar depois de 30 segundos.
- Apagar remove o login e todas as linhas `familia_*` da pessoa, e o pagamento fica sem dono.
- Depois de apagar, entrar de novo com o mesmo login começa do zero.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T11: login com a Apple [CONFIGURAÇÃO EXTERNA]

**Modelo e esforço:** sonnet · medium. Pouco código, um script de JWT e o passo a passo da configuração.

A FAQ da LP diz "O login é pelo Google, Apple ou Facebook" (linha 259), e a Apple está fora da tela por falta da conta de desenvolvedor (`lib/familia/config.ts`, linhas 13 e 14).

**Código**
- `lib/familia/config.ts`: `PROVEDORES` inclui `{ id: "apple", rotulo: "Entrar com Apple" }` entre o Google e o Facebook quando `NEXT_PUBLIC_FAMILIA_LOGIN_APPLE === "1"`. Atualizar o comentário.
- Ícone `/public/icons/apple.svg`, a logo oficial da Apple em preto, no mesmo quadro de 20 dos outros dois. O botão segue a regra da Apple (logo oficial, fundo preto ou branco).
- FAQ da LP, linha 259, conforme a mesma variável. Ligada: "Seus dados não são compartilhados sem a sua autorização. O login é pelo Google, pela Apple ou pelo Facebook, e a Margem não guarda senha. Você não precisa dizer o nome de ninguém: escolhe um apelido para a pessoa." Desligada: o mesmo texto com "pelo Google ou pelo Facebook".
- `scripts/apple-client-secret.mjs`: gera o segredo (JWT ES256) a partir da chave `.p8`, do Key ID, do Team ID e do Services ID. O segredo vale no máximo 6 meses; o script imprime a data de vencimento.
- A Apple pode mandar um e-mail escondido (`@privaterelay.appleid.com`). Ele é aceito como e-mail normal; o envio depende do item 4 da configuração da T06.

**Configuração externa**
1. Apple Developer Program (pago, anual), na conta da Margem.
2. Criar um App ID com "Sign in with Apple" e um Services ID (por exemplo, `br.com.somosmargem.login`), com o domínio `somosmargem.com.br` e o retorno `https://<projeto>.supabase.co/auth/v1/callback`.
3. Criar uma chave com "Sign in with Apple" e baixar o `.p8` (só baixa uma vez).
4. Gerar o segredo com o script e colar no Supabase, em Auth, Providers, Apple (Services ID como client ID).
5. Ligar `NEXT_PUBLIC_FAMILIA_LOGIN_APPLE=1` na Vercel.
6. Pôr na agenda a renovação do segredo, 5 meses depois de gerado.

**Critério de aceite**
- Com a variável desligada, nada muda na tela.
- Com ela ligada, o botão da Apple aparece entre os outros dois, o login cria o perfil como os outros e a FAQ cita a Apple.

---

## T12: check-in semanal

**Modelo e esforço:** opus · high. Fluxo com risco (pensamento de se machucar), campos que mudam o programa inteiro e muitos estados.

Pré-requisitos: T08 e T09. O check-in está especificado em `docs/familia-briefings/M8b-checkin-semanal.md` e não existe no código: o `caution_mode` nunca liga, e as perguntas de check-in dos módulos 4, 5 e 6 não levam a lugar nenhum. Construa como está no M8b, com as correções abaixo.

**Tela.** Uma pergunta por tela, barra "Passo X de 5", "Pular esta pergunta" nas perguntas das ferramentas, no padrão das ferramentas que já existem. No PHQ-4, as quatro perguntas em lista curta na mesma tela, sem número, sem pontuação e sem escala colorida. A tela do CVV tem os botões de ligar grandes e tom calmo, sem cara de alarme.

**Correções sobre o M8b**

1. **PHQ-4 sem gênero marcado.** O enunciado e os itens do M8b marcam gênero ("incomodado", "nervoso", "deprimido"). Ficam assim:
   - Enunciado: "Nas últimas 2 semanas, com que frequência você teve estes incômodos?"
   - Itens: "Nervosismo, ansiedade ou tensão" · "Não conseguir parar ou controlar as preocupações" · "Humor para baixo, desânimo ou falta de esperança" · "Pouco interesse ou prazer em fazer as coisas"
   - Opções, iguais: "Nenhuma vez" · "Vários dias" · "Mais da metade dos dias" · "Quase todos os dias"
   - O texto de abertura do M8b, item 3, fica como está. É uma adaptação do texto validado: anotar em `docs/revisao-conteudo.md` que o psiquiatra precisa validar.
2. **Pensamento de se machucar vai para o CVV, não para o plano de segurança** (o plano da T09 é para violência em casa). Qualquer "Sim" na pergunta de segurança mostra esta tela e para o check-in (nível 1):
   - Título: "Que bom que você contou"
   - "Pensamentos assim pesam, e você não precisa passar por isso sem ajuda."
   - "Para conversar com alguém agora, ligue 188. O CVV atende de graça, a qualquer hora, e também pelo chat em cvv.org.br."
   - "Se você estiver em perigo agora, ligue 192."
   - Botões: "Ligar 188" · "Ligar 192". Abaixo, o carrossel de psicólogos com o título "Ou converse com um psicólogo parceiro da Margem".
   - Só em "Sim, e voltaram várias vezes", antes dos botões: "Quando esses pensamentos voltam muitas vezes, procure um atendimento nesta semana. O CAPS e a UBS da sua cidade atendem pelo SUS, de graça." e o botão "Ver serviços perto de mim" (`/redes-de-apoio?tipo=publicas`).
3. **Os campos que o M8b cita não existem.** `familia_perfis` ganha `caution_mode boolean not null default false`, `self_harm_alert boolean not null default false`, `self_harm_alerta_em timestamptz` e `self_harm_history boolean not null default false`. Tabela `familia_checkins` (id, user_id, respostas jsonb com as respostas das ferramentas, `phq jsonb` com os 4 valores, `seguranca`, criado_em). RLS sem policy, cascata.
4. **O que os campos mudam**
   - `self_harm_alert`: enquanto ligado, o painel mostra no topo o card "Se precisar conversar agora", com o texto "O CVV atende de graça, a qualquer hora, pelo 188." e o botão "Ligar 188". Desliga quando um check-in seguinte responde "Não" na pergunta de segurança.
   - `caution_mode`: liga com "Sim, e ficou tenso" na pergunta de adiar. Desliga depois de 2 check-ins seguidos sem essa resposta. O efeito é o que os módulos já preveem com `cautela=sim` (`lib/familia/markdown.ts`, linha 38; `lib/familia/exercicio-cliente.ts`, linha 19; `lib/familia/convite.ts`, linha 41): ligar essas regras.
5. **A devolutiva do "ficou tenso"** leva ao plano: "Que bom que você contou. Se o clima ficou tenso, deixe essa parte de lado por enquanto e veja o seu plano de segurança." e o botão "Ver meu plano de segurança".
6. **A devolutiva comum não tem texto no M8b.** São 3 frases, montadas assim:
   - Frase 1, a meta: "Nesta semana você marcou {{feitos}} de {{planejados}} dias da sua meta." Sem dia marcado: "Nesta semana a meta ficou de lado, e isso acontece." Sem meta criada: pular.
   - Frase 2, o que valeu (a primeira que se aplica): valorizou um momento bom, "Valorizar um momento bom de {{apelido}} é um passo que muita gente demora a dar."; fez o convite, "Fazer o convite já é uma conquista, qualquer que tenha sido a resposta."; devolveu algo, "Deixar de resolver por {{apelido}} pede coragem, e você fez."; anotou no diário, "Anotar os momentos difíceis ajuda a enxergar o que se repete."; nenhuma, "Responder este check-in já é um jeito de cuidar de você."
   - Frase 3, o que vem: "Na semana que vem chega o módulo {{n}}: {{título do módulo}}." Depois do módulo 8: "Você chegou ao fim das 8 semanas, e o que você construiu continua aqui."
   - Linhas a mais pelo PHQ-4, nunca com número nem rótulo: de 3 a 5, "Nesta semana, separe um tempo só seu, mesmo que curto." e, se o módulo 7 já chegou, o link "Abrir o módulo 7"; de 6 a 8, "Pelo que você contou, este pode ser um bom momento para conversar com um psicólogo. Não precisa esperar piorar." e o carrossel; de 9 a 12, "Pelo que você contou, esta semana pesou muito. Conversar com um psicólogo pode ajudar, e quanto antes, melhor. Se preferir o SUS, o CAPS e a UBS da sua cidade atendem de graça." com o carrossel e "Ver serviços perto de mim".
7. **Perguntas das ferramentas**: os textos estão nos briefings `M4.md`, `M5.md` e `M6.md` (seção de check-in de cada ferramenta). A resposta do convite pré-marca o seletor do módulo 8 (`versao_por_checkin`, `modulo-08.md`, linha 8).
8. Sem e-mail e sem aviso de check-in, como decidiu o M8b. O card no painel é o lembrete.

**Critério de aceite**
- O critério do M8b, item 9, inteiro.
- Os itens do PHQ-4 na tela são os da correção 1.
- Qualquer "Sim" na pergunta de segurança mostra a tela do CVV, nunca o plano de segurança, e liga `self_harm_alert`.
- `caution_mode` liga e desliga como na correção 4, e a ferramenta de adiar some enquanto ele está ligado.

---

## T13: fechamento

**Modelo e esforço:** haiku · low. Comentários e documentação.

- `docs/revisao-conteudo.md`, tabela "A publicar", com a data de hoje: nível 1, o plano de segurança (T09) e a tela do CVV e o PHQ-4 (T12); nível 2, as correções da T01, os cenários da T03 e da T04, as ferramentas do módulo 6 (T08), as mensagens da T06 e da T07 e as telas da T10. Trocar a frase que diz que não existe revisão clínica externa por: "Revisão clínica: o programa vai para os psicólogos e psiquiatras da Margem num Google Docs (decisão de nov/2026)." Acrescentar dois pontos para essa revisão: o Amor-Exigente na lista de grupos (módulo 7 e `lib/familia/rede.ts`), cuja abordagem é mais dura que a do programa, e o "atendimento é sigiloso" do módulo 5, que tem limites quando quem usa é menor de idade.
- Comentários desatualizados: `modulo-04.md` (o cenário do elogio existe), `modulo-05.md` e `modulo-08.md` (o do convite também), `PRAZO_ACESSO` em `lib/familia/config.ts` (o N2 decidiu acesso sem prazo), `PainelCliente.tsx` linha 28, `ExercicioSemana.tsx` linha 157 (o plano existe), `markdown.ts` linha 38 (a cautela tem regra).
- `CLAUDE.md`, seção 7, abaixo de "Sem notificação push": "No Fôlego (/familia), os únicos avisos são o do acesso liberado e o do módulo da semana, por e-mail e WhatsApp, e nunca WhatsApp em modo segurança. Check-in e datas combinadas ficam só no painel." Na seção 8, trocar "só Google, Apple e Facebook" por "Google e Facebook, e a Apple quando a variável estiver ligada".
- Conferir o índice: toda tarefa feita ou com o motivo de estar parada.
