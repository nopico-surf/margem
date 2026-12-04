# Fila: "Como funciona" dos profissionais e página própria de psiquiatras

Rodada de 03/12/2026. Origem: conteúdo aprovado pelo fundador em `docs/profissionais/como-funciona-conteudo.md` (v2).

## Como trabalhar nesta fila

1. Leia só este topo e o índice. Crie uma subtarefa por linha do índice, na ordem.
2. Faça cada tarefa com um subagente, no `model` e no `effort` da coluna "Modelo e esforço". Passe para o subagente só a seção da tarefa (procure pelo título "## Txx") e os arquivos que ela cita. A conversa principal coordena em sonnet · medium: confere o critério de aceite e atualiza o índice. Ninguém relê o arquivo inteiro.
3. Ao terminar cada tarefa: `npm run lint`, `npm test`, conferir o critério de aceite e trocar o status no índice para "feito em DD/MM".
4. Telas novas seguem o padrão que já existe no código e vão direto para o Code. Ao terminar uma tela, mostre um print dela no celular (375px). Só passa pelo Claude Design se o fundador pedir.
5. [CONFIGURAÇÃO EXTERNA]: nenhuma nesta fila.
6. [PENDÊNCIA DO FUNDADOR]: decisão que só o fundador toma. Anote o que falta e siga para a próxima.

**Regras do CLAUDE.md nesta fila.**
- O plano de até 10 linhas da seção 10 é mostrado **uma vez, para a fila inteira**, antes da T01. Com o ok, as tarefas seguem sem novo plano.
- Autorização de componente novo (seção 10): **dada pelo fundador nesta fila** para dois componentes de composição, `SecaoComoFunciona` e `FaqProfissionais`, e para um terceiro, `ComoFuncionaComProfissional`. Os três só juntam componentes que já existem e estão no `/ui`: `CardHomeHeader`, `CardsLp`, `CardHeader`, `Accordion`, `BlocoComImagem`, `ActionRow`, `Button`, `Marquee`. Nenhum componente visual novo. Por isso a varredura no Figma não é necessária nesta fila.
- Zero invenção (seção 10): todo texto de tela sai de `docs/profissionais/como-funciona-conteudo.md`, palavra por palavra. Onde uma tarefa abaixo diz algo diferente do arquivo de conteúdo sobre formato, vale a tarefa. Texto, sempre o do arquivo.
- Nada passa pelo Gemini.

**A linha que o fundador cola no Code:** "Leia `docs/profissionais/como-funciona-fila.md` e siga as instruções do topo."

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Textos da seção num arquivo de dados | nada | sonnet · low | feito em 03/12 |
| T02 | Página própria `/profissionais/psiquiatras` | T01 | opus · high | feito em 03/12 |
| T03 | Seção "Como funciona" completa em `/profissionais` e `/profissionais/psiquiatras` | T01, T02 | sonnet · high | feito em 03/12 |
| T04 | "Como funciona" e FAQ na página de cada profissional | T03 | sonnet · medium | feito em 03/12 |
| T05 | Mensagem do WhatsApp sem "o(a)" e com espaço para o horário | nada | sonnet · low | feito em 03/12 |
| T06 | Fechamento: varredura de texto, HTML sem JavaScript e prints | T01 a T05 | haiku · low | feito em 03/12 |

---

## T01: Textos da seção num arquivo de dados

**Modelo e esforço:** sonnet · low. É copiar texto pronto para um arquivo de dados, sem lógica.

Hoje o texto existe só em `docs/profissionais/como-funciona-conteudo.md`. As telas das próximas tarefas leem tudo de um arquivo só, para o texto não se espalhar em JSX.

**Código**

Criar `lib/profissionais/como-funciona.ts`, sem `"use client"` (vai ser lido por componente de servidor), com constantes tipadas para:

- **A1 a A14** da Parte A do arquivo de conteúdo, na ordem, cada bloco com seus títulos, parágrafos, itens e rótulos de botão.
- **Parte B** (B1 e B2), com as variantes de psicólogo e de psiquiatra separadas. Onde o texto tem `{{nome}}`, exportar função que recebe o nome, por exemplo `passosComProfissional(nome, especialidade)`.
- **FAQ (A13)** no mesmo formato de `GRUPOS_FAQ` de `app/familia/page.tsx:109-112`: `{ titulo, perguntas: [{ pergunta, resposta, link? }] }`, com parágrafos separados por `\n`.
- **Fontes (A14)** como lista `{ rotulo, url }`. Quando a linha do arquivo traz duas URLs separadas por " · ", vira dois itens com o mesmo rótulo seguido de " (1)" e " (2)".
- **Títulos e H1 das abas**, usados pela T02:
  - `TITULO_PSICOLOGOS = "Psicólogos e psiquiatras online com valor social | Margem"`
  - `DESCRICAO_PSICOLOGOS = "Atendimento online para álcool, outras drogas, apostas e saúde mental. Você escolhe quanto pagar, de R$ 60 a R$ 290, e o tempo da sessão é o mesmo."`
  - `TITULO_PSIQUIATRAS = "Psiquiatras online com valor social | Margem"`
  - `DESCRICAO_PSIQUIATRAS = "Consultas online com psiquiatras e médicos que entendem de álcool, outras drogas e apostas. Você escolhe quanto pagar, de R$ 110 a R$ 290."`
  - `H1_PSICOLOGOS = "Profissionais que podem ajudar"` (o de hoje, não muda)
  - `H1_PSIQUIATRAS = "Médicos e psiquiatras que podem ajudar"`
- **Links dos botões:**
  - "Ver psicólogos": `/profissionais`
  - "Ver psiquiatras": `/profissionais/psiquiatras`
  - "Conhecer o Fôlego": `/familia`
  - "Ver redes de apoio públicas": `/redes-de-apoio?tipo=publicas`
  - "Entender como funciona o atendimento": `/profissionais#como-funciona`

**Fica fora do arquivo de dados:** as notas em itálico (são de formato), as Partes C, D e E, o "Botão: Fechar" do painel de valor (vira sanfona na T03) e os rótulos internos de bloco ("A1 ·", "Card 1 ·"). O título de cada card de A3 é o nome sem o prefixo: "Álcool e outras drogas", "Apostas", "Pra quem está perto".

**Critério de aceite**
- Todo texto de A1 a A14 e de B1 e B2 está no arquivo, idêntico ao de `docs/profissionais/como-funciona-conteudo.md` (conferir por amostragem de 10 frases, uma de cada bloco).
- Nenhum travessão no arquivo (`grep -n "—\|–"` vazio).
- O arquivo compila (`npx tsc --noEmit` sem erro novo).

---

## T02: Página própria `/profissionais/psiquiatras`

**Modelo e esforço:** opus · high. Mexe em rota, redirect permanente, estado da aba no cliente e HTML pré-renderizado ao mesmo tempo, e um erro aqui derruba links que já circulam.

Pré-requisito: T01.

**O problema de hoje.** A aba de psiquiatras não existe para o Google:
- `app/profissionais/aba-psiquiatras/page.tsx:5` reexporta o `metadata` de `/profissionais`: mesmo título, mesma descrição e canonical `/profissionais` (`app/profissionais/page.tsx:11`).
- A URL pública é `/profissionais?especialidade=medicos-psiquiatras`, servida por rewrite (`next.config.mjs:41-50`).
- O H1 é o mesmo nas duas abas (`app/profissionais/ProfissionaisCliente.tsx:118`).

**Código**

1. **Rota.** Trocar a pasta `app/profissionais/aba-psiquiatras/` por `app/profissionais/psiquiatras/page.tsx`. Segmento estático ganha do `[slug]`. Metadata própria, lida de `lib/profissionais/como-funciona.ts`: `title: TITULO_PSIQUIATRAS`, `description: DESCRICAO_PSIQUIATRAS`, `alternates: { canonical: "/profissionais/psiquiatras" }`, `openGraph` no mesmo formato de `app/profissionais/page.tsx:12`. Continua renderizando `<ProfissionaisPagina especialidadeInicial="psiquiatra" />`.
2. **Metadata de `/profissionais`.** `app/profissionais/page.tsx:5-6` passa a usar `TITULO_PSICOLOGOS` e `DESCRICAO_PSICOLOGOS`. O canonical continua `/profissionais`. O layout raiz não tem template de título (`app/layout.tsx:27`), por isso o "| Margem" já vem nas constantes.
3. **Redirect no lugar do rewrite.** Em `next.config.mjs`, apagar o bloco `rewrites()` inteiro (linhas 38-51) e acrescentar em `redirects()` (linhas 29-37):
   ```js
   // A aba de psiquiatras virou página própria em 03/12/2026 (fila como-funciona, T02).
   {
     source: "/profissionais",
     has: [{ type: "query", key: "especialidade", value: "(medicos-psiquiatras|psiquiatra)" }],
     destination: "/profissionais/psiquiatras",
     permanent: true,
   },
   ```
   Antes, conferir na documentação do Next 16 do próprio repositório se o redirect repassa a query para o destino. Se repassar, a URL chega como `/profissionais/psiquiatras?especialidade=...` e o item 5 limpa. **Não** criar redirect para `?especialidade=psicologo` → `/profissionais`: com a query repassada, vira laço infinito.
4. **URL de cada aba.** `components/conversa/FiltroEspecialidade.tsx:21-23`: `urlDaEspecialidade` passa a devolver `/profissionais` para `psicologo` e `/profissionais/psiquiatras` para `psiquiatra`. `especialidadeDaUrl` fica como está, para ler link antigo.
5. **Estado da aba no cliente.** Em `app/profissionais/ProfissionaisCliente.tsx`:
   - Linhas 40-43: se a URL tiver `?especialidade=`, depois de aplicar a aba, trocar o endereço pelo limpo com `window.history.replaceState(null, "", urlDaEspecialidade(aba))`.
   - Linhas 82-85 (`trocarEspecialidade`): além do `replaceState` (que já passa a usar o caminho novo), atualizar `document.title` para `TITULO_PSICOLOGOS` ou `TITULO_PSIQUIATRAS`.
   - Linha 118: o H1 segue a aba. `H1_PSICOLOGOS` para psicólogos, `H1_PSIQUIATRAS` para psiquiatras.
   - Conferir `ProfissionaisCarregando.tsx`: se ele mostra o H1 no esqueleto, aplicar a mesma regra, para o título não trocar quando os cards entram.
6. **Links fixos para o endereço antigo.**
   - `components/layout/Footer.tsx:73`: `href="/profissionais/psiquiatras"`.
   - `app/sitemap.ts:14`: acrescentar logo abaixo `{ url: "https://www.somosmargem.com.br/profissionais/psiquiatras" },`.
   - Varredura no repositório inteiro (`app`, `components`, `lib`, `content`, `docs` não): `grep -rn "especialidade=medicos-psiquiatras\|especialidade=psiquiatra\|aba-psiquiatras"`. Todo link encontrado passa a usar `urlDaEspecialidade("psiquiatra")` ou o caminho novo. `components/layout/SideMenu.tsx:40` e `:77` já usam `urlDaEspecialidade` e se resolvem pelo item 4.
7. **Endereço reservado.** Em `lib/slug-profissional.ts:3-10`, `slugDoNome`: se o resultado for `psiquiatras`, devolver `psiquiatras-perfil`. Fica em `slugDoNome` e não em `slugsDosProfissionais` porque o card monta o link direto com `slugDoNome` (`components/conversa/CardProfissionaisCompleto.tsx:95`). Comentário de uma linha explicando o porquê.

**Critério de aceite** (com `npm run build && npm start`)
- `curl -sI "http://localhost:3000/profissionais?especialidade=medicos-psiquiatras"` responde 308 com `location` em `/profissionais/psiquiatras`. O mesmo com `?especialidade=psiquiatra`.
- `curl -s http://localhost:3000/profissionais/psiquiatras` traz no HTML, sem JavaScript: `<title>` com `TITULO_PSIQUIATRAS`, `<link rel="canonical"` terminando em `/profissionais/psiquiatras`, H1 "Médicos e psiquiatras que podem ajudar" e os nomes dos médicos cadastrados.
- `curl -s http://localhost:3000/profissionais` traz `TITULO_PSICOLOGOS`, canonical `/profissionais` e o H1 de hoje.
- Na tela, trocar de aba muda o endereço, o título da aba do navegador e o H1, sem recarregar. Recarregar em qualquer aba mantém a aba certa.
- `/profissionais/samantha` (ou qualquer perfil) continua abrindo.
- A pasta `app/profissionais/aba-psiquiatras/` não existe mais e o build não reclama de rota.

---

## T03: Seção "Como funciona" completa em `/profissionais` e `/profissionais/psiquiatras`

**Modelo e esforço:** sonnet · high. Tela nova longa no padrão que já existe, montada só com componentes do repositório.

Pré-requisito: T01 e T02.

**Onde entra.** Abaixo da grade de cards e acima do `<Footer />` (`app/profissionais/ProfissionaisCliente.tsx:149-151`), nas duas abas. O texto precisa estar no HTML que o servidor entrega, então a seção **não** nasce dentro do componente de cliente:
- `ProfissionaisCliente` ganha a prop `children?: ReactNode`, renderizada logo antes do `<Footer />`.
- `ProfissionaisPagina` (`app/profissionais/ProfissionaisPagina.tsx:12-15`) passa `<SecaoComoFunciona />` como filho. Também no fallback do `Suspense`, se o `ProfissionaisCarregando` tiver rodapé, para a seção não sumir enquanto a lista carrega.

**Código**

Criar `components/profissionais/SecaoComoFunciona.tsx` (componente de servidor, sem `"use client"`) e `components/profissionais/FaqProfissionais.tsx` (servidor; o `Accordion` já é cliente por dentro). Os dois leem tudo de `lib/profissionais/como-funciona.ts`.

Envoltório: `<section id="como-funciona" className="profissionais-como-funciona">`. As classes de layout `familia-lp-secao`, `familia-lp-grade`, `familia-lp-grade-2`, `familia-lp-faixa-verde`, `familia-lp-faq` e `familia-lp-faq-subtitulo` são globais (`app/globals.css:29`) e servem aqui. O que em `app/familia-lp.css` depende do pai `.familia-lp` (o zerar de margem da linha 12 e o subtítulo da FAQ da linha 87) é repetido para `.profissionais-como-funciona` em `app/profissionais.css`, só com tokens. **Não** usar a classe `.familia-lp` no envoltório: ela traz o espaço da barra fixa do Fôlego.

Bloco por bloco (os títulos de bloco são H2 com `className="home-secao-titulo"`, como em `app/familia/page.tsx:299`):

| Bloco | Como montar |
|---|---|
| A1 | Faixa verde, igual ao "Como funciona" da /familia (`app/familia/page.tsx:314-324`): rótulo (`text-small-regular`), H2, parágrafo e os 4 passos em `CardHomeHeader` dentro de `ActionRow`, com `acao={null}`. Ícones, só os que já existem: passo 1 `GlifoPsychology`; passo 2 o ícone de WhatsApp de `components/icons` (`IconeAgendarWhatsapp`), nunca o de telefone; passo 3 um glifo de vídeo ou tela de `components/icons/glifos.tsx`, e na falta `GlifoForum`; passo 4 um glifo de dinheiro, e na falta `GlifoFactCheck`. Depois, os botões "Ver psicólogos" e "Ver psiquiatras", no padrão do `ctaDoBloco` da /familia (`app/familia/page.tsx:275-281`). |
| A2 | H2 "O valor muda. O cuidado, não.", a linha "Mesmo tempo · Mesmo profissional · Mesmo sigilo" em `text-large`, e um `Accordion` com título "Entender como funciona o valor" e os parágrafos do painel. É sanfona no lugar do modal com "Fechar" do arquivo de conteúdo: o texto fica no HTML e não precisa de componente novo. |
| A3 | H2, parágrafo e 3 cards em grade (1 coluna no celular, 3 a partir do desktop; se não houver classe de 3 colunas, criar `.profissionais-como-grade-3` em `app/profissionais.css` com tokens). Cada card é um `<article>` com H3 e dois `CardHeader variante="cartao"`, "Na psicologia" e "Na psiquiatria". Se o `CardHeader` não aceitar mais de um parágrafo, os parágrafos seguintes entram logo abaixo como `<p className="text-medium-regular">`. No card 3, o botão `transparent` "Conhecer o Fôlego". |
| A4 | H2 e dois `<article>` lado a lado (`familia-lp-grade-2`), "Psicólogo" e "Psiquiatra". Dentro de cada um, uma lista de definição (`<dl>`) com os 5 rótulos da tabela do arquivo de conteúdo em `<dt>` e os valores em `<dd>`, com as classes de texto que já existem. Depois, os três parágrafos. |
| A5 | H2, parágrafo, 5 `CardsLp` com `icone={null}` (Onde tem evidência, No uso de outras drogas, Na saúde mental, Cuidados, Como funciona no Brasil) e o parágrafo final. Sem botão. |
| A6 | H2, os dois parágrafos e 5 `CardsLp` com `icone={null}`. |
| A7 | H2, parágrafo, lista `<ul>` com o nome em `<strong>`, e os dois parágrafos finais. |
| A8 | `Marquee` com os 6 títulos (como `app/familia/page.tsx:327`), H2, parágrafo e 6 `CardsLp`. |
| A9 e A10 | Dois `BlocoComImagem variante="bloco"` com `CardHeader`, lado a lado, como `app/familia/page.tsx:354-368`. Depois, os botões "Ver psicólogos" e "Ver psiquiatras". |
| A11 | H2, `<ul>` com o nome do serviço em `<strong>`, e o botão `transparent` "Ver redes de apoio públicas". |
| A12 | H2 e `<ul>` simples. Sem caixinha de marcar: lista de texto. |
| A13 | `<FaqProfissionais />`: H2 "Perguntas frequentes", um H3 por grupo e um `Accordion` por pergunta, com a resposta quebrada em parágrafos por `\n`, igual a `app/familia/page.tsx:395-421`. As respostas ficam no HTML (o `Accordion` usa `<details>`). |
| A14 | `Accordion` "De onde vêm esses números" com `<ol>` de links, `target="_blank" rel="noopener noreferrer"`. |

**Dados estruturados.** Em `app/profissionais/page.tsx`, um `<script type="application/ld+json">` com `FAQPage` montado do mesmo array da FAQ, no mesmo formato de escape de `app/profissionais/[slug]/page.tsx:103`. **Só** em `/profissionais`: nem em `/profissionais/psiquiatras` nem nos perfis, para a mesma marcação não se repetir em várias URLs.

**Orientação de tela.** É texto longo de leitura: ritmo da LP do Fôlego, com respiro entre blocos e nada competindo com os cards de profissionais lá em cima. O que precisa chamar atenção: os 4 passos (A1) e a linha do valor (A2). O que não pode chamar atenção: as fontes (A14), que ficam recolhidas e em texto pequeno. Sem imagem nova, sem cor nova.

**Critério de aceite**
- `curl -s http://localhost:3000/profissionais` (build de produção) traz no HTML: o H2 "Como funciona o atendimento online na Margem", a frase "Pra cocaína e crack aconteceu o contrário: a fissura aumentou." e a resposta de "Como eu pago?". O mesmo em `/profissionais/psiquiatras`.
- O JSON-LD `FAQPage` aparece em `/profissionais` e não aparece em `/profissionais/psiquiatras`.
- `/profissionais#como-funciona` rola até a seção.
- Todo texto confere com `docs/profissionais/como-funciona-conteudo.md`.
- Print em 375px da seção inteira, mais um em desktop.
- `npm run lint` sem regressão (nada de px ou hex cru novo).

---

## T04: "Como funciona" e FAQ na página de cada profissional

**Modelo e esforço:** sonnet · medium. Reaproveita o que a T03 criou, com uma variação por especialidade.

Pré-requisito: T03.

**Onde entra.** Em `app/profissionais/[slug]/ProfissionalDetalhe.tsx`, depois do bloco `profissional-sobre` (linhas 205-211) e ainda dentro de `profissional-conteudo`, antes do `<Footer />` (linha 214). Mesmo esquema da T03: `ProfissionalDetalhe` ganha `children?: ReactNode`, e `app/profissionais/[slug]/page.tsx:104-108` passa o conteúdo pronto do servidor.

**Código**

Criar `components/profissionais/ComoFuncionaComProfissional.tsx` (servidor), que recebe `profissional` e monta, nesta ordem:

1. **B1:** H2 "Como funciona com {nome}" e os 4 passos em `CardHomeHeader` com `acao={null}`, os mesmos ícones da A1. Textos da variante pela especialidade: `psicologo` usa a de psicólogo; `psiquiatra` usa a de psiquiatra (vale também para médico com outro `especialidade_rotulo`, como medicina de família).
2. **B2:** um parágrafo com a linha da variante.
3. **Link** `transparent` "Entender como funciona o atendimento" → `/profissionais#como-funciona`.
4. **`<FaqProfissionais />`**, a mesma da T03, inteira.

`{nome}` é `profissional.nome`, como está no cadastro.

Para `assistente_social`, só o item 4 (a FAQ). B1 e B2 falam de valor e de sessão, e a página já esconde a faixa de valor para essa especialidade (`ProfissionalDetalhe.tsx:189`).

Sem `FAQPage` aqui: o JSON-LD `Person` de `page.tsx:74-96` continua como está.

No celular, a barra fixa "Agendar por WhatsApp" (`ProfissionalDetalhe.tsx:216`) não pode cobrir a última pergunta da FAQ: conferir o espaço do fim da página.

**Critério de aceite**
- `curl -s http://localhost:3000/profissionais/samantha` traz "Como funciona com Samantha", "Cada sessão tem 50 minutos." e as respostas da FAQ no HTML.
- Num perfil de médico, o passo 3 diz "A consulta dura de 30 a 50 minutos" e o B2 é o de psiquiatra.
- O link leva para a seção da T03, na altura certa.
- Prints em 375px de um perfil de psicólogo e de um de médico, com a FAQ aberta numa pergunta.

---

## T05: Mensagem do WhatsApp sem "o(a)" e com espaço para o horário

**Modelo e esforço:** sonnet · low. Troca de duas strings.

Hoje (`components/conversa/CardProfissionaisCompleto.tsx:45-47`) as duas mensagens dizem "Achei o(a) {nome}". O agendamento agora é a pessoa mandando os horários, e a mensagem já deixa isso pronto.

**Textos**

Linha 47 (mensagem padrão):
```
Olá! Achei ${profissional.nome} na Margem e queria agendar uma sessão. Os horários que ficam bons pra mim são: 
```

Linha 46 (quem vem do Fôlego):
```
Olá! Achei ${profissional.nome} na Margem. Estou fazendo o programa para familiares e queria agendar uma sessão para mim. Os horários que ficam bons pra mim são: 
```

As duas terminam com um espaço depois dos dois-pontos, para o cursor já ficar no ponto de escrever.

**Critério de aceite**
- `grep -rn "o(a)" components lib app` não encontra nada nas mensagens de WhatsApp.
- Tocar em "Agendar por WhatsApp" num perfil abre o WhatsApp com a mensagem nova (conferir o `?text=` decodificado).

---

## T06: Fechamento

**Modelo e esforço:** haiku · low. É conferir e registrar, sem escrever código novo.

Pré-requisito: T01 a T05.

1. Nos arquivos criados ou mexidos nesta fila, `grep -n "—\|–"` e `grep -n -i "viciad\|alcoólatra\|drogad\|jornada\|transform\|empoder\|resgat\|basta\|é só"`. Tudo vazio, ou cada ocorrência explicada (nome de arquivo e comentário de código não contam).
2. `npm run lint`, `npm test` e `npm run build` sem erro.
3. Com `npm start`, conferir com `curl` os quatro endereços (`/profissionais`, `/profissionais/psiquiatras`, um perfil de psicólogo, um perfil de médico): a seção e a FAQ aparecem no HTML sem JavaScript.
4. Prints em 375px dos quatro endereços, rolando até a FAQ.
5. Atualizar o índice desta fila e mandar ao fundador: o que foi feito, os prints e qualquer coisa anotada como [PENDÊNCIA DO FUNDADOR].
