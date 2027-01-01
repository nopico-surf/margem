# Componentes da Margem

Levantado em 18/09/2026, varrendo os quatro arquivos do Figma e o código.
O Figma é a fonte de verdade sobre o que existe. O código é a fonte de verdade sobre o que está implementado.

---

## 1. Onde fica cada coisa

| Arquivo | File key | O que tem |
|---|---|---|
| **Margem System** | `9YYcL4yrp6oB65cJFbLPRf` | O design system. 260 variáveis, 21 estilos de texto, 3 de efeito, 30 páginas de componente. |
| **Experiência do produto** | `h1TYaQfUXC8FdbWkY6tkLd` | Telas montadas e os componentes da home. |
| **Ícones** | `PPrJDgaNCTx52XSQSVcopK` | Biblioteca Material Symbols inteira, 2.669 componentes. Não é da Margem. |
| **Emojis** | `biLPoOkfG2vQJTP4DqdaX9` | 8 emojis usados no produto. |

---

## 2. Como nomear

### Componente

Português, minúsculo, com hífen, **sem acento**. Sem acento porque o nome precisa virar arquivo e classe no código sem tradução.

```
card-profissional        certo
Card profissional        errado
card_profissional        errado
cards-instituições       errado, acento
Component 1              errado, é nome de cópia
Frame 143                errado, é nome de cópia
Além disso você pode ver errado, é copy da tela, não nome de componente
```

Primitivo genérico de UI continua em inglês, porque é vocabulário de interface e não de domínio da Margem: `button`, `badge`, `alert`, `divider`, `checkbox`, `input-text`, `text-area`, `avatar`, `header`, `loader`, `filter`, `logo`, `scroll-bar`.

Componente que carrega domínio da Margem vai em português: `card-profissional`, `cards-servicos-publicos`, `passos-reais`, `proximos-passos`, `menu-contatos`, `feedback-utilidade-pergunta`.

O prefixo `_` marca componente base, que existe para ser composto e não para ser usado direto na tela.

### Propriedade e variante

Propriedade em minúscula, uma palavra quando der. Valor em minúscula, com hífen.

```
state=default            certo
size=x-small             certo
Property 1=Default       errado, Property 1 é o nome que o Figma dá quando ninguém nomeou
state=Variant2           errado, é valor auto-gerado
State=Default            errado, maiúscula
```

Nomes de propriedade em uso hoje: `state`, `size`, `color`, `style`, `shape`, `mode`, `variant`, `function`, `padding`, `alignment`, `radius-full`, `interaction`, `servico`, `instituicao`.

Valores de estado padronizados: `default`, `hover`, `pressed`, `focus`, `disabled`, `loading`, `error`, `filled`, `selected`, `checked`, `sticky`, `complete`.

### Ícone

**Nunca inventar nome de ícone.** O nome vem do arquivo Ícones, que é a biblioteca Material Symbols e usa `snake_case` em inglês: `account_circle`, `arrow_circle_down`, `question_answer`.

Essa biblioteca não é nossa e **não deve ser renomeada**. Renomear quebra a possibilidade de reimportar ou atualizar a partir do Material.

O erro que o código cometeu foi nomear ícone por **onde ele aparece** em vez de **o que ele é**. Foi isso que gerou arquivo duplicado. Ver a seção 6.

---

## 3. Margem System, página por página

30 páginas de conteúdo, fora `Cover`, `Tokens` e `Playground`.

| Página | Componentes | Propriedades |
|---|---|---|
| Template de resultados | `template-resultados` | |
| Contatos | `menu-contatos`, `contato-email` | `size` = small, medium |
| Alert | `alert` | `interaction` = none, with; mais 10 propriedades de conteúdo |
| Logo | `logo` | `color` = white, green, neutral, neon |
| Input text | `input-text` | `state` = default, error, filled, focus, hover, success, texting; `size` = small, medium |
| Badge | `badge` | `color` = secondary, primary, neutral; no código também `warning` (amarelo, "Não iniciado" do Prumo, 21/12/2026) |
| Valor sessão psicólogos | `valor sessao psicologos` (1438:341815) | Sem variante. `ValorSessaoPsicologos` em `components/ui`, usado na home, `/conversa`, `/profissionais` e `/profissionais/[slug]`. Coluna no mobile, linha no desktop |
| Button core | `button` | `function`, `size`, `state`, `variant`, `mode`, `radius-full`, `padding`. **246 variantes** |
| Button select | `button-select` | `state` = selected, default |
| Specific buttons | 12 botões prontos: `button-telefone`, `button-whatsapp`, `button-grupos-online`, `button-grupos-presenciais`, `button-site`, `button-saiba-mais`, `button-email`, `button-perto-de-mim`, `button-telegram`, `button-libras`, `button-ligar-agora`, `button-chat` | |
| Title + Subtitle | `card-header` | `size`, `padding`, `alignment` |
| Cards de resultados | `card-base`, `card-servico-publico`, `card-cvv`, `card-cvv-danger`, `card-caps-ad`, `card-cras`, `card-direitos-humanos`, `card-orientacao-sobre-drogas`, `card-sus`, `card-ubs`, `_card-samu`, `_card-policia-militar`, `_card-policia-civil`, `_card-alcoolicos-anonimos`, `_card-narcoticos-anonimos`, `_cards-individuais-instituicoes`, `cards-instituicoes-completo`, `_cards-instituicoes-completo`, `cards-servicos-publicos`, `_cards-servicos-publicos`, `_loading-cards-resultados` | `state` = default, loading; `servico`; `instituicao` |
| Card profissional | `card-profissionais`, `_card-profissional`, `_card-profissionais`, `_card-profissional-state3` | `state` = default, loading |
| Card background | `card-background`, `card-bg`, `_conteudo-aqui` | `style`, `padding`, `radius-full` |
| Checklist | `passos-reais`, `proximos-passos`, `_passos-reais`, `_proximos-passos` | `state` = default, loading |
| Avatar | `avatar` | `type` = photo, fallback. `photo` é a foto real da pessoa; `fallback` é o ícone de pessoa, usado quando não há foto cadastrada |
| Button group | `button-group` | `state` = default, danger; mais 12 booleanos de ação |
| Icon button | `icon-button`, `icon-button-group`, `icon-container`, `group-icon-telefone`, `group-icon-whatsapp`, `group-icon-grupos-presenciais` | |
| Checkbox | `checkbox`, `checkbox-group`, `checkbox-default` | `state` = default, checked, selected; `padding` |
| Divider | `divider` | `style` = opaque, solid |
| Loader | `loader`, `skeleton-bone`, `screen-loading`, `loader-content` | `size` = x-small, small, medium, large, giant; `shape` = line, block, circle |
| Filter | `filter` | `state`, `mode` = dark, light |
| Header | `header` | `state` = default, sticky |
| Message | `message` | `state` = default, focused, filled |
| Text message | `messages`, `bloco-mais-opcoes`, `mensagem-texto`, `texto-resposta` | `state` = loading, complete, error |
| Informações úteis | `feedback-utilidade-pergunta`, `feedback-utilidade-agradecimento`, `feedback-utilidade-comentario` | |
| Text area | `text-area` | `state` = default, hover, focus, texting, filled |
| Scroll bar | `scroll-bar` | |
| Menu | vazia | |

### Experiência do produto, página Componentes

Seções: Profissionais, Checklist, Cards de resultados, Cards home, Header home.

`Cards home` são os cards da tela `/inicio`. A seção se chamava `Cards pro dor`.

Componentes: `card-home`, `card-home-group`, `header-home`, `_card-profissionais-completo`, `_passos-reais`, `_proximos-passos`, `_cards-servicos-publicos`, `_cards-instituicoes-completo`, `cards-instituicoes-completo`.

### Emojis

`pensando-chat-mensagem`, `emergencia-sirene`, `cerebro-emocional`, `aperto-de-mao`, `broto-crescimento-renascendo`, `poker-face`, `ampulheta-tempo`, `coracao-enfaixado`.

---

## 4. Código, o que existe hoje

57 componentes em 6 pastas.

| Pasta | Componentes |
|---|---|
| `components/app` | CardHome, CardHomeGroup, CardHomeHeader, HomeHero, IdentityBadge, KeyboardDiagnostics, MessageInput |
| `components/bem-vindo` | CardsLp, CardPublico, Stepper, EmergencyPanel (sem uso desde 25/09/2026) |
| `components/conversa` | ActionRow, CardBackground, CardHeader, CardProfissionais, CardProfissionaisCompleto, CardRecurso, CardsInstituicoes, CardsServicosPublicos, CheckBoxGroup, ChecklistSection, FiltroEspecialidade, MoreOptions, ResourceActions, ResponseCopy, ResponseError, ResponseLoading, ResultMessages, ResultPage, UserMessage |
| `components/intro` | IntroBubble, IntroCopy, IntroHeader, IntroShell |
| `components/layout` | Footer, Header, MenuContatos, SideMenu |
| `components/protecao-de-dados` | DadosPrivacidadeModal, ModalFooter, ModalHeader, ModalSection, mais ConsentCard e LinkPoliticaDados (sem uso desde 25/09/2026) |
| `components/ui` | **Button** (o botão), e os que hoje são só um atalho para ele: ActionButton, BotaoAgendar, BotaoContinuar, BotaoFecharMenu, BotaoMenu, BotaoServicosPublicos, BotaoTopicos, Checkbox, ContatoLink, PainelInferior, SectionJump, ProgressoPasso (formato único do progresso por passos, Prumo), ExemplosTocaveis (exemplos de preenchimento que se tocam) |
| `components/prumo` | CarrosselAvisos (avisos lado a lado que arrastam), LinkProfissional (menção a médico ou psicólogo que abre o carrossel de parceiros), ItemPrumo, MapaEmDegraus, BarraAbasPrumo, VoltarPrumo |
| raiz | GoogleTagManager, MixpanelPageView |

Convenção do código: `PascalCase.tsx`, mistura de português e inglês sem critério (`CardProfissionais` ao lado de `ResponseLoading`, `BotaoMenu` ao lado de `ActionButton`).

---

## 5. Ponte Figma para código

| Figma | Código | Situação |
|---|---|---|
| `card-header` | `conversa/CardHeader` | Corresponde |
| `container-conteudo` (era `card-bg`), `card-background` | `conversa/ContainerConteudo` | Dois sets no Figma, um componente no código. Nome alinhado em 18/09/2026 |
| `card-profissionais`, `_card-profissional` | `conversa/CardProfissionais`, `CardProfissionaisCompleto` | Quatro nomes no Figma, dois no código, nenhum par óbvio |
| `cards-instituicoes-completo` | `conversa/CardsInstituicoes` | Corresponde |
| `cards-servicos-publicos` | `conversa/CardsServicosPublicos` | Corresponde |
| `checkbox` | `ui/Checkbox` | Corresponde |
| `avatar` | `ui/Avatar` | Corresponde desde 18/09/2026. Morava dentro de `icons/index.tsx`, que é arquivo de glifo, e saiu de lá: tem estado de erro, então é componente |
| `checkbox-group` | `conversa/CheckBoxGroup` | Corresponde. O código escreve `CheckBox`, o Figma escreve `checkbox` |
| `passos-reais`, `proximos-passos` | `conversa/SecaoPassos` | Dois no Figma, um no código, por decisão: o desenho é o mesmo e só o conteúdo muda. Qual dos dois é vem da prop `passo`, não mais de comparar o título com uma string |
| `filter` | `conversa/FiltroEspecialidade` | Nome não corresponde |
| `bloco-mais-opcoes` | `conversa/BlocoMaisOpcoes` | Corresponde desde 18/09/2026 |
| `messages` | `conversa/Messages` | Corresponde desde 18/09/2026 |
| `loader`, `screen-loading` | `ui/Loader` (tamanhos giant, medium e small), `ui/LoaderTela` | Correspondem desde 30/09/2026. O anel cinza com arco verde; `screen-loading` é ele sobre branco, na viewport inteira, usado em `/bem-vindo/loading.tsx` |
| `loader-content`, `skeleton-bone` | `conversa/ResponseLoading` (a espera do Gemini, com anéis), mais os `span.figma-skeleton` soltos em 5 componentes | Não são a mesma coisa: `loader-content` é só a espera do primeiro texto do Gemini, e os `skeleton-bone` desenham os outros blocos da mesma página. **Pendente**, ver a seção 9 |
| `header` | `layout/Header` | Corresponde. Eram dois no código até 18/09/2026, ver abaixo |
| `menu-contatos` | `layout/MenuContatos` | Corresponde |
| `card-home`, `card-home-group`, `header-home` | `app/CardHome`, `CardHomeGroup`, `CardHomeHeader` | Corresponde |
| `input-text`, `text-area` | `app/MessageInput` | Dois no Figma, um no código |
| sem par no Figma | `ui/CampoBusca` | Campo de busca em pílula (01/01/2027): lupa, texto dentro no lugar do rótulo, X com texto. Blog, Dúvidas do Prumo e Misturar substâncias. Busca nova usa este, não o `InputText`. Em filtro com pílulas, a marcada continua à vista no estado selecionado padrão, e tocar numa limpa o texto |

### O header: o que acontece quando um componente vira dois

Serve de exemplo do custo de duplicar. O Figma tem um `header`. O código tinha `HeaderHome` e `HeaderResultado`, com classes de CSS separadas. Resultado: a distância entre o hambúrguer e a borda direita da tela era **10px na home e 16px na conversa**, e ninguém tinha mexido nisso de propósito.

A causa: `.menu-button`, usada só na home, nunca zerou o `padding` que o navegador dá a todo `<button>`. Como o ícone tem os mesmos 24px do botão, ele vazava 6px para fora. O header da home ficava torto, 16 de um lado e 10 do outro, e ao trocar de tela tudo deslizava.

Viraram um `Header` só, com `padding: 12px 12px 12px 16px`, ou seja 16 na esquerda e 12 na direita, e o `padding: 0` que faltava no botão. O que varia entre as telas é o fundo, que na home vem de `.app-shell > .app-header` porque lá o header fica sobre o hero, e o logo, que na tela de resultado é link para o início.

O menu lateral, que era do `HeaderResultado`, passou para a página, igual já era na `/inicio`.

O ícone do hambúrguer também tinha duas cores para o mesmo desenho, `#012A1C` na home e `#171B18` na conversa. Ficou `#171B18` nas duas, e o `BotaoMenu` perdeu a prop `variante`, que existia só para isso. `IconeMenuResultado` deixou de existir.

### Botões, reconciliados em 18/09/2026

O Figma tem um `button` com 246 variantes. O código tinha sete componentes, cada um com o estilo escrito num CSS diferente, e nenhum com hover, foco, pressionado ou carregando.

**Não foram implementadas as 246 variantes.** Varrendo os dois arquivos do Figma, só **8 combinações** aparecem em tela, e todas são `mode=light` e `padding=true`. O `components/ui/Button.tsx` tem só os eixos que aparecem:

| eixo | valores em uso |
|---|---|
| `variante` | primary, secondary, transparent |
| `tamanho` | x-small (6/10, 12px), small (10/12, 14px), medium (14/16, 16px) |
| `redondo` | canto 999 ou 12 |
| `larguraTotal` | ocupa a linha inteira |

`function=danger` e `mode=dark` existem no Figma e não aparecem em tela nenhuma, então não existem no código. Quando aparecerem, acrescenta.

**Os estados vieram do Figma**, e confirmam que entre eles muda só cor, com o foco acrescentando um stroke:

| estado | primary | secondary | transparent |
|---|---|---|---|
| default | brand-800 / branco | alpha-8 / brand-800 | sem fundo / brand-800 |
| hover | brand-900 / branco | alpha-16 / brand-800 | alpha-8 / brand-900 |
| pressed | neutral-950 / branco | alpha-24 / brand-800 | alpha-16 / brand-950 |
| focus | neutral-950 / branco | alpha-8 / brand-800 | sem fundo / brand-800 |
| disabled | alpha-8 / alpha-24 | alpha-8 / alpha-24 | alpha-8 / alpha-24 |
| loading | alpha-8, conteúdo oculto e o `loader` no centro (20 no medium, 16 nos menores) | idem | idem |

O foco ganha 2px de `brand-secondary-400` **por fora**. `outline` não ocupa espaço em CSS, ao contrário de `border`, então não empurra nada. O único lugar onde isso importava era a fileira de ações, que rola na horizontal com `overflow-y: hidden` e cortaria o stroke: ela ganhou 2px de padding vertical e a mesma margem negativa, que se cancelam.

**Uma mudança visual, deliberada.** O desabilitado do botão de onboarding era `neutral-50 / alpha-32` e o do agendar era `alpha-8 / alpha-24`: dois tratamentos para a mesma coisa. Ficou o do Figma, `alpha-8 / alpha-24`, nos dois.

Fora isso, medido antes e depois em cada tela: padding, raio, cor, fonte e tamanho idênticos. A única diferença é o botão de tópicos, 1px mais baixo, porque ele não tinha `line-height` declarado e agora usa o da escala.

Sumiram do CSS as classes `.figma-result-action`, `.figma-result-jump`, `.figma-public-link`, `.figma-schedule-button`, `.intro-button` e as regras de `.figma-filter-row button`.

**Toque no mobile.** O Chrome do Android pinta um retângulo azul por cima do elemento tocado, o `-webkit-tap-highlight-color`. Ele existe para cobrir a falta de hover no touch; com o `:active` vindo do Figma, virou redundante e ainda ignorava o raio do canto. Foi desligado em `button`, `a`, `label`, `summary` e `[role="button"]` (`app/globals.css`), e por isso todo elemento tocável nasce sem realce.

Junto veio o irmão do mesmo problema: no touch o `:hover` gruda no elemento depois do toque, porque o dedo não tem como sair de cima. As três regras de hover ficaram dentro de `@media (hover: hover)`, então no touch o botão vai direto do default para o pressionado. Conferido no emulador Android: `(hover: hover)` retorna false lá e true no desktop.

Onde ainda não existe estado, como o `BotaoMenu` e os cards da home, o realce continua, porque ali ele é a única resposta ao toque. Mas deixou de ser o azul do navegador: passou a usar `--colors-alpha-56`, aplicado em `button`, `a`, `label`, `summary` e `[role="button"]` no `globals.css`. O `.btn` sobrepõe com transparente, porque tem os estados dele.

**Quando o canto é redondo (decidido em 11/11/2026).** O canto diz o que o botão faz, não o gosto da tela:

| tipo | canto | exemplos |
|---|---|---|
| Seleção: o toque marca ou desmarca e a pessoa continua na tela | `redondo` (999), é o `button-select` do Figma | chips de escolha, dias da semana, notas de 0 a 10, sugestões que preenchem um campo, "Salvar profissional" |
| Ação de recurso: abre um contato ou um link | `redondo` (999), é o `ActionButton` | ligar, WhatsApp, "Ver reuniões" |
| Avançar, salvar, navegar | 12 | "Continuar", "Salvar", "Ver e editar minha meta", "Contar que fui" |

Exceção: no diagnóstico, a escolha única avança no toque, então fica com canto 12. A múltipla escolha, que não avança, é redonda.

Chips de seleção no programa para familiares usam `tamanho="small"`. O checkout e o diagnóstico usam `medium`, porque ali a opção é a tela inteira.

**Cabeçalho de card no painel da `/familia`.** Todo card abre com um título fixo que diz o que ele é ("Sua meta", "Valorizar o que é bom"). O que a pessoa escreveu nunca é o título: vai como texto do card. O rótulo pequeno em cima do título só aparece nos cards de módulo ("Módulo 2"), iguais à lista dos 8 módulos.

**Fora do Button:** `BotaoMenu` e `BotaoFecharMenu`, que são só ícone e no Figma são o componente `icon-button`, outro componente.

### ExemplosTocaveis (27/12/2026)

`components/ui/ExemplosTocaveis.tsx`. Exemplos de como preencher um campo: uma fileira de `Button` `small` e `redondo`, sempre antes do campo. Tocar chama `onEscolher` e o campo já fica preenchido. O foco só vai para o campo onde há mouse: no celular o teclado não sobe (01/01/2027, `focarCampoSemTeclado`). Quem usa decide se substitui o texto ou, em campo de lista, acrescenta. O exemplo igual ao que já está no campo fica `primary`, os outros `secondary`. A regra de uso está no `CLAUDE.md`, seção 7.

| propriedade | o que é |
|---|---|
| `exemplos` | os textos dos botões |
| `onEscolher` | chamada com o exemplo tocado |
| `idCampo` | `id` do campo que recebe o foco |
| `valor` | opcional: o texto do campo ou os itens da lista, para marcar o exemplo |
| `rotulo` | opcional: nome do grupo para leitor de tela, padrão "Exemplos" |

### Gráficos do admin (01/01/2027)

`components/admin/`, usados em `/admin/prumo`: `MarcaTendencia` (compara 7 dias com os 7 anteriores; subiu é verde, caiu é vermelho, igual é cinza) e `GraficoPorDia` (colunas por dia, sem biblioteca).

### Existe no Figma e não no código

`alert`, `badge`, `divider`, `logo`, `scroll-bar`, `icon-button`, `icon-button-group`, `button-group`, `button-select`, `contato-email`, `message`, `template-resultados`, `card-base`, `card-cvv-danger`, `_card-samu`, `_card-policia-militar`, `_card-policia-civil`, `feedback-utilidade-pergunta`, `feedback-utilidade-agradecimento`, `feedback-utilidade-comentario`, e os 12 botões de `Specific buttons`.

### Existe no código e não no Figma

`IdentityBadge`, `KeyboardDiagnostics`, `HomeHero`, `EmergencyPanel`, `IntroBubble`, `IntroCopy`, `IntroHeader`, `IntroShell`, `Footer`, `SideMenu`, `ConsentCard`, `DadosPrivacidadeModal`, `LinkPoliticaDados`, `ModalFooter`, `ModalHeader`, `ModalSection`, `ActionRow`, `CardRecurso`, `ResourceActions`, `ResponseCopy`, `ResponseError`, `ResultPage`, `UserMessage`, `SectionJump`, `ContatoLink`.

Todo o fluxo de onboarding e de proteção de dados existe só no código.

---

## 6. Ícones

### Regra

O nome do ícone é o nome do Material Symbols, como aparece no arquivo Ícones do Figma. **Não criar nome novo.** Quando precisar de um ícone, procurar o glifo no arquivo Ícones e usar o nome dele. O desenho não vem mais desse arquivo: ver "Padrão de traço" abaixo.

O ícone de três riscos (`GlifoMenu`) é só do menu do topo. Outro botão que abre uma lista usa outro desenho: "Ver partes", na leitura do Prumo, usa `GlifoGridView`, quatro quadrados (01/01/2027).

O arquivo salvo em `/public/icons` deve se chamar como **o ícone é**, nunca como **onde ele aparece**.

```
whatsapp.svg             certo
whatsapp-menu.svg        errado, nomeia pelo lugar
whatsapp-rodape.svg      errado, mesmo desenho, segundo arquivo
whatsapp-card-profissional.svg  errado, mesmo desenho, terceiro arquivo
```

Tamanho é propriedade de uso, não identidade: um mesmo SVG serve a 16 e a 20 px.

Cada SVG exportado carrega o nome do glifo de origem embutido, no atributo `id` do primeiro grupo. Foi assim que o mapa abaixo foi levantado. Atenção: esse nome embutido é um retrato do momento da exportação, não a verdade atual. `caminho-1.svg` ainda trazia `broto_crescimento_resnacendo`, com o typo corrigido no Figma em 18/09/2026.

### Padrão de traço (22/12/2026)

Os glifos de `components/icons/glifos.tsx` deixaram de ser desenhos preenchidos (Material, grades 16 e 24) e passaram a ser traço. Regras:

- Grade 24, `viewBox="0 0 24 24"`, `fill="none"` no `<svg>`, `stroke={color}`, `strokeLinecap="round"` e `strokeLinejoin="round"`.
- Um único `<path>` por glifo. Pontos viram `<circle>` preenchidos (`fill={color}`, `stroke="none"`), com raio `traco(size) * 0.75`.
- Exceção, o `whatsapp` (31/12/2026): em 16 px ou menos o telefone de dentro vem pintado (fill e traço de 0,8 na grade 24) e o balão continua em linha. "Preenchido" é o ícone de dentro pintado. As três versões (`traco`, `telefone`, `cheio`, prop `versao`) usam o mesmo balão e o mesmo telefone, no mesmo tamanho; a `cheio` só aparece na `/ui`.
- `psychiatry` (psiquiatras) e `stethoscope` (profissionais da saúde) existem desde 31/12/2026, ainda sem tela. Psicólogos usam `psychology`.
- A espessura vem de `traco(size)`, em `lib/icones-traco.ts`, pelo tamanho em px. O traço só acerta se o tamanho chegar pelo prop `size`. Quando o CSS redimensiona o svg, passar o mesmo valor em `size`.
- O desenho não é exportado do Figma. Para trocar um desenho, substituir só o `d` do `<path>` pelo novo traço, na grade 24 e sem `fill`. Não colar o SVG inteiro.
- Os nomes continuam sendo os do Material Symbols. Nunca inventar nome.
- Em `/public/icons` ficam só o logo, os emojis e três SVGs de traço (`help_outline`, `favorite`, `anotacoes`), com a mesma regra de espessura.

Espessura na tela por tamanho:

| Tamanho (px) | Espessura (px) |
|---|---|
| 12 | 1.1 |
| 16 | 1.33 |
| 20 | 1.54 |
| 24 | 1.75 |
| 32 | 2 |
| 40 | 2.25 |
| 48 | 2.5 |
| 64 | 3 |
| 72 | 3.25 |
| 96 | 4 |
| 128 | 5 |
| 144 | 5.5 |
| 180 | 6.5 |
| 192 | 7 |
| 256 | 8 |
| 384 | 10 |
| 512 | 12 |

Entre dois pontos da tabela, interpola. Abaixo de 12 px vale 1.1, e acima de 512 px vale 12. Na grade 24, a espessura do `stroke` é `px * 24 / size`, em que `px` é a espessura da tabela e `size` é o tamanho em px.

### Mapa de glifo

17 dos 18 nomes embutidos foram conferidos e existem mesmo no arquivo Ícones.

| Glifo no Figma | Categoria | Arquivos nossos |
|---|---|---|
| `email` | Communication | `acao-email`, `email-menu`, `email-rodape` |
| `zap` | Social | `acao-whatsapp`, `whatsapp-menu`, `whatsapp-rodape` |
| `double_arrow_down` | Navigation | `seta`, `seta-resultado` |
| `instagram` | Social | `instagram-menu`, `instagram-rodape` |
| `menu` | Navigation | `menu`, `menu-resultado` |
| `close` | Navigation | `fechar-menu`, `fechar-modal` |
| `check_box` | Toggle | `checkbox`, `checkbox-selecionado` |
| `info` | Action | `info` |
| `question_answer` | Action | `acao-chat` |
| `pan_tool` | Action | `acao-libras` |
| `link` | Content | `acao-link` |
| `place` | Maps | `acao-local` |
| `phone` | Communication | `acao-telefone` |
| `message_flye` | AV | `acao-telegram` |
| `security` | Hardware | `seguranca` |
| `arrow_forward_ios` | Navigation | `seta-card` |
| **`what_sapp`, que não existe no Figma** | | `agendar-whatsapp` |

`zap` é o WhatsApp. O glifo `what_sapp` de `agendar-whatsapp.svg` é o mesmo desenho do `zap`, mudando só a cor: `zap` é `#055C40` e `what_sapp` é branco, para uso sobre fundo escuro. Não é ícone diferente, é cor que deveria estar no CSS.

### Os emojis da home

Os seis ícones dos cards da `/inicio` são emojis do arquivo Emojis, e agora levam o nome do componente de lá:

| Antes | Agora | Card |
|---|---|---|
| `caminho-1.svg` | `broto-crescimento-renascendo.svg` | Quero mudar o uso |
| `caminho-2.svg` | `emergencia-sirene.svg` | Estou fisicamente mal |
| `caminho-3.svg` | `cerebro-emocional.svg` | Estou emocionalmente mal |
| `caminho-4.svg` | `aperto-de-mao.svg` | Quero ajudar alguém próximo |
| `caminho-5.svg` | `coracao-enfaixado.svg` | Fiz uso e quero ajuda |
| `caminho-6.svg` | `poker-face.svg` | Estou com vontade de usar |

Dos 8 emojis do Figma, `pensando-chat-mensagem` e `ampulheta-tempo` não estão em uso.

### O que já foi feito

De 41 arquivos para 33.

Apagados por não ter uso nenhum no código: `loader-1.svg`, `loader-2.svg`, `loader-3.svg`, `whatsapp-card-profissional.svg`, `info-card-profissional.svg`, `seta-opcoes-adicionais.svg`. Os `loader-*` eram três cópias idênticas, e o loader da tela é SVG inline em `components/icons/index.tsx`, não `<img>`.

Apagados por serem cópia byte a byte: `logo-margem-modal.svg` e `logo-margem-resultado.svg`. `LogoMargem`, `LogoMargemResultado` e `LogoMargemModal` agora apontam para o mesmo arquivo.

### A unificação, feita em 18/09/2026

Os arquivos duplicados eram literalmente o mesmo desenho. `acao-email` e `email-rodape` têm path idêntico e diferem só em `fill`. `email-menu` é o mesmo desenho reescrito na escala 20/16: `14.6667` vira `18.3333`, `8` vira `10`. O mesmo padrão em WhatsApp, Instagram, menu, close, seta e checkbox.

Os 17 arquivos viraram **7 componentes** em `components/icons/glifos.tsx`, com cor, opacidade e tamanho como parâmetro. `/public/icons` foi de 33 para 16 arquivos.

**Por que inline e não `currentColor` num arquivo.** SVG carregado em `<img src>` é documento isolado: CSS da página não entra, então `currentColor` não funciona. Para a cor virar parâmetro, o SVG tem que estar no HTML.

**A armadilha que isso abriu.** Trocar `<img>` por `<svg>` derruba toda regra de CSS escrita como `.alguma-coisa img`. Eram 13 regras em 7 arquivos, e a mais séria era `.side-menu-close img { filter: brightness(0) invert(1) }`, o truque que deixava o X do menu branco. Sem ela, o X voltou a preto. Todas as regras foram estendidas para cobrir `svg`, e o branco do X agora vem de `var(--neutral-0)` via prop, sem filtro.

Ao mexer em ícone, conferir se existe regra de CSS mirando `img` naquele componente.

### O WhatsApp

O componente se chamava `zap` no arquivo Ícones, o que não dizia a ninguém que aquilo era o WhatsApp. Foi renomeado no Figma para `whatsapp`, categoria Social. Código e Figma batem, sem exceção.

### Estado final

`/public/icons` tem **7 arquivos**, contra 41 no começo:

- `logo-margem.svg`, que é marca e não ícone
- os 6 emojis dos cards da home, que são ilustração colorida e não dá para recolorir

**Todo o resto é glifo inline**: 16 componentes em `components/icons/glifos.tsx`, com o nome do componente do Figma em PascalCase, e cor, opacidade e tamanho como parâmetro.

`components/icons/index.tsx` é a ponte: `glifos.tsx` tem o desenho sem cor, e cada export do index diz onde o ícone aparece e com que cor e tamanho.

`ICONES_ACAO` passou a mapear componente em vez de URL, mantendo as chaves, que vêm do banco. `URLS_DE_ICONE`, usada no preload da tela de resultado, ficou com dois itens: o logo e o avatar padrão. Glifo inline já vem no HTML e não tem o que pré-carregar.

---

## 7. O que foi corrigido em 18/09/2026

- 178 variáveis renomeadas, escopos ajustados.
- 11 páginas do design system renomeadas.
- 63 componentes renomeados.
- 40 component sets tiveram propriedade e variante padronizadas.
- 19 variantes de `card-background` com o typo `relaxad` e a propriedade `full radius` corrigidas.
- 4 emojis renomeados, incluindo dois typos.
- 6 componentes do arquivo Experiência do produto renomeados.
- `avatar` passou de `state` = default, avatar para `type` = photo, fallback.
- Seção `Cards pro dor` virou `Cards home`.
- `_card-profissional-state3` e `checkbox-default`, as duas variantes soltas fora do set, foram apagadas.
- `card-bg` virou `container-conteudo`, porque ele não é fundo de card: é o container que envolve cards e textos, e é ele que carrega o slot.
- No código, 8 SVGs apagados e 6 renomeados pelo nome do emoji no Figma. Type-check limpo, home conferida no browser, sem erro no console.

---

## 8. Componentes que parecem rascunho e não são

Registrado para ninguém apagar por engano:

- **`_conteudo-aqui`** é o slot. Ele existe para que um card possa ter o miolo variável. É o valor padrão do `INSTANCE_SWAP` do container.
- **`mensagem-texto`** aparece dentro da `/inicio`. O conteúdo em `asdsaasd` é só texto de preenchimento, o componente é real.
- **`texto-resposta`** é o componente que simula a mensagem de texto e seus estados: erro, loading e default. Os 1596 px de altura são do estado mais longo.

---

### Card profissional, o mapeamento pedido

Levantado sem mexer no código. O Figma tem quatro nomes, o código tem dois, e o par não é óbvio
porque o código pegou emprestado o nome errado.

| Figma | Onde | O que é | Código |
|---|---|---|---|
| `card-profissionais` | Margem System, página Card profissional | A seção inteira: título, filtro, lista de cards e o link para os serviços públicos | `conversa/CardProfissionais` |
| `_card-profissional` | Margem System, mesma página | O card de uma pessoa só. O `_` marca base, feito para ser composto | `conversa/CardProfissionaisCompleto` |
| `_card-profissionais` | Margem System, mesma página | Base da seção | sem par |
| `_card-profissionais-completo` | Experiência do produto, página Componentes | A seção montada | sem par |

**De onde veio a confusão.** O único "completo" do Figma é `_card-profissionais-completo`, que é a
**seção**. O código chamou de `CardProfissionaisCompleto` o **card de uma pessoa**, que no Figma é
`_card-profissional`, no singular e sem "completo". Os dois componentes do código estão, portanto,
com os nomes trocados de nível: um é a seção chamada pelo nome da seção, o outro é o card chamado
pelo nome da seção.

**Mais uma diferença.** No Figma o `state` = default, loading vive nos dois. No código só a seção
tem `isLoading`: o esqueleto do card é escrito solto dentro de `CardProfissionais`, e
`CardProfissionaisCompleto` não tem estado de carregando nenhum.

Nada disso foi mexido nesta sessão, como combinado.

---

## 9. Pendências

Em 18/09/2026, o trabalho de ícone, taxonomia e reconciliação de botão está fechado. O que sobra aqui é o resto do mapeamento Figma/código.

- [ ] **O que existe no Figma e não no código, e vice-versa.** Ver as duas listas no fim da seção 5. Todo o onboarding e toda a proteção de dados existem só no código, sem componente desenhado (estado em 18/09/2026).
- [ ] **`icon-button`.** `BotaoMenu` e `BotaoFecharMenu` continuam dois componentes com CSS próprio.
  A unificação ficou parada porque o `icon-button` do Figma é componente solto, não component set:
  não tem eixo de variante para dar nome aos dois visuais, e inventar um seria nomear pelo lugar.
- [ ] **Loader e skeleton.** Quatro nomes no Figma para o que no código é `ResponseLoading` mais
  spans `.figma-skeleton` soltos em `CardProfissionais`, `SecaoPassos`, `BlocoMaisOpcoes`,
  `CardsInstituicoes` e `CardsServicosPublicos`. Cada componente tem o esqueleto dele, então não é
  um componente só: é um mapeamento a fazer com o Figma aberto, componente por componente.
- [ ] **`onError` do avatar não pega antes da hidratação.** Se a foto cadastrada falha enquanto o
  React ainda não assumiu a página, o handler não está no elemento e o navegador mostra o ícone de
  imagem quebrada em vez do fallback. Comportamento antigo, preservado nesta sessão.
- [ ] **`/public/assets/professional-avatar.png` não é referenciado por nenhuma tela.** Só a galeria
  `/ui` usa, para mostrar a variante `photo`.
- [ ] `filter`: set mal modelado, 4 valores de `state` cruzados com 2 de `mode` em só 4 variantes. **Ignorado: o componente não está em uso.**

**O avatar foi de 92px para `--size-96`.** Era o único valor fora da escala, que vai de 80 para 96
sem parar em 92, e estava cru em três declarações de `resultado.css`. Mudança visual de 4px,
deliberada: o card do profissional ficou 4px mais alto. O esqueleto (`.figma-skeleton-avatar`) foi
junto, senão a tela saltaria ao terminar de carregar. O Figma será ajustado para 96 também.

Resolvidos em 18/09/2026: cores do `badge` confirmadas; `card-bg` renomeado para `container-conteudo`; variantes do `avatar` nomeadas `photo` e `fallback`; seção `Cards pro dor` virou `Cards home`; `zap` virou `whatsapp`; unificação dos SVGs concluída, de 41 arquivos para 7; os 7 componentes de botão do código reconciliados com o set `button` do Figma, sem alterar o visual (ver seção 5).

---

## 10. A tela /bem-vindo, de 25/09/2026

`/bem-vindo` virou a entrada única: a etapa `/protecao-de-dados` foi desativada (redireciona pra `/bem-vindo`) e o consentimento virou o painel de "Dados e cookies". Implementada a partir de seis frames do arquivo Experiência do produto: `bem-vindo-mobile`, `bem-vindo-mobile-consentido`, `bem-vindo-desktop` (1080), `bem-vindo-desktop-consentido` (1080) e `bem-vindo-desktop` (1920), mais a foto solta do hero. "Consentido" é o frame sem o painel de cookies.

**Corte de tela.** Mobile abaixo de 48em (768 pixels), desktop dali em diante. O conteúdo abaixo do hero nunca passa de 67.5rem (1080 pixels), e o hero ocupa a largura toda (frame de 1920). Tipografia e espaçamento mudam entre os dois: título do hero 24 para 32, título de seção 20 para 24, corpo do hero 14 para 16.

### Componentes novos, todos sem equivalente no Figma

Os quatro não existiam nem no Figma nem no código. Nenhum tem hover: cards não têm clique, e o painel só tem botões, que já têm os estados do `button`.

| Código | Nome proposto no Figma | O que é |
|---|---|---|
| `bem-vindo/CardsLp` | `cards-lp` (nas instâncias aparece como "Cards LP") | Ícone de 24, título e uma linha, sem clique |
| `bem-vindo/CardPublico` | `card-publico` (hoje "Frame 149", nome auto-gerado) | Foto em cima, título e uma linha embaixo |
| `bem-vindo/Stepper` | `stepper`, propriedade `orientation` = vertical, horizontal | Número em círculo, linha e texto. Vertical no mobile, horizontal no desktop |
| `ui/PainelInferior` | `painel-inferior`, propriedade `variant` = cookies, continuar | Painel fixo embaixo. `cookies` tem texto e três botões (link "Ver como a gente cuida dos seus dados", secondary "Navegar sem personalização" e primary "Aceitar personalização"), sem X e sem título; `continuar` tem um botão só, e no desktop não existe; `concluido` (22/12/2026, sem par no Figma ainda) é a aba de módulo concluído do /familia: sobe até uns 70% da tela com fundo escurecido, check animado, título, frase de incentivo, aviso do próximo módulo e um botão "Ir para o painel"; fecha por Esc ou toque fora |

Composição: `cards-lp` e `card-publico` são só markup. O painel usa o `Button` (primary, secondary, transparent, tamanho medium). A tela reaproveita `Header`, `SideMenu`, `Footer` e `Button`.

Todos aparecem em `/ui`.

### O ramo do "Como funciona"

A linha que sai do passo 3 e chega em cada card não é componente: são pseudo-elementos em `app/bem-vindo.css` (`.stepper[data-ultimo]` e `.passos-ramo`). No Figma são vetores soltos (`Vector 1` a `3` no mobile, `Group 1` no desktop) com altura fixa, que quebrariam quando o texto de um card quebra em duas linhas.

- **Mobile:** vertical, curva entrando pela esquerda no meio de cada card (raio `radius-2xl`).
- **Desktop (atualizado em 26/09/2026):** os três cards ficam em linha, cada um embaixo do seu passo. A linha do passo 3 sai pela direita, desce, volta por um trecho horizontal no meio do vão de 56 e desce até o topo de cada card, no centro, com a mesma curva de `radius-2xl` nos três. O "Continuar" fica 24 abaixo dos cards (não os 56 do vão da grade, por isso a margem negativa em `.passos-continuar`).

### Card "Importante"

Não é componente: é um bloco (`.bv-importante`) com título, o aviso de menores de 18 anos e o `Button` transparent com `semPadding` (Figma `padding=false`: sem padding lateral, 2 de padding vertical), x-small no mobile e small no desktop. Fica depois do "Como funciona", igual no mobile e no desktop (card group do Figma, 1329:6596 e 1329:6568). Antes o aviso e o link ficavam dentro do "Como funciona".

### Ícones novos

Cinco glifos 24x24 em `components/icons/glifos.tsx`: `verified_user`, `lock`, `healing`, `work`, `groups`. Os nomes vêm do desenho do Material Symbols e só `verified_user` foi confirmado no arquivo Ícones; conferir os outros quatro. No Figma os três ícones do "Como funciona" usam `#087F5B`, que não é token, e os dois do hero usam `#089162`. No código todos usam `brand-primary-600` (`#089162`).

### Fotos

Em `/public/assets`: `dois-amigos-abracando.webp`, `homem-regata-verde.webp`, `maos-sobre-mesa.webp`. Foram exportadas do Figma e convertidas para webp (a original do hero tinha 22 MB). A imagem solta `Two_friends_hugging_2K` é a mesma foto, sem o corte; o hero usa a versão do frame.

### Decisões de comportamento

- **Painel de cookies (26/09/2026):** frames 1301:7187 (mobile, padding 16) e 1326:5711 (desktop, padding 24), os dois com 449 de largura. O X está oculto nos dois, então saiu.
- **"Navegar sem personalização"** só fecha o painel e não grava nada; a recusa fica só na aba (`sessionStorage`). Sem consentimento, clicar num card ou enviar o campo livre na `/inicio` reabre o painel; "Aceitar personalização" executa a ação, recusar a descarta.
- **Barra de Continuar** (mobile): sobe 1s depois que o painel de cookies sai.
- **Texto do Figma corrigido:** o card "Por perto" no mobile diz "ara quem está próximo...", e o código usa "Para quem está próximo de alguém em uso" (texto do desktop).
- **Texto que mudou em 26/09/2026:** "Serviços públicos" diz "Atendimento gratuito no sistema de saúde", e o terceiro card virou "Redes de apoio" / "Encontros presenciais e online" (o Figma desktop repetia o texto de "Profissionais").
- **Sem card de emergência** na entrada. Ver CLAUDE.md seção 3.

### Pendências

- [ ] Nomear os componentes acima no Margem System (`cards-lp`, `card-publico`, `stepper`, `painel-inferior`) e nomear o "Frame 149".
- [ ] Confirmar no Ícones os nomes `lock`, `healing`, `work`, `groups`.
- [ ] `EmergencyPanel`, `IntroShell`, `IntroBubble`, `IntroCopy`, `IntroHeader`, `ConsentCard` e `LinkPoliticaDados` ficaram sem uso. Não foram apagados.
- [x] O `track()` do Mixpanel não checa o consentimento, de propósito: a medição anônima de navegação continua depois da recusa (o painel avisa). Card e texto só chegam a ele depois do aceite.

---

## 11. A tela /redes-de-apoio, de 14/10/2026

Implementada a partir do frame `Profissionais` (1478:12507, mobile) do arquivo Experiência do produto, com o menu `menu` (660:32) do Margem System. O desktop não tem frame: é o da `/conversa`, por isso a tela usa `ContainerConteudo` e `CardRecurso` e não tem CSS de desktop próprio.

**Duas abas, uma rota.** `/redes-de-apoio?tipo=publicas|independentes`. A aba mora só na URL, como a especialidade na `/profissionais`. Públicas é `servicos_publicos` e Independentes é `instituicoes_apoio` (hoje AA e NA), as mesmas listas e a mesma ordem da `/conversa`, lidas do banco com cache (`buscarRedesPublicas`, `buscarRedesIndependentes` em `lib/supabase.ts`). Nada fica fixo no código.

**Composição.** `Header`, `SideMenu`, `ContainerConteudo` com `CardHeader` (h1), o filtro, a lista de `CardRecurso`, o `BannerSugestaoRede` e o `Footer`. O rodapé desce pro fim da viewport quando o conteúdo é curto (`margin-top: auto`, sem `fixed`). O skeleton é o mesmo de `CardsServicosPublicos` e `CardsInstituicoes`.

**`FiltroEspecialidade` virou genérico.** Recebe `opcoes`, e é o `button-select` do Figma. `OPCOES_ESPECIALIDADE` (profissionais) e `OPCOES_REDE` (`lib/redes-apoio.ts`) são as duas listas em uso. O nome do arquivo ficou, para não mexer em quem já importa.

**Componente novo: `BannerSugestaoRede`** (`conversa/BannerSugestaoRede`). Não tinha equivalente: `app-footer-card` tem foto e outra escala de texto. No Figma é o "Frame 222", ainda sem nome de componente. Aparece em `/ui`. Pendente: nomear no Margem System.

**Mixpanel** (anotação do frame: "saber que a pessoa veio daqui"):

| Evento | Propriedades | Quando |
|---|---|---|
| `redes_apoio_menu_clicado` | `tipo`, `rota` | clique em Públicas ou Independentes no menu |
| `filtro_rede_apoio_clicado` | `filtro` | clique no seletor da tela |
| `contato_clicado`, `saiba_mais_clicado` | `origem: "redes_apoio"` | ações dos cards. Na `/conversa` o campo não existe |
| `sugestao_rede_apoio_clicada` | `tipo` | botão do banner, com a aba de onde veio |

**Texto do WhatsApp do banner** (`LINK_WHATSAPP_SUGESTAO_REDE`, `lib/contatos.ts`) vem da anotação do botão. O `**` do Figma virou `*`, que é o negrito do WhatsApp.

**Ortografia.** O Figma diz "Publicas" e "Sugira uma rede apoio". No código: "Públicas" e "Sugira uma rede de apoio". Em 21/10/2026 o menu mudou além do Figma: "Profissionais" virou "Atendimento", "Médicos/Psiquiatras" virou "Médicos e psiquiatras" (também no filtro da `/profissionais`), "Públicas" e "Independentes" viraram "Serviços públicos" e "Grupos e organizações" (também nas abas da `/redes-de-apoio`), e "Contatos e redes" virou "Fale com a Margem", no fim do menu. O telefone aparece como `(11) 96628-9223` e o Instagram com `@`, no menu e no rodapé. Falta alinhar o Figma.

### Pendências

- [ ] Nomear no Margem System o "Frame 222" (`banner-sugestao-rede`) e corrigir os dois textos do Figma.
- [ ] O skeleton do card de recurso está escrito em três lugares (`CardsServicosPublicos`, `CardsInstituicoes` e `RedesApoioCarregando`). Vale virar um componente `card-recurso` com `state=loading`.
