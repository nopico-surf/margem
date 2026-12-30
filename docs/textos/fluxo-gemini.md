# Texto que vai ao ar: quem escreve é o Gemini

Vale para tela, mensagem, e-mail, post e roteiro. Decidido em 27/12/2026, porque o texto escrito só pelo Claude vinha ruim.

O Gemini escreve. O Claude dá o contexto, confere e critica. O Vitor decide.

## Onde

- Notebook "Margem textos": https://gemini.google.com/notebook/dc1f4824-157c-466e-bacb-8c4e2caca770
- Pelo navegador do app (o Vitor deixou logado). Não usar a API.
- Modelo **Neon** ("Análise mais profunda"). O notebook abre no Helium: trocar antes de enviar.
- O Enter envia a mensagem. Escrever o pedido sem quebra de linha, ou quebrar com Shift+Enter.

## Esforço

Sempre no mais alto: modelo **Neon** e, em "Nível de raciocínio" (menu do seletor de modo), **Alto**. O padrão volta para Baixo, então conferir que o botão do seletor diz "Neon Alto" antes de enviar (decidido em 27/12/2026).

## Roteiro de reel: o Gemini só polir, não cria

Decidido em 27/12/2026. **Obrigatório para todos os reels, de qualquer série, a partir de 27/12/2026.** Vale para o roteiro de narração de qualquer reel da Margem. O roteiro (pesquisa e estrutura) é escrito aqui; o Gemini só melhora a fluidez, o vocabulário e a linguagem para soar natural falado. Esta seção vale no lugar de "Não mandar primeira versão escrita pelo Claude" e de "Escreva duas versões".

Fluxo:
1. Roteiro pronto e conferido contra a pesquisa (só fato lido).
2. Mandar ao Gemini (Neon Alto) os roteiros inteiros com este pedido: "Revise [N] roteiros de narração de um reel da Margem (saúde mental e redução de danos). Você não cria nada: só melhora a fluidez, o vocabulário e a linguagem, para soar natural falado em voz alta. Não acrescente nem tire fato, nome, data, fonte, número ou pergunta. Mantenha a ordem dos blocos e as frases fixas. Números e datas por extenso. Sem travessão. Sem frase de efeito. Cada frase deve se entender sozinha. Devolva cada roteiro com o título e só o texto falado, e depois uma lista curta do que mudou."
3. O Claude confere o que voltou contra o roteiro: nenhum fato, nome, data, fonte ou número mudou, e nenhuma frase fixa foi tocada. O que mudou de fato é devolvido ao Gemini uma vez, com a frase e o motivo.
4. Passar por `leitor-sem-contexto`. Mostrar ao Vitor o antes e o depois, com o que o Gemini mudou.
5. Só depois do ok do Vitor gerar a narração.

**A versão do Gemini é sempre a última (pedido de 27/12/2026).** Qualquer corte, ajuste de duração ou mudança no texto acontece ANTES de mandar ao Gemini. Se o roteiro mudar depois que o Gemini revisou, ele revisa de novo. A narração só sai de um texto que acabou de passar por ele. Roteiro que vai ser cortado para caber no tempo: cortar primeiro, mandar depois.

**Teste de 27/12/2026 (roteiro do ep. 6, LSD, três versões num pedido só):** o Neon Alto raciocinou por cerca de 14 minutos e terminou com "Sou apenas um modelo de linguagem. Não posso ajudar com isso.", sem devolver texto. Não reescrever o pedido para driblar a recusa. Mandado só um roteiro (a V1) no mesmo pedido, o Neon Alto aceitou e respondeu em cerca de 5 minutos. **Regra: um roteiro por pedido.** Como V2 e V3 só mudam o gancho, a resposta e a frase final, polir só a V1 e levar o texto polido para as outras. Conferir o que o Gemini mexeu: ele trocou "é esta" por "é essa" na frase que fecha o loop e deixou um "ele" ambíguo ("a ponta dura que ele tem na pata"); os dois foram desfeitos.

**Recusa do Neon Alto, e como pedir (28/12/2026, pedido do Vitor: "pede de um jeito que ele vai conseguir fazer").** O pedido longo, com a lista de regras e "você não cria nada", foi recusado de novo ("Não consigo te ajudar com isso...") depois de uns 10 minutos, mesmo com um roteiro só. O que funcionou: pedido curto e em tom de conversa, dizendo que é um vídeo de educação em saúde, que a fala é de uma personagem, e só três pedidos (ficar natural em voz alta, manter informações, números, nomes e ordem, sem travessão), mais a lista do que mudou. Sem lista de frases fixas no pedido: o Claude confere depois e desfaz. Neste teste o Neon avisou "com muita demanda" e respondeu com outro modelo (Helium): conferir o rodapé da resposta e dizer ao Vitor qual modelo respondeu. O notebook "Margem textos" não aparecia na conta; usado o notebook "Margem".

## Antes de pedir

1. Ler `docs/expressoes.md` e `C:\Users\vitor\.claude\exemplos-de-texto.md`, e procurar no código como o site já diz aquilo.
2. Listar os fatos que o texto precisa ter. Fato de saúde ou de segurança vai inteiro, sem resumo.
3. Em texto de tela, contar os caracteres do que está no ar e mandar esse número como limite de cada item. Depois, pôr o texto novo na tela do celular e conferir que não ocupa mais linhas que o antigo (decidido em 27/12/2026: um título novo ficou gigante).
4. Considerar SEO e GEO sempre que fizer sentido (título, h1, h2, descrição, página pública, blog, legenda, vídeo): quais palavras de busca o texto tem hoje e quais precisa ter, e se a frase responde a pergunta sozinha para uma IA citar. Mandar isso no pedido.

Não mandar primeira versão escrita pelo Claude: o Gemini copia. Se o texto já existe no site, mandar o que está no ar.

**Nada é briefing do zero (Vitor, 30/12/2026).** Vale para todo texto, não só o do Prumo. Mesmo quando o bloco é novo, primeiro juntar como o site já fala do assunto (LP, telas em volta, textos aprovados) e pedir ao Gemini que **adapte** essas frases em versões novas. Mandar também o que a pessoa acabou de ver na tela, e o texto se liga a isso. Motivo: um bloco criado do zero ("O que é o programa Prumo") saiu frio e sem conversar com o resto do site.

Nunca mandar ao Gemini relato, resposta ou dado de quem usa a Margem.

## O pedido (preencher tudo)

> Preciso de um texto para [tela, mensagem, post] da Margem. [O que é o produto, em uma frase.]
>
> Quem lê: [quem é, onde está, como está se sentindo].
>
> Onde aparece: [título da tela, o que vem antes e o que vem depois].
>
> Depois de ler, a pessoa precisa [saber ou fazer o quê].
>
> Fatos que não podem mudar, faltar nem ganhar acréscimo: [lista].
>
> Texto que está no ar hoje: [texto, ou "não existe"]. O que está ruim nele: [crítica].
>
> Como escrever: do jeito que uma pessoa fala. Diga o fato ou a ação e pare, sem frase de efeito no final. Sem "não é isso, é aquilo". Sem travessão. Sem nome inventado para as coisas. Toda frase se entende sozinha. Não culpe, não assuste e não prometa resultado. Se falar de quem usa, "pessoa que faz uso", nunca "viciado" ou "dependente".
>
> Como a Margem já diz: [expressões que se aplicam] e [um ou dois textos aprovados, da lista abaixo].
>
> Escreva duas versões. Entregue só as duas versões.

## O que o Claude confere

1. Todos os fatos estão lá, sem mudança e sem acréscimo.
2. Regras do `CLAUDE.md`: travessão, CTA, promessa, culpa, expressões já usadas no site.
3. Frase que só se entende com contexto de fora.

Achou problema: devolver ao Gemini **uma vez**, dizendo a frase e o motivo. O Claude não reescreve o estilo por conta própria.

Depois, passar pelo subagente `leitor-sem-contexto` com a tela inteira, e não a frase solta. O leitor reprova muita coisa: serve para achar frase confusa, não para decidir.

## Mostrar ao Vitor

No máximo duas versões, com a recomendada primeiro, e uma linha dizendo o que o leitor reprovou. Ele critica, a crítica volta ao Gemini. Texto que ele aprovar entra na lista abaixo. Reclamação nova entra em `exemplos-de-texto.md`.

Sempre com o texto antigo ao lado do novo, inclusive em descrição do Google, e com o bloco inteiro como aparece na tela: título, texto e botão. Sem isso o Vitor não consegue julgar (27/12/2026).

## Textos aprovados

**Tela, agendamento (redação do Vitor):**
"Depois do pagamento, os dias e horários selecionados vão para {nome} em uma mensagem no WhatsApp. Caso não dê nesses, ela responde com outras opções próximas das que você sugeriu."

**Tela, Prumo, "Quando buscar mais ajuda" (Gemini Neon, aprovado em 27/12/2026):**
"Procure um serviço ou um profissional se:
- Seu corpo reagir quando você fica sem usar, por exemplo, com tremor, suor ou coração disparado.
- As escorregadas se repetirem por duas semanas.
- Você passar mal por causa do uso.
- O humor cair, o sono piorar muito ou vier vontade de sumir.
- A meta parecer cada vez mais longe.

Se vier vontade de sumir, ligue 188 agora.

Procurar mais ajuda faz parte do plano."

**Reel (redação do Vitor):**
"Na margem, tem psiquiatras e psicologos com atendimento em valor social"

**Texto que já está no ar não precisa passar pelo Gemini (Vitor, 30/12/2026).** Se o texto novo só copia frases do site, ajustando o mínimo (ex.: terceira pessoa), vai direto.
