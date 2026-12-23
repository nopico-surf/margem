# Revisão A: módulos 1 a 4 e as telas que os mostram

Nada foi editado no repositório. Os textos novos dos módulos foram aplicados em cópias e passaram pelas regras de conteúdo reproduzidas de `scripts/prumo-modulos.test.mjs` (palavras proibidas, travessão, no máximo 3 frases por parágrafo, links permitidos) e pela montagem das telas em todas as combinações de substância, meta e alerta de abstinência. O `npm test` do projeto não foi rodado.

**[grave]** marca o que não se entende, está errado ou manda para um lugar que não existe. Quando o "Novo" tem `:::se`, `##` ou `@botao`, a marcação faz parte da troca. Em motivos, "não é X, é Y" é o vício de escrita de IA que o briefing manda cortar.

Nos títulos e botões abaixo, "semana" substitui "módulo". Se você preferir "módulo" (PERGUNTA 1), troque a palavra em todos.

## 1. Lista das semanas, tela da semana, leitura, botões e sessão

### Lista das 8 semanas (/prumo/programa/semanas)

- `lib/prumo/painel.ts:364`
  - Atual: "Programa"
  - Novo: "As 8 semanas"
  - Motivo: Título genérico; o botão que traz aqui diz "Ver 8 semanas".

- `lib/prumo/painel.ts:365`
  - Atual: "8 semanas, uma por vez. Dá para rever qualquer uma que já chegou."
  - Novo: "Uma semana abre depois da outra. As que já abriram, você pode rever quando quiser."
  - Motivo: "Chegou", "libera" e "disponível" são três palavras para a mesma coisa. Fica "abrir".

- `lib/prumo/painel.ts:367` **[grave]**
  - Atual: "Você poderá ler esta semana a partir da data. Enquanto isso, dá para rever a anterior."
  - Novo: "(tirar e mostrar no lugar a descrição da semana)"
  - Motivo: Fala de uma data que não diz, aparece até quando não há data e se repete em até 7 linhas. A pessoa não vê do que trata cada semana.

- `lib/prumo/painel.ts:369`
  - Atual: "Não iniciado"
  - Novo: "Ainda não começou"
  - Motivo: Masculino para "semana"; tom de sistema. Aparece em quase toda linha.

- `lib/prumo/painel.ts:370`
  - Atual: "Disponível"
  - Novo: "Aberta"
  - Motivo: Mesma palavra de "abrir".

- `lib/prumo/painel.ts:371`
  - Atual: "Em breve"
  - Novo: "Ainda não abriu"
  - Motivo: "Em breve" promete um prazo que a tela não sabe.

- `lib/prumo/painel.ts:372`
  - Atual: "Libera em ${data}"
  - Novo: "Abre em ${data}"
  - Motivo: "Libera" sem dizer quem libera o quê.

- `lib/prumo/painel.ts:373`
  - Atual: "Libera depois da semana ${numero}"
  - Novo: "Abre depois da semana ${numero}"
  - Motivo: Idem.

- `app/prumo/programa/semanas/SemanasPrumo.tsx:75`
  - Atual: "cortarPorPalavra(descricao, 70)"
  - Novo: "(mostrar a descrição inteira; as novas são curtas)"
  - Motivo: Cortava no meio da frase, com reticências.

### Tela da semana (/prumo/programa/semana/N)

- `lib/prumo/painel.ts:112` **[grave]**
  - Atual: "Ler o módulo"
  - Novo: "Ler o texto da semana"
  - Motivo: "Módulo" e "semana" são a mesma coisa para a pessoa. Fica só "semana".

- `lib/prumo/painel.ts:112`
  - Atual: "minutos: 8"
  - Novo: "minutos: 4"
  - Motivo: Contei as palavras: 465 a 650 hoje e 380 a 900 com os textos novos, uns 3 a 5 minutos. Hoje há três tempos: 8 aqui, 6 no módulo e 7 no e-mail (prumo-avisos.test.mjs:50).

- `lib/prumo/painel.ts:113` **[grave]**
  - Atual: "Fazer o exercício"
  - Novo: "Fazer os exercícios"
  - Motivo: São 3, 3, 2 e 1 ou 2 exercícios nas semanas 1 a 4. Tirar também o "(5 min)": não vale para nenhuma.

- `lib/prumo/painel.ts:114`
  - Atual: "Registrar como foi o dia"
  - Novo: "Anotar como foi o dia"
  - Motivo: Um verbo só para o diário em todas as telas: anotar.

- `lib/prumo/painel.ts:114`
  - Atual: "minutos: 2"
  - Novo: "minutos: 1"
  - Motivo: Ferramentas diz "Leva menos de 1 minuto" para a mesma tela.

- `lib/prumo/painel.ts:115` **[grave]**
  - Atual: "Fazer o check-in"
  - Novo: "Contar como foi a semana"
  - Motivo: "Check-in" não diz que são perguntas sobre a semana.

- `lib/prumo/painel.ts:361`
  - Atual: "Você fez tudo desta semana. A próxima libera em ${data}."
  - Novo: "Você fez tudo desta semana. A próxima abre em ${data}."
  - Motivo: Um verbo só: abrir. Aparece no painel.

- `lib/prumo/painel.ts:374`
  - Atual: "Libera depois do passo anterior"
  - Novo: "Termine o passo anterior para abrir"
  - Motivo: Diz o que fazer, e não só que está fechado.

- `lib/prumo/painel.ts:375`
  - Atual: "Passos da semana"
  - Novo: "O que fazer nesta semana"
  - Motivo: Quase igual ao título da lista de partes do texto, "Passos da semana N".

- `lib/prumo/painel.ts:377`
  - Atual: "Próxima semana"
  - Novo: "Ver próxima semana"
  - Motivo: Botão sem verbo; parece a semana do calendário.

- `lib/prumo/painel.ts:378`
  - Atual: "A semana ${numero} libera em ${data}."
  - Novo: "A semana ${numero} abre em ${data}."
  - Motivo: Um verbo só.

- `lib/prumo/painel.ts:379`
  - Atual: "A semana ${numero} libera depois da semana ${depoisDe}."
  - Novo: "A semana ${numero} abre quando você terminar a semana ${depoisDe}."
  - Motivo: Diz o que falta.

- `lib/prumo/painel.ts:383`
  - Atual: "Voltar ao programa"
  - Novo: "Voltar às 8 semanas"
  - Motivo: Leva à lista das semanas. Em outras telas, "Voltar ao programa" leva ao início.

### Leitura da semana (/prumo/programa/modulo/N)

- `lib/prumo/modulo.ts:86`
  - Atual: "O que costuma acontecer nesta semana"
  - Novo: "O que você pode sentir nesta semana"
  - Motivo: É a primeira tela de todas as semanas, e o texto fala de sentimento. Conferir com os módulos 5 a 8.

- `lib/prumo/modulo.ts:84`
  - Atual: "Módulo ${numero}"
  - Novo: "Semana ${numero}"
  - Motivo: Mesma coisa com dois nomes.

- `lib/prumo/modulo.ts:85`
  - Atual: "${minutos} min de leitura"
  - Novo: "(tirar)"
  - Motivo: Quase nunca aparece: só num instante do carregamento.

- `lib/prumo/modulo.ts:89`
  - Atual: "Voltar ao painel"
  - Novo: "Voltar ao início"
  - Motivo: A pessoa nunca vê a palavra "painel" na tela para onde volta.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:193`
  - Atual: "Passos"
  - Novo: "Ver partes"
  - Motivo: Confunde com os 4 passos da semana; botão sem verbo.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:195`
  - Atual: "Passos da semana ${semana}"
  - Novo: "Partes do texto"
  - Motivo: Idem. É o título da lista.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:197`
  - Atual: "Concluir módulo"
  - Novo: "Concluir leitura"
  - Motivo: Um nome só. Concluir aqui não termina a semana.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:198`
  - Atual: "Voltar ao início do programa"
  - Novo: "Voltar ao início"
  - Motivo: 5 palavras.

- `lib/prumo/painel.ts:338`
  - Atual: "O módulo ${numero} chega em ${dia}."
  - Novo: "A semana ${numero} abre em ${dia}."
  - Motivo: Um nome e um verbo. Travado por teste (prumo-painel.test.mjs:186).

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:434`
  - Atual: "O módulo ${numero + 1} já está liberado."
  - Novo: "A semana ${numero + 1} já abriu."
  - Motivo: Idem.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:597` **[grave]**
  - Atual: "Módulo ${numero} concluído com sucesso"
  - Novo: "Você terminou a leitura"
  - Motivo: "Concluído com sucesso" é mensagem de sistema.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:597` **[grave]**
  - Atual: "Exercício concluído com sucesso"
  - Novo: "Você terminou os exercícios"
  - Motivo: Pode ser falso: aparece só por tocar em Continuar (ver Problemas de desenho 1).

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:597`
  - Atual: "Semana ${numero} concluída com sucesso"
  - Novo: "Você terminou a semana ${numero}"
  - Motivo: Idem. O mesmo título está em CheckinPrumo.tsx:295 e DiarioPrumo.tsx:327.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:599` **[grave]**
  - Atual: "Você deu mais um passo. Isso conta."
  - Novo: "leitura: "Veja o que falta para terminar a semana." / exercícios: "O que você respondeu fica guardado em Ferramentas." / semana: "O texto e os exercícios continuam aqui para rever.""
  - Motivo: Elogio vago, igual nas três situações, que não diz o que vem depois.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:601`
  - Atual: "Ir para a semana ${numero}"
  - Novo: "Ver semana ${numero}"
  - Motivo: 5 palavras.

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:601`
  - Atual: "Ir para a semana ${numero + 1}"
  - Novo: "Abrir semana ${numero + 1}"
  - Motivo: 5 palavras. E o botão leva direto ao texto, não à tela da semana (linha 602).

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:601`
  - Atual: "Ir para o início do programa"
  - Novo: "Voltar ao início"
  - Motivo: 6 palavras.

### Botões dos exercícios (lib/prumo/modulo.ts)

- `lib/prumo/modulo.ts:61`
  - Atual: "Concluir"
  - Novo: "Marcar como feito"
  - Motivo: Concluir o quê? É a pessoa dizendo que já fez.

- `lib/prumo/modulo.ts:65`
  - Atual: "Criar minha meta"
  - Novo: "Escolher um cuidado"
  - Motivo: "Meta" fica só para a do programa. Esta é a da área da vida.

- `lib/prumo/modulo.ts:66`
  - Atual: "Registrar o dia"
  - Novo: "Anotar meu dia"
  - Motivo: Mesmo verbo do passo 3.

- `lib/prumo/modulo.ts:67` **[grave]**
  - Atual: "Lembrar última vez"
  - Novo: "Responder 5 perguntas"
  - Motivo: Não dizia o que abre nem o tamanho.

- `lib/prumo/modulo.ts:69` **[grave]**
  - Atual: "Planejar gatilho"
  - Novo: "Escolher uma situação"
  - Motivo: Parece planejar o próprio gatilho. A primeira tela pede para escolher a situação.

- `lib/prumo/modulo.ts:70` **[grave]**
  - Atual: "Abrir plano para vontade"
  - Novo: "Rever meu plano"
  - Motivo: Falta o artigo, e o botão abre a edição do plano, não o passo a passo da hora da vontade.

- `lib/prumo/modulo.ts:71` **[grave]**
  - Atual: "Combinar um teste"
  - Novo: "Fazer meu combinado"
  - Motivo: Teste de quê? O nome é combinado.

- `lib/prumo/modulo.ts:74`
  - Atual: "Responder pensamento"
  - Novo: "Responder ao pensamento"
  - Motivo: Falta a preposição. Usado fora da minha parte.

- `lib/prumo/modulo.ts:75` **[grave]**
  - Atual: "Ver meus gostos"
  - Novo: "Fazer minha lista"
  - Motivo: Na primeira vez não há o que ver: a tela abre vazia para preencher.

- `lib/prumo/modulo.ts:77`
  - Atual: "Se eu escorregar"
  - Novo: "Ver ajuda se escorregar"
  - Motivo: Não é infinitivo e não diz o que abre.

- `lib/prumo/modulo.ts:78`
  - Atual: "Ver serviços"
  - Novo: "Ver contatos de ajuda"
  - Motivo: Abre a página com 188, 192, CAPS AD e UBS.

### Primeira sessão paga (/prumo/programa/sessao)

- `components/familia/EscolherPsicologo.tsx:22` **[grave]**
  - Atual: "Escolha quem vai atender você"
  - Novo: "antes: "Escolha o seu psicólogo" / depois de escolher: "A sua primeira sessão""
  - Motivo: O título continua pedindo para escolher depois que a pessoa já escolheu.

- `lib/prumo/sessao.ts:40` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Na sua situação, o psicólogo pode indicar também um atendimento presencial ou com [médico](#profissionais:psiquiatra). Isso é cuidado, não recusa."
  - Novo: "Pelo que você contou, pode ser bom ter também um atendimento presencial ou com um [médico](#profissionais:psiquiatra). Se for o caso, o psicólogo conversa sobre isso com você."
  - Motivo: "Na sua situação" não diz qual; "isso é cuidado, não recusa" cria a ideia de recusa.

- `lib/prumo/sessao.ts:42`
  - Atual: "Se você tem menos de 18 anos, conte isso ao psicólogo no primeiro contato: em alguns casos, a sessão precisa de um adulto responsável."
  - Novo: "Se você tem menos de 18 anos, conte ao psicólogo na primeira conversa. Em alguns casos, um adulto responsável precisa participar."
  - Motivo: "Precisa de um adulto" não diz para quê. Já estava marcado como pendência jurídica: conferir.

- `components/familia/EscolherPsicologo.tsx:16`
  - Atual: "A sua primeira sessão já está paga. Escolha abaixo o psicólogo parceiro que vai atender você."
  - Novo: "A sua primeira sessão já está paga. Toque no psicólogo que você quer."
  - Motivo: Repetia o título da tela.

- `components/familia/EscolherPsicologo.tsx:17`
  - Atual: "Ao escolher, a gente avisa o psicólogo, e a central de agendamento da Margem chama você no WhatsApp para combinar o horário."
  - Novo: "Depois da escolha, a gente avisa o psicólogo e chama você no WhatsApp para marcar o horário."
  - Motivo: "Central de agendamento" é nome interno.

- `lib/prumo/sessao.ts:46`
  - Atual: "A gente avisou ${primeiroNome}. A central de agendamento da Margem vai chamar você no WhatsApp para combinar o horário."
  - Novo: "A gente avisou ${primeiroNome} e vai chamar você no WhatsApp para marcar o horário."
  - Motivo: Idem.

- `components/familia/EscolherPsicologo.tsx:20`
  - Atual: "Chamar a central no WhatsApp"
  - Novo: "Chamar no WhatsApp"
  - Motivo: 5 palavras, e falta o ícone do WhatsApp (regra do CLAUDE.md).

- `lib/prumo/sessao.ts:43` **[grave]**
  - Atual: "Baixar resumo"
  - Novo: "Baixar meu resumo"
  - Motivo: Não dizia resumo de quê. Pôr antes do botão a linha: "Se quiser, leve um resumo para a sessão: a sua meta, o que você usa, o que traz a vontade e o seu plano. Ele é montado no seu aparelho e não é enviado a ninguém."

### Textos que faltam: a tela falha e não avisa

Nos cinco casos dá para reaproveitar a frase que já existe em `lib/prumo/painel.ts:385`: "Não deu para salvar agora. Tente de novo."

- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:399`: a meta não salva e a opção volta sozinha para a anterior, sem aviso. **[grave]**
- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:405`: "Concluir" num exercício falha em silêncio.
- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:422`: "Concluir módulo" falha em silêncio.
- `components/familia/EscolherPsicologo.tsx:85`: a escolha do psicólogo não salva e a tela não diz nada. **[grave]**
- `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx:278`: com erro 500, a tela fica carregando para sempre. Aqui a frase não é de salvar: usar a mensagem de erro com o botão "Tentar de novo" que já existe em `useDadosDoPrograma.ts`. **[grave]**

### Avisos sobre esta parte

- `EscolherPsicologo.tsx` é o mesmo componente do Fôlego: mudar o texto muda também `/familia`. O `depois` do Fôlego (linha 19) tem o mesmo problema da "central de agendamento".
- `lib/prumo/lp.ts` tem uma cópia dos títulos e descrições dos 8 módulos, e `content/prumo/resultado-blocos.md:111` repete o título do módulo 1. Mudar só no módulo deixa a página de venda e o resultado com o nome antigo.
- Os textos novos dos módulos citam o botão "Marcar como feito" (hoje "Concluir", `modulo.ts:61`). As duas trocas precisam entrar juntas.
- `lib/prumo/modulo.ts:87` ("Concluir módulo N") não é usado em nenhuma tela. Dá para apagar.
- As opções de meta em `ModuloPrumo.tsx:110-121` não avisam ao leitor de tela qual está escolhida (falta `aria-pressed`).

### Lidos e mantidos

"Esta semana", "Concluída", "Feito. Dá para rever.", "Voltar à semana", "Continuar", "Fechar", "Concluído em [dia]", "Dar notas", "Refazer notas", "Trocar meta", "Ver meu mapa", "Ver minhas frases", "Resolver um problema", "Escolher meu apoio", "Trocar de psicólogo", "Profissionais que podem atender você", os quatro nomes da meta em `modulo.ts:94-97` e a mensagem pronta do WhatsApp em `sessao.ts:34`.

## 2. Semana 1: `content/prumo/modulos/modulo-01.md`

O texto cresceu (de 505 a 645 palavras para 698 a 884), porque agora explica a meta, os três exercícios e onde pedir ajuda. Se achar comprido, o primeiro corte é a tela "O que te dá força?".

- `content/prumo/modulos/modulo-01.md:3` **[grave]**
  - Atual: "titulo: O que o uso resolve, e o que ele cobra"
  - Novo: "titulo: Escolher a sua meta"
  - Motivo: Frase de efeito que não diz o que se faz na semana; o resultado da semana é a meta escolhida.

- `content/prumo/modulos/modulo-01.md:4`
  - Atual: "descricao: Olhar com calma para o que o uso te dá e para o que ele tem cobrado, escolher a sua meta e saber o que fazer se escorregar."
  - Novo: "descricao: Veja o que o uso te dá e o que ele tira, e escolha a sua meta."
  - Motivo: "Escorregar" aparece sem explicação; na lista das semanas o texto é cortado em 70 letras e sumia a parte útil. O novo cabe inteiro.

- `content/prumo/modulos/modulo-01.md:5`
  - Atual: "regua: Olhar para o próprio uso pode trazer vergonha ou vontade de fechar a página. É comum, e costuma passar. Nesta semana, o pedido é olhar, não mudar."
  - Novo: "regua: Pensar no próprio uso pode dar vergonha ou vontade de fechar a página. É comum, e costuma passar. Dá para parar e voltar depois: a leitura abre de onde você parou."
  - Motivo: É a primeira tela do programa e dizia "olhar, não mudar" (não é X, é Y), na semana em que se pede para escolher uma meta.

- `content/prumo/modulos/modulo-01.md:64` **[grave]**
  - Atual: "## Antes de tudo"
  - Novo: "## Como o programa funciona"
  - Motivo: "Antes de tudo" não diz do que se trata.

- `content/prumo/modulos/modulo-01.md:66` **[grave]**
  - Atual: "Aqui ninguém decide por você. O Prumo é um espaço para olhar o próprio uso sem julgamento, no seu tempo."
  - Novo: "São 8 semanas. Em cada uma, você lê um texto curto, faz os exercícios, anota como foi o dia e responde umas perguntas sobre a semana."
  - Motivo: Slogan ("um espaço para olhar o próprio uso"); a pessoa acabou de entrar e ninguém contava o que ela vai fazer.

- `content/prumo/modulos/modulo-01.md:68`
  - Atual: "O programa não substitui um atendimento e não promete resultado. Ele traz ferramentas, uma semana por vez, e mostra onde tem gente para ajudar."
  - Novo: "Quem decide o que fazer com o seu uso é você, e aqui ninguém vai te julgar. O programa não substitui um atendimento e não promete resultado, mas mostra onde pedir ajuda."
  - Motivo: "Traz ferramentas" é jargão; junta aqui a parte boa do parágrafo anterior.

- `content/prumo/modulos/modulo-01.md:70`
  - Atual: "## O que o uso resolve"
  - Novo: "## O que o uso te dá?"
  - Motivo: "Resolve" soa como elogio ao uso; em pergunta, a pessoa já começa a responder.

- `content/prumo/modulos/modulo-01.md:72`
  - Atual: "Quase tudo o que a gente repete resolve alguma coisa. Relaxar, dormir, esquecer, ficar à vontade com as pessoas, aguentar o ritmo, ter esperança de virar o jogo."
  - Novo: "Se a gente repete, é porque alguma coisa aquilo dá. Pode ser relaxar, dormir, esquecer um problema, se soltar com as pessoas ou aguentar o ritmo. Para quem aposta, pode ser a esperança de ganhar."
  - Motivo: "Virar o jogo" só faz sentido para apostas e aparecia para todo mundo.

- `content/prumo/modulos/modulo-01.md:74`
  - Atual: "Esse alívio é real. Reconhecer isso não é concordar com o uso: é descobrir do que você precisa, para buscar outros jeitos de conseguir."
  - Novo: "Pense no que o uso dá para você. Sabendo isso, dá para procurar outro jeito de conseguir a mesma coisa, e você faz isso na semana 2."
  - Motivo: "Não é concordar com o uso: é descobrir" (não é X, é Y); agora diz para que serve e quando.

- `content/prumo/modulos/modulo-01.md:76` **[grave]**
  - Atual: "## O que ele tem cobrado"
  - Novo: "## O que o uso tira de você?"
  - Motivo: "Ele" não tem dono: o título aparece sem a tela anterior e também na lista de partes.

- `content/prumo/modulos/modulo-01.md:78`
  - Atual: "Quem sabe o que o uso cobra é quem vive. Responda com calma, só para você:"
  - Novo: "Pense em cada pergunta com calma. Se ajudar, escreva num papel ou no bloco de notas do celular:"
  - Motivo: "Quem sabe o que o uso cobra é quem vive" não informa; mandava responder sem dizer onde.

- `content/prumo/modulos/modulo-01.md:80-82`
  - Atual:

    ```text
    - O que ficaria melhor na sua vida se o uso pesasse menos?
    - O que você quer proteger: uma pessoa, a saúde, o dinheiro, o trabalho, a paz?
    - Se nada mudar, como você se imagina daqui a um ano?
    ```

  - Novo:

    ```text
    - O que ficaria melhor na sua vida se você usasse menos?
    - O que você quer proteger? Pode ser uma pessoa, a saúde, o dinheiro ou o trabalho.
    - Se nada mudar, como você acha que vai estar daqui a um ano?
    ```

  - Motivo: "Se o uso pesasse menos" é vago; a segunda pergunta misturava pergunta e lista.

- `content/prumo/modulos/modulo-01.md:84` **[grave]**
  - Atual: "Guarde essas respostas. Nos dias difíceis, são elas que lembram por que você começou."
  - Novo: "Guarde a resposta da segunda pergunta: ela é o seu motivo. No exercício desta semana, dá para escrever esse motivo no seu plano para a vontade, e ele aparece na tela nessa hora."
  - Motivo: Mandava "guardar" sem lugar para guardar. O campo "O seu motivo" do plano existe e serve para isso.

- `content/prumo/modulos/modulo-01.md:88` **[grave]**
  - Atual: "Toda meta vale, e dá para mudar depois."
  - Novo: "A meta é o que você quer para o seu uso durante o programa. Toque em uma opção: ela fica salva, e os textos das próximas semanas mudam de acordo com ela. Para trocar depois, vá em Ferramentas e toque em "Minha meta"."
  - Motivo: Não dizia o que é a meta, para que serve, que salva ao tocar, nem onde trocar.

- `content/prumo/modulos/modulo-01.md:91`
  - Atual: "O que você quer, por agora?"
  - Novo: "O que você quer agora?"
  - Motivo: Mesma pergunta da tela da meta (escala.ts:35). Hoje são duas formas para a mesma escolha.

- `content/prumo/modulos/modulo-01.md:93-96` **[grave]**
  - Atual:

    ```text
    - entender: Entender melhor o meu uso, sem decidir nada ainda
    - menos_risco: Seguir como está, mas com menos risco
    - diminuir: Diminuir
    - parar: Parar ou dar um tempo
    ```

  - Novo:

    ```text
    - entender: Entender melhor o meu uso
    - menos_risco: Usar com menos risco
    - diminuir: Usar menos
    - parar: Dar um tempo ou parar
    ```

  - Motivo: A mesma escolha tinha outros nomes no diagnóstico, na tela da meta e em Configurações. Aqui passa a usar os de lá.

- `content/prumo/modulos/modulo-01.md:100`
  - Atual: "Não decidir ainda também é um bom lugar para começar. Nas próximas semanas você vai conhecer o seu padrão, e a decisão pode vir depois."
  - Novo: "Tudo bem não decidir agora. Na semana 2, você vai ver em que situações a vontade costuma vir, e dá para escolher outra meta depois disso."
  - Motivo: "Também é um bom lugar para começar" é bonito e vazio; "conhecer o seu padrão" é abstrato.

- `content/prumo/modulos/modulo-01.md:104`
  - Atual: "Reduzir riscos é cuidado de verdade. A cada semana, você vai ver jeitos de proteger a saúde, o dinheiro e as pessoas em volta."
  - Novo: "Usar com menos risco é, por exemplo, não misturar, ter alguém por perto e sair com menos dinheiro. As próximas semanas trazem cuidados desse tipo."
  - Motivo: "Reduzir riscos é cuidado de verdade" é slogan e não dizia que risco nem que cuidado.

- `content/prumo/modulos/modulo-01.md:107-109`
  - Atual:

    ```text
    :::se meta=diminuir
    Diminuir também conta. Em estudos com pessoas em tratamento para álcool, a maioria de quem reduziu manteve a redução por 3 anos, com melhora na saúde mental.
    :::
    ```

  - Novo:

    ```text
    :::se meta=diminuir
    Usar menos já é uma mudança. Na semana 4, você faz um combinado para testar isso por uma semana.
    :::

    :::se meta=diminuir familia=alcool
    Em estudos com pessoas em tratamento para álcool, a maioria de quem diminuiu continuou bebendo menos 3 anos depois, e com a saúde mental melhor.
    :::
    ```

  - Motivo: O estudo é só de álcool e aparecia para quem usa qualquer coisa, inclusive apostas.

- `content/prumo/modulos/modulo-01.md:112` **[grave]**
  - Atual: "Parar ou dar um tempo funciona melhor com um plano para a vontade, que vem no módulo 3, e com gente por perto."
  - Novo: "Dar um tempo costuma dar mais certo com duas coisas prontas: um plano para a hora da vontade e alguém para chamar. O plano já vem montado com o que você contou, e você confere nos exercícios desta semana."
  - Motivo: Erro de informação: dizia que o plano "vem no módulo 3", mas ele é exercício desta mesma semana (linha 280).

- `content/prumo/modulos/modulo-01.md:116` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "**Antes de parar ou diminuir muito.** Você contou que usa todos os dias ou que o corpo reage quando fica sem. Com álcool, calmantes, remédios e algumas outras substâncias, cortar de uma vez pode trazer convulsão e confusão, às vezes só no segundo ou terceiro dia, ou depois de uma semana com alguns calmantes."
  - Novo:

    ```text
    ## Fale com um médico antes de parar

    Você contou que usa todos os dias, ou que o corpo reage quando fica sem.

    Com álcool, calmantes, remédios e algumas outras substâncias, parar de uma vez pode causar convulsão e confusão. Às vezes isso só aparece no segundo ou terceiro dia ou, com alguns calmantes, depois de uma semana.
    ```

  - Motivo: O pedido (falar com médico) ficava só no segundo parágrafo, e o aviso caía numa segunda tela chamada "A sua meta". Agora tem título próprio, como no módulo 4.

- `content/prumo/modulos/modulo-01.md:118` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "O caminho mais seguro é diminuir com um [médico](#profissionais:psiquiatra), numa UBS, num CAPS AD ou com um [psiquiatra parceiro](#profissionais:psiquiatra)."
  - Novo: "O mais seguro é diminuir aos poucos, com um [médico](#profissionais:psiquiatra). De graça, dá para ir à UBS, que é o posto de saúde do bairro, ou ao CAPS AD, que cuida de quem usa álcool e outras drogas. Os [psiquiatras parceiros](#profissionais:psiquiatra) da Margem atendem pela internet."
  - Motivo: UBS e CAPS AD só eram explicados na última tela do módulo.

- `content/prumo/modulos/modulo-01.md:123`
  - Atual: "## Se escorregar"
  - Novo: "## Se você escorregar"
  - Motivo: Sem sujeito, o título fica solto.

- `content/prumo/modulos/modulo-01.md:125` **[grave]**
  - Atual: "Escorregar é comum e não apaga o que você fez. O que mais pesa costuma ser o pensamento que vem depois: "já estraguei tudo, então tanto faz". É ele que faz uma escorregada virar dias de uso."
  - Novo:

    ```text
    Escorregar é usar depois de ter decidido não usar, ou passar do máximo que você escolheu. Acontece com muita gente e não apaga o que você já fez.

    O perigo é pensar "já estraguei tudo, então tanto faz" e continuar usando por dias.
    ```

  - Motivo: A palavra é usada no programa inteiro e nunca era explicada.

- `content/prumo/modulos/modulo-01.md:127`
  - Atual: "Se acontecer:"
  - Novo: "Se acontecer, faça assim:"
  - Motivo: Liga o texto à lista.

- `content/prumo/modulos/modulo-01.md:129-132` **[grave]**
  - Atual:

    ```text
    1. Pare onde está. Não precisa terminar o que começou.
    2. Saia do lugar, se der, e fale com alguém de confiança.
    3. Não tome nenhuma decisão grande nas próximas horas.
    4. No dia seguinte, olhe com calma o que veio antes. Isso é informação, não sentença.
    ```

  - Novo:

    ```text
    1. Pare, mesmo que ainda tenha sobrado.
    2. Vá para outro lugar, se der, e mande mensagem para alguém de confiança.
    3. Deixe para outro dia as decisões sérias, como terminar um namoro ou largar o emprego.
    4. No dia seguinte, veja o que aconteceu antes: onde você estava, com quem e como se sentia.
    ```

  - Motivo: "Pare onde está" seguido de "Saia do lugar" se contradiz; "decisão grande" é vago; "informação, não sentença" é frase de efeito.

- `content/prumo/modulos/modulo-01.md:135` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se você ficou dias sem usar, o corpo perde a tolerância rápido, e a quantidade de antes pode ser demais. Use bem menos, nunca sem alguém por perto e sem misturar com álcool ou remédios que dão sono. Sonolência forte ou respiração lenta: ligue 192."
  - Novo: "Depois de dias sem usar, o corpo se desacostuma rápido, e a quantidade de antes pode ser demais. Se for usar, use bem menos, com alguém por perto, e não misture com álcool nem com remédios que dão sono. Muito sono ou respiração lenta: ligue 192."
  - Motivo: "Nunca sem alguém por perto" é dupla negação num aviso de overdose. Mesmo texto nos módulos 1, 3 e 4.

- `content/prumo/modulos/modulo-01.md:139` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se a escorregada for uma perda grande, não tente recuperar apostando. Se vier o pensamento de que não tem saída, ligue 188, de graça e a qualquer hora."
  - Novo: "Se você perdeu muito dinheiro: não tente recuperar o dinheiro apostando. Se pensar que não tem saída, ligue 188: é de graça e atende a qualquer hora."
  - Motivo: "Se a escorregada for uma perda grande" é confuso. Mesmo texto do módulo 4.

- `content/prumo/modulos/modulo-01.md:142`
  - Atual: "@botao [Se eu escorregar](/prumo/programa/escorregar?versao=curta)"
  - Novo: "@botao [Ver ajuda se escorregar](/prumo/programa/escorregar?versao=curta)"
  - Motivo: Não é infinitivo e não diz o que abre. O botão é levado para a última tela, longe deste texto, então precisa se explicar sem ajuda.

- `content/prumo/modulos/modulo-01.md:145`
  - Atual: "## Para quem bebe"
  - Novo: "## Se você bebe"
  - Motivo: Fala da pessoa em terceira pessoa. Padrão novo para os 8 módulos (ver Nomes de conceitos).

- `content/prumo/modulos/modulo-01.md:147` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Em quem bebe todo dia, parar de uma vez pode trazer convulsão ou confusão até 2 ou 3 dias depois. Passar bem no primeiro dia não quer dizer que o perigo passou."
  - Novo: "Se você bebe todo dia, parar de uma vez pode causar convulsão ou confusão até 2 ou 3 dias depois. Mesmo que o primeiro dia passe bem, o risco continua."
  - Motivo: "Não quer dizer que o perigo passou" é negativa; diz direto que o risco continua.

- `content/prumo/modulos/modulo-01.md:149`
  - Atual: "Existem remédios que ajudam a beber menos ou a parar, receitados por médico. Vale perguntar na UBS ou no CAPS AD."
  - Novo: "Existem remédios que ajudam a beber menos ou a parar. Quem receita é um médico: pergunte na UBS ou no CAPS AD."
  - Motivo: Ordem direta.

- `content/prumo/modulos/modulo-01.md:153`
  - Atual: "## Para quem usa calmantes ou remédios para dormir"
  - Novo: "## Se você usa calmante ou remédio para dormir"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:155` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Muita gente começou com receita, para dormir ou para a ansiedade, e isso não é culpa de ninguém. Com o tempo o corpo se acostuma, e parar de uma vez pode trazer convulsão e confusão, às vezes só depois de vários dias."
  - Novo: "Muita gente começou com receita, para dormir ou para a ansiedade. Com o tempo o corpo se acostuma, e parar de uma vez pode causar convulsão e confusão, às vezes só depois de vários dias."
  - Motivo: "Isso não é culpa de ninguém" traz a culpa para uma conversa em que ela não estava.

- `content/prumo/modulos/modulo-01.md:157` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Por isso, qualquer que seja a sua meta, ela passa por diminuir aos poucos com um médico. Isso vale também para GHB, barbitúricos, pregabalina e gabapentina."
  - Novo: "Por isso, não pare nem diminua por conta própria: faça isso aos poucos, com um médico. Vale também para GHB, barbitúricos, pregabalina e gabapentina."
  - Motivo: "Qualquer que seja a sua meta, ela passa por diminuir" apagava a escolha que a pessoa acabou de fazer.

- `content/prumo/modulos/modulo-01.md:161`
  - Atual: "## Quando não dá para saber qual é o remédio"
  - Novo: "## Se você não sabe qual é o remédio"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:163` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Sem saber o que é, o mais seguro é agir como se ele pudesse dar uma abstinência perigosa e pesar na respiração. Não pare de uma vez e não misture com álcool."
  - Novo: "Sem saber qual é, trate como se fosse um remédio perigoso de parar: não pare de uma vez e não misture com álcool."
  - Motivo: "Dar uma abstinência perigosa e pesar na respiração" não é fala de gente.

- `content/prumo/modulos/modulo-01.md:165`
  - Atual: "Leve a caixa ou a receita a uma UBS e pergunte: dá para descobrir o que é e como diminuir com segurança."
  - Novo: "Leve a caixa ou a receita a uma UBS e pergunte o que é e como diminuir com segurança."
  - Motivo: Tira a promessa de que "dá para descobrir".

- `content/prumo/modulos/modulo-01.md:169`
  - Atual: "## Para quem usa opioides"
  - Novo: "## Se você usa opioides"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:171` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Com codeína, tramadol, morfina ou outros opioides, a falta costuma ser muito sofrida, mas raramente ameaça a vida. O risco maior vem depois de dias sem usar: a tolerância cai, e a quantidade de antes pode parar a respiração."
  - Novo: "Ficar sem codeína, tramadol, morfina ou outro opioide costuma ser muito sofrido, mas raramente ameaça a vida. O risco maior é voltar a usar depois de uns dias sem: a quantidade de antes pode parar a respiração."
  - Motivo: "A falta" não se entende sem contexto; "a tolerância cai" é termo técnico.

- `content/prumo/modulos/modulo-01.md:173`
  - Atual: "Existe tratamento com remédio, como metadona e buprenorfina. Um médico do CAPS AD ou da UBS pode conversar com você sobre isso."
  - Novo: "Existe tratamento com remédio, como metadona e buprenorfina. Pergunte a um médico do CAPS AD ou da UBS."
  - Motivo: Mais curto e com a ação.

- `content/prumo/modulos/modulo-01.md:177`
  - Atual: "## Para quem usa cocaína, crack ou outros estimulantes"
  - Novo: "## Se você usa cocaína, crack ou outros estimulantes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:179` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Misturar com álcool pesa mais no coração, e dor no peito é motivo para ligar 192."
  - Novo: "Dor no peito: ligue 192. O risco para o coração é maior quando você mistura com álcool."
  - Motivo: A ação de emergência ficava no fim da frase.

- `content/prumo/modulos/modulo-01.md:181`
  - Atual: "A gente prefere ser transparente: nos estudos, programas só pelo celular ajudaram pouco com estimulantes e funcionaram melhor junto de algum atendimento. Por isso vale ter o CAPS AD ou um grupo por perto desde já."
  - Novo: "Nos estudos, programas só pelo celular ajudaram pouco quem usa estimulantes, e funcionaram melhor junto com atendimento. Por isso, vale procurar um CAPS AD ou um grupo já nesta semana."
  - Motivo: Tira o "a gente prefere ser transparente". Ver a PERGUNTA 7: isso devia vir antes da compra.

- `content/prumo/modulos/modulo-01.md:185`
  - Atual: "## Para quem usa MDMA, ecstasy ou bala"
  - Novo: "## Se você usa MDMA, ecstasy ou bala"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:187` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "O maior risco na hora é o calor do corpo subir demais. Os comprimidos podem vir misturados com outras substâncias."
  - Novo: "O maior risco na hora é o corpo esquentar demais. Faça pausas para descansar e beba água aos poucos, porque muita água de uma vez também faz mal."
  - Motivo: Junta o risco e o que fazer; estavam em parágrafos separados.

- `content/prumo/modulos/modulo-01.md:189`
  - Atual: "Beber muita água de uma vez também faz mal: o cuidado é água aos poucos, com pausas para descansar."
  - Novo: "Os comprimidos podem vir misturados com outras substâncias."
  - Motivo: Fica separado do cuidado com o calor.

- `content/prumo/modulos/modulo-01.md:193`
  - Atual: "## Para quem usa psicodélicos"
  - Novo: "## Se você usa psicodélicos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:195` **[grave]**
  - Atual: "Com LSD, cogumelos ou outros psicodélicos, não há dependência física. O que cobra pode ser uma reação difícil, percepções que voltam depois ou uma crise que demora a passar."
  - Novo: "LSD, cogumelos e outros psicodélicos não causam dependência física. Os riscos são outros: uma viagem ruim, imagens e sensações que voltam dias depois ou uma crise que demora a passar."
  - Motivo: "O que cobra pode ser uma reação difícil" não é português falado.

- `content/prumo/modulos/modulo-01.md:197`
  - Atual: "E o que é vendido como psicodélico às vezes é outra substância. Se você usa para fugir de alguma coisa, essa pista vai ser útil no módulo 2."
  - Novo: "O que é vendido como psicodélico às vezes é outra substância. Se você usa para fugir de alguma coisa, repare nisso: a semana 2 volta a esse ponto."
  - Motivo: "Essa pista vai ser útil no módulo 2" soa a jogo de detetive.

- `content/prumo/modulos/modulo-01.md:201`
  - Atual: "## Para quem usa cetamina ou outros dissociativos"
  - Novo: "## Se você usa cetamina ou outros dissociativos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:203` **[grave]**
  - Atual: "O uso frequente de cetamina costuma cobrar da bexiga: mais de 1 em cada 4 pessoas que usam por diversão têm sintomas urinários. Dor ou sangue ao urinar são motivo para ir à UBS."
  - Novo: "Usar cetamina com frequência pode machucar a bexiga: mais de 1 em cada 4 pessoas que usam por diversão têm sintomas ao urinar. Se doer ou sair sangue, vá a uma UBS."
  - Motivo: "Cobrar da bexiga" não se entende.

- `content/prumo/modulos/modulo-01.md:205` **[grave]**
  - Atual: "Com óxido nitroso, o gás do balão, formigamento ou fraqueza nas pernas também."
  - Novo: "Se você usa óxido nitroso, o gás do balão, formigamento ou fraqueza nas pernas também são motivo para ir à UBS."
  - Motivo: A frase estava incompleta ("...nas pernas também.").

- `content/prumo/modulos/modulo-01.md:209`
  - Atual: "## Para quem usa loló, lança-perfume, cola ou solventes"
  - Novo: "## Se você usa loló, lança-perfume, cola ou solventes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:211`
  - Atual: "O risco mais grave acontece na hora: o coração pode sair do ritmo. Com o tempo, o uso cobra dos nervos, do cérebro, do fígado e dos rins."
  - Novo: "O risco mais grave é na hora: o coração pode sair do ritmo. Com o tempo, o uso pode machucar os nervos, o cérebro, o fígado e os rins."
  - Motivo: "Cobra dos nervos" lê-se como irritação.

- `content/prumo/modulos/modulo-01.md:213` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Nunca use com saco ou pano cobrindo o rosto, nem sem alguém por perto."
  - Novo: "Se for usar, nunca cubra o rosto com saco ou pano, e tenha alguém por perto."
  - Motivo: "Nunca use com... nem sem" é dupla negação num aviso de segurança.

- `content/prumo/modulos/modulo-01.md:217`
  - Atual: "## Para quem usa poppers"
  - Novo: "## Se você usa poppers"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:219` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "O efeito dura poucos minutos, mas derruba a pressão de uma vez. Com remédio para ereção, como Viagra ou Cialis, essa queda pode ser grave. Nunca engula o líquido, e lábios azulados ou falta de ar são motivo para ligar 192."
  - Novo:

    ```text
    O efeito dura poucos minutos, mas a pressão cai de uma vez. Com remédio para ereção, como Viagra ou Cialis, essa queda pode ser grave.

    Nunca engula o líquido. Lábios azulados ou falta de ar: ligue 192.
    ```

  - Motivo: Quatro avisos num parágrafo; o 192 ficava escondido.

- `content/prumo/modulos/modulo-01.md:223`
  - Atual: "## Para quem usa K2, K9, spice ou substâncias novas"
  - Novo: "## Se você usa K2, K9, spice ou drogas novas"
  - Motivo: Segunda pessoa; "substâncias novas" soa a laboratório.

- `content/prumo/modulos/modulo-01.md:225`
  - Atual: "Muitas vezes não dá para saber o que está ali. Em São Paulo, já foram achados opioides muito fortes misturados em ervas vendidas como K."
  - Novo: "Muitas vezes não dá para saber o que tem ali. Em São Paulo, já acharam opioides muito fortes em ervas vendidas como K."
  - Motivo: Mais curto.

- `content/prumo/modulos/modulo-01.md:227` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Por isso: comece com bem pouco, nunca sem alguém por perto, e sonolência forte ou respiração lenta é caso de 192."
  - Novo: "Se for usar, use bem pouco e com alguém por perto. Muito sono ou respiração lenta: ligue 192."
  - Motivo: "Por isso: comece com bem pouco" parecia instrução para começar a usar.

- `content/prumo/modulos/modulo-01.md:231`
  - Atual: "## Para quem usa maconha"
  - Novo: "## Se você usa maconha"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:233` **[grave]**
  - Atual: "O uso pode cobrar com paranoia, principalmente em quem já teve crise psicótica. Vômitos que voltam em ciclos e melhoram com banho quente são um sinal conhecido, e somem quando a pessoa para."
  - Novo: "Pode dar paranoia, principalmente em quem já teve uma crise psicótica. Vômitos que vão e voltam e melhoram com banho quente também podem vir do uso, e somem quando a pessoa para."
  - Motivo: "O uso pode cobrar com paranoia" não se diz; "são um sinal conhecido" não dizia de quê.

- `content/prumo/modulos/modulo-01.md:235`
  - Atual: "Parar costuma trazer insônia e irritação por alguns dias, e dá para atravessar."
  - Novo: "Nos primeiros dias sem, é comum dormir mal e sentir irritação. Costuma melhorar em cerca de uma semana."
  - Motivo: "Dá para atravessar" não diz quanto dura; o prazo é o do módulo 4 (linha 179).

- `content/prumo/modulos/modulo-01.md:239`
  - Atual: "## Para quem fuma ou usa cigarro eletrônico"
  - Novo: "## Se você fuma ou usa cigarro eletrônico"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:241`
  - Atual: "O SUS oferece tratamento de graça na UBS, com grupo e, quando indicado, adesivo, goma, pastilha ou remédio. O cigarro eletrônico é proibido no Brasil e não é um jeito de parar."
  - Novo: "O SUS tem tratamento de graça na UBS: grupo e, quando for o caso, adesivo, goma, pastilha ou remédio. Cigarro eletrônico não é um jeito de parar, e a venda é proibida no Brasil."
  - Motivo: "É proibido" soa a bronca em quem usa; a fonte citada no arquivo é uma norma da Anvisa (conferir se fala da venda ou também do uso).

- `content/prumo/modulos/modulo-01.md:243` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se você toma remédio psiquiátrico, fale com o médico antes de parar: a dose pode precisar de ajuste."
  - Novo: "Se você toma remédio psiquiátrico, fale com o médico antes de parar: pode ser preciso ajustar a dose."
  - Motivo: Ordem direta; mesma frase nos módulos 1 e 4.

- `content/prumo/modulos/modulo-01.md:247`
  - Atual: "## Para quem aposta"
  - Novo: "## Se você aposta"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-01.md:249` **[grave]**
  - Atual: "O que mais cobra costuma ser o dinheiro, e com ele as dívidas. Loteria e jogo do bicho também contam, não só as bets."
  - Novo: "O que mais pesa costuma ser o dinheiro que se perde e as dívidas. Bet, loteria e jogo do bicho contam do mesmo jeito."
  - Motivo: "O que mais cobra costuma ser o dinheiro" não faz sentido lido ao pé da letra.

- `content/prumo/modulos/modulo-01.md:251`
  - Atual: "O SUS tem atendimento on-line gratuito e sigiloso para apostas, pelo Meu SUS Digital: você faz um teste curto no aplicativo e, se precisar, é chamado para uma conversa por vídeo."
  - Novo: "O SUS atende pela internet, de graça e em sigilo, quem tem problema com apostas. No aplicativo Meu SUS Digital, você faz um teste curto e, se precisar, é chamado para uma conversa por vídeo."
  - Motivo: Frase de 34 palavras partida em duas.

- `content/prumo/modulos/modulo-01.md:255`
  - Atual: "## Quando a substância não está na lista"
  - Novo: "## Se a substância não está na lista"
  - Motivo: Mesmo padrão dos outros.

- `content/prumo/modulos/modulo-01.md:257` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Sem saber bem o que é, a gente prefere errar pelo cuidado. Não pare de uma vez sem falar com um médico, não misture com álcool ou remédios que dão sono e não use sem alguém por perto."
  - Novo: "Sem saber o que é, cuidado em dobro. Não pare de uma vez sem falar com um médico e não misture com álcool nem com remédios que dão sono. Se for usar, tenha alguém por perto."
  - Motivo: "Errar pelo cuidado" é tradução.

- `content/prumo/modulos/modulo-01.md:259`
  - Atual: "No CAPS AD, dá para contar o que é e receber orientação."
  - Novo: "No CAPS AD, você pode contar o que usa e receber orientação."
  - Motivo: "Contar o que é" contradiz não saber o que é.

- `content/prumo/modulos/modulo-01.md:262-264`
  - Atual:

    ```text
    ## O que te sustenta

    Tem gente que encontra força numa oração, num silêncio, na natureza. Do seu jeito, lembre do que te sustenta.
    ```

  - Novo:

    ```text
    ## O que te dá força?

    Pode ser uma pessoa, a fé, a música, um lugar. Escolha uma coisa que te ajuda nos dias ruins e deixe por perto nesta semana.
    ```

  - Motivo: Tela inteira de 19 palavras, vaga e sem ação. Ver PERGUNTA 9 (manter ou tirar).

- `content/prumo/modulos/modulo-01.md:266`
  - Atual: "## Exercício da semana"
  - Novo: "## Exercícios da semana"
  - Motivo: São três exercícios, e o título dizia um.

- `content/prumo/modulos/modulo-01.md:269-271` **[grave]**
  - Atual:

    ```text
    **Como está a sua vida**

    Dê uma nota de 1 a 10 para 8 áreas da sua vida. Depois, crie uma meta pequena para a área que mais pede cuidado nesta semana.
    ```

  - Novo:

    ```text
    **Como está a sua vida hoje**

    Serve para ver por onde começar a se cuidar. Dê uma nota de 1 a 10 para 8 áreas, como sono, família e dinheiro, e escolha um cuidado para esta semana. Exemplo: caminhar 15 minutos na terça e na quinta.

    As notas levam uns 2 minutos. Na semana 7, você dá notas de novo e compara.
    ```

  - Motivo: Não dizia para que serve, quanto leva nem o que acontece com as notas; "meta pequena" cria um segundo sentido para "meta".

- `content/prumo/modulos/modulo-01.md:275-277` **[grave]**
  - Atual:

    ```text
    **Registrar o dia**

    Até três toques por dia: usou ou não usou e, se usou, quanto. Dia sem registro não conta contra você.
    ```

  - Novo:

    ```text
    **Anotar como foi o dia**

    Responda se você usou. Se usou, diga quanto e como estava a vontade antes: são até 3 toques.

    Essas respostas entram no seu mapa, na semana 2. Se esquecer um dia, tudo bem.
    ```

  - Motivo: Não dizia para que serve e deixava de fora a pergunta sobre a vontade; "não conta contra você" sugere que alguém está contando.

- `content/prumo/modulos/modulo-01.md:281-283` **[grave]**
  - Atual:

    ```text
    **Guardar o plano para a vontade**

    O plano do seu resultado fica salvo e abre com um toque no painel.
    ```

  - Novo:

    ```text
    **Conferir o seu plano para a vontade**

    É uma lista curta do que fazer quando a vontade vier. Ela já vem montada com o que você contou no começo. Veja se faz sentido, mude o que quiser e salve.

    Para abrir na hora, vá à tela inicial do programa e toque em "Vontade", na barra de baixo.
    ```

  - Motivo: Não explicava o que é o plano nem o que fazer. E o painel não tem mais o botão do plano: ele abre pela barra de baixo.

- `content/prumo/modulos/modulo-01.md:286-292`
  - Atual:

    ```text
    ## Onde buscar ajuda

    - **CAPS AD:** serviço do SUS para álcool e outras drogas, sem custo. Em muitas cidades, dá para chegar sem agendar.
    - **UBS:** a unidade de saúde do bairro, para consulta e encaminhamento.
    - **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
    - **Profissional:** psicólogos e psiquiatras parceiros da Margem.
    - **CVV 188** para conversar a qualquer hora, e **SAMU 192** em emergência.
    ```

  - Novo:

    ```text
    ## Onde pedir ajuda

    - **UBS:** o posto de saúde do bairro, de graça. Dá para marcar consulta e pedir encaminhamento.
    - **CAPS AD:** o serviço do SUS para álcool e outras drogas, de graça. Em muitas cidades, dá para chegar sem marcar.
    - **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
    - **Psicólogos e psiquiatras:** os parceiros da Margem atendem pela internet, com valor social.
    - **188 (CVV):** para conversar, a qualquer hora.
    - **192 (SAMU):** para emergência.

    @botao [Ver contatos de ajuda](/prumo/ajuda-agora)
    ```

  - Motivo: Lista sem nenhum botão. A página de ajuda já tem ligar, chat e mapa, e o teste aceita esse link.

Mantidos nesta semana:

- linha 86: ## A sua meta

## 3. Semana 2: `content/prumo/modulos/modulo-02.md`

- `content/prumo/modulos/modulo-02.md:3` **[grave]**
  - Atual: "titulo: Entender o seu padrão"
  - Novo: "titulo: Descobrir o que traz a vontade"
  - Motivo: "Padrão" é abstrato e não diz padrão de quê.

- `content/prumo/modulos/modulo-02.md:4`
  - Atual: "descricao: Pensar na última vez que você usou, ver o que vem antes e o que o uso dá, e montar um plano para um gatilho desta semana."
  - Novo: "descricao: Lembre da última vez e decida o que fazer quando ela se repetir."
  - Motivo: Longa, com "gatilho" sem explicação; o novo cabe nas 70 letras da lista.

- `content/prumo/modulos/modulo-02.md:5`
  - Atual: "regua: Lembrar da última vez pode trazer de volta a vontade ou um pouco de vergonha. Isso acontece quando a gente olha de perto. Por isso o módulo termina com um plano, e não só com o mapa."
  - Novo: "regua: Lembrar da última vez pode dar vergonha ou até um pouco de vontade. Se ficar difícil, pare e volte depois: a leitura abre de onde você parou."
  - Motivo: "Termina com um plano, e não só com o mapa" fala de duas coisas que a pessoa ainda não conhece.

- `content/prumo/modulos/modulo-02.md:40-42` **[grave]**
  - Atual:

    ```text
    ## O uso tem um antes e um depois

    Parece que acontece do nada, mas quase sempre existe um padrão. Quando você enxerga o padrão, descobre onde dá para agir.
    ```

  - Novo:

    ```text
    ## Por que olhar para a última vez?

    Parece que a vontade vem do nada. Mas quase sempre ela vem em situações parecidas: a mesma hora, o mesmo lugar, as mesmas pessoas. Sabendo quais são as suas, dá para se preparar antes.
    ```

  - Motivo: Título de aforismo e tela de 21 palavras com "descobre onde dá para agir"; não dizia o porquê do exercício.

- `content/prumo/modulos/modulo-02.md:44-46` **[grave]**
  - Atual:

    ```text
    ## Pense na última vez

    Não precisa ter anotado nada. Pense na última vez que você usou ou apostou e responda com calma:
    ```

  - Novo:

    ```text
    ## A sua última vez

    No exercício desta semana, você responde 5 perguntas sobre a última vez que usou ou apostou. É para marcar opções, e dá para pular. Veja um exemplo:
    ```

  - Motivo: Pedia para responder de cabeça as mesmas perguntas que o exercício faz logo depois. Vira exemplo preenchido, como nas referências.

- `content/prumo/modulos/modulo-02.md:48-52` **[grave]**
  - Atual:

    ```text
    1. Onde você estava, com quem, e que horas eram?
    2. O que você sentia logo antes?
    3. O que passou pela sua cabeça?
    4. O que o uso te deu na hora?
    5. O que ele cobrou depois, no mesmo dia e nos seguintes?
    ```

  - Novo:

    ```text
    - **Onde você estava?** Em casa.
    - **Com quem?** Sem ninguém.
    - **O que você sentia logo antes?** Estresse.
    - **O que o uso te deu na hora?** Relaxei.
    - **E no dia seguinte, o que pesou?** O sono e o dinheiro.
    ```

  - Motivo: Pergunta tripla ("onde, com quem, e que horas") e dois itens que a ferramenta não tem: hora e pensamento.

- `content/prumo/modulos/modulo-02.md:54` **[grave]**
  - Atual: "Se quiser, faça o mesmo com mais uma ou duas vezes. Quando as respostas começam a se repetir, o padrão aparece."
  - Novo: "No fim, as respostas viram o seu mapa: um resumo do que costuma vir antes da vontade, do que o uso te dá e do que ele tira."
  - Motivo: Mandava repetir com mais uma ou duas vezes, mas a ferramenta guarda só a última: a segunda apaga a primeira (mapa/route.ts:73-75).

- `content/prumo/modulos/modulo-02.md:56`
  - Atual: "Se você tem registros no diário, eles entram junto no mapa: os dias com uso, as vontades mais fortes e o que costuma vir antes."
  - Novo: "Se você já anotou alguns dias, essas anotações entram no mapa também."
  - Motivo: Prometia ver "as vontades mais fortes"; o mapa mostra dias com e sem uso e quantas vezes a vontade passou.

- `content/prumo/modulos/modulo-02.md:58`
  - Atual: "## O que vem antes"
  - Novo: "## O que costuma vir antes"
  - Motivo: Mesmo nome que aparece no mapa (mapa.ts:308).

- `content/prumo/modulos/modulo-02.md:60`
  - Atual: "Umas coisas são de fora: lugares, horários, pessoas, dinheiro na mão, o celular. Outras são de dentro: estresse, tédio, solidão, raiva, vontade de comemorar."
  - Novo: "Pode ser algo em volta de você: um lugar, um horário, certas pessoas, dinheiro na mão, uma mensagem no celular. Pode ser algo que você sente: estresse, tédio, solidão, raiva, vontade de comemorar."
  - Motivo: "Umas coisas são de fora, outras são de dentro" não diz que coisas.

- `content/prumo/modulos/modulo-02.md:62` **[grave]**
  - Atual: "Nada disso é desculpa. É pista."
  - Novo: "Saber quais são as suas ajuda a se preparar para a próxima vez."
  - Motivo: "Nada disso é desculpa. É pista." é não é X, é Y, e põe culpa onde não havia.

- `content/prumo/modulos/modulo-02.md:64` **[grave]**
  - Atual: "## As escolhas que parecem pequenas"
  - Novo: "## Decisões pequenas que levam ao uso"
  - Motivo: Título pela metade: escolhas que parecem pequenas, e daí?

- `content/prumo/modulos/modulo-02.md:66`
  - Atual: "Muitas vezes o uso começa bem antes, numa decisão que parecia não ter importância. Guardar bebida em casa, passar onde tem "para dar um oi", não contar a ninguém que está tentando, deixar a noite livre sem nada combinado."
  - Novo: "Às vezes o uso começa horas antes, numa decisão que parecia boba. Por exemplo: deixar bebida em casa, passar "para dar um oi" num lugar onde tem, não contar a ninguém que está tentando mudar ou ficar com a noite livre."
  - Motivo: Quatro exemplos soltos depois de uma frase abstrata; agora diz que são exemplos.

- `content/prumo/modulos/modulo-02.md:68`
  - Atual: "Repare também em frases como "eu dou conta", "não faz diferença" ou "eu tenho que passar lá". Elas costumam aparecer pouco antes do uso."
  - Novo: "Repare quando pensar "eu dou conta", "não faz diferença" ou "eu tenho que passar lá". Se um desses pensamentos vier, espere um pouco antes de decidir."
  - Motivo: Mandava reparar e parava aí. Agora diz o que fazer.

- `content/prumo/modulos/modulo-02.md:70`
  - Atual: "## O que o uso dá, e outros jeitos de ter isso"
  - Novo: "## Outros jeitos de conseguir o mesmo"
  - Motivo: "E outros jeitos de ter isso" é comprido e aponta para "isso".

- `content/prumo/modulos/modulo-02.md:72`
  - Atual: "Se o uso te ajuda a relaxar, o que mais relaxa? Se ajuda a ficar à vontade com as pessoas, com quem você fica à vontade sem ele?"
  - Novo: "Se você usa para relaxar, o que mais te relaxa? Se usa para se soltar com as pessoas, com quem você já fica à vontade sem usar?"
  - Motivo: "Se o uso te ajuda" soa a elogio; frase direta.

- `content/prumo/modulos/modulo-02.md:74`
  - Atual: "Em estudos com programas digitais para álcool, trocar o uso por outra atividade apareceu entre as estratégias mais ligadas a beber menos, ainda com poucos estudos. Anote uma ou duas ideias, mesmo pequenas."
  - Novo: "Pense em duas coisas pequenas, como um banho demorado ou ligar para alguém. Você guarda essas duas no exercício."
  - Motivo: Estudo de álcool mostrado a todo mundo, em tom de artigo; "anote" sem dizer onde.

- `content/prumo/modulos/modulo-02.md:76-78` **[grave]**
  - Atual:

    ```text
    ## Um plano para um gatilho

    Escolha um gatilho que deve aparecer nesta semana e um jeito de lidar com ele:
    ```

  - Novo:

    ```text
    ## Um plano para uma situação

    Escolha uma situação que deve acontecer nesta semana, como a sexta à noite ou o dia do pagamento. Depois, escolha um destes três jeitos de lidar com ela:
    ```

  - Motivo: "Gatilho" nunca era explicado, e "um plano para um gatilho" não se entende.

- `content/prumo/modulos/modulo-02.md:80-82` **[grave]**
  - Atual:

    ```text
    - **Evitar:** não ir, mudar o caminho, sair mais cedo.
    - **Mudar o ambiente:** tirar a bebida de casa, deixar o cartão em casa, apagar um contato, silenciar um grupo.
    - **Fazer outra coisa:** algo que não combine com o uso, na hora em que ele costuma acontecer.
    ```

  - Novo:

    ```text
    - **Evitar:** resolver antes. Exemplo: não ir, mudar de caminho, silenciar um grupo.
    - **Mudar o ambiente:** sair do lugar quando a vontade vier. Exemplo: ir para a rua ou para outro cômodo.
    - **Fazer outra coisa:** ocupar o corpo ou a cabeça até a vontade baixar. Exemplo: tomar banho, caminhar, ligar para alguém.
    ```

  - Motivo: "Mudar o ambiente" aqui era tirar a bebida de casa; na ferramenta é sair do lugar na hora (mapa.ts:135). Agora os dois dizem o mesmo.

- `content/prumo/modulos/modulo-02.md:84`
  - Atual: "Dê uma nota de 1 a 10 para a dificuldade. Se passar de 7, escolha um plano mais fácil: o melhor plano é o que cabe na sua semana."
  - Novo: "No fim, você dá uma nota de 1 a 10 para a dificuldade, e 10 é muito difícil. Se passar de 7, escolha um plano mais fácil."
  - Motivo: Não dizia qual ponta é a difícil; "o melhor plano é o que cabe na sua semana" é frase de efeito.

- `content/prumo/modulos/modulo-02.md:87`
  - Atual: "Você não precisa mudar nada ainda. O plano pode ser um teste pequeno, para ver o que acontece."
  - Novo: "Você não precisa parar nem diminuir agora. Escolha algo pequeno para testar, como chegar uma hora mais tarde no lugar onde costuma usar, e veja o que muda."
  - Motivo: "Um teste pequeno, para ver o que acontece" sem exemplo.

- `content/prumo/modulos/modulo-02.md:91`
  - Atual: "Repare em que momentos o risco cresce: quando mistura, quando está sem ninguém por perto, quando tem mais dinheiro à mão. O plano pode mirar um deles."
  - Novo: "O seu plano pode ser um cuidado. Por exemplo: quando estiver com os amigos, não misturar e levar menos dinheiro."
  - Motivo: Sugeria planejar para "quando mistura", situação que a ferramenta não oferece.

- `content/prumo/modulos/modulo-02.md:95` **[grave]**
  - Atual: "O mapa mostra onde o uso cresce: em que dias, com quem, a partir de que hora. É ali que um limite tem mais chance de funcionar."
  - Novo: "Pense em que dias e com quem você usa mais. Na semana 4, você vai fazer um combinado, e dá para começar por esses dias."
  - Motivo: Erro: o mapa não mostra dias da semana, pessoas nem horário.

- `content/prumo/modulos/modulo-02.md:99`
  - Atual: "Comece pelo gatilho que mais vai aparecer nas próximas semanas. É nele que o plano vai fazer mais falta."
  - Novo: "Comece pela situação que mais vai se repetir nas próximas semanas. É nela que você mais vai precisar do plano."
  - Motivo: "Fazer mais falta" lê-se como sentir falta.

- `content/prumo/modulos/modulo-02.md:103`
  - Atual: "## Para quem bebe"
  - Novo: "## Se você bebe"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:105`
  - Atual: "O que costuma vir antes: o fim do dia, festas, estresse. O que o álcool costuma dar: relaxar, dormir, ficar à vontade com as pessoas."
  - Novo: "A vontade de beber costuma vir no fim do dia, em festas ou com estresse. Muita gente bebe para relaxar, dormir ou se soltar com as pessoas."
  - Motivo: Dois períodos com dois-pontos, em tom de ficha.

- `content/prumo/modulos/modulo-02.md:107`
  - Atual: "Mudar o ambiente, aqui, pode ser não ter bebida em casa nos dias de mais risco."
  - Novo: "Um plano possível é não ter bebida em casa nos dias em que a vontade costuma vir."
  - Motivo: "Mudar o ambiente, aqui, pode ser"; "dias de mais risco" é vago.

- `content/prumo/modulos/modulo-02.md:111`
  - Atual: "## Para quem usa calmantes ou remédios para dormir"
  - Novo: "## Se você usa calmante ou remédio para dormir"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:113`
  - Atual: "O que o remédio costuma dar: dormir e aliviar a ansiedade. Por isso o gatilho muitas vezes é a noite, a cama ou um pensamento que não para."
  - Novo: "Muita gente toma para dormir ou para baixar a ansiedade. Por isso, a vontade costuma vir à noite, na hora de deitar, ou com um pensamento que não para."
  - Motivo: "Gatilho"; ordem direta.

- `content/prumo/modulos/modulo-02.md:115` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Não mude a dose por conta própria. O plano mira o que vem antes, e o [médico](#profissionais:psiquiatra) ajuda com o resto."
  - Novo: "Não mude a dose por conta própria: isso se faz com o [médico](#profissionais:psiquiatra). O seu plano é para a hora em que a vontade vem. Pode ser levantar da cama, tomar um banho morno ou pôr uma música calma."
  - Motivo: "O médico ajuda com o resto" não diz com quê; "o plano mira o que vem antes" é abstrato.

- `content/prumo/modulos/modulo-02.md:119`
  - Atual: "## Quando não dá para saber qual é o remédio"
  - Novo: "## Se você não sabe qual é o remédio"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:121`
  - Atual: "O mapa já ajuda: anote o nome da caixa, quando toma e o que sente antes. Leve isso à UBS, junto com a receita, se tiver."
  - Novo: "Anote no celular o nome que está na caixa, a hora em que você toma e o que sente antes. Leve essa anotação à UBS, junto com a receita, se tiver."
  - Motivo: "O mapa já ajuda: anote" mandava anotar num mapa que só tem opções de marcar.

- `content/prumo/modulos/modulo-02.md:125`
  - Atual: "## Para quem usa opioides"
  - Novo: "## Se você usa opioides"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:127`
  - Atual: "Muita gente começou por causa de uma dor. Repare se o gatilho é a dor, o medo de sentir a falta ou outra coisa, como estresse ou lugares."
  - Novo: "Muita gente começou por causa de uma dor. Repare no que vem antes: a dor, o medo de passar mal sem o remédio, o estresse ou um lugar."
  - Motivo: "Medo de sentir a falta" não se entende.

- `content/prumo/modulos/modulo-02.md:129`
  - Atual: "A vontade de opioide pode voltar por muito tempo. Por isso o mapa vale também para depois."
  - Novo: "A vontade de opioide pode voltar por muito tempo. O mapa fica guardado, e dá para voltar a ele daqui a alguns meses."
  - Motivo: "O mapa vale também para depois" não diz depois de quê.

- `content/prumo/modulos/modulo-02.md:133`
  - Atual: "## Para quem usa cocaína, crack ou outros estimulantes"
  - Novo: "## Se você usa cocaína, crack ou outros estimulantes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:135`
  - Atual: "O que costuma dar: energia e aguentar o ritmo. Gatilhos comuns: dinheiro na mão, certas pessoas e lugares, e o álcool, que muitas vezes abre a porta."
  - Novo: "A vontade costuma vir com dinheiro na mão, certas pessoas e certos lugares. Muitas vezes, ela começa depois de beber."
  - Motivo: "O álcool, que muitas vezes abre a porta" é figura.

- `content/prumo/modulos/modulo-02.md:137`
  - Atual: "Se o álcool vem antes, ele também entra no plano."
  - Novo: "Se com você é assim, faça o plano para a hora da bebida."
  - Motivo: "Ele também entra no plano" não diz como.

- `content/prumo/modulos/modulo-02.md:141`
  - Atual: "## Para quem usa MDMA, ecstasy ou bala"
  - Novo: "## Se você usa MDMA, ecstasy ou bala"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:143` **[grave]**
  - Atual: "O uso costuma ser de festa, então o padrão é de ocasião. Pergunte ao mapa: com que frequência, em que tipo de festa, com quem, e como ficam os dias seguintes."
  - Novo: "O uso costuma ser em festa. Pense em quantas vezes por mês você usa, em que festas, com quem, e como fica nos dias seguintes."
  - Motivo: "O padrão é de ocasião. Pergunte ao mapa": o mapa não responde a nada disso.

- `content/prumo/modulos/modulo-02.md:147`
  - Atual: "## Para quem usa psicodélicos"
  - Novo: "## Se você usa psicodélicos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:149` **[grave]**
  - Atual: "O uso costuma ser ocasional e ligado a curiosidade, busca de sentido ou vontade de fugir de algo. Se o mapa apontar para fugir, vale olhar do quê: é ali que mora o que pede cuidado."
  - Novo: "Muita gente usa de vez em quando, por curiosidade, para buscar sentido ou para fugir de alguma coisa. Se for para fugir, pense do que você quer fugir. Um [psicólogo](#profissionais:psicologo) pode ajudar com isso."
  - Motivo: "É ali que mora o que pede cuidado" é frase bonita que não diz o que fazer.

- `content/prumo/modulos/modulo-02.md:153`
  - Atual: "## Para quem usa cetamina ou outros dissociativos"
  - Novo: "## Se você usa cetamina ou outros dissociativos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:155`
  - Atual: "Repare no contexto: festa, noite em casa, vontade de desligar. Anote também o que o corpo cobra depois, como dor ou ardência ao urinar, que é sinal para ir à UBS."
  - Novo: "Pense em onde você costuma usar: numa festa, ou em casa à noite, para desligar. Repare também no corpo: dor ou ardência ao urinar é sinal para ir à UBS."
  - Motivo: "Repare no contexto" é termo de terapeuta; "o que o corpo cobra".

- `content/prumo/modulos/modulo-02.md:159`
  - Atual: "## Para quem usa loló, lança-perfume, cola ou solventes"
  - Novo: "## Se você usa loló, lança-perfume, cola ou solventes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:161`
  - Atual: "O uso muitas vezes é em grupo e pode ter começado cedo. O mapa mostra com quem e onde, e mudar o ambiente pode ser ficar longe desses lugares por um tempo."
  - Novo: "Muita gente usa em grupo e começou cedo. Pense com quem e onde você usa: o seu plano pode ser ficar longe desses lugares por um tempo."
  - Motivo: "O mapa mostra com quem e onde" não é verdade: ele não mostra.

- `content/prumo/modulos/modulo-02.md:163` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se for usar, nunca com saco ou pano no rosto, nem sem alguém por perto."
  - Novo: "Se for usar, nunca cubra o rosto com saco ou pano, e tenha alguém por perto."
  - Motivo: Mesma frase do módulo 1.

- `content/prumo/modulos/modulo-02.md:167`
  - Atual: "## Para quem usa K2, K9, spice ou substâncias novas"
  - Novo: "## Se você usa K2, K9, spice ou drogas novas"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:169` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Repare de onde vem e o que vem junto. "Comprei de alguém diferente" também é sinal de risco, porque pode haver opioide forte misturado: use bem menos e nunca sem alguém por perto."
  - Novo: "Comprar de alguém diferente aumenta o risco, porque pode ter opioide forte misturado. Se for usar, use bem menos e com alguém por perto."
  - Motivo: A frase entre aspas ("Comprei de alguém diferente" também é sinal) não deixa claro quem fala.

- `content/prumo/modulos/modulo-02.md:173`
  - Atual: "## Para quem usa maconha"
  - Novo: "## Se você usa maconha"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:175`
  - Atual: "O que costuma dar: relaxar, dormir, aliviar o tédio. Repare se o uso está grudado na hora de dormir ou no tempo livre."
  - Novo: "Muita gente usa para relaxar, dormir ou passar o tempo. Repare se você usa sempre na mesma hora, como antes de dormir ou quando não tem nada para fazer."
  - Motivo: "Grudado na hora de dormir".

- `content/prumo/modulos/modulo-02.md:177`
  - Atual: "Se você mistura com tabaco, a falta pode pesar mais quando diminuir, e vale incluir isso no plano."
  - Novo: "Se você mistura com tabaco, o corpo também pode sentir falta da nicotina quando você diminuir. Pense nisso no seu plano."
  - Motivo: "A falta pode pesar mais" não diz falta de quê.

- `content/prumo/modulos/modulo-02.md:181`
  - Atual: "## Para quem fuma ou usa cigarro eletrônico"
  - Novo: "## Se você fuma ou usa cigarro eletrônico"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:183`
  - Atual: "Repare em que momentos do dia você acende e o que estava fazendo logo antes. Quando o padrão aparece, o plano fica mais fácil de montar."
  - Novo: "Repare em que horas do dia você fuma e no que estava fazendo logo antes. Escolha uma dessas horas para o seu plano."
  - Motivo: "Quando o padrão aparece, o plano fica mais fácil" não diz o que fazer.

- `content/prumo/modulos/modulo-02.md:187`
  - Atual: "## Para quem aposta"
  - Novo: "## Se você aposta"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-02.md:189`
  - Atual: "O que costuma vir antes: dia de pagamento, jogo de futebol, madrugada com o celular, notificação e propaganda, vontade de recuperar uma perda."
  - Novo: "A vontade costuma vir no dia do pagamento, na hora do futebol, de madrugada no celular ou com uma propaganda. Também vem quando a pessoa quer recuperar o que perdeu."
  - Motivo: Lista solta com dois-pontos virou frase.

- `content/prumo/modulos/modulo-02.md:191`
  - Atual: "Se der, olhe os extratos do banco e do cartão dos últimos meses: eles contam o padrão melhor que a memória. Mudar o ambiente pode ser tirar o app e deixar menos dinheiro à mão."
  - Novo: "Se der, olhe o extrato do banco e do cartão dos últimos meses: ele mostra os dias e os valores. Um plano possível é apagar o aplicativo de aposta e deixar menos dinheiro à mão."
  - Motivo: "Eles contam o padrão melhor que a memória"; "mudar o ambiente pode ser".

- `content/prumo/modulos/modulo-02.md:195`
  - Atual: "## Quando a substância não está na lista"
  - Novo: "## Se a substância não está na lista"
  - Motivo: Mesmo padrão.

- `content/prumo/modulos/modulo-02.md:197`
  - Atual: "Repare de onde vem a substância e o que vem junto. Anote também o que o corpo sente depois: isso ajuda um profissional do CAPS AD a te orientar."
  - Novo: "Anote no celular de onde vem a substância, com o que você mistura e o que o corpo sente depois. Isso ajuda alguém do CAPS AD a te orientar."
  - Motivo: "Repare de onde vem e o que vem junto" não diz para quê.

- `content/prumo/modulos/modulo-02.md:200` **[grave]**
  - Atual: "## Se olhar trouxe vontade"
  - Novo: "## Se a vontade vier agora"
  - Motivo: "Se olhar trouxe vontade" não se entende sozinho.

- `content/prumo/modulos/modulo-02.md:202` **[grave]**
  - Atual: "Lembrar pode acordar a vontade. Se acontecer, abra o plano para a vontade no painel: espere 15 minutos, faça alguma coisa com o corpo, fale com alguém."
  - Novo: "Lembrar do uso pode dar vontade. Espere 15 minutos antes de decidir, ande um pouco e mande mensagem para alguém. O seu plano ajuda: vá à tela inicial do programa e toque em "Vontade", na barra de baixo."
  - Motivo: Mandava abrir o plano "no painel", e o painel não tem mais esse botão. É a hora em que a pessoa mais precisa achar.

- `content/prumo/modulos/modulo-02.md:204`
  - Atual: "Olhar para si com gentileza também é cuidado. Muitas tradições chamam isso de se conhecer."
  - Novo: (tirar)
  - Motivo: Tirar. Enchimento numa tela de segurança: "muitas tradições chamam isso de se conhecer".

- `content/prumo/modulos/modulo-02.md:206`
  - Atual: "## Exercício da semana"
  - Novo: "## Exercícios da semana"
  - Motivo: São três.

- `content/prumo/modulos/modulo-02.md:209-211` **[grave]**
  - Atual:

    ```text
    **O mapa da última vez**

    Responda às perguntas sobre a última vez e veja o seu mapa. Se você tem registros no diário, eles aparecem junto.
    ```

  - Novo:

    ```text
    **A sua última vez**

    Serve para ver o que costuma vir antes da vontade. Marque as respostas de 5 perguntas sobre a última vez que você usou. Dá para pular qualquer uma.

    No fim, elas viram o seu mapa, que fica em Ferramentas.
    ```

  - Motivo: "O mapa da última vez" não diz o que é mapa, para que serve nem onde fica.

- `content/prumo/modulos/modulo-02.md:215-217` **[grave]**
  - Atual:

    ```text
    **Outros jeitos de ter o que o uso dá**

    Anote 1 ou 2 coisas que te dão um pouco do que o uso dá. A lista continua nas próximas semanas.
    ```

  - Novo:

    ```text
    **O que te faz bem**

    Escolha 2 coisas que você gosta de fazer sem usar, como caminhar ou ouvir música. Tem uma lista de ideias, ou você escreve a sua.

    As duas aparecem na tela na hora da vontade, para te lembrar.
    ```

  - Motivo: O exercício, a tela e o painel tinham três nomes. Este é o da tela (gosta.ts:8). Pedia 1 ou 2; a ferramenta pede 2.

- `content/prumo/modulos/modulo-02.md:221-223` **[grave]**
  - Atual:

    ```text
    **Plano para um gatilho**

    Escolha um gatilho desta semana, um jeito de lidar com ele e a nota de dificuldade.
    ```

  - Novo:

    ```text
    **Um plano para uma situação**

    Escolha uma situação em que a vontade costuma vir e diga o que você vai fazer. Exemplo: no fim do dia, eu caminho 15 minutos antes de ir para casa.

    Ele aparece junto com o seu plano para a vontade.
    ```

  - Motivo: "Um gatilho, um jeito e a nota de dificuldade" é a lista de campos do formulário, não uma explicação.

- `content/prumo/modulos/modulo-02.md:226-231`
  - Atual:

    ```text
    ## Onde buscar ajuda

    - **Psicólogo:** na terapia para o uso, montar esse mapa costuma ser um dos primeiros passos. Os [psicólogos parceiros](#profissionais:psicologo) da Margem podem ajudar.
    - **CAPS AD** e **UBS:** atendimento do SUS, sem custo.
    - **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
    - **CVV 188** se o peso ficar grande, e **SAMU 192** em emergência.
    ```

  - Novo:

    ```text
    ## Onde pedir ajuda

    De graça, pelo SUS, tem a UBS, que é o posto de saúde do bairro, e o CAPS AD, que cuida de quem usa álcool e outras drogas. Também tem grupos gratuitos: Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos. Os [psicólogos parceiros](#profissionais:psicologo) da Margem atendem pela internet, com valor social.

    Para conversar a qualquer hora, ligue 188 (CVV). Em emergência, ligue 192 (SAMU).

    @botao [Ver contatos de ajuda](/prumo/ajuda-agora)
    ```

  - Motivo: "Se o peso ficar grande" é vago; quase a mesma lista repetida nos quatro módulos, sem botão.

## 4. Semana 3: `content/prumo/modulos/modulo-03.md`

- `content/prumo/modulos/modulo-03.md:3`
  - Atual: "titulo: Quando a vontade aperta"
  - Novo: "titulo: O que fazer quando a vontade vem"
  - Motivo: "Aperta" é figura; o título não dizia que a semana ensina o que fazer.

- `content/prumo/modulos/modulo-03.md:4`
  - Atual: "descricao: Entender como a vontade forte funciona, o que ajuda na hora e montar o seu plano para ela, sempre à mão."
  - Novo: "descricao: Veja quanto tempo a vontade dura e monte um plano para essa hora."
  - Motivo: "Entender como a vontade forte funciona" é vago; o novo cabe nas 70 letras.

- `content/prumo/modulos/modulo-03.md:5`
  - Atual: "regua: Nesta semana você pode reparar mais na vontade, e ela pode parecer até maior. Não é piora: é atenção. Cada vez que ela passa sem uso, você aprende um pouco mais sobre como ela funciona."
  - Novo: "regua: Nesta semana, você pode notar mais a vontade, e ela pode até parecer maior. Isso acontece porque você está prestando mais atenção nela."
  - Motivo: "Não é piora: é atenção" (não é X, é Y).

- `content/prumo/modulos/modulo-03.md:43` **[grave]**
  - Atual: "## A vontade é uma onda"
  - Novo: "## Quanto tempo dura a vontade?"
  - Motivo: Metáfora no lugar da informação que a pessoa quer.

- `content/prumo/modulos/modulo-03.md:45`
  - Atual: "A vontade forte é uma resposta que o corpo aprendeu. Um lugar, uma pessoa, um horário ou um sentimento viram sinal, e o corpo responde pedindo o uso."
  - Novo: "O corpo aprende a pedir o uso em certas situações: um lugar, uma pessoa, um horário, um sentimento."
  - Motivo: "Viram sinal, e o corpo responde pedindo o uso" é explicação de manual.

- `content/prumo/modulos/modulo-03.md:47`
  - Atual: "Ela sobe, chega no pico e desce. Sem uso, costuma passar em menos de uma hora, mesmo quando parece que não vai passar."
  - Novo: "A vontade sobe, chega no ponto mais forte e depois diminui. Sem uso, costuma passar em menos de uma hora, mesmo quando parece que não vai passar."
  - Motivo: Diz o que é "o pico".

- `content/prumo/modulos/modulo-03.md:49` **[grave]**
  - Atual: "E cada vez que ela passa sem uso, você ganha mais uma prova de que dá para atravessar."
  - Novo: "Por isso, o seu plano começa com uma espera curta, de 15 minutos. Se a vontade ainda estiver forte depois disso, faça mais uma coisa da lista."
  - Motivo: Não explicava como "menos de uma hora" combina com "15 minutos". A regra é a da própria ferramenta (plano-vontade.ts:190).

- `content/prumo/modulos/modulo-03.md:53-57` **[grave]**
  - Atual:

    ```text
    - **Esperar 15 minutos antes de decidir.** Depois, veja de novo como está.
    - **Mexer o corpo:** andar, subir uma escada, tomar um banho, respirar devagar.
    - **Falar com alguém.** Não precisa ser sobre o uso: um "oi" já muda o momento.
    - **Lembrar o que vem depois.** Pense no filme inteiro, não só no começo.
    - **Responder ao pensamento.** "Eu mereço" ou "só hoje" são frases da vontade, não decisões suas.
    ```

  - Novo:

    ```text
    - **Espere 15 minutos** antes de decidir. Depois, veja como você está.
    - **Mexa o corpo:** ande, suba uma escada, tome um banho, respire devagar.
    - **Fale com alguém.** Um "oi" já ajuda, e você não precisa falar do uso.
    - **Lembre do dia seguinte:** como você costuma ficar depois de usar?
    - **Responda ao pensamento.** Se vier "eu mereço" ou "só hoje", responda: "daqui a 15 minutos eu decido".
    ```

  - Motivo: "Pense no filme inteiro" e "frases da vontade, não decisões suas" não dizem o que fazer.

- `content/prumo/modulos/modulo-03.md:59` **[grave]**
  - Atual: "## Surfar a onda"
  - Novo: "## Observar a vontade até ela passar"
  - Motivo: "Surfar a onda" é tradução e não se entende como título.

- `content/prumo/modulos/modulo-03.md:61`
  - Atual: "Em vez de brigar com a vontade ou ceder, dá para observar. Onde ela aparece no corpo? Está subindo, parada ou descendo?"
  - Novo: "Outro jeito é prestar atenção na vontade, sem lutar com ela e sem usar. Onde você sente: no peito, na barriga, na boca? Ela está subindo, parada ou descendo?"
  - Motivo: "Em vez de brigar com a vontade ou ceder, dá para observar" não dizia como.

- `content/prumo/modulos/modulo-03.md:63`
  - Atual: "Respire devagar e descreva para você o que sente, como quem olha uma onda da areia. Muita gente percebe que ela tem começo, meio e fim."
  - Novo: "Respire devagar e vá dizendo para você o que sente, até ela diminuir. Muita gente percebe que ela começa, cresce e passa."
  - Motivo: "Como quem olha uma onda da areia" contradiz o título "surfar".

- `content/prumo/modulos/modulo-03.md:65`
  - Atual: "Algumas pessoas fazem disso uma pequena prece ou um momento de silêncio. Do seu jeito, você não precisa vencer a onda: só deixar que ela passe."
  - Novo: "Se você tem o costume de rezar ou de ficar em silêncio, essa também é uma boa hora."
  - Motivo: "Você não precisa vencer a onda" contradizia o título mais adiante, "Se a onda vencer".

- `content/prumo/modulos/modulo-03.md:69`
  - Atual: "Nem todo risco vem da tristeza. Dinheiro inesperado, uma comemoração, uma notícia boa também puxam para o uso."
  - Novo: "A vontade também vem quando entra um dinheiro, numa comemoração ou depois de uma boa notícia."
  - Motivo: "Também puxam para o uso"; "nem todo risco vem da tristeza".

- `content/prumo/modulos/modulo-03.md:71` **[grave]**
  - Atual: "Deixe no plano o que fazer nesses dias: com quem comemorar, onde, e o que levar no lugar."
  - Novo: "Decida antes como vão ser esses dias: com quem comemorar, onde, e o que fazer em vez de usar."
  - Motivo: Mandava escrever no plano, que não tem campo para isso; "o que levar no lugar" não se entende.

- `content/prumo/modulos/modulo-03.md:73`
  - Atual: "## O seu plano para a vontade"
  - Novo: "## O que tem no seu plano"
  - Motivo: Fica diferente do nome do exercício, que vem a seguir.

- `content/prumo/modulos/modulo-03.md:75`
  - Atual: "O plano funciona melhor quando você escolhe antes, com calma, e não na hora. Por isso ele já vem com opções para marcar:"
  - Novo: "É mais fácil escolher agora, com calma, do que na hora. O plano já vem com sugestões, e você ajusta:"
  - Motivo: "Escolher antes, com calma, e não na hora".

- `content/prumo/modulos/modulo-03.md:77-81` **[grave]**
  - Atual:

    ```text
    - Quando a vontade costuma vir.
    - Até três coisas para fazer nos primeiros 15 minutos.
    - Até duas pessoas para chamar, com um botão para ligar ou mandar mensagem.
    - O seu motivo, com as suas palavras.
    - Uma frase para dizer a si nessa hora.
    ```

  - Novo:

    ```text
    - Quando a vontade costuma vir.
    - Até 5 coisas para fazer nos primeiros 15 minutos.
    - Até 2 pessoas para chamar, com botão para ligar ou mandar mensagem.
    - O seu motivo: o que você quer proteger.
    - Uma frase curta para você ler nessa hora.
    ```

  - Motivo: Erro: dizia "até três coisas"; a ferramenta aceita 5 (plano-vontade.ts:28).

- `content/prumo/modulos/modulo-03.md:84`
  - Atual: "Você não precisa resistir à vontade se não quiser. Pode só observar: quanto subiu, quanto durou, o que você fez."
  - Novo: "Se você não quer segurar a vontade agora, tudo bem. Repare em quanto tempo ela dura e no que você fez."
  - Motivo: "Quanto subiu, quanto durou, o que você fez" era pedido triplo e sem lugar para anotar.

- `content/prumo/modulos/modulo-03.md:88` **[grave]**
  - Atual: "Se, depois de esperar, você decidir usar, use o plano de menos risco: menos quantidade, sem misturar e com alguém por perto."
  - Novo: "Se você esperar e mesmo assim decidir usar, use menos do que costuma, não misture e tenha alguém por perto."
  - Motivo: "Plano de menos risco" não existe em nenhuma tela.

- `content/prumo/modulos/modulo-03.md:92`
  - Atual: "Esperar 15 minutos já ajuda a diminuir: você decide depois do pico, e não no meio dele."
  - Novo: "Esperar 15 minutos também ajuda a usar menos: a vontade pode baixar antes de você decidir."
  - Motivo: "Depois do pico, e não no meio dele"; e 15 minutos nem sempre passam do pico.

- `content/prumo/modulos/modulo-03.md:96`
  - Atual: "As ondas podem aparecer até semanas depois de parar. É esperado, e o plano é para elas."
  - Novo: "A vontade pode voltar semanas depois de parar. É esperado, e o plano continua servindo."
  - Motivo: "As ondas podem aparecer".

- `content/prumo/modulos/modulo-03.md:100`
  - Atual: "## Para quem bebe"
  - Novo: "## Se você bebe"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:102` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "A vontade costuma vir em horários certos, como o fim do expediente. Deixe pronta outra bebida de que você goste para esses minutos."
  - Novo: "A vontade costuma vir em horas certas, como na saída do trabalho. Deixe pronta uma bebida sem álcool de que você goste para tomar nessa hora."
  - Motivo: Segurança: "outra bebida de que você goste" podia ser lida como outra bebida alcoólica.

- `content/prumo/modulos/modulo-03.md:106`
  - Atual: "## Para quem usa calmantes ou remédios"
  - Novo: "## Se você usa calmante ou outro remédio"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:108` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Às vezes o que parece vontade é o corpo sentindo falta do remédio, com ansiedade e insônia. Se isso acontece, conte ao [médico](#profissionais:psiquiatra): pode ser hora de ajustar o plano de redução."
  - Novo: "Às vezes o que parece vontade é o corpo sentindo falta do remédio, com ansiedade e noites sem dormir. Se isso acontece, conte ao [médico](#profissionais:psiquiatra): pode ser preciso rever o jeito de diminuir."
  - Motivo: "Ajustar o plano de redução" supõe um plano que a pessoa pode não ter.

- `content/prumo/modulos/modulo-03.md:112`
  - Atual: "## Para quem usa opioides"
  - Novo: "## Se você usa opioides"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:114`
  - Atual: "A vontade pode voltar por muito tempo, mesmo depois de meses. Se ela vem com dor, cuide da dor com um [médico](#profissionais:psiquiatra), para ela não virar o gatilho de sempre."
  - Novo: "A vontade pode voltar mesmo depois de meses sem usar. Se ela vem junto com dor, trate a dor com um [médico](#profissionais:psiquiatra)."
  - Motivo: "Para ela não virar o gatilho de sempre".

- `content/prumo/modulos/modulo-03.md:118`
  - Atual: "## Para quem usa cocaína, crack ou outros estimulantes"
  - Novo: "## Se você usa cocaína, crack ou outros estimulantes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:120`
  - Atual: "A vontade costuma vir forte e de repente, puxada por um lugar, uma pessoa ou dinheiro na mão. Sair do lugar e deixar o dinheiro longe costumam ajudar mais do que tentar aguentar ali."
  - Novo: "A vontade costuma vir forte e de repente, com um lugar, uma pessoa ou dinheiro na mão. Sair do lugar e deixar o dinheiro longe costuma ajudar mais do que tentar aguentar ali."
  - Motivo: "Puxada por".

- `content/prumo/modulos/modulo-03.md:124`
  - Atual: "## Para quem usa MDMA, ecstasy ou bala"
  - Novo: "## Se você usa MDMA, ecstasy ou bala"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:126`
  - Atual: "A vontade costuma aparecer perto da festa e do fim de semana. Decidir antes, com calma, se vai usar e com quem, ajuda mais do que decidir lá dentro."
  - Novo: "A vontade costuma vir perto da festa ou do fim de semana. Decida antes de sair de casa se vai usar e com quem: lá dentro é mais difícil."
  - Motivo: "Ajuda mais do que decidir lá dentro"; frase mais curta.

- `content/prumo/modulos/modulo-03.md:130`
  - Atual: "## Para quem usa psicodélicos"
  - Novo: "## Se você usa psicodélicos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:132`
  - Atual: "Vontade forte do dia a dia é rara com psicodélicos. Às vezes o que aparece é vontade de fugir de alguma coisa, e o plano serve igual: espere, fale com alguém, repare do que você quer fugir."
  - Novo: "É raro sentir vontade forte de psicodélico no dia a dia. Se der vontade de fugir de alguma coisa, o plano também serve: espere 15 minutos e fale com alguém."
  - Motivo: "Repare do que você quer fugir" já está no módulo 2.

- `content/prumo/modulos/modulo-03.md:136`
  - Atual: "## Para quem usa cetamina ou outros dissociativos"
  - Novo: "## Se você usa cetamina ou outros dissociativos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:138`
  - Atual: "A vontade pode vir como vontade de desligar. Repare no que você quer desligar: cansaço, tristeza, barulho na cabeça. Um banho ou uma caminhada desligam de outro jeito."
  - Novo: "A vontade pode vir quando você quer desligar do cansaço, da tristeza ou da cabeça cheia. Antes, tente um banho ou uma caminhada."
  - Motivo: "Desligam de outro jeito"; repetia "desligar" três vezes.

- `content/prumo/modulos/modulo-03.md:142`
  - Atual: "## Para quem usa loló, lança-perfume, cola ou solventes"
  - Novo: "## Se você usa loló, lança-perfume, cola ou solventes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:144` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se a vontade vier perto de onde o uso acontece, sair do lugar é o primeiro passo. Se usar, nunca com saco ou pano no rosto, nem sem alguém por perto."
  - Novo: "Se a vontade vier perto de onde você costuma usar, saia do lugar primeiro. Se for usar, nunca cubra o rosto com saco ou pano, e tenha alguém por perto."
  - Motivo: Mesma frase de segurança dos módulos 1 e 2.

- `content/prumo/modulos/modulo-03.md:148`
  - Atual: "## Para quem usa K2, K9, spice ou substâncias novas"
  - Novo: "## Se você usa K2, K9, spice ou drogas novas"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:150` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se o uso é frequente, a falta pode vir com tremor, coração disparado ou ideias estranhas. Nesse caso, procure o CAPS AD ou a UBS, e ligue 192 se for forte."
  - Novo: "Quem usa com frequência pode sentir tremor, coração disparado ou ideias estranhas quando fica sem. Se acontecer, procure o CAPS AD ou a UBS. Com convulsão, desmaio, dor no peito ou confusão forte, ligue 192."
  - Motivo: "Ligue 192 se for forte" deixa a pessoa decidir o que é forte. Os sinais são os que o diário já lista (diario.ts, passouMal).

- `content/prumo/modulos/modulo-03.md:154`
  - Atual: "## Para quem usa maconha"
  - Novo: "## Se você usa maconha"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:156`
  - Atual: "Nos primeiros dias com menos ou sem, a vontade vem junto com irritação e sono ruim. Os piores dias costumam ser os primeiros, e em cerca de uma semana melhora."
  - Novo: "Nos primeiros dias sem, ou com menos, a vontade costuma vir com irritação e sono ruim. Em cerca de uma semana, costuma melhorar."
  - Motivo: Dizia "melhora" como certeza.

- `content/prumo/modulos/modulo-03.md:160`
  - Atual: "## Para quem fuma ou usa cigarro eletrônico"
  - Novo: "## Se você fuma ou usa cigarro eletrônico"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:162`
  - Atual: "A vontade é mais forte nos primeiros dias e semanas e vai ficando mais espaçada. Manter a boca ocupada ajuda: chiclete sem açúcar, uma fruta, água gelada, e respirar devagar."
  - Novo: "A vontade é mais forte nos primeiros dias e semanas, e depois vem cada vez menos. Nessa hora, ocupe a boca: chiclete sem açúcar, uma fruta, água gelada. Respirar devagar também ajuda."
  - Motivo: "Vai ficando mais espaçada".

- `content/prumo/modulos/modulo-03.md:166`
  - Atual: "## Para quem aposta"
  - Novo: "## Se você aposta"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-03.md:168`
  - Atual: "Notificação, propaganda e jogo ao vivo deixam a aposta a um toque de distância. Desligue as notificações e tire os apps da tela inicial antes da vontade chegar."
  - Novo: "Com notificação, propaganda e jogo ao vivo, a aposta fica a um toque. Antes de a vontade vir, desligue as notificações e apague os aplicativos de aposta."
  - Motivo: O módulo 2 diz para tirar o app; aqui dizia só tirar da tela inicial.

- `content/prumo/modulos/modulo-03.md:170` **[grave]**
  - Atual: "Quando ela vier, largue o celular por 15 minutos: troque de cômodo, ligue para alguém."
  - Novo: "Quando ela vier, deixe o celular em outro cômodo por 15 minutos. Converse com alguém da casa ou saia para andar."
  - Motivo: Contradição: "largue o celular: ligue para alguém".

- `content/prumo/modulos/modulo-03.md:174`
  - Atual: "## Quando a substância não está na lista"
  - Novo: "## Se a substância não está na lista"
  - Motivo: Mesmo padrão.

- `content/prumo/modulos/modulo-03.md:176` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "A vontade segue a mesma regra: sobe, chega no pico e passa. Se o corpo reagir de um jeito estranho quando você fica sem, procure o CAPS AD ou a UBS, e ligue 192 se for forte."
  - Novo: "Com qualquer substância, a vontade sobe e depois passa. Se o corpo reagir quando você fica sem, procure o CAPS AD ou a UBS. Com convulsão, desmaio, dor no peito ou confusão forte, ligue 192."
  - Motivo: "De um jeito estranho" e "se for forte" não ajudam a decidir.

- `content/prumo/modulos/modulo-03.md:180` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "## Se a onda vencer depois de dias sem usar"
  - Novo: "## Se você usar depois de dias sem"
  - Motivo: "Se a onda vencer" esconde um aviso de overdose atrás de uma metáfora.

- `content/prumo/modulos/modulo-03.md:182` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Depois de dias sem usar, o corpo perde a tolerância rápido, e a quantidade de antes pode ser demais. Use bem menos, nunca sem alguém por perto e sem misturar com álcool ou remédios que dão sono. Sonolência forte ou respiração lenta: ligue 192."
  - Novo: "Depois de dias sem usar, o corpo se desacostuma rápido, e a quantidade de antes pode ser demais. Se for usar, use bem menos, com alguém por perto, e não misture com álcool nem com remédios que dão sono. Muito sono ou respiração lenta: ligue 192."
  - Motivo: Mesmo texto dos módulos 1 e 4.

- `content/prumo/modulos/modulo-03.md:185-187` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    ## Se a vontade vier com vontade de se machucar

    Ligue 188 para conversar com o CVV, de graça e a qualquer hora. Se sentir que pode se machucar, ligue 192 e chame alguém de confiança para ficar com você.
    ```

  - Novo:

    ```text
    ## Se você pensar em se machucar

    Ligue 188 (CVV) para conversar: é de graça e atende a qualquer hora. Se achar que pode se machucar agora, ligue 192 e chame alguém de confiança para ficar com você.

    @botao [Ver contatos de ajuda](/prumo/ajuda-agora)
    ```

  - Motivo: "Vontade" em dois sentidos na mesma frase, e a tela mais séria do módulo não tinha nenhum botão.

- `content/prumo/modulos/modulo-03.md:189`
  - Atual: "## Exercício da semana"
  - Novo: "## Exercícios da semana"
  - Motivo: São dois.

- `content/prumo/modulos/modulo-03.md:192-194` **[grave]**
  - Atual:

    ```text
    **Meu plano para a vontade**

    Marque as opções que fazem sentido e salve. O plano abre com um toque no painel, a qualquer hora.
    ```

  - Novo:

    ```text
    **Completar o seu plano para a vontade**

    Na semana 1 você conferiu o plano. Agora escolha as coisas que mais funcionam para você, até 2 pessoas para chamar e o seu motivo.

    Para abrir na hora, vá à tela inicial do programa e toque em "Vontade", na barra de baixo. Depois da primeira vez, ele abre até sem internet.
    ```

  - Motivo: É o mesmo exercício da semana 1, sem dizer o que muda; prometia abrir "no painel".

- `content/prumo/modulos/modulo-03.md:198-200` **[grave]**
  - Atual:

    ```text
    **Testar a espera de 15 minutos**

    Na próxima vontade, abra o plano, espere 15 minutos e responda se passou. Marque aqui quando tiver testado uma vez.
    ```

  - Novo:

    ```text
    **Testar os 15 minutos**

    Na próxima vez que a vontade vier, abra o plano e toque em "Esperar 15 minutos". Depois, responda como foi.

    Quando tiver testado uma vez, volte aqui e toque em "Marcar como feito".
    ```

  - Motivo: Usa os nomes que estão na tela do plano (plano-vontade.ts); antes a pessoa precisava adivinhar o que tocar.

- `content/prumo/modulos/modulo-03.md:203-208`
  - Atual:

    ```text
    ## Onde buscar ajuda

    - **CAPS AD** e **UBS:** atendimento do SUS, sem custo, também para quando a vontade aperta muito.
    - **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos, para ter com quem falar nos dias difíceis.
    - **Psicólogo:** os [psicólogos parceiros](#profissionais:psicologo) da Margem trabalham com estratégias para a vontade.
    - **CVV 188** para conversar a qualquer hora, e **SAMU 192** em emergência.
    ```

  - Novo:

    ```text
    ## Onde pedir ajuda

    De graça, pelo SUS, tem a UBS, que é o posto de saúde do bairro, e o CAPS AD, que cuida de quem usa álcool e outras drogas. Também tem grupos gratuitos: Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos. Os [psicólogos parceiros](#profissionais:psicologo) da Margem atendem pela internet, com valor social.

    Para conversar a qualquer hora, ligue 188 (CVV). Em emergência, ligue 192 (SAMU).

    @botao [Ver contatos de ajuda](/prumo/ajuda-agora)
    ```

  - Motivo: Quase a mesma lista repetida nos quatro módulos, sem botão.

Mantidos nesta semana:

- linha 51: ## O que ajuda na hora
- linha 67: ## Quando a vontade vem num dia bom

## 5. Semana 4: `content/prumo/modulos/modulo-04.md`

- `content/prumo/modulos/modulo-04.md:4` **[grave]**
  - Atual: "descricao: Combinar um teste do seu tamanho, uma semana por vez: dias sem usar, um limite por vez ou, para apostas, um bloqueio. E saber o que fazer se o combinado quebrar."
  - Novo: "descricao: Escolha entre ficar dias sem usar e ter um máximo por dia."
  - Motivo: É a queixa do dono: "um limite por vez" não diz limite de quê. E "teste do seu tamanho", "se o combinado quebrar".

- `content/prumo/modulos/modulo-04.md:5`
  - Atual: "regua: Os primeiros dias de um combinado costumam ser os mais barulhentos: a vontade aparece mais, e a cabeça negocia. Isso não quer dizer que o combinado está errado. Use o plano para a vontade e conte os dias que deram certo, não os que faltam."
  - Novo: "regua: Os primeiros dias costumam ser os mais difíceis: a vontade aparece mais, e você pode pensar em desistir. Quando isso acontecer, abra o seu plano para a vontade. Se um dia não der certo, os outros continuam valendo."
  - Motivo: "Os mais barulhentos", "a cabeça negocia" e "não os que faltam" são figuras.

- `content/prumo/modulos/modulo-04.md:61` **[grave]**
  - Atual: "## Um teste, não uma promessa"
  - Novo: "## O que é o combinado?"
  - Motivo: "Um teste, não uma promessa" (não é X, é Y), e ninguém explicava a palavra que dá nome ao exercício.

- `content/prumo/modulos/modulo-04.md:63` **[grave]**
  - Atual: "Muita gente trava diante da ideia de parar para sempre. Por isso, a proposta aqui é outra: um tempo combinado com você, do seu tamanho."
  - Novo: "É o que você vai tentar nesta semana. Ninguém está pedindo para parar para sempre: no fim da semana, você vê como foi e escolhe de novo."
  - Motivo: "Um tempo combinado com você, do seu tamanho" não diz o que é.

- `content/prumo/modulos/modulo-04.md:65`
  - Atual: "É um teste para ver como você fica, o que melhora, o que pesa e o quanto o uso ocupa. No fim, você decide o que fazer com o que aprendeu."
  - Novo: "A meta é o que você quer no programa todo. O combinado é o passo desta semana. Durante os dias, repare no que muda no sono, no humor, no dinheiro e na vontade."
  - Motivo: Diz uma vez a diferença entre meta e combinado; "o que pesa e o quanto o uso ocupa" era vago.

- `content/prumo/modulos/modulo-04.md:67-73` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    ## Três jeitos de combinar

    - **Dias sem usar:** em quais dias desta semana. Dá para renovar semana a semana, por um mês ou mais, se fizer sentido.
    - **Limite por vez:** quanto, quando e onde. Alguns programas sugerem começar cortando de um quinto a um terço do que você usa hoje.
    - **Bloquear o acesso:** para apostas, além do combinado, existe o bloqueio do governo, logo abaixo.

    Dá para refazer o combinado toda semana, para mais ou para menos. Pedir menos não é voltar atrás.
    ```

  - Novo:

    ```text
    :::se familia=!calmante,remedio_indefinido,opioide
    ## Dois tipos de combinado

    - **Ficar dias sem usar:** você escolhe os dias. Exemplo: segunda, terça e quarta.
    - **Ter um máximo por dia:** nos dias em que usar, você para quando chegar nele. Exemplo: até 2 latas, ou até R$ 50 em apostas.

    Escolha um dos dois. Na semana que vem, você escolhe de novo.
    :::
    ```

  - Motivo: "Limite por vez" não se entende; o terceiro jeito só existe para apostas; e a tela oferecia dias sem usar a quem usa calmante ou opioide, para quem o exercício só oferece o médico.

- `content/prumo/modulos/modulo-04.md:75-80` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    ## Para o combinado ter chão

    - Conte para uma pessoa de confiança o que você combinou.
    - Arrume o ambiente antes: o que tirar de casa, que contato silenciar, onde deixar o cartão.
    - Olhe a semana e marque os dias mais difíceis. Para eles, deixe o plano para a vontade a um toque.
    - Combine algo bom para os dias que derem certo: uma comida, um passeio, um tempo seu.
    ```

  - Novo:

    ```text
    ## O que ajuda a cumprir

    Escolha uma destas coisas para começar:

    - Conte o combinado para uma pessoa de confiança.
    - Silencie o grupo que chama para usar e saia com pouco dinheiro.
    - Veja quais dias vão ser mais difíceis e decida antes o que fazer neles.
    - Marque uma coisa boa para um dia que der certo, como um passeio ou uma comida de que você gosta.
    ```

  - Motivo: "Para o combinado ter chão" não se entende. Eram quatro tarefas de uma vez. Sai "o que tirar de casa": quem usa calmante ou bebe todo dia não deve ficar sem de repente.

- `content/prumo/modulos/modulo-04.md:83`
  - Atual: "Um combinado curto também é um jeito de entender. Em poucos dias, você vê o espaço que o uso ocupa na rotina."
  - Novo: "Mesmo sem decidir nada, uma semana de combinado mostra em que horas a vontade vem e o que muda no seu dia."
  - Motivo: "O espaço que o uso ocupa na rotina".

- `content/prumo/modulos/modulo-04.md:86-88` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    :::se meta=menos_risco
    O seu combinado pode ser de cuidado: não misturar, não usar sem alguém por perto, ter um limite em dias de risco.
    :::
    ```

  - Novo:

    ```text
    :::se meta=menos_risco familia=!calmante,remedio_indefinido,opioide
    O seu combinado pode ser um máximo menor nos dias em que você costuma usar mais. Junto com ele, não misture e tenha alguém por perto.
    :::
    ```

  - Motivo: Sugeria um "combinado de cuidado" que a ferramenta não tem (PERGUNTA 4), e aparecia até para quem só pode combinar com médico.

- `content/prumo/modulos/modulo-04.md:90-92` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    :::se meta=diminuir
    O limite por vez costuma combinar com a sua meta. Comece por um dia da semana em que o uso cresce.
    :::
    ```

  - Novo:

    ```text
    :::se meta=diminuir familia=!calmante,remedio_indefinido,opioide
    "Ter um máximo por dia" combina com a sua meta. Comece pelo dia da semana em que você mais usa.
    :::
    ```

  - Motivo: "Limite por vez", "em que o uso cresce"; e aparecia para quem só pode combinar com médico.

- `content/prumo/modulos/modulo-04.md:94-96` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    :::se meta=parar
    Os dias sem usar costumam combinar com a sua meta. Comece com um tempo que você consegue cumprir, e aumente depois.
    :::
    ```

  - Novo:

    ```text
    :::se meta=parar alerta=!abstinencia familia=!calmante,remedio_indefinido,opioide
    "Ficar dias sem usar" combina com a sua meta. Comece com poucos dias, que você acha que consegue, e aumente depois.
    :::
    ```

  - Motivo: Segurança: dizia "dias sem usar combinam com a sua meta" também a quem tem alerta de abstinência, logo antes da tela que manda não fazer isso.

- `content/prumo/modulos/modulo-04.md:99` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "## Antes de escolher dias sem usar"
  - Novo: "## Fale com um médico antes de ficar dias sem"
  - Motivo: "Antes de escolher dias sem usar" não diz que é um aviso nem o que fazer.

- `content/prumo/modulos/modulo-04.md:101` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Você contou que usa todos os dias ou que o corpo reage quando fica sem. Com álcool, calmantes, remédios e algumas outras substâncias, ficar dias sem de uma vez pode trazer convulsão e confusão, às vezes só no segundo ou terceiro dia."
  - Novo: "Você contou que usa todos os dias, ou que o corpo reage quando fica sem. Com álcool, calmantes, remédios e algumas outras substâncias, parar de uma vez pode causar convulsão e confusão, às vezes só no segundo ou terceiro dia."
  - Motivo: "Ficar dias sem de uma vez" tropeça. Mesma frase do módulo 1.

- `content/prumo/modulos/modulo-04.md:103` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Para você, o caminho mais seguro é diminuir aos poucos, com um [médico](#profissionais:psiquiatra) junto. Um [psiquiatra parceiro](#profissionais:psiquiatra), a UBS ou o CAPS AD podem ajudar a montar."
  - Novo: "O mais seguro para você é diminuir aos poucos, com um [médico](#profissionais:psiquiatra). Um [psiquiatra parceiro](#profissionais:psiquiatra), a UBS ou o CAPS AD podem ajudar a montar esse plano."
  - Motivo: "Ajudar a montar" não dizia o quê.

- `content/prumo/modulos/modulo-04.md:109`
  - Atual: "## Para quem bebe"
  - Novo: "## Se você bebe"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:111` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se você não bebe todo dia e o corpo não reage quando fica sem, testar um tempo sem beber é seguro. Se no meio do caminho aparecer tremor, suor forte ou confusão, procure atendimento: o mais grave pode vir no segundo ou terceiro dia."
  - Novo: "Se você não bebe todo dia e o corpo não reage quando fica sem, dá para tentar uns dias sem beber. Se aparecer tremor, suor forte ou confusão, procure atendimento: o mais grave pode vir no segundo ou terceiro dia."
  - Motivo: "É seguro" é promessa de saúde. PERGUNTA 8 para a revisão clínica.

- `content/prumo/modulos/modulo-04.md:115`
  - Atual: "## Para quem usa calmantes ou remédios para dormir"
  - Novo: "## Se você usa calmante ou remédio para dormir"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:117` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Aqui o combinado não é de dias sem usar. É seguir uma redução aos poucos, montada com o médico que receita ou numa UBS."
  - Novo: "O seu combinado é diminuir aos poucos, com o médico que receita ou numa UBS. Não fique dias sem tomar por conta própria."
  - Motivo: "Aqui o combinado não é... É seguir uma redução".

- `content/prumo/modulos/modulo-04.md:119` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se ainda não tem esse plano, o seu combinado desta semana pode ser marcar a consulta. E não misture com álcool ou outros remédios que dão sono. Isso vale também para GHB, barbitúricos, pregabalina e gabapentina."
  - Novo: "Se você ainda não tem médico, o combinado desta semana é marcar a consulta. Até lá, não misture com álcool nem com outros remédios que dão sono. Vale também para GHB, barbitúricos, pregabalina e gabapentina."
  - Motivo: "Se ainda não tem esse plano" aponta para trás.

- `content/prumo/modulos/modulo-04.md:123`
  - Atual: "## Quando não dá para saber qual é o remédio"
  - Novo: "## Se você não sabe qual é o remédio"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:129`
  - Atual: "## Para quem usa opioides"
  - Novo: "## Se você usa opioides"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:131` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Ficar dias sem por conta própria não é o caminho recomendado: o risco maior vem na volta, quando a quantidade de antes pode parar a respiração. O seu combinado desta semana pode ser conversar com um médico do CAPS AD ou da UBS sobre tratamento com remédio."
  - Novo: "Não fique dias sem usar por conta própria: na volta, a quantidade de antes pode parar a respiração. O combinado desta semana é conversar com um médico do CAPS AD ou da UBS sobre o tratamento com remédio."
  - Motivo: "Ficar dias sem" sem complemento; "não é o caminho recomendado" é tom de bula.

- `content/prumo/modulos/modulo-04.md:133` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Até lá, não misture com álcool, calmantes ou outros remédios que dão sono."
  - Novo: "Até lá, não misture com álcool, calmantes nem outros remédios que dão sono."
  - Motivo: Mesma forma dos outros avisos.

- `content/prumo/modulos/modulo-04.md:137`
  - Atual: "## Para quem usa cocaína, crack ou outros estimulantes"
  - Novo: "## Se você usa cocaína, crack ou outros estimulantes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:139`
  - Atual: "Dá para testar um tempo sem usar. Nas primeiras semanas, o sono e a fome mudam, e o humor pode cair muito."
  - Novo: "Dá para tentar ficar uns dias sem usar. Nas primeiras semanas, o sono e a fome mudam, e o humor pode cair muito."
  - Motivo: "Testar um tempo sem usar" troca pelo nome do combinado.

- `content/prumo/modulos/modulo-04.md:141` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se vier uma tristeza pesada ou pensamento de se machucar, ligue 188 ou procure o CAPS AD. Dor no peito é caso de 192."
  - Novo: "Se vier uma tristeza muito forte ou o pensamento de se machucar, ligue 188 ou procure o CAPS AD. Dor no peito: ligue 192."
  - Motivo: "É caso de 192"; ordem direta.

- `content/prumo/modulos/modulo-04.md:145`
  - Atual: "## Para quem usa MDMA, ecstasy ou bala"
  - Novo: "## Se você usa MDMA, ecstasy ou bala"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:147` **[grave]**
  - Atual: "O combinado aqui costuma ser de intervalo: quantas festas sem usar, ou quanto tempo entre uma vez e outra. Se for usar, água aos poucos, pausas para esfriar o corpo e sem misturar."
  - Novo: "Se você costuma usar em festa, o combinado pode ser ir à próxima sem usar. Se for usar, beba água aos poucos, faça pausas para esfriar o corpo e não misture."
  - Motivo: "Combinado de intervalo" não existe na ferramenta, que só tem os dias desta semana.

- `content/prumo/modulos/modulo-04.md:151`
  - Atual: "## Para quem usa psicodélicos"
  - Novo: "## Se você usa psicodélicos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:153` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Não há abstinência física, então o combinado pode ser de intervalo e de contexto: quando, com quem, em que momento da vida. A tolerância vem rápido, e repetir em pouco tempo não traz o mesmo efeito."
  - Novo: "O corpo não costuma passar mal quando fica sem psicodélico. Se você usa para fugir de alguma coisa, escolha os dias em que essa vontade costuma vir."
  - Motivo: "De intervalo e de contexto" não existe na ferramenta; a frase da tolerância podia soar como dica de efeito (PERGUNTA 8).

- `content/prumo/modulos/modulo-04.md:157`
  - Atual: "## Para quem usa cetamina ou outros dissociativos"
  - Novo: "## Se você usa cetamina ou outros dissociativos"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:159`
  - Atual: "Dá para testar um tempo sem usar. Com cetamina, algumas pessoas sentem ansiedade, suor e coração acelerado nos primeiros dias."
  - Novo: "Dá para tentar ficar uns dias sem usar. Com cetamina, algumas pessoas sentem ansiedade, suor e coração acelerado nos primeiros dias."
  - Motivo: Nome do combinado.

- `content/prumo/modulos/modulo-04.md:161`
  - Atual: "Se a bexiga ou as pernas estão dando sinal, parar costuma ajudar a bexiga a melhorar. Vale ir à UBS também."
  - Novo: "Se dói para urinar ou as pernas estão fracas, vá à UBS. Parar costuma ajudar a bexiga a melhorar."
  - Motivo: "Se a bexiga ou as pernas estão dando sinal".

- `content/prumo/modulos/modulo-04.md:165`
  - Atual: "## Para quem usa loló, lança-perfume, cola ou solventes"
  - Novo: "## Se você usa loló, lança-perfume, cola ou solventes"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:167`
  - Atual: "Dá para testar um tempo sem usar, e a vontade pode voltar com força: isso é comum, não é fracasso. Combine também de que lugares você vai ficar longe nesse tempo."
  - Novo: "Dá para tentar ficar uns dias sem usar. A vontade pode voltar forte, e isso é comum. Escolha também de que lugares você vai ficar longe nesses dias."
  - Motivo: "Isso é comum, não é fracasso" (não é X, é Y).

- `content/prumo/modulos/modulo-04.md:171`
  - Atual: "## Para quem usa K2, K9, spice ou substâncias novas"
  - Novo: "## Se você usa K2, K9, spice ou drogas novas"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:173` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se o corpo não reage quando você fica sem, dá para testar um tempo sem usar. Se aparecer coração disparado, ideias estranhas ou tremor, procure o CAPS AD ou ligue 192."
  - Novo: "Se o corpo não reage quando você fica sem, dá para tentar uns dias sem usar. Se aparecer coração disparado, ideias estranhas ou tremor, procure o CAPS AD ou ligue 192."
  - Motivo: Nome do combinado.

- `content/prumo/modulos/modulo-04.md:177`
  - Atual: "## Para quem usa maconha"
  - Novo: "## Se você usa maconha"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:179`
  - Atual: "Dá para testar um tempo sem usar. Os primeiros 3 dias costumam ser os piores, com sono ruim, irritação e pouco apetite, e em cerca de uma semana melhora."
  - Novo: "Dá para tentar ficar uns dias sem usar. Os 3 primeiros costumam ser os piores, com sono ruim, irritação e pouca fome. Em cerca de uma semana, costuma melhorar."
  - Motivo: Dizia "melhora" como certeza.

- `content/prumo/modulos/modulo-04.md:181` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se você fuma e toma remédio psiquiátrico, avise o médico antes: a dose pode precisar de ajuste."
  - Novo: "Se você fuma e toma remédio psiquiátrico, avise o médico antes: pode ser preciso ajustar a dose."
  - Motivo: Mesma frase do módulo 1.

- `content/prumo/modulos/modulo-04.md:185`
  - Atual: "## Para quem fuma ou usa cigarro eletrônico"
  - Novo: "## Se você fuma ou usa cigarro eletrônico"
  - Motivo: Segunda pessoa.

- `content/prumo/modulos/modulo-04.md:187`
  - Atual: "Dá para combinar uma data para parar, de preferência com o grupo e os remédios do SUS, na UBS. A primeira semana costuma ser a mais difícil, e a irritação vai diminuindo ao longo do mês."
  - Novo: "Na UBS, o grupo do SUS ajuda você a parar, com remédio de graça quando for o caso. A primeira semana costuma ser a mais difícil, e a irritação vai diminuindo ao longo do mês."
  - Motivo: Sugeria combinar "uma data para parar", e a ferramenta não tem data.

- `content/prumo/modulos/modulo-04.md:189` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Se você toma remédio psiquiátrico, avise o médico antes: a dose pode precisar de ajuste."
  - Novo: "Se você toma remédio psiquiátrico, avise o médico antes: pode ser preciso ajustar a dose."
  - Motivo: Mesma frase.

- `content/prumo/modulos/modulo-04.md:193`
  - Atual: "## Para quem aposta: bloquear o acesso"
  - Novo: "## Se você aposta: bloquear os sites"
  - Motivo: Segunda pessoa; "bloquear o acesso" não diz a quê.

- `content/prumo/modulos/modulo-04.md:195`
  - Atual: "Em gov.br/autoexclusaoapostas, com conta gov.br prata ou ouro, você bloqueia o seu CPF em todas as bets autorizadas de uma vez. O bloqueio vale de 1 a 12 meses ou sem prazo, e também corta a propaganda dirigida a você."
  - Novo: "No site do governo, você bloqueia o seu CPF em todas as bets autorizadas de uma vez. Precisa de conta gov.br prata ou ouro. O bloqueio também corta a propaganda que elas mandam para você."
  - Motivo: Endereço escrito no meio da frase, com o botão logo abaixo; prazo misturado.

- `content/prumo/modulos/modulo-04.md:197` **[grave]**
  - Atual: "Bloqueios de menos de 3 meses não reduziram o gasto nos estudos. Um prazo de 1 a 12 meses não pode ser desfeito antes do fim, e o "sem prazo" pode ser desfeito só no primeiro mês."
  - Novo:

    ```text
    Você escolhe o prazo: de 1 a 12 meses, ou sem prazo. De 1 a 12 meses, não dá para desfazer antes do fim. Sem prazo, dá para desfazer só no primeiro mês.

    Nos estudos, bloqueios de menos de 3 meses não diminuíram o gasto.
    ```

  - Motivo: Três regras embaralhadas; a pessoa precisa entender antes, porque não dá para voltar atrás.

- `content/prumo/modulos/modulo-04.md:199`
  - Atual: "O bloqueio vale para as bets autorizadas. Se loteria ou jogo do bicho fazem parte do seu caso, o combinado pode ser deixar o dinheiro com alguém de confiança por um tempo."
  - Novo: "O bloqueio não vale para loteria e jogo do bicho. Se for o seu caso, dá para deixar o dinheiro com alguém de confiança por um tempo."
  - Motivo: "O combinado pode ser deixar o dinheiro": a ferramenta não tem esse tipo.

- `content/prumo/modulos/modulo-04.md:205`
  - Atual: "## Quando a substância não está na lista"
  - Novo: "## Se a substância não está na lista"
  - Motivo: Mesmo padrão.

- `content/prumo/modulos/modulo-04.md:207` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Como a gente não sabe o que é, o combinado mais seguro começa por uma conversa no CAPS AD ou na UBS, antes de ficar dias sem. Até lá, não misture com álcool ou remédios que dão sono."
  - Novo: "Como não dá para saber o que é, converse no CAPS AD ou na UBS antes de ficar dias sem usar. Até lá, não misture com álcool nem com remédios que dão sono."
  - Motivo: "O combinado mais seguro começa por uma conversa".

- `content/prumo/modulos/modulo-04.md:210` **[grave]**
  - Atual: "## Se o combinado quebrar"
  - Novo: "## Se você não cumprir o combinado"
  - Motivo: "Se o combinado quebrar": combinado não quebra.

- `content/prumo/modulos/modulo-04.md:212`
  - Atual: "Escorregar durante um combinado é comum, e não desfaz os dias que deram certo. O pensamento "já estraguei tudo" é o que mais faz um dia virar semanas."
  - Novo: "Acontece, e não apaga os dias que deram certo. O perigo é pensar "já estraguei tudo" e continuar usando por dias."
  - Motivo: Mesma explicação do módulo 1, mais curta.

- `content/prumo/modulos/modulo-04.md:214`
  - Atual: "Pare onde está, saia do lugar, fale com alguém e, no dia seguinte, veja o que veio antes. Depois, refaça o combinado, se quiser menor."
  - Novo: "Pare, vá para outro lugar e fale com alguém. No dia seguinte, veja o que aconteceu antes. Depois, mantenha o combinado ou deixe mais leve."
  - Motivo: "Pare onde está, saia do lugar" se contradiz. "Manter" e "deixar mais leve" são as opções da tela (escorregar.ts:104).

- `content/prumo/modulos/modulo-04.md:216`
  - Atual: "@botao [Se eu escorregar](/prumo/programa/escorregar)"
  - Novo: "@botao [Ver ajuda se escorregar](/prumo/programa/escorregar)"
  - Motivo: Mesmo motivo do módulo 1.

- `content/prumo/modulos/modulo-04.md:219` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "## Quando o combinado terminar"
  - Novo: "## Se você voltar a usar depois de dias sem"
  - Motivo: "Quando o combinado terminar" esconde o aviso de overdose.

- `content/prumo/modulos/modulo-04.md:221` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Depois de dias sem usar, o corpo perde a tolerância rápido, e a quantidade de antes pode ser demais. Se voltar a usar, use bem menos, nunca sem alguém por perto e sem misturar com álcool ou remédios que dão sono."
  - Novo: "Depois de dias sem usar, o corpo se desacostuma rápido, e a quantidade de antes pode ser demais. Se for usar, use bem menos, com alguém por perto, e não misture com álcool nem com remédios que dão sono."
  - Motivo: Mesmo texto dos módulos 1 e 3.

- `content/prumo/modulos/modulo-04.md:223` **[nível 1: passa por você e pela revisão clínica]**
  - Atual: "Sonolência forte, respiração lenta ou lábios roxos: ligue 192."
  - Novo: "Muito sono, respiração lenta ou lábios roxos: ligue 192."
  - Motivo: Palavra comum.

- `content/prumo/modulos/modulo-04.md:226-228` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    :::se familia=apostas
    Se uma perda grande trouxer o pensamento de que não tem saída, ligue 188, de graça e a qualquer hora.
    :::
    ```

  - Novo:

    ```text
    :::se familia=apostas
    ## Se você perder muito dinheiro

    Não tente recuperar o dinheiro apostando. Se pensar que não tem saída, ligue 188: é de graça e atende a qualquer hora.
    :::
    ```

  - Motivo: Erro de tela: sem título, este bloco virava uma tela chamada "O que você vai tentar nesta semana?" só com o aviso do 188.

- `content/prumo/modulos/modulo-04.md:230-232`
  - Atual:

    ```text
    ## Um dia de cada vez

    Muitas tradições falam em viver um dia de cada vez. Aqui é igual: cuide do dia de hoje, e o de amanhã fica para amanhã.
    ```

  - Novo: (tirar)
  - Motivo: Tirar. Lema ("um dia de cada vez") que contradiz o exercício, que é planejar a semana. PERGUNTA 9.

- `content/prumo/modulos/modulo-04.md:237-239` **[grave]** **[nível 1: passa por você e pela revisão clínica]**
  - Atual:

    ```text
    **O seu combinado**

    Escolha o tipo e os dias desta semana. Nos dias combinados, marque no painel quando cumprir: dia sem marca fica em branco, nunca como erro.
    ```

  - Novo:

    ```text
    **O seu combinado desta semana**

    :::se familia=!calmante,remedio_indefinido,opioide
    Escolha entre ficar dias sem usar e ter um máximo por dia, marque os dias da semana e salve. Exemplo: até 2 latas, na sexta e no sábado.
    :::

    :::se familia=calmante,remedio_indefinido,opioide
    O seu combinado é diminuir com um médico. Veja onde marcar a consulta e salve.
    :::

    Ele fica em Ferramentas, em "Meu combinado", e dá para mudar quando precisar.
    ```

  - Motivo: Erro: mandava marcar os dias "no painel", e o painel não mostra mais o combinado. "Escolha o tipo" não dizia tipo de quê, e não servia para quem só tem o médico.

- `content/prumo/modulos/modulo-04.md:243-245` **[grave]**
  - Atual:

    ```text
    **Bloquear as apostas**

    Faça o bloqueio no site do governo, pelo botão acima, e marque aqui quando tiver feito.
    ```

  - Novo:

    ```text
    **Bloquear as apostas**

    Faça o bloqueio no site do governo, em gov.br/autoexclusaoapostas. Quando terminar, volte aqui e toque em "Marcar como feito".
    ```

  - Motivo: "Pelo botão acima": o botão está em outra tela, várias partes antes.

- `content/prumo/modulos/modulo-04.md:248-253`
  - Atual:

    ```text
    ## Onde buscar ajuda

    - **Psiquiatra ou médico da UBS:** para montar um combinado seguro quando o corpo reage sem o uso.
    - **CAPS AD:** serviço do SUS, sem custo. Em muitas cidades, dá para chegar sem agendar.
    - **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
    - **CVV 188** para conversar a qualquer hora, e **SAMU 192** em emergência.
    ```

  - Novo:

    ```text
    ## Onde pedir ajuda

    De graça, pelo SUS, tem a UBS, que é o posto de saúde do bairro, e o CAPS AD, que cuida de quem usa álcool e outras drogas. Também tem grupos gratuitos: Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos. Os [psiquiatras parceiros](#profissionais:psiquiatra) da Margem atendem pela internet, com valor social.

    Para conversar a qualquer hora, ligue 188 (CVV). Em emergência, ligue 192 (SAMU).

    @botao [Ver contatos de ajuda](/prumo/ajuda-agora)
    ```

  - Motivo: Quase a mesma lista repetida nos quatro módulos, sem botão.

Mantidos nesta semana:

- linha 3: titulo: "O que você vai tentar nesta semana?"
- linha 125: O combinado desta semana é levar a caixa ou a receita a uma UBS. Até lá, não pare de uma vez e não misture com álcool ou outros remédios que dão sono.
- linha 201: @botao [Bloquear apostas](https://www.gov.br/autoexclusaoapostas)
- linha 234: ## Exercício da semana

### LEIA-ME.md (só a equipe vê)

- `content/prumo/modulos/LEIA-ME.md:1`
  - Atual: um parágrafo só, com "item 7" e "P3-T05" sem dizer de qual documento.
  - Novo: separar em lista (condições, ações, links permitidos, cenários) e acrescentar as regras que o teste cobra e o arquivo não conta:

    ```text
    Regras de texto conferidas por scripts/prumo-modulos.test.mjs:
    - No máximo 3 frases por parágrafo.
    - Sem travessão e sem as palavras da lista PROIBIDAS do teste.
    - Cada ## vira uma tela. Bloco :::se que começa com ## vira uma tela própria.
    - Bloco :::se sem ##, depois de um bloco com ##, vira uma tela com o título do módulo: evite.
    - Descrição com até 70 letras, para caber inteira na lista das semanas.
    - "Combinado" é o da semana. "Meta" é a do programa.
    ```

  - Motivo: quem escreve o próximo texto só descobre essas regras quando o teste quebra.

## 6. Problemas de desenho dos exercícios

1. **Exercício conta como feito sem fazer.** Tocar em "Continuar" na tela dos exercícios, ou concluir a leitura, já marca o passo 2 e abre "Exercício concluído com sucesso" (`ModuloPrumo.tsx:374-380` e `:426`). Proposta: marcar só quando os exercícios forem salvos. PERGUNTA 2.
2. **O combinado e o cuidado da área da vida não têm mais onde marcar os dias.** Os cartões do painel saíram da tela: a função `cartao()` em `PainelPrumo.tsx:262` existe e ninguém chama. Mesmo assim, `modulo-04.md:239`, `combinado.ts:117`, `CombinadoPrumo.tsx:65-67` e o aviso da meta pequena mandam marcar "no painel". Tirei a promessa dos meus textos; os outros são de outra parte da revisão. PERGUNTA 16.
3. **O diário fica preso atrás dos exercícios, e as perguntas da semana, atrás do diário.** O diário é para todo dia, mas aparece como um passo único. E dá para responder "como foi a semana" no primeiro dia. PERGUNTA 3.
4. **A semana 1 pede coisa demais.** Meta, 8 notas, um cuidado, diário, plano para a vontade e perguntas da semana, para quem acabou de chegar. Proposta: na semana 1, só meta, diário e plano; as notas da vida vão para a semana 2.
5. **"A sua última vez" só guarda uma vez.** Responder de novo apaga a anterior (`app/api/prumo/programa/mapa/route.ts:69-73`), e o texto pedia para repetir. Com uma vez só, o mapa não mostra repetição. Proposta: guardar várias, ou mudar só o texto, como fiz.
6. **O mapa não mostra o que o texto prometia.** Ele não tem dia da semana, horário, lugar nem companhia. Os textos novos deixaram de prometer isso.
7. **Semana 1 e semana 3 têm o mesmo exercício.** As duas abrem a mesma tela do plano para a vontade. Mudei o texto: conferir na 1, completar na 3. O botão é o mesmo nas duas.
8. **"Testar os 15 minutos" não pode ser feito na hora.** Depende de a próxima vontade vir, mas aparece como tarefa da semana. Dá para marcar sozinho quando a pessoa usar "Esperar 15 minutos" no plano.
9. **A ferramenta do combinado não atende todo mundo.** Quem escolheu "usar com menos risco" não acha um combinado de cuidado; quem usa em festa não consegue combinar "a próxima festa". Os textos antigos sugeriam os dois. PERGUNTA 4.
10. **Quem só pode diminuir com médico via dias sem usar.** A tela dos tipos aparecia para quem usa calmante, opioide ou remédio que não sabe qual é. No texto novo, ela some para esses casos. Se houver outra substância junto, também some. PERGUNTA 5.
11. **O aviso médico vem depois dos tipos de combinado.** Para quem tem alerta de abstinência, a leitura mostra os dois tipos e só depois a tela "Fale com um médico antes de ficar dias sem". Na ferramenta, a ordem já é a certa: aviso antes. Proposta: subir o bloco de `modulo-04.md:98-106` para antes da linha 67.
12. **As perguntas do módulo 1 não têm onde responder.** O texto novo leva uma delas para o campo "O seu motivo". As outras duas ficam só para pensar. PERGUNTA 6.
13. **Botão longe do assunto.** Todo link para `/prumo/programa/...` é levado para a última tela (`passos-modulo.ts`). "Ver ajuda se escorregar" aparece longe do texto sobre escorregar. O link de `/prumo/ajuda-agora` fica no lugar, por isso usei esse nas telas de segurança.
14. **Uma tela a mais por substância.** Quem marcou quatro substâncias passa por quatro telas seguidas de aviso em cada semana. Vale juntar numa tela só, com um subtítulo para cada.
15. **Poppers só aparece na semana 1.** Quem marcou só poppers não tem nenhum bloco nas semanas 2, 3 e 4. PERGUNTA 13.

## 7. Perguntas para o dono

1. **"Semana" ou "módulo"?** Hoje os dois nomes convivem. Usei só "semana", e "leitura" para o texto. E a primeira aba, "Hoje", continua com esse nome? Usei "Voltar ao início" nos botões que diziam "painel".
2. **Passar pela tela dos exercícios conta como feito?** Sugiro que não.
3. **O diário e as perguntas da semana devem depender da ordem dos passos?** Sugiro soltar o diário desde o primeiro dia e abrir as perguntas da semana só perto do fim dela.
4. **O combinado ganha um tipo para quem quer usar com menos risco** (ex.: não misturar nesta semana)? Hoje são dois, e o texto novo fala só dos dois.
5. **Quem usa calmante ou opioide junto com outra substância** deve poder combinar dias sem usar para a outra? Hoje, e no texto novo, só vê a opção do médico.
6. **As três perguntas do módulo 1 ganham um campo para salvar**, ou ficam só para pensar?
7. **O aviso de que programa só pelo celular ajuda pouco quem usa cocaína e crack** aparece depois da compra (`modulo-01.md:181`). Deve ir para a página de venda e o resultado?
8. **Para a revisão clínica confirmar:** (a) `modulo-04.md:111`, tentar dias sem beber para quem não bebe todo dia; o antigo dizia "é seguro", tirei; (b) `modulo-04.md:70`, a sugestão de diminuir "de um quinto a um terço" na primeira semana: tirei, volta?; (c) `modulo-04.md:153`, a frase da tolerância dos psicodélicos, que tirei; (d) `modulo-01.md:108`, o estudo sobre diminuir, que deixei só para álcool; (e) se o combinado de "máximo por dia" precisa dizer que o número escolhido não é uma quantidade segura; (f) `modulo-02.md:107`, a ideia de não ter bebida em casa: vale para quem bebe todo dia, que pode passar mal se ficar sem de repente?
9. **As passagens sobre fé e sentido** (`modulo-01.md:264`, `modulo-02.md:204`, `modulo-03.md:65`, `modulo-04.md:232`): mantive as duas primeiras de uso prático (módulos 1 e 3) e tirei as outras duas. Pode ser?
10. **"Escorregar" fica e "gatilho" sai?** Mantive o primeiro, explicado uma vez, e troquei o segundo por "o que vem antes" ou "situação".
11. **O título da semana 4 fica igual ao da ferramenta** ("O que você vai tentar nesta semana?")? Mantive, porque é seu e recente. A semana e o exercício ficam com o mesmo nome.
12. **"Onde pedir ajuda" repetido em toda semana:** deixei a lista completa na 1 e uma versão curta com botão nas outras. Nas semanas 5 a 8 também?
13. **Escrever poppers nas semanas 2 a 4?** Precisa de conteúdo clínico novo.
14. **O resumo para o psicólogo leva o nome e o telefone das pessoas de apoio** (`sessao.ts:56-83`). Deve levar?
15. **"Parar" e "dar um tempo" são a mesma meta?** Hoje são uma opção só, com os mesmos textos.
16. **Onde a pessoa marca os dias do combinado?** O lugar sumiu do painel. Volta para o painel ou vai para a tela "Meu combinado"?

## 8. Textos travados por teste

- `scripts/prumo-painel.test.mjs:186`: "O módulo 3 chega em 22 de dezembro." Precisa mudar junto com `painel.ts:338`.
- `scripts/prumo-painel.test.mjs:184-185`: "Que bom ter você aqui de novo..." e "Você terminou as 8 semanas...". Não proponho mudar.
- `scripts/prumo-avisos.test.mjs:50`: "A primeira leitura tem uns 7 minutos." Vale acertar junto com o tempo da tela da semana.
- `scripts/prumo-sessao-paga.test.mjs:22` e `:64`: a frase `depois` da sessão (`sessao.ts:46`) e as palavras que a tela não pode ter. O texto novo da linha 46 muda a frase conferida em `:64`.
- `scripts/prumo-modulos.test.mjs:28-29` e `:141-150`: palavras proibidas, links permitidos e 3 frases por parágrafo. Os textos novos passam. "Sozinho" é proibido: por isso os avisos dizem "com alguém por perto".
- `scripts/prumo-passos-modulo.test.mjs:107`: nenhuma tela pode se chamar "O que você pode fazer nesta semana".
- Nenhum teste compara frases dos módulos ou os rótulos de botão de `modulo.ts` ao pé da letra.

## 9. Nomes de conceitos

| Usar | Hoje aparece como | Significa |
|---|---|---|
| Semana | módulo, semana | Cada uma das 8 partes do programa |
| Leitura (partes) | módulo, passos, leitura | O texto da semana, dividido em telas |
| Início | painel, início, Hoje, programa | A primeira tela do programa |
| Meta | meta, objetivo, "o que você quer" | O que a pessoa quer do programa todo |
| Combinado | combinado, teste, limite por vez | O que ela vai tentar nesta semana |
| Ficar dias sem usar | dias sem usar, ficar dias sem, um tempo sem | Primeiro tipo de combinado |
| Ter um máximo por dia | um limite por vez, meu limite | Segundo tipo de combinado |
| Diminuir com um médico | conversar com um médico sobre como diminuir | Único tipo para quem usa calmante, opioide ou remédio desconhecido |
| Um cuidado | meta pequena, minha meta | O que ela escolhe para uma área da vida |
| O que vem antes / situação | gatilho, pista, sinal, o que puxa | O lugar, a hora ou o sentimento em que a vontade aparece |
| Plano para a vontade | plano para vontade, meu plano, Vontade | A lista do que fazer na hora |
| Um plano para uma situação | plano para um gatilho, meu plano | "Se acontecer isso, eu faço aquilo" |
| Escorregar | escorregada, o combinado quebrar, a onda vencer | Usar tendo decidido não usar, ou passar do máximo |
| Anotar meu dia | registrar o dia, diário, Como foi hoje | O registro diário |
| Contar como foi a semana | check-in | As perguntas do fim da semana |
| O que te faz bem | meus gostos, o que me faz bem, outros jeitos de ter o que o uso dá | As 2 coisas que ela gosta de fazer |
| Abrir (a semana abre) | chega, libera, liberado, disponível, em breve | A semana ficou acessível |
| O que o uso te dá / o que ele tira | resolve, ganha / cobra, pesa, custos | Os dois lados do uso |
| Se você bebe, Se você usa... | Para quem bebe (1 a 4), No caso do álcool (5 a 8) | Título das partes por substância |

Fora da minha parte, os mesmos nomes precisam mudar em: `lib/prumo/combinado.ts:99-117`, `lib/prumo/mapa.ts:133-137` e `:288-328` (gatilho, onda, "o que ele tem cobrado"), `app/prumo/programa/ferramentas/FerramentasPrumo.tsx:20-44`, `lib/prumo/lp.ts:8-11`, `lib/prumo/escorregar.ts:98` ("Voltar ao módulo"), `lib/prumo/escala.ts` (meta pequena) e `content/prumo/resultado-blocos.md:301` ("um limite por vez").

## 10. Arquivos lidos

- Inteiros: `content/prumo/modulos/LEIA-ME.md` e `modulo-01.md` a `modulo-04.md`; `app/prumo/programa/modulo/[n]/page.tsx` e `ModuloPrumo.tsx`; `semana/[n]/page.tsx`, `SemanaPrumo.tsx` e `passo/[p]/page.tsx`; `semanas/page.tsx` e `SemanasPrumo.tsx`; `sessao/page.tsx` e `SessaoPrumo.tsx`; `programa/layout.tsx`; `useDadosDoPrograma.ts`; `PainelPrumo.tsx`; `lib/prumo/modulo.ts`, `passos-modulo.ts`, `conteudo.ts`, `painel.ts` e `sessao.ts`.
- Para conferir o que cada botão faz: telas e textos de combinado, mapa, gosta, meta, escala, vontade, escorregar, diário, check-in e ferramentas; `components/familia/ExercicioSemana.tsx` e `EscolherPsicologo.tsx`; `components/prumo` (barra de abas, item, topo); as rotas `api/prumo/programa/modulo/[n]` e `mapa`. Alguns só em parte.
- Dos módulos 5 a 8, só os títulos, as descrições e o fim do 7. Também `docs/tom-de-voz.md`, `docs/prumo/prumo-desenho.md`, `pesquisa-referencias.md` e os testes citados na seção 8.
