# Revisão E: entrada, LP, oferta, checkout, painel, configurações, ajuda, dúvidas e avisos

Só leitura, nada foi editado no repositório. Os textos novos já usam a pesquisa (`pesquisa-referencias.md`) e os nomes fechados pelo coordenador.

Marcas usadas:

- **[NÍVEL 1]**: texto de segurança. Só entra depois da leitura do fundador.
- **[P1], [P2]...**: depende da pergunta com esse número, no fim do arquivo.
- **[TESTE]**: há um teste que trava o texto antigo. Ver "Textos travados por teste".
- **`{x}`**: valor que já vem do código. Não escrever o número à mão.

Leia primeiro, porque são erros de verdade e não de estilo:

1. O alerta de quem contou que pensou em se machucar fica **fechado** numa sanfona chamada "Avisos importantes" (`PainelPrumo.tsx:397`).
2. Na página pública de ajuda, os links "médico" e "psiquiatra parceiro" levam ao programa, que **exige login** (`CuidadosAjudaAgora.tsx:21-22`).
3. "14 dias para pedir o dinheiro de volta, num toque": **não existe** esse botão nem essa rota no Prumo.
4. "R$ 37 a R$ 147": **ninguém paga R$ 37**. Só o programa custa de R$ 47 a R$ 147. Com a sessão, o total começa em R$ 112.
5. O checkout diz "acesso a 10 semanas", e a LP diz "sem prazo".
6. A LP diz que o contato "serve só para avisar das vagas" e fala do programa no futuro. As vagas já estão abertas.
7. O painel não mostra mais o combinado nem o plano da vontade, mas vários textos ainda mandam a pessoa procurar os dois lá (lista no desenho 2).

---

## 1. LP (`/prumo`)

### Topo

- `lib/prumo/lp.ts:3` (também é a descrição no Google e no compartilhamento)
  - Atual: "O Prumo é um programa online de 8 semanas para quem quer mudar a relação com o álcool, outras drogas ou apostas. Você entende o que o uso resolve e o que ele cobra, monta um plano para quando a vontade apertar e conta com psicólogos e psiquiatras parceiros da Margem."
  - Novo: "O Prumo é um programa online de 8 semanas para quem bebe, usa outras drogas ou aposta e quer mudar isso. Toda semana tem um texto curto e um exercício. Você também monta um plano para a hora da vontade e treina como dizer não."
  - Motivo: "mudar a relação com" é vago, e "conta com psicólogos" dá a entender que a consulta está incluída.

### "Para quem é"

- `components/prumo/LpPrumo.tsx:391`
  - Atual: "O que você quer cuidar hoje?"
  - Novo: "Para quem é o Prumo"
  - Motivo: português errado ("cuidar de quê") e não diz o que são os cartões.
- `components/prumo/LpPrumo.tsx:74`
  - Atual: "Quando a bebida está ocupando mais espaço do que você queria."
  - Novo: "Você bebe mais, ou mais vezes, do que gostaria."
  - Motivo: "ocupando espaço" é figura de linguagem.
- `components/prumo/LpPrumo.tsx:80`
  - Atual: "Quando o uso está pesando na saúde, no dinheiro ou nas relações."
  - Novo: "O uso está afetando a sua saúde, o seu dinheiro ou as pessoas perto de você."
  - Motivo: "nas relações" é termo de consultório.
- `components/prumo/LpPrumo.tsx:85`
  - Atual: "Apostas / bets"
  - Novo: "Apostas e bets"
  - Motivo: barra não se lê em voz alta.
- `components/prumo/LpPrumo.tsx:86`
  - Atual: "Quando as bets estão pesando na vida e no dinheiro."
  - Novo: "As apostas estão levando o seu dinheiro, o seu tempo ou o seu sono."
  - Motivo: "pesando na vida" não diz o que acontece.

### "Como funciona"

- `components/prumo/LpPrumo.tsx:95`
  - Atual: "Em 3 minutos, você conta como está o uso e recebe na hora um mapa e um plano para quando a vontade apertar."
  - Novo: "São uns 3 minutos de perguntas. No fim, você vê um mapa do seu uso e um plano para a hora da vontade. Antes do resultado, a gente pede seu nome, e-mail e WhatsApp."
  - Motivo: hoje a pessoa só descobre que precisa dar o contato quando já respondeu tudo.
- `components/prumo/LpPrumo.tsx:99`
  - Atual: "Um passo por semana"
  - Novo: "Uma semana por vez"
  - Motivo: dentro do programa, "passo" é outra coisa (são 4 por semana).
- `components/prumo/LpPrumo.tsx:100`
  - Atual: "Uma leitura curta por semana, com exercícios para encaixar no dia a dia."
  - Novo: "Cada semana tem um texto, um exercício e perguntas curtas sobre como foi. Leva de 15 a 20 minutos."
  - Motivo: a mesma frase aparece 3 vezes na página e não diz o tempo real (o painel soma 17 minutos).
- `components/prumo/LpPrumo.tsx:104`
  - Atual: "Treine antes de precisar"
  - Novo: "Treino de conversa"
  - Motivo: o nome usado no resto do produto, e diz o que é.
- `components/prumo/LpPrumo.tsx:105`
  - Atual: "Ensaie como dizer não e como falar do que você está vivendo, antes da hora de verdade."
  - Novo: "Você ensaia por texto, com uma inteligência artificial, como recusar uma oferta ou contar a alguém o que está vivendo."
  - Motivo: não dizia que é por texto nem com quem se treina.
- `components/prumo/LpPrumo.tsx:109`
  - Atual: "Profissionais por perto"
  - Novo: "Psicólogos e psiquiatras"
  - Motivo: "por perto" parece endereço, e o atendimento é online.
- `components/prumo/LpPrumo.tsx:110`
  - Atual: "Psicólogos e psiquiatras parceiros da Margem, quando você quiser ou precisar."
  - Novo: "Se quiser atendimento, você chama um parceiro da Margem no WhatsApp. As sessões são online, com valor social, pagas à parte."
  - Motivo: faltava dizer que é pago à parte e como se faz.

### Faixa que corre e "O que você vai aprender"

- `components/prumo/LpPrumo.tsx:116-120`
  - Atual: "Entender o que o uso resolve." / "Escolher a sua meta." / "Atravessar a vontade." / "Dizer não sem se explicar." / "Montar uma vida que valha mais."
  - Novo: "Ver o que puxa você para o uso." / "Escolher a sua meta." / "Passar pela hora da vontade." / "Dizer não sem se explicar." / "Ter outras coisas boas no dia."
  - Motivo: três das cinco são abstratas, e "vida que valha mais" soa como julgamento da vida atual.
- `components/prumo/LpPrumo.tsx:125-126`
  - Atual: "Entender o que o uso resolve" / "Olhar para o que o uso te dá na hora e o que ele cobra depois, sem rótulo e sem julgamento."
  - Novo: "Ver o que o uso te dá e o que ele te custa" / "Muita gente usa para relaxar, dormir ou esquecer um problema. Você olha para o que o uso faz por você e para o que ele custa depois."
  - Motivo: exemplos tirados das opções do diagnóstico no lugar de frase bonita.
- `components/prumo/LpPrumo.tsx:130`
  - Atual: "Diminuir, dar um tempo ou parar. Você testa o que cabe na sua vida e ajusta no caminho."
  - Novo: "Usar menos, usar com menos risco, dar um tempo ou parar. Se ainda não souber, dá para começar só entendendo melhor o seu uso. E dá para trocar depois."
  - Motivo: faltavam duas das metas que o programa oferece.
- `components/prumo/LpPrumo.tsx:133-134`
  - Atual: "Atravessar a vontade" / "Ter um plano pronto para os minutos em que a vontade aperta, e saber que ela passa."
  - Novo: "Passar pela hora da vontade" / "Você deixa pronto o que fazer, quem chamar e o que lembrar quando a vontade vier forte."
  - Motivo: diz o que tem no plano.
- `components/prumo/LpPrumo.tsx:138`
  - Atual: "Recusar quando oferecem, pedir apoio a quem importa e ensaiar antes num treino de conversa."
  - Novo: "Você prepara o que dizer quando oferecerem e ensaia antes, por texto."
  - Motivo: três assuntos numa frase só.
- `components/prumo/LpPrumo.tsx:141-142`
  - Atual: "Montar uma vida que valha mais" / "Voltar a ter o que te faz bem, para o uso não ser a única saída do dia."
  - Novo: "Ter outras coisas boas no dia" / "Você volta a fazer coisas de que gosta, para o uso não ser o único jeito de relaxar ou se divertir."
  - Motivo: "saída do dia" não se entende.

### Exemplo do conteúdo

- `components/prumo/LpPrumo.tsx:433`
  - Atual: "O que você vai aprender, na prática"
  - Novo: "Um exemplo do que você treina"
  - Motivo: título quase igual ao da seção de cima.
- `components/prumo/LpPrumo.tsx:434`
  - Atual: "O que costuma passar pela cabeça:"
  - Novo: "Depois de usar mais do que queria, é comum pensar:"
  - Motivo: faltava dizer em que situação.
- `components/prumo/LpPrumo.tsx:436`
  - Atual: "O que você vai aprender a pensar:"
  - Novo: "No programa, você treina pensar assim:"
  - Motivo: "vou te ensinar a pensar" é tom de professor.
- `components/prumo/LpPrumo.tsx:441`
  - Atual: "O segundo pensamento não é mais bonito. Ele é mais útil: separa uma escorregada de uma derrota e devolve a você o próximo passo."
  - Novo: "O primeiro pensamento empurra para continuar usando. O segundo ajuda a parar por ali."
  - Motivo: "não é X, é Y" e frase de efeito, o caso mais claro de texto de IA da página.
- `components/prumo/LpPrumo.tsx:443`
  - Atual: "São 8 semanas disso, com seu jeito e sua rotina."
  - Novo: tirar a linha.
  - Motivo: não informa nada.

### "Sem julgamento" e "Sua privacidade"

- `components/prumo/LpPrumo.tsx:450`
  - Atual: "Aqui não tem rótulo nem julgamento. Diminuir, dar um tempo ou parar: quem escolhe o caminho é você."
  - Novo: "Para começar, você não precisa dizer que tem um problema nem prometer que vai parar."
  - Motivo: repetia o título do topo da página.
- `components/prumo/LpPrumo.tsx:456` **[P5]**
  - Atual: "Ninguém precisa saber que você está aqui. As respostas do diagnóstico não ficam com o seu nome, e você pode apagar as deste aparelho quando quiser."
  - Novo: "Do diagnóstico, a Margem guarda só uma cópia sem o seu nome. Se você entrar no programa, as respostas vão para a sua conta, e dá para baixar ou apagar tudo quando quiser."
  - Motivo: hoje é verdade só pela metade. Quem entra no programa passa a ter as respostas na conta.

### Lista das semanas

- `components/prumo/LpPrumo.tsx:464` e `:471`
  - Atual: "Os 8 módulos" / "Módulo {n}"
  - Novo: "As 8 semanas" / "Semana {n}"
  - Motivo: o painel, o progresso e a oferta falam em semana. "Módulo" vira nome só do código.
- `components/prumo/LpPrumo.tsx:465`
  - Atual: "Um módulo por semana, com uma leitura curta e exercícios para encaixar no dia a dia."
  - Novo: "A próxima semana abre 7 dias depois, quando você termina os passos da atual."
  - Motivo: terceira repetição da mesma frase, e a regra de liberação não aparecia em lugar nenhum.
- `lib/prumo/lp.ts:8-15`, títulos **[P7]**. Os títulos são os mesmos de `content/prumo/modulos/*.md` e aparecem também no painel. O revisor dos módulos decide, eu só sugiro.

| Semana | Atual | Sugestão | Motivo |
|---|---|---|---|
| 1 | O que o uso resolve, e o que ele cobra | O que o uso te dá e o que ele te custa | "resolve" e "cobra" pedem interpretação |
| 2 | Entender o seu padrão | O que vem antes de você usar | "padrão" não diz de quê |
| 3 | Quando a vontade aperta | manter | |
| 4 | O que você vai tentar nesta semana? | O seu combinado da semana | na lista das 8, "nesta semana" não faz sentido |
| 5 | Dizer não e pedir o que você precisa | Dizer não e pedir apoio | "o que você precisa" é vago |
| 6 | Os pensamentos que puxam para o uso | manter | |
| 7 | Uma vida que valha mais do que o uso | Outras coisas boas no seu dia | soa como cobrança |
| 8 | Manter o que mudou, e se escorregar | Depois das 8 semanas, e se você escorregar | "manter o que mudou" supõe que mudou |

- `lib/prumo/lp.ts:8-15`, descrições. Usar **uma só** para a LP e para os módulos. A lista do painel corta em 70 letras (`SemanasPrumo.tsx:75`), então todas cabem nesse tamanho.
  - 1. Atual: "Olhar com honestidade para o que o uso te dá e o que tem custado, sem julgamento, escolher a sua meta e já saber o que fazer se escorregar."
    - Novo: "O que o uso faz por você, o que ele custa e qual é a sua meta."
    - Motivo: "com honestidade" insinua que a pessoa mente.
  - 2. Atual: "Partir da última vez que você usou para descobrir o que vem antes, o que vem depois e montar um plano para um gatilho."
    - Novo: "O que aconteceu antes da última vez e o que fazer na próxima."
    - Motivo: "gatilho" sem explicação.
  - 3. Atual: "Entender que a vontade vem em ondas e passa, e montar o seu plano para atravessar esses minutos sem se cobrar."
    - Novo: "Por que a vontade passa e o que fazer nos primeiros 15 minutos."
    - Motivo: longo e abstrato.
  - 4. Atual: "Testar por alguns dias a sua meta, diminuir ou dar um tempo, com um combinado que cabe na sua vida e um jeito de saber se está funcionando."
    - Novo: "Ficar dias sem usar ou ter um máximo por dia. Você testa e ajusta."
    - Motivo: usa os dois tipos de combinado já fechados e mistura menos meta com combinado.
  - 5. Atual: "Recusar sem se explicar demais, falar do que você está vivendo com quem importa e ensaiar antes num treino de conversa."
    - Novo: "Recusar uma oferta, deixar o uso mais longe e pedir apoio."
    - Motivo: longo, e deixa de fora metade do módulo.
  - 6. Atual: "Reconhecer as ideias que abrem caminho para o uso, as pequenas decisões que levam até ele, e resolver um problema por vez."
    - Novo: "Notar o \"uma vez só\" antes do uso e resolver um problema por partes."
    - Motivo: exemplo tirado do próprio módulo.
  - 7. Atual: "Recuperar o que te faz bem, como gente, descanso, prazer e sentido, para o uso deixar de ser a única saída do dia."
    - Novo: "Dar nota para a sua vida hoje e escolher o que fazer mais."
    - Motivo: não dizia o que se faz.
  - 8. Atual: "Cuidar do que você conquistou, saber o que fazer se voltar a usar e quando e onde buscar mais ajuda."
    - Novo: "O que continuar fazendo, o que fazer se escorregar e onde ter ajuda."
    - Motivo: "o que você conquistou" supõe um resultado.

### Perguntas frequentes

- `components/prumo/LpPrumo.tsx:152`, "Como eu começo?"
  - Atual: "Faça o diagnóstico grátis, veja o seu resultado e escolha um dos dois jeitos de fazer o Prumo. Depois do Pix, o acesso abre na hora."
  - Novo: "Faça o diagnóstico grátis e veja o resultado. Depois, escolha quanto pagar, entre com o seu e-mail, Google ou Facebook e pague no Pix. O acesso abre assim que o pagamento cai."
  - Motivo: não avisava que é preciso criar uma conta.
- `components/prumo/LpPrumo.tsx:187`, "O que é o Prumo?"
  - Atual: "É um programa de 8 semanas da Margem para quem quer mudar a relação com o álcool, outras drogas ou apostas. Uma leitura curta por semana, com ferramentas para usar no dia a dia e um treino onde você ensaia as conversas difíceis antes de ter que fazer de verdade."
  - Novo: "É um programa online de 8 semanas para quem quer usar menos, dar um tempo ou parar, com álcool, outras drogas ou apostas. Toda semana tem um texto curto, um exercício e perguntas sobre como foi. Você também monta um plano para a hora da vontade e ensaia por texto as conversas difíceis."
  - Motivo: "ferramentas" sem dizer quais.
- `components/prumo/LpPrumo.tsx:192`, "Isso é terapia?"
  - Atual: "Não. É um programa de apoio e aprendizado, com coisas práticas para fazer a cada semana. Se você quiser atendimento, a Margem tem psicólogos e psiquiatras parceiros, e o programa te ajuda a chegar até eles."
  - Novo: "Não. É um programa que você faz por conta própria, com textos e exercícios. Se quiser atendimento, a Margem tem psicólogos e psiquiatras parceiros. As sessões são online e pagas à parte."
  - Motivo: mais direto, e diz que é pago.
- `components/prumo/LpPrumo.tsx:197`, "Isso funciona mesmo?" **[P8]**
  - Atual: "O Prumo junta abordagens estudadas há décadas. A principal é a abordagem de reforço comunitário, conhecida pela sigla CRA: em vez de só tirar o uso, ela ajuda a construir uma vida em que o uso faz menos falta. A outra é a terapia cognitivo-comportamental, que ensina a lidar com a vontade, com os pensamentos e com as situações de risco. [...] Muita gente parou no meio, e com material sem acompanhamento os resultados costumam ser menores. Por isso a gente recomenda combinar o programa com um profissional."
  - Novo: "Não dá para garantir que vai funcionar para você. O que dá para dizer é de onde ele vem.\nO Prumo usa dois métodos estudados há décadas. Um é o reforço comunitário (CRA), que ajuda a pôr outras coisas boas na vida, para o uso fazer menos falta. O outro é a terapia cognitivo-comportamental, que treina o que fazer com a vontade, com os pensamentos e com as situações difíceis.\nUm estudo da Organização Mundial da Saúde testou outro programa online, para álcool, no Brasil, no México, na Índia e em Belarus. Das pessoas que fizeram e responderam 6 meses depois, cerca de 1 em cada 4 tinha saído do padrão de risco, o dobro do grupo que não fez.\nMuita gente parou no meio, e fazer sem acompanhamento costuma dar resultado menor. Por isso, se der, faça junto com um profissional."
  - Motivo: a pergunta pede uma resposta, e ela não vinha. Os números são os que já estavam no texto.
- `components/prumo/LpPrumo.tsx:202`, "Preciso parar de vez?" **[NÍVEL 1]**
  - Atual: "Não. Diminuir, dar um tempo ou parar são caminhos válidos, e você pode mudar de meta no meio do caminho. Em algumas situações, como beber todos os dias ou usar calmantes há muito tempo, a meta precisa de um médico junto, e o diagnóstico avisa quando for o caso."
  - Novo: "Não. Dá para escolher usar menos, usar com menos risco, dar um tempo ou parar, e trocar depois. Se você bebe todos os dias ou toma calmante há muito tempo, fale com um médico antes de mudar. O diagnóstico avisa quando for o seu caso."
  - Motivo: "a meta precisa de um médico junto" não diz o que fazer.
- `components/prumo/LpPrumo.tsx:207`, "O que eu consigo ver antes de pagar?"
  - Atual: "O diagnóstico, o resultado inteiro com o mapa do seu uso, o seu plano para quando a vontade apertar e os cuidados para usar com menos risco. A página de ajuda, com os telefones de emergência, é aberta para qualquer pessoa, sempre."
  - Novo: "O diagnóstico e o resultado inteiro, com o mapa do seu uso e o seu plano para a hora da vontade. Para ver o resultado, a gente pede nome, e-mail e WhatsApp. A página de ajuda, com os telefones de emergência, é aberta para qualquer pessoa."
  - Motivo: a página de cuidados existe, mas não achei nenhum link que leve a ela (ver desenho 9).
- `components/prumo/LpPrumo.tsx:212`, "Eu não tenho tempo. Dá para fazer?"
  - Atual: "Dá. Cada semana tem uma leitura de 5 a 7 minutos e alguns exercícios para encaixar no dia a dia. Você faz no seu ritmo, pelo celular."
  - Novo: "Dá. São de 15 a 20 minutos por semana, somando o texto, o exercício e as perguntas. Pode ser em partes, pelo celular."
  - Motivo: o tempo anunciado era só o da leitura.
- `components/prumo/LpPrumo.tsx:217`, "Já existe grupo de apoio de graça. Por que fazer o Prumo?"
  - Atual: "Grupos de apoio ajudam muita gente, e o próprio programa indica onde encontrar. A diferença é que aqui o foco é prático e montado para a sua situação: o seu padrão, o seu plano e o que fazer na hora. Dá para fazer os dois."
  - Novo: "Os grupos ajudam muita gente, e o programa mostra onde achar um. No Prumo, você faz no seu horário, sem falar na frente de ninguém, e monta um plano a partir das suas respostas. Dá para fazer os dois."
  - Motivo: "foco prático" insinua que o grupo não é, e "o seu padrão" é vago.
- `components/prumo/LpPrumo.tsx:222`, "O que acontece depois das 8 semanas?" **[P1]**
  - Atual: "O conteúdo continua disponível para você rever quando precisar, sem prazo. Os profissionais parceiros continuam por perto."
  - Novo: "Tudo o que você leu e anotou continua na sua conta, para rever quando quiser."
  - Motivo: contradiz as "10 semanas" do checkout.
- `components/prumo/LpPrumo.tsx:232`, "Eu não sei se tenho um problema. Serve para mim?"
  - Atual: "Serve. Você não precisa se encaixar em rótulo nenhum para começar. O primeiro módulo é justamente sobre olhar o que o uso te dá e o que ele cobra, e decidir se quer mudar alguma coisa."
  - Novo: "Serve. Você não precisa saber isso para começar. Na primeira semana, você olha o que o uso te dá e o que ele te custa, e decide se quer mudar alguma coisa."
  - Motivo: "encaixar em rótulo" é jargão.
- `components/prumo/LpPrumo.tsx:237`, "Uso todo dia. Posso começar por conta própria?" **[NÍVEL 1] [P11]**
  - Atual: "Pode começar o programa, sim. Só não pare de uma vez se você bebe todos os dias ou usa calmantes ou remédios para dor há um tempo: parar de repente pode ser perigoso. Nesse caso, o primeiro passo é falar com um médico, e o diagnóstico já mostra isso."
  - Novo: "O programa, pode. Mas não pare de uma vez se você bebe todos os dias ou toma calmante ou remédio para dor há um tempo: parar de repente pode ser perigoso. Fale antes com um médico. O diagnóstico avisa se for o seu caso."
  - Motivo: separa o que pode do que não pode logo no começo.
- `components/prumo/LpPrumo.tsx:240-242`
  - Atual: "Já tentei parar e voltei. Tem jeito?" / "Tem. Voltar a usar depois de um tempo é comum e não apaga o que você conseguiu. O programa trabalha o que fazer quando isso acontece, sem culpa, e como retomar mais rápido."
  - Novo: "Já tentei parar e voltei. Serve para mim?" / "Serve. Voltar a usar é comum e não apaga o que você já conseguiu. O programa tem um passo a passo para essa hora: como parar por ali, com quem falar e o que mudar no plano."
  - Motivo: "Tem jeito? Tem." é promessa de resultado.
- `components/prumo/LpPrumo.tsx:247`, "Já faço tratamento. Faz sentido?"
  - Atual: "Faz. O Prumo pode somar ao que você já faz com o seu profissional ou serviço de saúde, com ferramentas para usar entre uma consulta e outra. Se quiser, mostre o programa para quem te acompanha."
  - Novo: "Faz. Dá para usar o Prumo entre uma consulta e outra. Conte para quem te atende e, se quiser, mostre o que você anotou."
  - Motivo: menor e sem "somar" e "ferramentas".
- `components/prumo/LpPrumo.tsx:252`, "Funciona para apostas?"
  - Atual: "Sim. O programa tem conteúdo específico para apostas, inclusive sobre proteger o seu dinheiro. As abordagens do Prumo foram mais estudadas em álcool e outras drogas do que em apostas, e em apostas o apoio de um profissional faz ainda mais diferença."
  - Novo: "O programa tem partes só para apostas, como bloquear os sites e proteger o seu dinheiro. Os métodos do Prumo foram mais estudados com álcool e outras drogas do que com apostas. Por isso, em apostas, vale ainda mais ter um profissional junto."
  - Motivo: "Funciona? Sim." seguido de "foi menos estudado" se contradiz. Trocar também a pergunta para "Serve para apostas?".
- `components/prumo/LpPrumo.tsx:257`, "Tenho menos de 18 anos. Posso fazer?" **[P10]**
  - Atual: "Pode fazer o diagnóstico. Se puder, converse com um adulto de confiança. A UBS e o CAPS da sua cidade também atendem adolescentes, sem custo."
  - Novo: "O diagnóstico, pode. [falta a decisão sobre o programa pago] Se der, converse com um adulto de confiança. O posto de saúde (UBS) e o CAPS da sua cidade atendem adolescentes, de graça."
  - Motivo: não responde se pode fazer o programa.
- `components/prumo/LpPrumo.tsx:267`, "Como funciona o treino de conversa?"
  - Atual: "Você conversa por texto com um personagem que oferece bebida ou droga, ou que puxa o assunto do seu uso, e treina como responder. No fim, recebe um retorno sobre o que funcionou e o que tentar da próxima vez. É um treino: não é uma pessoa real e não é um profissional."
  - Novo: "Você troca mensagens com um personagem que te oferece bebida ou droga, ou que pergunta sobre o seu uso, e treina o que responder. No fim, vê o que funcionou e o que tentar da próxima vez. Quem responde é uma inteligência artificial."
  - Motivo: a informação mais importante estava numa negação dupla.
- `components/prumo/LpPrumo.tsx:272`, "Tem inteligência artificial no Prumo?"
  - Atual: "Só no treino de conversa. Ela segue regras para não sair do método, sem dar diagnóstico nem orientação médica. O resto do programa é conteúdo fixo, igual para todo mundo na mesma situação."
  - Novo: "Só no treino de conversa, e só se você aceitar antes. Ela não dá diagnóstico nem orientação médica. Os textos e os exercícios já vêm prontos e mudam conforme o que você respondeu."
  - Motivo: "não sair do método" não diz nada, e faltava o aceite.
- `components/prumo/LpPrumo.tsx:277`, "Como falo com um profissional?"
  - Atual: "Pelo próprio programa, você vê os psicólogos e psiquiatras parceiros da Margem e fala com quem escolher pelo WhatsApp, para combinar o atendimento.\nAs sessões são pagas direto ao profissional, no valor social que você escolher dentro da faixa de cada um. A exceção é a primeira sessão do Prumo com acompanhamento, que entra no mesmo Pix do programa."
  - Novo: "Dentro do programa, você vê os psicólogos e psiquiatras parceiros, escolhe um e chama no WhatsApp para marcar. A sessão é paga direto ao profissional, num valor social dentro da faixa dele.\nSe você comprar o Prumo com a primeira sessão, essa sessão já vai no mesmo Pix."
  - Motivo: mais curto, e com o nome novo do plano.
- `components/prumo/LpPrumo.tsx:282`
  - Atual: "Preço e pagamento"
  - Novo: "Valor e pagamento"
  - Motivo: o tom de voz pede "valor", nunca "preço".
- `components/prumo/LpPrumo.tsx:292`, "Quanto custa?" **[P2]**
  - Atual: "Você escolhe quanto pagar, entre R$ {37} e R$ {147}, em pagamento único no Pix. O valor sugerido é R$ {97}, e o conteúdo é o mesmo em qualquer valor."
  - Novo: "Você escolhe. Só o programa: de R$ {47} a R$ {147}, com valor sugerido de R$ {97}. Com a primeira sessão com um psicólogo: a partir de R$ {112} no total. É um Pix só, sem mensalidade, e o programa é o mesmo em qualquer valor."
  - Motivo: R$ 37 sozinho não existe no checkout.
- `components/prumo/LpPrumo.tsx:295-296` **[P3]**
  - Atual: "O que é o Prumo com acompanhamento?" / "É o programa com a primeira sessão com um psicólogo parceiro já incluída. Levando a sessão, o programa fica 20% mais barato em qualquer valor, de R$ {37} a R$ {117}, e você escolhe quanto paga pela sessão, dentro da faixa social dos psicólogos.\nO total aparece somado antes de pagar, num Pix só."
  - Novo: "Como funciona o Prumo com a primeira sessão?" / "É o programa mais uma sessão com um psicólogo parceiro. O programa sai com 20% de desconto, de R$ {37} a R$ {117}, e você escolhe quanto paga pela sessão, de R$ {75} a R$ {250}. Vai tudo num Pix só, e o total aparece antes de você pagar.\nSe quiser continuar com as sessões, você combina e paga direto com o psicólogo."
  - Motivo: "com acompanhamento" faz pensar em 8 semanas de psicólogo, e é uma sessão.
- `components/prumo/LpPrumo.tsx:300`, "E se eu me arrepender?" **[P4]**
  - Atual: "Você tem {14} dias para pedir o seu dinheiro de volta, num toque, sem precisar explicar por quê."
  - Novo: "Você tem {14} dias, contados de quando o acesso abre, para pedir o dinheiro de volta, sem explicar o motivo. A devolução é por Pix, em até 7 dias. [falta dizer por onde pedir]"
  - Motivo: o "num toque" não existe. Os prazos são os da página de termos.
- `components/prumo/LpPrumo.tsx:310`, "Alguém vai ver isso no meu celular?"
  - Atual: "O programa se chama Prumo justamente para não denunciar o assunto na tela. Você pode apagar as respostas do diagnóstico deste aparelho quando quiser, no fim do resultado."
  - Novo: "O nome Prumo não diz do que se trata, e os avisos nunca falam de álcool, drogas ou apostas. Dentro do programa, dá para trocar o nome da aba por \"Anotações\". O histórico do navegador ainda mostra o endereço do site. As respostas do diagnóstico você apaga no fim do resultado."
  - Motivo: não respondia à pergunta. "Denunciar" também é palavra ruim aqui.
- `components/prumo/LpPrumo.tsx:315`, "O que vocês fazem com as minhas respostas?" **[P5] [P6]**
  - Atual: "As suas respostas não ficam com o seu nome: o que você respondeu é guardado sem nada que identifique você. O seu contato fica separado disso e serve só para avisar das vagas. Quando o programa abrir, o acesso vai ser por login, e você vai poder apagar tudo o que guardar lá quando quiser."
  - Novo: "As respostas do diagnóstico ficam no seu aparelho. A Margem guarda só uma cópia para estatística, sem nome, e-mail nem nada que identifique você. O seu contato fica guardado à parte.\nSe você entrar no programa, as respostas e o que você anotar ficam na sua conta. Dá para baixar ou apagar tudo nas configurações."
  - Motivo: está desatualizado e é falso para quem entra no programa.
- `components/prumo/LpPrumo.tsx:320`, "Se eu contar que uso, alguém vai ser avisado?"
  - Atual: "Não. A Margem não avisa ninguém: nem família, nem polícia, nem serviço de saúde. As respostas do diagnóstico são guardadas sem o seu nome."
  - Novo: "Não. A Margem não avisa ninguém: nem família, nem polícia, nem serviço de saúde."
  - Motivo: a segunda frase repete a pergunta de cima.
- `components/prumo/LpPrumo.tsx:325-326` **[NÍVEL 1]**
  - Atual: "Se você estiver passando mal ou pensando em se machucar, peça ajuda agora: ligue 192 para emergência médica ou 188 para conversar, a qualquer hora." / "Ver ajuda"
  - Novo: "Se você está passando mal, ligue 192. Se está pensando em se machucar ou precisa conversar, ligue 188, de graça, a qualquer hora." / "Ver ajuda agora"
  - Motivo: cada situação com o seu telefone. "Ver ajuda" parecia central de atendimento.

Revisados e mantidos na LP: rótulo e título do topo (`:373-374`), "Como funciona", "O que você vai aprender", "O que está incluído", as duas falas de exemplo (`:435`, `:438`), "Quando abrem novas vagas?" (não aparece hoje), os títulos dos outros grupos de perguntas, "Fazer diagnóstico grátis" (ver P9) e "Escolher valor".

---

## 2. Oferta (LP e resultado)

- `components/prumo/OfertaPrumo.tsx:83` e `VagasPrumo.tsx:81`
  - Atual: "Valor para aderir ao programa:"
  - Novo: "Quanto custa o programa"
  - Motivo: "aderir" é palavra de contrato.
- `components/prumo/OfertaPrumo.tsx:86` e `VagasPrumo.tsx:84` **[P2]**
  - Atual: "R$ {37} a R$ {147}"
  - Novo: "R$ {47} a R$ {147}" (usar `MINIMO`, não `MENOR_VALOR_OFERECIDO`)
  - Motivo: anuncia um valor que ninguém consegue pagar.
- `components/prumo/OfertaPrumo.tsx:88` e `VagasPrumo.tsx:86`
  - Atual: "Você escolhe quanto pagar, e o valor sugerido é R$ {97}. Uma vez só, no Pix."
  - Novo: "Você escolhe quanto pagar. O sugerido é R$ {97}, num Pix só, sem mensalidade."
  - Motivo: "sem mensalidade" responde a dúvida mais comum.
- `components/prumo/OfertaPrumo.tsx:52` e `:54`
  - Atual: "O Prumo" / "As 8 semanas, com leitura, ferramentas e treino de conversa."
  - Novo: "Só o programa" / "As 8 semanas, com textos, exercícios, plano para a vontade e treino de conversa."
  - Motivo: ao lado do outro plano, "O Prumo" não diz a diferença.
- `components/prumo/OfertaPrumo.tsx:58`, `:60`, `:61`, `:62` **[P3]**
  - Atual: "O Prumo com acompanhamento" / "R$ {37} a R$ {117}" / "O programa com a primeira sessão com um psicólogo parceiro já incluída. Você escolhe o valor da sessão, de R$ {75} a R$ {250}." / "O total começa em R$ {112}, pago num Pix só."
  - Novo: "O programa com a primeira sessão" / "A partir de R$ {112}" / "As 8 semanas mais uma sessão com um psicólogo parceiro. O programa sai de R$ {37} a R$ {117}, e a sessão, de R$ {75} a R$ {250}. Você escolhe os dois valores." / tirar a linha
  - Motivo: o valor grande precisa ser o que a pessoa vai pagar.
- `components/prumo/OfertaPrumo.tsx:95`
  - Atual: "O que vem nas 8 semanas do Prumo"
  - Novo: "O que tem em cada semana"
  - Motivo: diz o que é a lista.
- `components/prumo/OfertaPrumo.tsx:122` **[NÍVEL 1]**
  - Atual: "Na sua situação, ter um profissional junto faz ainda mais diferença."
  - Novo: "Pelo que você respondeu, vale ter um profissional junto."
  - Motivo: "na sua situação" assusta sem explicar.
- `components/prumo/OfertaPrumo.tsx:126-127`
  - Atual: "Os dois jeitos de fazer o Prumo" / "Você escolhe o jeito e o valor na próxima tela."
  - Novo: "Dois jeitos de fazer" / "Você escolhe na próxima tela."
  - Motivo: mais curto.
- `components/prumo/OfertaPrumo.tsx:159`
  - Atual: "Isto não é atendimento psicológico. É um programa de apoio, e você pode somar um profissional quando quiser."
  - Novo: "O Prumo não é terapia. Você faz por conta própria e, se quiser, marca sessões com um psicólogo parceiro."
  - Motivo: "Isto" não tem dono, e "somar um profissional" ninguém fala.
- `lib/prumo/oferta.ts` (`ITENS_INCLUIDOS_PRUMO`)
  - Atual: "8 módulos, um por semana, de 5 a 7 minutos de leitura" / "Diário do uso e um mapa do seu padrão" / "Plano para quando a vontade apertar, sempre à mão" / "Treino de conversa, para ensaiar como dizer não"
  - Novo: "8 semanas, cada uma com um texto e um exercício" / "Um registro rápido do dia e um mapa do que puxa você para o uso" / "Um plano para a hora da vontade, que abre a qualquer momento" / "Treino de conversa por texto, para ensaiar como dizer não"
  - Motivo: "mapa do seu padrão" e "sempre à mão" são vagos.
- `components/familia/ComoFuncionaOValor.tsx:23` e `:45`, **também muda o Fôlego [P4]**
  - Atual: "Ver como funciona o valor" / "Se não for para você, peça o dinheiro de volta em até {14} dias. Num toque, sem precisar explicar por quê."
  - Novo: "Entender o valor" / "Se não for para você, peça o dinheiro de volta em até {14} dias, sem precisar explicar por quê."
  - Motivo: botão com 5 palavras, e "num toque" não vale para o Prumo.
- `components/prumo/VagasPrumo.tsx:48`, `:53`, `:110`, `:116` (não aparecem hoje, vagas abertas)
  - Atual: "Entre no grupo do Prumo no WhatsApp para saber quando vamos liberar novas vagas." / "Na sua situação, ter um profissional junto faz ainda mais diferença. Dá para falar com os psicólogos e psiquiatras parceiros da Margem agora, sem esperar o programa." / "Enquanto isso, o diagnóstico, o seu plano para quando a vontade apertar e a página de ajuda continuam abertos, de graça." / "Você já tem o mapa do seu uso e um plano para quando a vontade apertar. Nas 8 semanas do Prumo, você aprende e treina o resto, um módulo por semana."
  - Novo: "Entre no grupo do Prumo no WhatsApp para saber quando abrir de novo." / "Pelo que você respondeu, vale ter um profissional junto. Dá para falar agora com um psicólogo ou psiquiatra parceiro, sem esperar o programa." / "Enquanto isso, o diagnóstico, o seu plano para a vontade e a página de ajuda continuam de graça." / "Você já tem o mapa do seu uso e um plano para a vontade. Nas 8 semanas, você treina o resto, uma semana por vez."
  - Motivo: os mesmos nomes da oferta aberta.

Mantidos: "20% de desconto no programa", "O conteúdo é o mesmo em qualquer valor", "Vagas encerradas", "Entrar no grupo", "14 dias para pedir o dinheiro de volta" (depende do P4).

---

## 3. Cabeçalho, barra de baixo e linha da lista

- `components/prumo/CabecalhoPrumo.tsx:90`
  - Atual: "Acessar"
  - Novo: "Abrir programa"
  - Motivo: "acessar" o quê?
- `components/prumo/BarraAbasPrumo.tsx:16` **[P9]**
  - Atual: "Ferramentas"
  - Novo (sugestão): "Exercícios"
  - Motivo: é a lista do que a pessoa montou nos exercícios. Mudar junto o título da tela, porque aba e tela têm que ter o mesmo nome.
- `components/prumo/BarraAbasPrumo.tsx:25` (aria-label)
  - Atual: "Programa"
  - Novo: "Partes do programa"
  - Motivo: repete o nome de uma das abas para quem usa leitor de tela.

Mantidos: "Entrar", "Hoje", "Programa", "Vontade" (a pesquisa mostra que uma palavra só, no lugar mais fácil de tocar, é o padrão) e "Não iniciado" (pedido do dono em 21/12).

---

## 4. Contato antes do resultado (`/prumo/entrar`)

- `app/prumo/entrar/EntrarPrumo.tsx:25`
  - Atual: "Preencha seus dados para ver o resultado."
  - Novo: "Preencha nome, e-mail e WhatsApp para ver."
  - Motivo: "seus dados" assusta. Dizer quais são.
- `app/prumo/entrar/EntrarPrumo.tsx:27`
  - Atual: "Ou entre para preencher mais rápido"
  - Novo: "Ou use uma conta para preencher nome e e-mail"
  - Motivo: "entre" onde? E o WhatsApp continua sendo digitado.
- `app/prumo/entrar/EntrarPrumo.tsx:31` **[P6]**
  - Atual: "Usamos o seu contato só para avisar das vagas do Prumo."
  - Novo: não proponho texto antes da resposta do dono.
  - Motivo: as vagas estão abertas desde 11/12. Para que serve o contato hoje?
- `app/prumo/entrar/EntrarPrumo.tsx:32`
  - Atual: "Ver privacidade"
  - Novo: "Ver política de privacidade"
  - Motivo: diz para onde vai.
- `app/prumo/entrar/EntrarPrumo.tsx:33`
  - Atual: "Não foi possível salvar seus dados agora. Tente novamente."
  - Novo: "Não deu para salvar agora. Confira a conexão e tente de novo."
  - Motivo: mesmo jeito de falar dos outros erros do programa.
- `app/prumo/entrar/EntrarPrumo.tsx:34`
  - Atual: "Não foi possível abrir o login agora. Tente novamente."
  - Novo: "O login não abriu. Tente de novo ou preencha os campos acima."
  - Motivo: dá uma saída.

Mantidos: "Seu resultado está pronto", "Ver meu resultado", erros de WhatsApp e de e-mail, "Entrar com Google", "Entrar com Facebook".

---

## 5. Entrar no programa (`/prumo/conta`)

- `app/prumo/conta/ContaPrumo.tsx:19`
  - Atual: "Use uma conta para guardar o que você registra e abrir o programa em outro aparelho. Nada é publicado em nome de ninguém."
  - Novo: "Digite o seu e-mail e a gente manda um link para você entrar, sem senha. Se for a primeira vez, a conta é criada nessa hora."
  - Motivo: não dizia o que fazer. "Publicado em nome de ninguém" levanta um medo que a pessoa não tinha.
- `app/prumo/conta/ContaPrumo.tsx:22`
  - Atual: "Se este e-mail puder entrar, mandamos um link para {email}. Você pode abrir o e-mail em qualquer aparelho. Se não chegar em alguns minutos, confira o spam."
  - Novo: "Mandamos um link para {email}. Toque nele para entrar, neste aparelho ou em outro. Se não chegar em alguns minutos, olhe o spam."
  - Motivo: qualquer e-mail pode entrar, então a condição só confunde.
- `app/prumo/conta/ContaPrumo.tsx:23` (o botão fica travado por 1 minuto)
  - Atual: "Pedir outro link"
  - Novo: manter o botão e pôr embaixo, enquanto estiver travado: "Dá para pedir outro em 1 minuto."
  - Motivo: botão cinza sem explicação parece defeito.
- `app/prumo/conta/ContaPrumo.tsx:24`
  - Atual: "Você já pediu alguns links agora. Espere um pouco e tente de novo."
  - Novo: "Você já pediu vários links. Espere 1 hora para pedir outro, ou entre com Google ou Facebook."
  - Motivo: a trava é de 1 hora, e "um pouco" faz a pessoa tentar à toa.
- `app/prumo/conta/ContaPrumo.tsx:25` (hoje o mesmo erro serve para o link e para Google ou Facebook)
  - Atual: "Não foi possível abrir o login agora. Tente novamente."
  - Novo, para o link: "Não deu para mandar o link agora. Tente de novo em alguns minutos."
  - Novo, para Google ou Facebook: "O login não abriu. Tente de novo ou use o link por e-mail."
  - Motivo: quem pediu um link lia um erro de login.
- `app/prumo/conta/retorno/RetornoPrumo.tsx:16-17`
  - Atual: "Este link não abriu" / "O link de entrada vale por pouco tempo e só pode ser usado uma vez. Peça outro link por aqui."
  - Novo: "Este link não vale mais" / "Cada link dura pouco tempo e só abre uma vez. Peça outro para entrar."
  - Motivo: o link abriu, sim. Ele venceu.

Mantidos: "Entrar no Prumo", "Receber link", "Pedir outro link".

---

## 6. Checkout

- `app/prumo/checkout/CheckoutPrumo.tsx:363`
  - Atual: "Como você quer começar"
  - Novo: "Como você quer fazer o Prumo?"
  - Motivo: a escolha é do plano, não do começo.
- `app/prumo/checkout/CheckoutPrumo.tsx:367-368`
  - Atual: "O Prumo" / "Você escolhe quanto pode pagar."
  - Novo: "Só o programa" / "As 8 semanas, com textos, exercícios e treino de conversa."
  - Motivo: o cartão não dizia o que vem.
- `app/prumo/checkout/CheckoutPrumo.tsx:374-378` **[P3]**
  - Atual: "O Prumo com acompanhamento" / "20% de desconto" / "Tudo do programa de 8 semanas, mais:" / "a primeira sessão com um psicólogo parceiro, no valor que você escolher" / "A partir de R$ {37} + sessão"
  - Novo: "O programa com a primeira sessão" / "20% de desconto no programa" / "As 8 semanas mais uma sessão com um psicólogo parceiro." / "Você escolhe também o valor da sessão." / "A partir de R$ {112} no total"
  - Motivo: "R$ 37 + sessão" esconde que o mínimo é R$ 112.
- `app/prumo/checkout/CheckoutPrumo.tsx:62`
  - Atual: "Isto não é atendimento psicológico. Com acompanhamento, a primeira sessão é com um psicólogo parceiro."
  - Novo: "O Prumo não é terapia. A sessão, se você escolher, é com um psicólogo parceiro."
  - Motivo: a mesma frase da oferta.
- `app/prumo/checkout/CheckoutPrumo.tsx:392-393`
  - Atual: "Quanto você quer pagar" / "O conteúdo do programa é igual em qualquer valor que você escolher. Quem pode pagar mais ajuda a manter o valor mínimo baixo para quem pode menos."
  - Novo: "Quanto você quer pagar pelo programa?" / "O programa é o mesmo em qualquer valor. Quem paga mais ajuda quem pode pagar menos."
  - Motivo: metade do tamanho, e diz do que é o valor.
- `app/prumo/checkout/CheckoutPrumo.tsx:410` e `:496` **[P1]**
  - Atual: "Pagamento único no Pix · Acesso a 10 semanas do programa + ferramentas com acesso vitalício."
  - Novo: "Um Pix só, sem mensalidade." mais a frase do prazo, depois da resposta do dono.
  - Motivo: o programa tem 8 semanas, a LP diz "sem prazo", e não achei nenhum vencimento de acesso no código.
- `app/prumo/checkout/CheckoutPrumo.tsx:413` (o botão ainda não vai ao pagamento)
  - Atual: "Ir ao pagamento"
  - Novo: "Ver resumo" quando for só o programa. "Escolher valor da sessão" quando for com sessão.
  - Motivo: três telas seguidas prometem o pagamento e entregam outra tela.
- `app/prumo/checkout/CheckoutPrumo.tsx:422-423`
  - Atual: "Quanto você quer pagar na sessão" / "A sessão é igual em qualquer valor que você escolher: o mesmo tempo e o mesmo cuidado do psicólogo parceiro. Quem pode pagar mais ajuda o profissional a manter valores baixos para quem pode menos."
  - Novo: "Quanto você quer pagar pela sessão?" / "A sessão é a mesma em qualquer valor: mesmo tempo, mesmo cuidado. Quem paga mais ajuda quem pode pagar menos."
  - Motivo: mais curto.
- `app/prumo/checkout/CheckoutPrumo.tsx:459`
  - Atual: "Ir ao pagamento"
  - Novo: "Ver resumo"
  - Motivo: leva ao resumo.
- `app/prumo/checkout/CheckoutPrumo.tsx:466`
  - Atual: "Resumo do pagamento" / "Confira os valores antes de continuar"
  - Novo: "Resumo do pagamento" / "Para trocar um valor, toque no lápis."
  - Motivo: explica o ícone, que não tinha rótulo na tela.
- `app/prumo/checkout/CheckoutPrumo.tsx:480`
  - Atual: "Primeira sessão"
  - Novo: "Primeira sessão com psicólogo"
  - Motivo: no resumo, tem que dar para saber o que é.
- `app/prumo/checkout/CheckoutPrumo.tsx:499` e `:559`
  - Atual: "Ir ao pagamento"
  - Novo: "Preencher dados do Pix"
  - Motivo: a próxima tela pede nome e CPF.
- `app/prumo/checkout/CheckoutPrumo.tsx:528`
  - Atual: "Abra o app do seu banco, escolha pagar com Pix e escaneie o código ou cole o código copiado."
  - Novo: "Quando o pagamento cair, esta tela avisa."
  - Motivo: o passo a passo já está logo abaixo na mesma tela, e faltava dizer que ela confirma sozinha.
- `app/prumo/checkout/CheckoutPrumo.tsx:530`
  - Atual: "O código expirou"
  - Novo: "Este código venceu"
  - Motivo: o contador em cima fala "vence".
- `app/prumo/checkout/CheckoutPrumo.tsx:548`
  - Atual: "O seu acesso está liberado. A primeira leitura tem uns 7 minutos, e o plano para a vontade já fica à mão desde hoje."
  - Novo: "O seu acesso está aberto. A semana 1 começa com um texto de uns 8 minutos."
  - Novo, para quem comprou com sessão, somar: "Depois, escolha o psicólogo da sua sessão."
  - Motivo: quem pagou a sessão não lê nada sobre ela aqui.
- `app/prumo/checkout/CheckoutPrumo.tsx:553`
  - Atual: "Começar"
  - Novo: "Começar o programa"
  - Motivo: CTA com objeto.

Mantidos: "Programa de 8 semanas", "Outro valor", "De R$ {75} a R$ {250}", "Escolha um valor entre R$ {75} e R$ {250}.", "Valor total", "Dados para o Pix", "Pague com Pix", "Gerar novo Pix", "Pagamento confirmado" e os aria-labels dos lápis. Os textos dentro de `FormularioDadosPix`, `TelaPix` e `CardPlano` são do `/plano` e não entram aqui.

---

## 7. Primeira entrada (`/prumo/programa/comecar`)

- `app/prumo/programa/comecar/ComecarPrumo.tsx:35`
  - Atual: "O Prumo vai uma semana por vez. São uns 15 minutos por semana de leitura e exercício, e um registro rápido nos dias que der."
  - Novo: "São 8 semanas. Em cada uma, você lê um texto, faz um exercício, anota como foi o dia e conta como foi a semana. Leva de 15 a 20 minutos. A próxima semana abre 7 dias depois, quando você termina esses 4 passos."
  - Motivo: a regra de abrir a próxima semana nunca era dita, e a pessoa ficava travada sem saber por quê.
- `app/prumo/programa/comecar/ComecarPrumo.tsx:37`
  - Atual: "Não existe jeito certo de fazer. Se sumir por uns dias, dá para voltar de onde parou. Se a vontade apertar ou se você escorregar, o plano e o \"Se escorregar\" ficam sempre à mão, em qualquer semana."
  - Novo: "Se ficar uns dias sem entrar, dá para voltar de onde parou. Se a vontade apertar, toque em Vontade, na barra de baixo. Se você usar fora do combinado, abra \"Se eu escorregar\", em {nome da quarta aba}."
  - Motivo: cita um nome que não existe na tela e não diz onde achar.
- `app/prumo/programa/comecar/ComecarPrumo.tsx:135` (não existe hoje)
  - Atual: sem texto antes das caixas.
  - Novo: "Só a primeira caixa é obrigatória."
  - Motivo: o botão fica cinza sem dizer o que falta.
- `app/prumo/programa/comecar/ComecarPrumo.tsx:38-39`
  - Atual: "Como a Margem pode te lembrar" / "Por e-mail, a Margem avisa quando chega o módulo da semana. Nunca fala de álcool, drogas ou apostas no aviso."
  - Novo: "Aviso de semana nova" / "A gente manda um e-mail quando abre uma semana nova. O aviso nunca fala de álcool, drogas ou apostas."
  - Motivo: "lembrar" sugere cobrança todo dia. Depende de os avisos estarem ligados [P12].
- `app/prumo/programa/comecar/ComecarPrumo.tsx:40`
  - Atual: "Também avisar pelo WhatsApp"
  - Novo: "Avisar também pelo WhatsApp"
  - Motivo: ordem natural.
- `app/prumo/programa/comecar/ComecarPrumo.tsx:41`
  - Atual: "Ligar o modo discreto neste aparelho"
  - Novo: "Trocar o nome da aba por \"Anotações\""
  - Motivo: "modo discreto" não diz o que faz, e o que faz é só isso.
- `app/prumo/programa/comecar/ComecarPrumo.tsx:44`
  - Atual: "Não foi possível salvar seus dados agora. Tente novamente."
  - Novo: "Não deu para salvar agora. Confira a conexão e tente de novo."
  - Motivo: igual aos outros erros.
- `lib/prumo/config.ts:67` **[P5] [TESTE]**
  - Atual: "Concordo que a Margem guarde o que eu responder e registrar no Prumo para montar o meu programa. Só eu vejo, e posso baixar ou apagar tudo quando quiser."
  - Novo (para o jurídico): "Concordo que a Margem guarde na minha conta as respostas do diagnóstico e o que eu anotar no Prumo, para montar o meu programa. Posso baixar ou apagar tudo quando quiser."
  - Motivo: não dizia que as respostas do diagnóstico entram. "Só eu vejo" é uma promessa que alguém precisa confirmar.

Mantidos: "Antes de começar", "Começar o programa", os textos de aceite da IA e das novidades.

---

## 8. Painel (aba Hoje, lista de semanas e tela da semana)

- `lib/prumo/painel.ts:112-115`, os 4 passos

| Linha | Atual | Novo | Motivo |
|---|---|---|---|
| 112 | Ler o módulo | Ler o texto | "módulo" some da tela |
| 113 | Fazer o exercício | manter | |
| 114 | Registrar como foi o dia | Anotar meu dia | 3 palavras, serve de botão |
| 115 | Fazer o check-in | Contar minha semana | "check-in" é de hotel e de avião |

- `lib/prumo/painel.ts:366`
  - Atual: "Bom ver você"
  - Novo: "Hoje"
  - Motivo: a aba e a tela com o mesmo nome. O título atual não informa nada.
- `lib/prumo/painel.ts:358` e `:359`
  - Atual: "Próximo passo: {nome}" / "Continuar"
  - Novo: "Próximo passo, uns {minutos} minutos" / o botão leva o nome do passo ("Ler o texto", "Fazer o exercício", "Anotar meu dia", "Contar minha semana")
  - Motivo: "Continuar" não diz o que abre. `continuar` também é usado em `EscorregarPrumo` e `MapaPrumo`: separar as chaves antes de mudar.
- `lib/prumo/painel.ts:360`
  - Atual: "Ver 8 semanas"
  - Novo: "Ver as 8 semanas"
  - Motivo: falta o artigo.
- `lib/prumo/painel.ts:361`
  - Atual: "Você fez tudo desta semana. A próxima libera em {data}." / "Você fez tudo desta semana."
  - Novo: "Você fez os 4 passos desta semana. A próxima abre em {data}." / "Você fez os 4 passos desta semana."
  - Motivo: "libera" sozinho é português torto. Um verbo só: abrir.
- `lib/prumo/painel.ts:363`
  - Atual: "Esta semana"
  - Novo: "Os 4 passos desta semana"
  - Motivo: o título da lista não dizia o que é a lista. `esteSemana` também aparece em `SemanasPrumo`, como estado: lá, manter "Esta semana".
- `lib/prumo/painel.ts:365`
  - Atual: "8 semanas, uma por vez. Dá para rever qualquer uma que já chegou."
  - Novo: "A próxima semana abre 7 dias depois, quando você termina os 4 passos da atual. As que já abriram, dá para rever."
  - Motivo: é a tela em que a pessoa procura por que não abriu.
- `lib/prumo/painel.ts:367`
  - Atual: "Você poderá ler esta semana a partir da data. Enquanto isso, dá para rever a anterior."
  - Novo: "Ainda não abriu. Enquanto isso, dá para rever as anteriores."
  - Motivo: "a partir da data" de quê? Muitas vezes nem há data na tela.
- `lib/prumo/painel.ts:370`
  - Atual: "Disponível"
  - Novo: "Aberta"
  - Motivo: par de "abre em".
- `lib/prumo/painel.ts:371`
  - Atual: "Em breve"
  - Novo: "Ainda não abriu"
  - Motivo: "em breve" é propaganda.
- `lib/prumo/painel.ts:372`
  - Atual: "Libera em {04/01}"
  - Novo: "Abre em {4 de janeiro}" (usar `diaDeMes`, que já existe)
  - Motivo: um verbo só, e data por extenso.
- `lib/prumo/painel.ts:373`
  - Atual: "Libera depois da semana {n}"
  - Novo: "Abre quando você terminar a semana {n}"
  - Motivo: "depois da semana" parece questão de calendário.
- `lib/prumo/painel.ts:374`
  - Atual: "Libera depois do passo anterior"
  - Novo: "Abre depois do passo anterior"
  - Motivo: um verbo só.
- `lib/prumo/painel.ts:378-379`
  - Atual: "A semana {n} libera em {data}." / "A semana {n} libera depois da semana {m}."
  - Novo: "A semana {n} abre em {data}." / "A semana {n} abre quando você terminar a semana {m}."
  - Motivo: idem.
- `lib/prumo/painel.ts:277` **[TESTE]**
  - Atual: "Feito hoje. Continue registrando"
  - Novo: "Último registro: hoje" / "Último registro: ontem" / "Último registro: 20/12"
  - Motivo: "Continue registrando" vira cobrança quando o último foi há dias.
- `lib/prumo/painel.ts:326` **[P9]**
  - Atual: "Abrir plano para vontade"
  - Novo (sugestão): "Abrir meu plano"
  - Motivo: falta o artigo, e tem 4 palavras. O dono escolheu o texto atual no commit 4e1285c, então só muda se ele quiser. Aparece também em `checkin.ts:64` e `duvidas.ts:21`.
- `lib/prumo/painel.ts:329-330`
  - Atual: "A sua primeira sessão já está paga." / "Escolher o psicólogo"
  - Novo: "A sua primeira sessão já está paga" / "Escolher psicólogo"
  - Motivo: título sem ponto, botão mais curto.
- `lib/prumo/painel.ts:320` **[NÍVEL 1] [TESTE]**
  - Atual: "Você contou que pensou em se machucar ou em não querer mais viver. Você não precisa atravessar isso sem ninguém: ligue 188 para conversar, a qualquer hora e de graça, ou 192 se estiver em perigo agora."
  - Novo: "Você contou que pensou em se machucar ou em não querer mais viver. Ligue 188 para conversar agora, de graça, a qualquer hora. Se estiver em perigo, ligue 192."
  - Motivo: frases curtas, cada uma com um telefone. Falta o botão "Ligar 192" ao lado do 188.
- `app/prumo/programa/PainelPrumo.tsx:397`
  - Atual: "Avisos importantes" (fechado)
  - Novo: o alerta de autolesão sai da sanfona. Para os outros dois, usar o assunto no título: "Antes de parar de uma vez" e "Escolha o psicólogo da sua sessão".
  - Motivo: ver desenho 1.
- `lib/prumo/painel.ts:338` e `:339` **[TESTE]**
  - Atual: "O módulo {n} chega em {dia}." / "Você terminou as 8 semanas. Tudo continua aqui para rever quando quiser."
  - Novo: "A semana {n} abre em {dia}." / "Você terminou as 8 semanas. Dá para rever tudo quando quiser." [P1]
  - Motivo: mesmos nomes e verbo do resto.

Mantidos: "Se estiver difícil agora", "Ligar 188", "Ver psicólogo parceiro", "Ver psiquiatra parceiro", "Contar que usei", "Rever semana {n}", "Programa", "Concluída", "Não iniciado", "Passos da semana", "Feito. Dá para rever.", "Próxima semana", "Voltar ao programa", "Voltar à semana", "Não deu para salvar agora. Tente de novo.", e o erro geral "Não deu para abrir o programa agora. Confira a conexão e tente de novo." com "Tentar de novo".

Escritos no arquivo, mas sem uso em nenhuma tela: `lerModulo`, `passoAnterior`, `concluirEIr`, `concluirSemana`, `configuracoes`, `ajudaAgora`, e todos os textos da função `cartao()` do painel (ver desenho 2). Não reescrevi: ou voltam à tela ou saem do código.

---

## 9. Sessão paga com psicólogo (`/prumo/programa/sessao`)

- `lib/prumo/sessao.ts:40` **[NÍVEL 1]**
  - Atual: "Na sua situação, o psicólogo pode indicar também um atendimento presencial ou com [médico](#profissionais:psiquiatra). Isso é cuidado, não recusa."
  - Novo: "Pelo que você respondeu, o psicólogo pode indicar também um atendimento presencial ou com um [médico](#profissionais:psiquiatra). A sua sessão continua valendo."
  - Motivo: "é X, não Y", e levanta a ideia de recusa. Confirmar se a sessão continua mesmo valendo [P13].
- `lib/prumo/sessao.ts:42` **[P10]**
  - Atual: "Se você tem menos de 18 anos, conte isso ao psicólogo no primeiro contato: em alguns casos, a sessão precisa de um adulto responsável."
  - Novo: "Se você tem menos de 18 anos, conte isso ao psicólogo no primeiro contato. Em alguns casos, um adulto responsável precisa participar."
  - Motivo: frase mais simples. Mostrar menor e embaixo: hoje é o primeiro texto da tela para todo mundo.
- `lib/prumo/sessao.ts:43`
  - Atual: "Baixar resumo"
  - Novo: "Baixar resumo", com uma linha embaixo: "Um arquivo com a sua meta, o seu mapa do uso e o seu plano, para mostrar ao psicólogo se quiser. Ninguém recebe sem você mandar."
  - Motivo: resumo de quê? Conferi: o arquivo é montado no aparelho e não passa pelo servidor.

Mantidos: "Escolha quem vai atender você", "Chamar a central no WhatsApp" (compartilhado com o Fôlego), "Trocar de psicólogo", o texto de depois da escolha (mas ver desenho 6) e os dois e-mails de trabalho.

---

## 10. Configurações e apagar conta

- `lib/prumo/configuracoes.ts:27`
  - Atual: "Sua meta: {rotulo}"
  - Novo: "{rotulo}"
  - Motivo: vem logo abaixo do título "Minha meta".
- `lib/prumo/configuracoes.ts:12-13` (rótulos da meta)
  - Atual: "Entender melhor o meu uso" / "Usar com menos risco" / "Usar menos" / "Dar um tempo ou parar"
  - Novo: manter.
  - Motivo: já seguem o padrão da pesquisa. Os outros textos é que devem usar estes nomes.
- `lib/prumo/configuracoes.ts:18`
  - Atual: "A prévia da mensagem aparece na tela bloqueada do celular. Ligue só se ninguém mais olha o seu celular."
  - Novo: "A mensagem aparece na tela bloqueada. Se mais alguém olha o seu celular, melhor deixar desligado."
  - Motivo: "Ligue" ao lado de WhatsApp se lê como telefonar.
- `lib/prumo/configuracoes.ts:19`
  - Atual: "O nome da aba vira \"Anotações\"."
  - Novo: "Quem olhar as abas do navegador não vê o nome Prumo. Vale só neste aparelho."
  - Motivo: diz para que serve.
- `lib/prumo/configuracoes.ts:29`
  - Atual: "Modo discreto neste aparelho"
  - Novo: "Trocar o nome da aba por \"Anotações\""
  - Motivo: igual à primeira entrada. Tirar do grupo "Avisos", porque não é aviso.
- `lib/prumo/configuracoes.ts:30-31`
  - Atual: "Avisos por e-mail" / "Avisos por WhatsApp"
  - Novo: "Avisar por e-mail quando abrir uma semana nova" / "Avisar também pelo WhatsApp"
  - Motivo: aviso de quê?
- `lib/prumo/configuracoes.ts:32`
  - Atual: "Usar o treino de conversa com inteligência artificial"
  - Novo: "Usar inteligência artificial no treino de conversa"
  - Motivo: do jeito atual parece que existe um treino sem IA.
- `lib/prumo/configuracoes.ts:33`
  - Atual: "Receber conteúdos e novidades da Margem por e-mail"
  - Novo: "Receber novidades da Margem por e-mail"
  - Motivo: mais curto.
- `lib/prumo/configuracoes.ts:38`
  - Atual: "Baixar meus dados" (sem explicação)
  - Novo: "Baixar meus dados", com uma linha embaixo: "Um arquivo com tudo o que você respondeu e anotou no Prumo."
  - Motivo: não dizia o que vem.
- `lib/prumo/configuracoes.ts:39`
  - Atual: "Apagar conta"
  - Novo: "Apagar minha conta"
  - Motivo: combina com "Baixar meus dados".
- `lib/prumo/configuracoes.ts:40-41`
  - Atual: "Sair e limpar" / "Tira deste aparelho o plano para a vontade, as respostas e a sua entrada. O que está na sua conta continua lá, e volta quando você entrar de novo."
  - Novo: "Sair deste aparelho" / "Sai da sua conta e apaga deste aparelho o plano e as respostas. O que está na conta volta quando você entrar de novo."
  - Motivo: "limpar" o quê? "Tira a sua entrada" ninguém fala.
- `lib/prumo/configuracoes.ts:47` **[P14]**
  - Atual: "Tudo o que você guardou no Prumo vai ser apagado: diagnóstico, diário, planos, combinados, check-ins e anotações. Não tem como desfazer. Se você comprou o programa, o registro do pagamento fica, sem ligação com você."
  - Novo: "Isso apaga tudo o que você respondeu e anotou no Prumo e encerra o seu acesso ao programa, mesmo pago. Não dá para desfazer. O registro do pagamento continua guardado, sem nada do que você respondeu."
  - Motivo: apagar **tira o acesso pago** (migração 0076), e a tela não avisava.
- `lib/prumo/configuracoes.ts:48`
  - Atual: "Apagar minha conta"
  - Novo: "Apagar para sempre"
  - Motivo: último botão antes de algo sem volta. Diz o peso.
- `lib/prumo/configuracoes.ts:50`
  - Atual: "Não foi possível apagar agora. Tente novamente."
  - Novo: "Não deu para apagar agora. Nada foi perdido. Tente de novo."
  - Motivo: tira a dúvida se apagou pela metade. Confirmar com quem mexe no código se a função desfaz tudo quando falha. Se não desfaz, tirar a frase do meio.
- `lib/prumo/configuracoes.ts:53`
  - Atual: "Ir para o início"
  - Novo: "Voltar ao site"
  - Motivo: a conta acabou de sumir, e "início" ficou ambíguo.
- `app/prumo/programa/configuracoes/ConfiguracoesPrumo.tsx:101` e `:138` (não existe texto)
  - Novo: "Não deu para salvar agora. Tente de novo." e "Não deu para baixar agora. Tente de novo."
  - Motivo: hoje a caixa volta sozinha, ou o arquivo não vem, sem nenhuma palavra.

Mantidos: "Configurações", "Minha meta", "Trocar meta", "Avisos", "Meus dados", "Apagar a sua conta do Prumo", "Voltar às configurações", "Sua conta do Prumo foi apagada.", "Se quiser voltar um dia, o diagnóstico grátis continua aberto.".

---

## 11. Precisa de ajuda agora (`/prumo/ajuda-agora`) **[NÍVEL 1 em tudo]**

- `app/prumo/ajuda-agora/page.tsx:24`
  - Atual: "Se você está passando mal ou pensando em se machucar, peça ajuda já. Você não precisa atravessar isso sem ninguém."
  - Novo: "Se você está passando mal, ligue 192. Se está pensando em se machucar, ligue 188, de graça, a qualquer hora."
  - Motivo: quem chega aqui precisa do número na primeira linha.
- `app/prumo/ajuda-agora/page.tsx:27` **[TESTE]**
  - Atual: "Quando ligar para o 192 na hora"
  - Novo: "Ligue 192 na hora se tiver um destes sinais"
  - Motivo: o título vira ordem, e a lista vira a condição.
- `components/prumo/CuidadosAjudaAgora.tsx:18-22` **[TESTE] [P11]**
  - Atual: "Se for parar de beber ou de tomar calmantes" / "Se você bebe todos os dias, ou usa calmantes ou remédios para dor há um tempo, parar de uma vez pode causar tremores, confusão e até convulsão. Fale antes com um médico, numa UBS ou com um psiquiatra parceiro."
  - Novo: "Antes de parar de beber ou de tomar calmante" / "Se você bebe todos os dias, ou toma calmante ou remédio para dor há um tempo, parar de uma vez pode causar tremores, confusão e até convulsão. Fale antes com um médico, no posto de saúde (UBS) ou com um psiquiatra parceiro."
  - Motivo: sigla explicada. Os links precisam parar de exigir login (ver desenho 3).
- `lib/prumo/ajuda.ts:11-12` **[TESTE]** (hoje sem título)
  - Atual: "Overdose de opioide ou de GHB, ou mistura de álcool, calmante, opioide, cetamina e inalante. Respiração muito lenta ou com pausas, pessoa que não acorda quando chamam, lábios ou pontas dos dedos arroxeados, ronco estranho." / "Ligue 192. Deite a pessoa de lado, solte a roupa do pescoço e fique junto até a ajuda chegar. Não dê nada para comer nem beber."
  - Novo: título "Se a respiração está muito lenta ou a pessoa não acorda" / "Outros sinais: pausas na respiração, ronco estranho, lábios ou pontas dos dedos arroxeados. Acontece com heroína, remédio forte para dor e GHB, ou com mistura de álcool, calmante, cetamina e inalante." / segundo parágrafo igual
  - Motivo: começa pelo que se vê. Quem está ajudando não sabe se é "opioide".
- `lib/prumo/ajuda.ts:15-16` **[TESTE]** (hoje sem título)
  - Atual: "Estimulante, MDMA e inalante. Dor no peito, falta de ar, convulsão, pele muito quente com confusão, ou desconfiança forte que não passa." / "Ligue 192 ou vá a uma UPA. Se foi inalante, diga isso para quem atender, porque muda o atendimento. Pensamento de se machucar: 188, a qualquer hora, de graça."
  - Novo: título "Se tem dor no peito, falta de ar ou corpo muito quente" / "Outros sinais: convulsão, confusão ou uma desconfiança forte que não passa. Acontece com cocaína, crack, metanfetamina, remédio para atenção, MDMA (bala) e inalantes, como lança-perfume." / "Ligue 192 ou vá a uma UPA. Se foi inalante, conte para quem atender, porque muda o atendimento. Se vier pensamento de se machucar, ligue 188, de graça, a qualquer hora."
  - Motivo: nomes que as pessoas usam, frases inteiras.
- `lib/prumo/limite-avisos.ts` (`rotuloOutrosCuidados`) **[TESTE]**
  - Atual: "Ver outros cuidados ({n})"
  - Novo: "Ver outras situações ({n})"
  - Motivo: dentro estão emergências, não cuidados. A frase também é usada no resultado: conferir com o revisor de lá.
- `lib/prumo/ajuda.ts:67`
  - Atual: "Serviço público do SUS para quem quer cuidar da relação com álcool e outras drogas, sem custo. Em muitas cidades, dá para chegar sem agendar."
  - Novo: "Serviço do SUS para quem usa álcool e outras drogas, de graça. Em muitas cidades, dá para chegar sem marcar hora."
  - Motivo: "cuidar da relação com" outra vez.
- `lib/prumo/ajuda.ts:73`
  - Atual: "A unidade de saúde do seu bairro, sem custo. Dá para pedir uma consulta e, se precisar, encaminhamento."
  - Novo: "O posto de saúde do seu bairro, de graça. Dá para marcar uma consulta e pedir para ir a um especialista."
  - Motivo: "encaminhamento" é palavra de guichê.

Mantidos: "Precisa de ajuda agora?", os 5 sinais da lista, SAMU e CVV.

---

## 12. Cuidados (`/prumo/cuidados`)

- `app/prumo/cuidados/CuidadosPrumo.tsx:31`
  - Atual: "Cuidados"
  - Novo: "Cuidados para usar com menos risco" / "Abertos, os do que você marcou no diagnóstico." quando vier do diagnóstico, ou "Escolha a substância para ver os cuidados." quando for a lista completa.
  - Motivo: título de uma palavra, sem dizer cuidados com o quê. Ver desenho 9.

---

## 13. Dúvidas (`lib/prumo/duvidas.ts`) **[NÍVEL 1 nas respostas de saúde]**

- `:129`
  - Atual: "Respostas curtas, feitas a partir do programa. Não substituem o atendimento de um profissional."
  - Novo: "Respostas curtas sobre a vontade, o uso e onde ter ajuda. Não substituem uma consulta."
  - Motivo: diz os assuntos. "Feitas a partir do programa" não interessa.
- `:130`
  - Atual: "Buscar uma dúvida"
  - Novo: "O que você quer saber?"
  - Motivo: ninguém busca uma dúvida.
- `:131`
  - Atual: "Nenhuma dúvida encontrada para essa busca. Tente outra palavra."
  - Novo: "Não achei nada com essas palavras. Tente uma só, como \"vontade\" ou \"médico\"."
  - Motivo: a busca exige todas as palavras, então o conselho útil é usar menos.
- `:132`
  - Atual: "Se a sua dúvida não está aqui, um psicólogo parceiro pode ajudar."
  - Novo: "Não achou? Um psicólogo parceiro pode responder numa sessão, paga à parte."
  - Motivo: faltava dizer que é pago.
- `:22`
  - Atual: "Se eu escorregar"
  - Novo: "Ver passo a passo"
  - Motivo: botão no infinitivo.
- `:23`
  - Atual: "Ver o que fazer"
  - Novo: "Ver ajuda agora"
  - Motivo: é o nome da página que abre.
- `:32-33`, "A vontade vai passar mesmo?"
  - Atual: "A vontade forte é uma resposta que o corpo aprendeu: um lugar, uma pessoa, um horário ou um sentimento viram sinal. Ela sobe, chega no pico e desce." / "Sem uso, costuma passar em menos de uma hora, mesmo quando parece que não vai passar. E cada vez que ela passa sem uso, você ganha mais uma prova de que dá para atravessar."
  - Novo: "Costuma passar em menos de uma hora, mesmo quando parece que não vai. Ela sobe, chega no pico e desce." / "Ela aparece porque o corpo aprendeu a ligar um lugar, uma pessoa, um horário ou um sentimento ao uso. Cada vez que passa sem você usar, você vê que dá."
  - Motivo: a resposta vem primeiro.
- `:42-43`, "O que fazer nos primeiros minutos da vontade?"
  - Atual: "Espere 15 minutos antes de decidir. Depois, veja de novo como está." / "Enquanto isso, mexa o corpo (andar, subir uma escada, tomar um banho, respirar devagar), fale com alguém (um \"oi\" já muda o momento) e lembre o que vem depois do uso, pensando no filme inteiro, não só no começo."
  - Novo: "Espere 15 minutos antes de decidir. Enquanto espera, faça uma destas coisas:" / "Ande, suba uma escada ou tome um banho. Mande um oi para alguém. Lembre como você costuma ficar no dia seguinte." / "Quando os 15 minutos acabarem, veja como a vontade está."
  - Motivo: parênteses dentro de lista não se leem na hora da vontade. "Filme inteiro" é metáfora sem explicação.
- `:50-53`
  - Atual: "O que é surfar a onda?" / "Em vez de brigar com a vontade ou ceder, dá para observar. Onde ela aparece no corpo? Está subindo, parada ou descendo?" / "Respire devagar e descreva para você o que sente, como quem olha uma onda da areia. Muita gente percebe que ela tem começo, meio e fim. Você não precisa vencer a onda: só deixar que ela passe."
  - Novo: "Dá para só esperar a vontade passar?" / "Dá. Preste atenção nela: onde aparece no corpo? Está subindo, parada ou descendo? Respire devagar e vá contando para você o que sente." / "Tem gente que chama isso de surfar a onda, porque a vontade sobe, fica um pouco e desce."
  - Motivo: ninguém pergunta o que é uma expressão que nunca ouviu. Não achei "surfar" nos módulos.
- `:61-62`, "A vontade pode vir num dia bom?"
  - Atual: "Pode. Nem todo risco vem da tristeza: dinheiro inesperado, uma comemoração e uma notícia boa também puxam para o uso." / "Deixe no plano o que fazer nesses dias: com quem comemorar, onde, e o que levar no lugar."
  - Novo: "Pode. Dinheiro que entrou, festa e notícia boa também dão vontade." / "Deixe no plano o que fazer nesses dias: com quem comemorar, onde e o que ter no lugar."
  - Motivo: mais curto, sem "risco vem da tristeza".
- `:71-72`, "Usei fora do que combinei. Estraguei tudo?"
  - Atual: "Não estragou. Uma escorregada é um uso fora do combinado, e o que aconteceu diz mais sobre a situação do que sobre quem você é. Também não é permissão para continuar: é informação para ajustar o plano." / "Pare onde está e saia do lugar, se der. Avise alguém do seu plano. Não decida nada grande nas próximas horas. No dia seguinte, olhe o que veio antes e em que ponto dava para virar."
  - Novo: "Não estragou. Usar uma vez fora do combinado não apaga o que você já fez." / "Agora, pare por aqui e saia do lugar, se der. Fale com alguém do seu plano. Deixe decisões grandes para depois." / "Amanhã, pense no que aconteceu antes e no que dá para fazer diferente."
  - Motivo: segue a ordem da pesquisa (tranquiliza, hoje, depois a situação) e corta dois "não é X, é Y".
- `:81-82`, "Posso parar de uma vez?" **[P11]**
  - Atual: "Depende da substância e de como foi o uso. Com álcool, calmantes e remédios para dormir, parar de uma vez depois de uso diário e pesado pode causar convulsão e confusão forte, e isso pode ser grave." / "Nesses casos, converse com um médico antes de parar. Se aparecer tremor forte, confusão, alucinação ou convulsão, ligue 192."
  - Novo: "Depende do que você usa e de quanto. Se você usa álcool, calmante ou remédio para dormir todo dia e em grande quantidade, parar de uma vez pode causar convulsão e confusão forte. É perigoso." / "Fale com um médico antes de parar. Se tiver tremor forte, confusão, convulsão, ou se começar a ver ou ouvir coisas que não existem, ligue 192."
  - Motivo: "uso diário e pesado" e "alucinação" em palavras comuns.
- `:91-92`, "Quando procurar mais ajuda?"
  - Atual: "Procure um serviço ou um profissional se o corpo reagir quando você fica sem usar, se as escorregadas se repetirem por duas semanas, se você passar mal por causa do uso, se o humor cair, o sono piorar muito ou vier vontade de sumir, ou se a meta parecer cada vez mais longe." / "Pedir mais ajuda não é fracasso do plano. É o plano funcionando."
  - Novo: "Procure um médico, um psicólogo ou o posto de saúde se o corpo reagir quando você fica sem usar, se passar mal por causa do uso ou se as escorregadas se repetirem por duas semanas." / "Vale procurar também se o humor cair, se o sono piorar muito ou se a sua meta parecer cada vez mais longe." / "Se vier vontade de sumir ou de se machucar, ligue 188 agora, de graça, a qualquer hora."
  - Motivo: uma frase de quase 60 palavras escondia "vontade de sumir" no meio, sem telefone. A última frase era "não é X, é Y".
- `:101`, "Passei mal depois de usar. E agora?"
  - Atual: "Se ainda estiver passando mal, ou alguém perto de você, ligue 192 agora: dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte são sinais de emergência."
  - Novo: "Ligue 192 agora se você, ou alguém perto, estiver com dificuldade para respirar, dor no peito, confusão forte, desmaio ou convulsão."
  - Motivo: a ordem primeiro.
- `:108-110`
  - Atual: "A vontade veio junto com vontade de me machucar. O que fazer?" / "Ligue 188 para conversar com o CVV, de graça e a qualquer hora. Se sentir que pode se machucar, ligue 192 e chame alguém de confiança para ficar com você."
  - Novo: "Estou com vontade de me machucar. O que eu faço?" / "Ligue 188 agora e converse com o CVV, de graça, a qualquer hora. Se achar que pode se machucar, ligue 192 e chame alguém de confiança para ficar com você."
  - Motivo: a pergunta usava "vontade" em dois sentidos.
- `:119-120`, "Onde buscar ajuda sem pagar?"
  - Atual: "O CAPS AD e a UBS fazem atendimento do SUS, sem custo, também para quando a vontade aperta muito. Grupos como Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos são gratuitos e dão com quem falar nos dias difíceis." / "O CVV, no 188, atende a qualquer hora, e o SAMU, no 192, atende emergências."
  - Novo: "O CAPS AD é o serviço do SUS para quem usa álcool e outras drogas. A UBS é o posto de saúde do bairro. Os dois são de graça." / "Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos também são de graça, com gente que passa pela mesma coisa." / "Para conversar a qualquer hora, ligue 188 (CVV). Em emergência, ligue 192 (SAMU)."
  - Motivo: siglas explicadas, e uma coisa por parágrafo.

---

## 14. E-mails, WhatsApp e páginas de aviso

- `lib/prumo/avisos-regras.ts:47` **[TESTE]**
  - Atual: "O seu acesso na Margem está liberado. A primeira leitura tem uns 7 minutos."
  - Novo: "O seu acesso está liberado. Para começar, tem um texto de uns 8 minutos."
  - Motivo: tempo igual ao do painel. "Acesso na Margem" soa errado.
- `lib/prumo/avisos-regras.ts:54-56` **[TESTE]**
  - Atual: "A leitura desta semana chegou" / "A leitura {n} já está disponível." / "Ler leitura {n}"
  - Novo: "A semana {n} já abriu" / "Já dá para ler o texto da semana {n}. Leva uns 8 minutos." / "Abrir programa"
  - Motivo: "Ler leitura" é feio, e o botão abre o painel, não o texto. Continua sem citar o nome do programa nem o assunto.
- Modelo de WhatsApp `margem_leitura_nova` (precisa de aprovação da Meta)
  - Atual: "A leitura {{1}} já está disponível: {{2}}"
  - Novo: "A semana {{1}} já abriu: {{2}}"
  - Motivo: igual ao e-mail.
- `app/api/prumo/avisos/parar/route.ts:27`
  - Atual: "Link inválido" / "Esse link não funciona mais. Para desligar os avisos, use as configurações, dentro do programa."
  - Novo: "Este link não funciona mais" / "Para desligar os avisos, abra o programa e vá em Configurações."
  - Motivo: "inválido" é linguagem de sistema.
- `app/api/prumo/avisos/parar/route.ts:30`
  - Atual: "Não deu para desligar agora" / "Tente de novo daqui a pouco, ou use as configurações, dentro do programa."
  - Novo: "Não deu para desligar agora" / "Tente de novo daqui a pouco, ou desligue em Configurações, dentro do programa."
  - Motivo: pequeno ajuste.
- `app/api/prumo/avisos/parar/route.ts:31`
  - Atual: "Pronto" / "Você não recebe mais estes avisos por {canal}. Para ligar de novo, use as configurações, dentro do programa."
  - Novo: "Avisos desligados" / "Você não recebe mais estes avisos por {canal}. Para ligar de novo, vá em Configurações, dentro do programa."
  - Motivo: "Pronto" não diz o que aconteceu.
- `docs/prumo/emails-supabase-auth.md`, modelo 1 (colado no painel do Supabase) **[P9]**
  - Atual: "Você pediu para entrar no Prumo com o e-mail {email}. É só tocar no botão abaixo."
  - Novo: "Você pediu para entrar no Prumo com o e-mail {email}. Toque no botão abaixo."
  - Motivo: "é só". Conferir também o assunto: os avisos escondem o nome Prumo, e estes três e-mails mostram.

Mantidos: assunto "Seu acesso está liberado", "Abrir programa", "Para não receber mais estes avisos, toque aqui.", "Abrir o programa", e o e-mail interno do contato da equipe (desligado). As outras rotas de `app/api/prumo` só devolvem códigos, sem texto na tela.

---

## Problemas de desenho dos exercícios

Problemas que trocar texto não resolve. Do mais grave ao menos.

1. **Alerta de autolesão fechado.** Quem contou que pensou em se machucar vê só uma linha "Avisos importantes" e precisa abrir para achar o 188 (`PainelPrumo.tsx:395-399`). Proposta: esse alerta fica sempre aberto no topo, com "Ligar 188" e "Ligar 192". A sanfona fica só para os outros dois avisos. O dono pediu a sanfona fechada em 22/12, então precisa da decisão dele [P12b].
2. **O painel perdeu metade das coisas.** A função `cartao()` (`PainelPrumo.tsx:262-388`) nunca é chamada. Sumiram do painel: plano da vontade, "Contar que usei", combinado, dias para marcar, registro em linha e a mensagem de volta depois de 14 dias. Textos que ficaram falsos:
   - `combinado.ts:117`: "Nos dias combinados, marque no painel como foi."
   - `plano-vontade.ts:210`: "Ele abre em um toque no topo do painel."
   - `modulo-01.md:283`, `modulo-02.md:202`, `modulo-03.md:194` e `modulo-04.md:239`
   - `EscalaPrumo.tsx` (tela de salvo): "No painel, no cartão da meta."
   
   O mais sério é o combinado: a pessoa combina os dias e **não achei tela em que ela marque se cumpriu**. Proposta: pôr na aba Hoje um cartão "Seu combinado desta semana" com os dias para marcar, e um atalho para o plano.
3. **Página de ajuda que pede login.** Em `CuidadosAjudaAgora.tsx:21-22`, os links usam `LinkProfissional` sem `aoAbrir` e vão para `/prumo/programa?profissionais=psiquiatra`. Quem não tem conta cai no login no meio de uma emergência. Proposta: descer até o carrossel da própria página ou ir para `/profissionais/psiquiatras`.
4. **Ajuda agora sem botão no topo.** O primeiro cartão manda ligar 192, mas o botão de ligar fica no fim da página. Proposta: "Ligar 192" e "Ligar 188" logo no primeiro cartão.
5. **O e-mail avisa semana que não abriu.** `avisarLeiturasDaSemana` olha só a data. Quem não terminou os 4 passos recebe "já está disponível" e encontra a semana fechada. Proposta: usar a mesma regra do painel (`liberacaoDaSemana`).
6. **Sessão paga sem telefone.** A tela promete "a central vai chamar você no WhatsApp", mas o número só existe se a pessoa ligou os avisos por WhatsApp. Nos outros casos a central recebe "não informado". Proposta: pedir o número na tela da sessão, ou trocar a promessa por "Chame a central no WhatsApp para combinar o horário", com o botão que já existe.
7. **Contar a semana no primeiro dia.** Dá para fazer os 4 passos em 20 minutos seguidos. A pessoa responde "como foi a semana" antes de a semana acontecer. Proposta: abrir o passo 4 alguns dias depois do passo 1 [P7b].
8. **Três telas de "Ir ao pagamento".** Valor, sessão, resumo, dados e só então o Pix. Proposta: juntar valor e resumo quando for só o programa.
9. **Página de cuidados sem entrada.** Não achei nenhum link para `/prumo/cuidados`. Além disso, quem marcou só álcool, maconha, cigarro ou apostas vê a lista inteira começando por GHB, porque não há bloco para esses casos. Proposta: ligar a página ao resultado e avisar quando não houver cuidados para o que a pessoa marcou.
10. **E-mail errado não tem volta.** Em `/prumo/conta`, depois de pedir o link, some o campo e só resta "Pedir outro link" para o mesmo endereço. Proposta: link "Trocar e-mail".
11. **Erros sem mensagem.** Configurações: a caixa volta sozinha, o arquivo não baixa, e a tela fica no esqueleto se a leitura falhar. Escolher psicólogo: se falhar, nada acontece. Checkout: com valor recusado, volta à primeira tela sem explicar.
12. **Dúvidas não fala do programa.** O hub promete "sobre a vontade e o programa", mas não há nenhuma sobre quando abre a próxima semana, trocar a meta, pedir devolução ou apagar a conta. Duas que já dá para escrever:
    - "Quando abre a próxima semana?" / "7 dias depois, se você já terminou os 4 passos da atual."
    - "Como troco a minha meta?" / "Em Configurações, toque em Trocar meta."
13. **"Selecionar" nos cartões do checkout.** O botão vem do `/plano` e é genérico. Precisa de uma opção no `CardPlano` para usar "Escolher este".
14. **"Meta" com dois sentidos.** O exercício da semana 7 (`EscalaPrumo`, `TEXTOS_META`, `painel.ts:344-346`) chama de "Sua meta" uma coisa pequena da semana. Pela regra nova, "meta" é só a do programa. Precisa de outro nome, a combinar com quem revisa a semana 7.

---

## Perguntas para o dono

1. **[P1]** O acesso é por 8 semanas, por 10 semanas ou sem prazo? O checkout diz 10 semanas, com "ferramentas vitalícias". A LP diz sem prazo. O código não corta nada.
2. **[P2]** Posso trocar "R$ 37 a R$ 147" por "R$ 47 a R$ 147"? R$ 37 só vale junto com a sessão, e o total aí começa em R$ 112.
3. **[P3]** Posso trocar "O Prumo com acompanhamento" por "O programa com a primeira sessão"? É uma sessão só.
4. **[P4]** Por onde a pessoa pede o dinheiro de volta no Prumo? A LP diz "num toque" e os termos dizem "no próprio programa", mas não há botão. Criar o botão ou dar um contato?
5. **[P5]** O jurídico confirma os textos de privacidade? Preciso saber se "Só eu vejo" é verdade e se posso dizer que as respostas do diagnóstico vão para a conta.
6. **[P6]** Para que serve hoje o contato pedido antes do resultado? O texto diz "só para avisar das vagas", e as vagas estão abertas.
7. **[P7]** Os títulos das semanas podem mudar, inclusive o da 4, que você trocou agora? **[P7b]** "Contar minha semana" deve esperar alguns dias para abrir?
8. **[P8]** Podemos dizer que o Prumo em si ainda não foi estudado? Seria mais honesto na pergunta "Isso funciona mesmo?".
9. **[P9]** Nomes que você já escolheu ou que valem para o site todo:
   - "Abrir plano para vontade" ou "Abrir meu plano"?
   - A aba "Ferramentas" pode virar "Exercícios"?
   - "Diagnóstico grátis" pode virar "Teste grátis"? A própria LP diz que o Prumo não dá diagnóstico.
   - Os e-mails de entrada podem mostrar o nome Prumo?
10. **[P10]** Menor de 18 pode fazer e comprar o programa?
11. **[P11]** Clínico: qual é a lista certa de remédios perigosos de parar de uma vez? A ajuda e a LP falam em remédio para dor. As dúvidas falam em remédio para dormir.
12. **[P12]** Os avisos por e-mail e WhatsApp estão ligados em produção? Se não, a primeira entrada promete algo que não chega. **[P12b]** Posso tirar o alerta de autolesão da sanfona e deixar sempre aberto?
13. **[P13]** Se o psicólogo indicar atendimento presencial ou médico, a sessão paga continua valendo?
14. **[P14]** Apagar a conta tira o acesso pago, sem devolução automática. É isso mesmo? Se for, a tela precisa avisar.

Além dessas: todos os textos marcados **[NÍVEL 1]** precisam da sua leitura antes de entrar.

---

## Textos travados por teste

Mudar o texto quebra o teste. Atualizar os dois juntos.

| Teste | O que trava |
|---|---|
| `scripts/prumo-painel.test.mjs:182` | texto do alerta de autolesão |
| `scripts/prumo-painel.test.mjs:184` | mensagem de volta (não aparece na tela hoje) |
| `scripts/prumo-painel.test.mjs:185` | "Você terminou as 8 semanas. Tudo continua aqui..." |
| `scripts/prumo-painel.test.mjs:186` | "O módulo 3 chega em 22 de dezembro." |
| `scripts/prumo-painel.test.mjs:270-272` | "Feito hoje. Continue registrando" e variações |
| `scripts/prumo-avisos.test.mjs:49-55` | assunto, texto e botão dos dois e-mails |
| `scripts/prumo-avisos.test.mjs:61` | proíbe "uso", "prumo", "droga", "álcool" e "aposta" nos e-mails (os novos passam) |
| `scripts/prumo-avisos.test.mjs:65` | rodapé "Para não receber mais estes avisos, toque aqui." |
| `scripts/prumo-cuidados.test.mjs:124-134` | os dois textos de emergência, iguais a `docs/prumo/P1b-fila.md:290` e `:292`. Mudar também a fila, e prever o título novo |
| `scripts/prumo-cuidados.test.mjs:146-150` | "Quando ligar para o 192 na hora", "Se for parar de beber ou de tomar calmantes", "parar de uma vez pode causar tremores, confusão e até" |
| `scripts/prumo-limite-avisos.test.mjs:125` | "Ver outros cuidados (3)" |
| `scripts/prumo-conta.test.mjs:125`, `:129`, `:131` | os três textos de aceite |
| `scripts/prumo-duvidas.test.mjs:21` | a busca "fissura passa" tem que achar a primeira dúvida (o texto novo mantém "passa") |
| `scripts/prumo-duvidas.test.mjs:43` | botão das dúvidas começa com "Abrir", "Ver" ou "Se eu" (os novos passam) |
| `scripts/prumo-sessao-paga.test.mjs:64` | texto depois de escolher o psicólogo |

A LP, a oferta, o checkout e as configurações não têm teste de texto que eu tenha achado.

---

## Nomes de conceitos

| Conceito | Nome proposto | Some da tela |
|---|---|---|
| O que a pessoa quer no programa | **meta** | |
| O que vai tentar nesta semana | **combinado** | meta da semana, limite |
| Tipos de combinado | **ficar dias sem usar** / **ter um máximo por dia** | dias sem usar, um limite por vez |
| Cada uma das 8 partes | **semana** | módulo, leitura |
| O que se lê | **texto** | leitura, módulo |
| As 4 coisas de cada semana | **passo** (ler o texto, fazer o exercício, anotar meu dia, contar minha semana) | check-in, registrar |
| Pergunta diária | **anotar meu dia** | diário, registro |
| Pergunta semanal | **contar minha semana** | check-in |
| Plano da vontade | **plano para a vontade** | plano para vontade, plano para quando a vontade apertar |
| Usar fora do combinado | **escorregar**, e a tela é **Se eu escorregar** | recaída, "Se escorregar" |
| Ficar aberto ou não | **abre** | libera, chega, disponível |
| Mapa | **mapa do uso** | mapa do meu padrão |
| O que puxa para o uso | **o que puxa você para o uso** | gatilho, padrão |
| Plano com uma sessão | **o programa com a primeira sessão** | com acompanhamento |
| Nome da aba trocado | **trocar o nome da aba por "Anotações"** | modo discreto |
| Dinheiro | **valor** | preço |
| Serviços | **posto de saúde (UBS)**, **CAPS AD** explicado na primeira vez | encaminhamento |
| Tempo por semana | **de 15 a 20 minutos**. Texto: **uns 8 minutos** | 5 a 7, 7, 15 minutos |

Sobre o tempo do texto: os módulos declaram 6 ou 7 minutos, e o painel mostra 8. Usei 8 para bater com o painel. O ideal é o painel ler o tempo do próprio módulo.

---

## Arquivos lidos

- `components/prumo/`: todos (`LpPrumo`, `OfertaPrumo`, `VagasPrumo`, `CabecalhoPrumo`, `BarraAbasPrumo`, `ItemPrumo`, `CuidadosAjudaAgora`, `LinkProfissional`, `CarrosselAvisos`, `MapaEmDegraus`, `TopoComProgresso`, `VoltarPrumo`, `BotaoCanalFaq`, `AlternarVagasPrumo`)
- `lib/prumo/`: `lp`, `oferta`, `vagas`, `painel`, `configuracoes`, `duvidas`, `ajuda`, `cuidados`, `avisos`, `avisos-regras`, `sessao`, `config`, `limite-link`, `limite-avisos`. Consultados para conferir: `checkin`, `combinado`, `plano-vontade`, `diagnostico`, `compra-servidor`
- `app/prumo/`: `page`, `layout`, `entrar`, `conta` e `conta/retorno`, `checkout`, `conta-apagada`, `cuidados`, `ajuda-agora`
- `app/prumo/programa/`: `PainelPrumo`, `useDadosDoPrograma`, `comecar`, `configuracoes` e `configuracoes/apagar`, `duvidas`, `sessao`. Consultados: `semanas`, `semana`, `ferramentas`, `escala`
- `app/api/prumo/`: rotas fora de `programa` (`avisos/parar`, `conta`, `sessao`, `perfil` e as demais, que só devolvem códigos)
- Compartilhados: `SeloDevolucao`, `ComoFuncionaOValor`, `EscolherPsicologo`, `CardPlano`, `TelaPix`, `FormularioDadosPix`, `ContadorPix`, `Accordion`, `ProgressoPasso`, `DiasDaMeta`, `lib/familia/oferta.ts`
- `docs/tom-de-voz.md`, `docs/prumo/prumo-desenho.md`, `docs/prumo/emails-supabase-auth.md`, `app/termos/page.tsx`, frontmatter de `content/prumo/modulos/*.md`, migrações 0074, 0076, 0077 e 0080
- `scripts/prumo-*.test.mjs` da minha parte. Li os testes, não rodei nenhum.
