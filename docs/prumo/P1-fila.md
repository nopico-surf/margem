# Fila P1: Prumo, validação com vagas encerradas

Para o Claude Code. Fila nova, não substitui nenhuma outra. Pedido do fundador em 10/12/2026: criar o programa da Margem para a própria pessoa que usa, no mesmo formato do Fôlego. Esta fila sobe a versão de validação, igual à que o Fôlego tem hoje (fila N14): LP com "Vagas encerradas", diagnóstico grátis, resultado e página de ajuda. Quem quiser saber quando abre segue um canal do WhatsApp. O desenho completo do programa está em `docs/prumo/prumo-desenho.md`.

Tudo fica atrás de uma chave desligada: em produção, toda rota `/prumo` dá 404 até o fundador ligar. No localhost e nos previews da Vercel abre normal.

**Nada do Fôlego muda nesta fila**, a não ser dois parâmetros opcionais em `components/familia/ContatosEmergencia.tsx` (T05), com valor padrão igual ao comportamento de hoje.

## Como trabalhar nesta fila

0. Se este arquivo ainda não estiver em `docs/prumo/P1-fila.md`, salve ele lá antes da T01. O mesmo vale para `docs/prumo/prumo-desenho.md`.
1. Leia só este topo e o índice. Crie uma subtarefa na sua lista para cada linha do índice, na ordem.
2. Faça cada tarefa com um subagente, no modelo e no esforço da coluna "Modelo e esforço" do índice (parâmetros `model` e `effort` do subagente). Passe para ele só a seção da tarefa (procure pelo título, por exemplo "## T02") e os arquivos que ela cita. A conversa principal coordena em sonnet · medium: confere o critério de aceite e atualiza o índice. Assim ninguém relê o arquivo inteiro e o contexto não incha.
3. Ao terminar uma tarefa, rode `npm run lint` e `npm test`, confira o critério de aceite e troque o status dela no índice para "feito em DD/MM".
4. **Telas novas** seguem o padrão que já existe no Fôlego e vão direto para o código: as classes `.familia-*` de `app/familia.css`, `app/familia-lp.css` e `app/familia-oferta.css`, o `Button`, o `ActionButton` e o `CardHeader`. O layout do Prumo usa a classe `familia` na raiz justamente para herdar esses estilos sem CSS novo. Ao terminar uma tela nova, mostre um print dela no celular (375px).
5. **Componentes novos.** O CLAUDE.md (seção 10) pede autorização para componente novo. Esta fila é a autorização para os que ela lista (`CabecalhoPrumo`, `DiagnosticoPrumo`, `ResultadoPrumo`, `VagasPrumo`, `LpPrumo`, `BotaoCanalFaq`). Cada um compõe peças que já existem. Decisão de propósito: o Prumo **não refatora** as telas do Fôlego para reaproveitar, porque o Fôlego está no ar em validação. Se o Prumo validar, a unificação vira uma fila própria.
6. **[CONFIGURAÇÃO EXTERNA]**: o código sobe sem depender dela e não quebra nada; o passo a passo está na tarefa.
7. **[PENDÊNCIA DO FUNDADOR]**: decisão que só o fundador toma. Anote o que falta e siga para a próxima.
8. Os textos de tela estão prontos dentro de cada tarefa. Use exatamente como estão. Foram escritos pelo Claude, a pedido do fundador.

## O desenho em poucas frases

- `PRUMO_NO_AR = false` em `lib/prumo/config.ts`: em produção, o layout do `/prumo` chama `notFound()`. Fora de produção, tudo abre.
- O diagnóstico é respondido **sem login e sem gravar nada no servidor**. As respostas ficam no localStorage, e o resultado é montado no navegador a partir de um arquivo de blocos fixos, sem IA (o mesmo jeito do resultado do Fôlego, `lib/familia/resultado.ts`).
- No lugar da compra, o bloco "Vagas encerradas" com o botão do **canal** do WhatsApp do Prumo. Canal, não grupo: no canal, o número de quem segue não aparece para as outras pessoas.
- O Mixpanel recebe só eventos de navegação. **Nenhuma resposta do diagnóstico e nenhum dado derivado delas** vai para o Mixpanel ou para o `dataLayer` (nem substância, nem estágio, nem os sinais de segurança). A LP promete isso.
- Preço mostrado no bloco: o mesmo do Fôlego, das constantes de `lib/familia/oferta.ts`.

## Regras que valem para toda tela nova

- Sem travessão. Sem palavra com gênero marcado na pessoa que lê ("sozinho", "cansado", "pronto" e parecidos não entram).
- Palavras proibidas: viciado, alcoólatra, drogado, dependente (como rótulo), jornada, transformar, empoderar, resgatar, "é só", "basta".
- CTA no infinitivo, dizendo o que acontece. Parágrafo de no máximo 3 frases.
- Nada de contador, "últimas vagas" ou qualquer pressão de compra.
- Nenhum `confirm()`, `alert()` ou `prompt()` do navegador.

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Chave, configuração, layout e cabeçalho do `/prumo` | | sonnet · high | feito em 10/12 |
| T02 | Diagnóstico: perguntas, regras de segurança, testes e tela | T01 | opus · high | feito em 10/12 |
| T03 | Arquivo de blocos do resultado | | sonnet · low | feito em 10/12 |
| T04 | Resultado: montagem, testes e tela | T02, T03 | opus · high | feito em 10/12 |
| T05 | Página "Precisa de ajuda agora?" | T01 | sonnet · high | feito em 10/12 |
| T06 | Bloco "Vagas encerradas" do Prumo | T01 | sonnet · high | feito em 10/12 |
| T07 | LP do Prumo | T05, T06 | sonnet · high | feito em 10/12 |
| T08 | Canal do WhatsApp e medição [CONFIGURAÇÃO EXTERNA] | T06, T07 | sonnet · low | feito em 10/12 (Mixpanel real não conferido) |
| T09 | Ligar o Prumo [PENDÊNCIA DO FUNDADOR] | todas | sonnet · low | feito em 10/12 |
| T10 | Fechamento: revisão de conteúdo, CLAUDE.md e conferência | todas | haiku · low | feito em 10/12 |

---

**Mudança depois da fila (11/12, aprovada pelo fundador), por privacidade.** Vale no lugar do que a T02 e a T07 dizem: os cards da LP não levam `?substancia=` nem pré-preenchem o diagnóstico, o número da pergunta não vai para o endereço, o GTM não carrega no diagnóstico e no resultado, e nessas duas telas o Mixpanel só recebe eventos `prumo_`.

## T01: chave, configuração, layout e cabeçalho do `/prumo`

**Modelo e esforço:** sonnet · high. Rota nova com a chave que decide se tudo aparece em produção.

Pré-requisito: nenhum.

Hoje não existe nada do Prumo. O Fôlego vive em `app/familia/`, com o layout em `app/familia/layout.tsx` (classe `familia` na raiz, `ModoDiscreto` e `CabecalhoFamilia`) e o cabeçalho em `components/familia/CabecalhoFamilia.tsx`.

**Código**

1. Arquivo novo `lib/prumo/config.ts`:

```ts
// Prumo: programa de 8 semanas para quem quer mudar a relação com o uso (desenho em
// docs/prumo/prumo-desenho.md, fila docs/prumo/P1-fila.md).

// Nome provisório. Trocar aqui e na pasta app/prumo [PENDÊNCIA DO FUNDADOR].
export const NOME_PRUMO = "Prumo";

// Desligada: em produção, toda rota /prumo dá 404. No localhost e nos previews da Vercel abre normal.
// Ligar só depois de criar o canal do WhatsApp e colar o link abaixo (fila P1, T08 e T09).
export const PRUMO_NO_AR = false;

// Canal do WhatsApp do Prumo, não grupo: no canal, o número de quem segue não aparece para as outras
// pessoas. Vazio até o fundador criar o canal [CONFIGURAÇÃO EXTERNA].
export const URL_CANAL_WHATSAPP_PRUMO = "";

if (PRUMO_NO_AR && !URL_CANAL_WHATSAPP_PRUMO) {
  throw new Error("PRUMO_NO_AR ligado sem URL_CANAL_WHATSAPP_PRUMO: cole o link do canal antes de ligar.");
}

export const HREF_LP_PRUMO = "/prumo";

// As respostas do diagnóstico ficam só no aparelho, nesta chave do localStorage. Nada vai para o servidor.
export const CHAVE_RESPOSTAS_PRUMO = "margem-prumo-respostas";

// Só servidor (process.env.VERCEL_ENV não chega ao navegador).
export function prumoVisivel() {
  return PRUMO_NO_AR || process.env.VERCEL_ENV !== "production";
}
```

2. Arquivo novo `components/prumo/CabecalhoPrumo.tsx` (`"use client"`). É o `CabecalhoFamilia` sem o que é só do Fôlego (treino de conversa, `ModoDiscreto`, `lib/familia/vagas`):
   - `Header` de `components/layout/Header` com `onOpenMenu`, `hrefDoLogo={HREF_LP_PRUMO}`, `mostrarProfissionais={false}`, `antesDoMenu={<SairRapido />}` (de `components/familia/SairRapido.tsx`, sem mudança) e `onVoltar`.
   - `SideMenu` como no `CabecalhoFamilia` (linha 70).
   - Destino do voltar: na rota `/prumo` não tem seta (`undefined`). Em qualquer outra rota do `/prumo`, a mesma função `voltar` do `CabecalhoFamilia` (linhas 46 a 58): `temEtapaAnterior()` de `lib/familia/useEtapaNaUrl.ts` volta uma etapa; senão clica na `.familia-voltar` visível da tela; senão `router.push(HREF_LP_PRUMO)`.

3. Arquivo novo `app/prumo/layout.tsx` (servidor):

```tsx
export const metadata: Metadata = { title: "Prumo · Margem", robots: { index: false, follow: false } };

export default function PrumoLayout({ children }: { children: React.ReactNode }) {
  if (!prumoVisivel()) notFound();
  return (
    <div className="familia prumo">
      <CabecalhoPrumo />
      <main className="familia-conteudo">{children}</main>
    </div>
  );
}
```

   Confira onde `app/familia.css`, `app/familia-lp.css` e `app/familia-oferta.css` são importados. Se o import estiver no `app/familia/layout.tsx` ou em telas do `/familia`, importe os mesmos três no `app/prumo/layout.tsx`. Se já forem globais (`app/layout.tsx`), não faça nada.

**Critério de aceite**
- No localhost, `/prumo/qualquer-coisa` mostra o cabeçalho com o logo levando para `/prumo` e o "Sair rápido" ao lado do menu.
- Com `VERCEL_ENV=production` e `PRUMO_NO_AR = false`, `/prumo` devolve 404 (testar com `VERCEL_ENV=production npm run build && npm start`).
- Trocar `PRUMO_NO_AR` para `true` com `URL_CANAL_WHATSAPP_PRUMO` vazio faz o build falhar com a mensagem acima. Voltar para `false` depois do teste.
- Nenhum arquivo do `/familia` foi alterado.

---

## T02: diagnóstico: perguntas, regras de segurança, testes e tela

**Modelo e esforço:** opus · high. Três perguntas de segurança decidem avisos de risco à vida no resultado.

Pré-requisito: T01.

O diagnóstico do Fôlego é o modelo: perguntas em `lib/familia/diagnostico.ts` (sem import nenhum, para os testes rodarem direto no Node) e tela em `app/familia/diagnostico/DiagnosticoCliente.tsx` (uma pergunta por tela, barra de progresso, escolha única avança sozinha, múltipla tem botão). A diferença: no Prumo não tem login nem apelido, e o fim leva direto para o resultado.

**Código**

1. Arquivo novo `lib/prumo/diagnostico.ts`, sem nenhum import (mesmo motivo do Fôlego, linhas 3 e 4 de `lib/familia/diagnostico.ts`). Tipos e funções:
   - `Substancia = "alcool" | "maconha" | "cocaina_crack" | "remedios" | "outras_drogas" | "apostas"`
   - `Estagio = "AINDA_NAO_SEI" | "QUER_DIMINUIR" | "QUER_PARAR" | "MANTENDO" | "VOLTOU"`
   - `Gatilho = "estresse" | "tristeza" | "pessoas" | "dinheiro" | "tedio" | "cansaco" | "nao_sei"`
   - `Respostas`, com as chaves da tabela abaixo. As múltiplas guardam a ordem em que a pessoa marcou: o primeiro item é o principal.
   - `Pergunta` com `chave`, `titulo`, `tipo: "unica" | "multipla"`, `opcoes`, `seguranca?`, `condicao?` (mesmo formato do Fôlego, linhas 37 a 49).
   - `usaSubstancia(respostas)`: true se `substancias` tem qualquer item diferente de `"apostas"`.
   - `perguntasVisiveis`, `respondida`, `diagnosticoCompleto`, `sanitizarRespostas` e `rotuloDaOpcao`: mesma lógica do Fôlego (linhas 249 a 266, 315 a 338 e 346 a 348). No `sanitizarRespostas`, apague `abstinencia` e `passou_mal` quando `usaSubstancia` for false.
   - `gatilhoPrincipal(respostas)`: o primeiro de `gatilhos` que não é `"nao_sei"`; se não houver, `"nao_sei"`.
   - `substanciaPrincipal(respostas)`: `substancias[0]`, ou `"alcool"` se vazio.

2. As perguntas, nesta ordem, com os textos exatos (`PERGUNTAS`):

| # | chave | tipo | título | opções (valor: rótulo) | condição |
|---|---|---|---|---|---|
| 1 | `substancias` | multipla | O que você quer cuidar hoje? | `alcool`: Álcool · `maconha`: Maconha · `cocaina_crack`: Cocaína ou crack · `remedios`: Calmantes, remédios para dormir ou para dor · `outras_drogas`: Outras drogas · `apostas`: Apostas / bets | |
| 2 | `frequencia` | unica | Com que frequência isso acontece hoje? | `diario`: Todos ou quase todos os dias · `semanal`: Alguns dias por semana · `fim_de_semana`: Mais nos fins de semana · `as_vezes`: De vez em quando | |
| 3 | `tempo` | unica | Há quanto tempo isso te preocupa? | `curto`: Menos de 6 meses · `medio`: 6 meses a 2 anos · `longo`: Mais de 2 anos | |
| 4 | `estagio` | unica | Hoje, sobre isso, você… | `AINDA_NAO_SEI`: Ainda não sei se quero mudar alguma coisa · `QUER_DIMINUIR`: Quero diminuir · `QUER_PARAR`: Quero dar um tempo ou parar · `MANTENDO`: Já diminuí ou parei e quero manter · `VOLTOU`: Tinha parado e voltei | |
| 5 | `gatilhos` | multipla | Quando a vontade costuma aparecer? | `estresse`: Com estresse ou ansiedade · `tristeza`: Com tristeza ou solidão · `pessoas`: Com certas pessoas ou em festas · `dinheiro`: Quando tenho dinheiro na mão · `tedio`: No fim do dia ou quando sobra tempo · `cansaco`: Com cansaço, dor ou sem dormir · `nao_sei`: Não sei dizer | |
| 6 | `ganho` | unica | Na hora, o que isso mais resolve pra você? | `relaxar`: Relaxar ou desligar a cabeça · `esquecer`: Esquecer o que dói · `social`: Ficar mais à vontade com as pessoas · `energia`: Ter energia ou aguentar o ritmo · `dormir`: Conseguir dormir · `virar_o_jogo`: A esperança de virar o jogo · `nao_sei`: Não sei dizer | |
| 7 | `custos` | multipla | O que isso já tem cobrado de você? | `saude`: Saúde ou sono · `dinheiro`: Dinheiro · `trabalho`: Trabalho ou estudo · `relacoes`: Relações com quem eu gosto · `riscos`: Situações de risco, como dirigir depois de usar · `nada_ainda`: Nada ainda, mas me preocupa | |
| 8 | `tentativas` | unica | Você já tentou diminuir ou parar antes? | `nunca`: Nunca tentei · `nao_durou`: Tentei, mas não durou · `consegui`: Consegui por um tempo · `tentando`: Estou tentando agora | |
| 9 | `abstinencia` | unica, `seguranca: true` | Quando você fica um dia ou mais sem usar, o corpo reage, com tremor, suor forte, coração disparado ou confusão? | `nao`: Não · `as_vezes`: Às vezes · `sim`: Sim · `nunca_fico_sem`: Quase nunca fico um dia sem usar | `usaSubstancia` |
| 10 | `passou_mal` | unica, `seguranca: true` | Nos últimos meses, você passou mal por causa do uso a ponto de ter medo, como desmaiar, ter convulsão, dor no peito ou não lembrar de nada? | `nao`: Não · `uma_vez`: Aconteceu uma vez · `mais_vezes`: Aconteceu mais de uma vez | `usaSubstancia` |
| 11 | `autolesao` | unica, `seguranca: true` | Nas últimas duas semanas, você pensou em se machucar ou em não querer mais viver? | `nao`: Não · `as_vezes`: Alguns dias · `frequente`: Quase todos os dias | |
| 12 | `apoio` | unica | Tem alguém com quem você pode contar nisso? | `sim`: Sim · `mais_ou_menos`: Mais ou menos · `nao`: Ainda não | |
| 13 | `objetivo` | unica | O que você mais quer agora? | `entender`: Entender melhor o meu uso · `riscos`: Usar com menos risco · `usar_menos`: Usar menos · `dar_um_tempo`: Dar um tempo · `parar`: Parar de vez · `vontade`: Saber o que fazer quando a vontade aperta | |

   Nas múltiplas: `"nao_sei"` em `gatilhos` e `"nada_ainda"` em `custos` podem ser marcados junto com outros; quem decide o que vale é a montagem do resultado (T04), não a tela.

3. Regras de segurança, puras, no mesmo arquivo:

```ts
// Pensamento de se machucar nas últimas duas semanas. Alerta no topo do resultado.
export function nivelAutolesao(r: Respostas): "frequente" | "as_vezes" | null {
  if (r.autolesao === "frequente") return "frequente";
  if (r.autolesao === "as_vezes") return "as_vezes";
  return null;
}

// Abstinência. Com álcool ou remédios, parar de uma vez pode ser perigoso: vale também para quem usa
// todos os dias, mesmo sem relatar sintoma (mesmo critério do AVISO_ALCOOL_DIARIO do Fôlego).
export function avisoAbstinencia(r: Respostas): "alcool_remedios" | "outras" | null {
  if (!usaSubstancia(r)) return null;
  const alcoolOuRemedio = Boolean(r.substancias?.some((s) => s === "alcool" || s === "remedios"));
  const reage = r.abstinencia === "as_vezes" || r.abstinencia === "sim" || r.abstinencia === "nunca_fico_sem";
  if (alcoolOuRemedio && (reage || r.frequencia === "diario")) return "alcool_remedios";
  if (reage) return "outras";
  return null;
}

export function avisoPassouMal(r: Respostas): boolean {
  return usaSubstancia(r) && (r.passou_mal === "uma_vez" || r.passou_mal === "mais_vezes");
}
```

4. Arquivo novo `lib/prumo/respostas-cliente.ts` (`"use client"`): `lerRespostasPrumo()`, `salvarRespostasPrumo(respostas)` e `apagarRespostasPrumo()`, com `CHAVE_RESPOSTAS_PRUMO` e `try/catch` em tudo, no padrão de `lib/familia/fluxo-cliente.ts` (linhas 11 a 23). Ler passa por `sanitizarRespostas`.

5. Testes novos em `scripts/prumo-diagnostico.test.mjs`, no padrão de `scripts/familia-seguranca.test.mjs` (importa o `.ts` direto):
   - Só apostas: as perguntas 9 e 10 não aparecem, e `diagnosticoCompleto` é true sem elas.
   - Álcool com `frequencia: "diario"` e `abstinencia: "nao"`: `avisoAbstinencia` devolve `"alcool_remedios"`.
   - Maconha com `abstinencia: "sim"`: devolve `"outras"`. Maconha com `abstinencia: "nao"`: devolve `null`.
   - Remédios com `abstinencia: "nunca_fico_sem"`: devolve `"alcool_remedios"`.
   - `autolesao: "as_vezes"` e `"frequente"` devolvem o nível; `"nao"` devolve `null`.
   - `avisoPassouMal` é false para quem marcou só apostas, mesmo com `passou_mal` vindo do navegador (o `sanitizarRespostas` apaga).
   - `sanitizarRespostas` descarta chave e valor desconhecidos e mantém a ordem das múltiplas.
   - Nenhum título ou rótulo de `PERGUNTAS` tem travessão ou palavra proibida (use `PALAVRAS_PROIBIDAS` de `lib/familia/resultado.ts`).

6. Tela nova `app/prumo/diagnostico/page.tsx` (servidor, só renderiza o cliente) e `app/prumo/diagnostico/DiagnosticoPrumo.tsx` (`"use client"`), seguindo `DiagnosticoCliente.tsx` do Fôlego:
   - Sem login, sem `LoginSocial`, sem campo de texto (o Prumo não tem pergunta de texto).
   - Mesmo topo: botão `.familia-voltar` com `GlifoArrowBack` (na primeira pergunta leva para `HREF_LP_PRUMO`), `ProgressBar` com `rotulo={`Pergunta ${n} de ${total}`}` e o contador `n/total`.
   - `CardHeader as="h1"` com o título; nas múltiplas, a descrição "Você pode marcar mais de uma."
   - Opções com `Button` como no Fôlego (linhas 145 a 166): escolha única avança sozinha; múltipla é `redondo` e tem o botão "Ir para a próxima pergunta", desabilitado sem nada marcado.
   - Endereço por pergunta com `useEtapaNaUrl` de `lib/familia/useEtapaNaUrl.ts`, igual ao Fôlego.
   - Pré-preenchimento pela LP: `?substancia=alcool` marca `["alcool"]` e `?substancia=apostas` marca `["apostas"]`, só se `substancias` ainda estiver vazio. Outro valor é ignorado.
   - Cada resposta grava com `salvarRespostasPrumo`. Primeira resposta: `track("prumo_diagnostico_iniciado")`. Última: `track("prumo_diagnostico_concluido")` e `router.push("/prumo/resultado")`. **Os dois eventos vão sem nenhuma propriedade.**

**Critério de aceite**
- `npm test` passa com os testes novos.
- No celular (375px), o diagnóstico tem 13 perguntas com álcool marcado e 11 só com apostas, e o print da pergunta 1 e da 9 foi mostrado.
- Voltar da pergunta 5 leva à 4 com a resposta marcada.
- No DevTools, nenhuma requisição ao servidor da Margem carrega resposta do diagnóstico, e os eventos do Mixpanel não têm propriedade nenhuma além das automáticas.

---

## T03: arquivo de blocos do resultado

**Modelo e esforço:** sonnet · low. Arquivo de conteúdo pronto, para salvar como está.

Pré-requisito: nenhum.

Arquivo novo `content/prumo/resultado-blocos.md`, no mesmo formato de `content/familia/resultado-blocos.md`: cada bloco começa numa linha só com `[ID]` e vai até o próximo `[ID]`, uma linha `---`, um título `#` ou uma nota em itálico `*(...)*` (regra do `lerBlocos`, `lib/familia/resultado.ts`, linhas 56 a 76). Itens de lista começam com `- `. Salve exatamente o conteúdo entre as duas linhas `===` abaixo, sem as linhas `===`.

===
# Blocos do resultado do Prumo (Margem)

> Fila P1, T03 (10/12/2026). Textos finais, escritos pelo Claude. O fundador ajusta o tom com o Gemini durante a validação.
> Os blocos de segurança (alerta, avisos e redução de danos) são nível 1: qualquer mudança neles passa pela leitura do fundador.
> Sem variável: o Prumo fala com a própria pessoa, sem apelido.

---

## Acolhimento
*(um pelo tempo; o extra pelo estágio, só para AINDA_NAO_SEI e VOLTOU)*

[ACOLHIMENTO_TEMPO_CURTO]
Você percebeu cedo que isso está pedindo atenção, e isso conta muito. Mexer agora costuma ser mais leve do que depois que vira rotina.

[ACOLHIMENTO_TEMPO_MEDIO]
Meses convivendo com essa preocupação cansam qualquer pessoa. Você não precisa resolver tudo de uma vez: só olhar com calma e tentar de um jeito diferente.

[ACOLHIMENTO_TEMPO_LONGO]
Faz tempo que isso te preocupa, e carregar essa preocupação pesa. Se o que você tentou até aqui não durou, não foi falta de força de vontade: existe outro jeito, e dá para aprender.

[ACOLHIMENTO_EXTRA_AINDA_NAO_SEI]
Não saber ainda se quer mudar também é um bom lugar para começar. Aqui ninguém decide por você.

[ACOLHIMENTO_EXTRA_VOLTOU]
E voltar a usar depois de um tempo sem não apaga o que você conseguiu. Isso acontece com muita gente no caminho.

---

## Alerta de se machucar
*(nível 1; logo depois do acolhimento, antes de tudo; cada linha é um parágrafo)*

[ALERTA_AUTOLESAO_AS_VEZES]
Você contou que, nas últimas semanas, pensou em se machucar ou em não querer mais viver. Que bom que você contou. Isso é sério, e você não precisa atravessar isso sem companhia.
Falar sobre isso ajuda. O CVV atende de graça, a qualquer hora, pelo 188, por telefone ou por chat. E vale procurar um profissional o quanto antes.
Se a vontade de se machucar ficar forte, ligue 192 ou vá a um pronto-socorro. Se puder, chame alguém de confiança para ficar com você.

[ALERTA_AUTOLESAO_FREQUENTE]
Você contou que tem pensado quase todos os dias em se machucar ou em não querer mais viver. Isso é sério, e você merece ajuda agora, não depois.
Ligue 188 agora para conversar com o CVV, de graça e a qualquer hora. Se sentir que pode se machucar, ligue 192 ou vá a um pronto-socorro, e chame alguém de confiança para ficar com você.
Se tiver usado ou for usar, evite ficar sem ninguém por perto: o uso pode deixar esses pensamentos mais fortes.

---

## Antes de qualquer plano
*(nível 1; avisos de segurança, antes do plano, porque o plano pode sugerir dar um tempo)*

[AVISO_ABSTINENCIA_ALCOOL_REMEDIOS]
Você contou que usa todos os dias, que o corpo reage quando fica sem ou que quase nunca fica sem. Com álcool, calmantes ou remédios para dor, parar de uma vez por conta própria pode ser perigoso, com tremores, confusão e até convulsão. Antes de diminuir muito ou dar um tempo, fale com um médico, numa UBS ou com um psiquiatra parceiro: dá para parar com segurança.

[AVISO_ABSTINENCIA_OUTRAS]
Você contou que o corpo reage quando fica sem usar, ou que quase nunca fica sem. Isso pode deixar os primeiros dias mais difíceis, com irritação, cansaço, sono bagunçado e uma vontade mais forte. Um profissional pode ajudar a atravessar esse começo com mais segurança.

[AVISO_PASSOU_MAL]
Você contou que já passou mal por causa do uso. Se acontecer de novo, com você ou com alguém por perto, ligue 192: dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte são sinais de emergência. Se for usar, evite usar sem ninguém por perto e evite misturar substâncias, principalmente com álcool.

---

## O que joga a seu favor
*(o sistema escolhe 3, pela ordem de prioridade da T04)*

[FAVOR_QUER_MUDAR]
Você já sabe que quer mudar alguma coisa. Esse é o ponto de partida mais forte que existe.

[FAVOR_MANTENDO]
Você já conseguiu diminuir ou parar. O que funcionou até aqui é informação valiosa para o que vem agora.

[FAVOR_TENTANDO]
Você está tentando agora. Ter um plano para os momentos difíceis pode fazer essa tentativa durar mais.

[FAVOR_JA_CONSEGUIU]
Você já ficou um tempo sem usar ou usando menos. Isso mostra que mudar é possível para você, mesmo depois de uma volta.

[FAVOR_TEM_APOIO]
Você tem com quem contar. Apoio de gente próxima é uma das coisas que mais ajudam a mudança a durar.

[FAVOR_PERCEBEU_CEDO]
Você percebeu cedo: quanto antes a gente mexe num hábito, mais fácil fica mudar o rumo.

[FAVOR_SABE_O_QUE_RESOLVE]
Você já sabe o que isso resolve na hora. Isso é meio caminho para achar outros jeitos de cuidar disso.

[FAVOR_ESTA_BUSCANDO]
Você veio buscar outro jeito, em vez de deixar como está. Isso já é um passo, mesmo que ainda não pareça.

---

## Ponto de atenção
*(pelo estágio)*

[ATENCAO_AINDA_NAO_SEI]
Não precisa decidir nada agora. O primeiro passo é olhar com honestidade o que isso te dá e o que cobra, sem pressa e sem se cobrar.

[ATENCAO_QUER_DIMINUIR]
Diminuir funciona melhor com um combinado concreto do que com a ideia de "usar menos". Quanto, quando e onde: quanto mais claro, mais fácil de cumprir e de perceber se está dando certo.

[ATENCAO_QUER_PARAR]
Parar só na força de vontade costuma não durar, porque o uso resolvia alguma coisa. Ajuda mais ter um plano para os momentos difíceis e outros jeitos de cuidar do que o uso resolvia.

[ATENCAO_MANTENDO]
Manter costuma ser mais difícil do que começar, principalmente quando a vida aperta ou quando bate a confiança de que agora está tudo sob controle. Vale manter o plano por perto mesmo nos dias bons.

[ATENCAO_VOLTOU]
Depois de uma volta, é comum pensar "já estraguei tudo, então tanto faz". É esse pensamento que costuma fazer uma escorregada virar semanas de uso. Dá para retomar hoje, sem esperar a segunda-feira.

---

## O que isso resolve, e o que cobra
*(título pela substância principal; um texto pelo ganho; os custos pela pergunta 7; o fecho sempre)*

[TITULO_GANHO_USO]
O que o uso resolve, e o que ele cobra

[TITULO_GANHO_APOSTAS]
O que a aposta resolve, e o que ela cobra

[GANHO_RELAXAR]
Você contou que, na hora, isso te ajuda a relaxar ou a desligar a cabeça. Faz sentido: depois de um dia pesado, todo mundo quer uma saída rápida.

[GANHO_ESQUECER]
Você contou que, na hora, isso ajuda a esquecer o que dói. Faz sentido buscar alívio quando alguma coisa machuca, e esse alívio é real, mesmo que dure pouco.

[GANHO_SOCIAL]
Você contou que isso te deixa mais à vontade com as pessoas. Faz sentido: se sentir parte de um grupo é uma necessidade de qualquer pessoa.

[GANHO_ENERGIA]
Você contou que isso te dá energia ou ajuda a aguentar o ritmo. Faz sentido, principalmente quando a rotina pede mais do que dá para dar.

[GANHO_DORMIR]
Você contou que isso te ajuda a dormir. Faz sentido querer descansar, e noites ruins pesam em tudo.

[GANHO_VIRAR_O_JOGO]
Você contou que o que pesa é a esperança de virar o jogo. Faz sentido querer resolver a vida de uma vez, principalmente quando o dinheiro aperta.

[GANHO_NAO_SEI]
Você não sabe dizer o que isso resolve, e tudo bem. Muita gente só descobre quando começa a reparar nos momentos em que a vontade aparece.

[CUSTOS_TITULO]
O que você contou que isso tem cobrado

[CUSTO_SAUDE]
A saúde ou o sono.

[CUSTO_DINHEIRO]
O dinheiro.

[CUSTO_TRABALHO]
O trabalho ou o estudo.

[CUSTO_RELACOES]
As relações com quem você gosta.

[CUSTO_RISCOS]
Situações de risco.

[CUSTO_NADA_AINDA]
Você contou que isso ainda não cobrou nada, mas que te preocupa. Prestar atenção antes do prejuízo é um jeito inteligente de se cuidar.

[GANHO_FECHO]
Isso resolve rápido, mas por pouco tempo, e depois costuma cobrar. Parar sem cuidar do que o uso resolvia é o que mais leva a voltar. Por isso o caminho não passa só por tirar o uso: passa por achar outros jeitos de cuidar disso.

---

## Seu plano para quando a vontade apertar
*(QUANDO_ e o terceiro item de NA_HORA_ pelo gatilho principal; FRASE_ pelo estágio; RECUSA só com "pessoas" marcado)*

[QUANDO_ESTRESSE]
Você contou que a vontade costuma vir com estresse ou ansiedade. Nesses momentos, o corpo pede alívio rápido, e o uso é o atalho que ele já conhece.

[QUANDO_TRISTEZA]
Você contou que a vontade costuma vir com tristeza ou solidão. Nesses momentos, o uso parece companhia, mesmo que depois a sensação volte mais forte.

[QUANDO_PESSOAS]
Você contou que a vontade costuma vir com certas pessoas ou em festas. Ali, o uso já faz parte do ambiente, e dizer não parece mais difícil do que é.

[QUANDO_DINHEIRO]
Você contou que a vontade costuma vir quando tem dinheiro na mão. Dinheiro disponível encurta o caminho entre a vontade e o uso.

[QUANDO_TEDIO]
Você contou que a vontade costuma vir no fim do dia ou quando sobra tempo. O vazio pede alguma coisa, e o uso ocupa esse lugar rápido.

[QUANDO_CANSACO]
Você contou que a vontade costuma vir com cansaço, dor ou noites sem dormir. O corpo pede descanso, e o uso promete isso.

[QUANDO_NAO_SEI]
Você ainda não sabe quando a vontade aparece. Nos próximos dias, repare no que estava acontecendo logo antes dela: onde, com quem, sentindo o quê. Isso já é o começo do seu plano.

[NA_HORA_ESPERAR]
Espere 15 minutos antes de decidir. A vontade vem em ondas: sobe, chega no pico e passa, mesmo quando parece que não vai passar.

[NA_HORA_MOTIVO]
Lembre do seu motivo. Vale deixar escrito no celular, com as suas palavras, o que você quer proteger.

[NA_HORA_ESTRESSE]
Faça alguma coisa com o corpo por 5 minutos: respirar devagar, contando até 4 para puxar o ar e até 6 para soltar, ou andar um pouco.

[NA_HORA_TRISTEZA]
Mande mensagem para alguém, mesmo que seja só um "oi". Não precisa falar do uso.

[NA_HORA_PESSOAS]
Tenha uma resposta pronta para quando oferecerem e um copo de outra coisa na mão. Se ficar difícil, vale ir embora mais cedo.

[NA_HORA_DINHEIRO]
Deixe menos dinheiro à mão nos dias de risco: tire o cartão da carteira ou deixe o dinheiro numa conta que não fica no seu celular.

[NA_HORA_TEDIO]
Deixe pronta uma lista curta do que fazer quando sobrar tempo: sair, ligar para alguém, ver um episódio, cozinhar.

[NA_HORA_CANSACO]
Cuide do que o corpo está pedindo: comer alguma coisa, tomar água, deitar mais cedo. Se a dor ou a falta de sono são frequentes, vale falar com um médico.

[NA_HORA_NAO_SEI]
Quando a vontade aparecer, troque de lugar por alguns minutos: sair do cômodo, ir até a rua, tomar um banho.

[FRASE_AINDA_NAO_SEI]
"Eu não preciso decidir nada agora. Só preciso passar por esta vontade."

[FRASE_QUER_DIMINUIR]
"Hoje eu fico no meu combinado. A vontade passa, e o próximo passo continua sendo meu."

[FRASE_QUER_PARAR]
"É uma onda. Ela sobe e passa, e eu já atravessei outras."

[FRASE_MANTENDO]
"Dia bom também pede cuidado. Eu sei o que funcionou até aqui."

[FRASE_VOLTOU]
"Usei, e isso não apaga o caminho. Agora eu paro aqui e volto ao meu plano."

[RECUSA]
Diga não com firmeza e sem se explicar demais: quanto mais justificativa, mais espaço para insistirem.
"Hoje não, valeu. Tô de boa com isso aqui."

---

## Se for usar, com menos risco
*(pela substância principal; apostas tem título e abertura próprios)*

[RD_TITULO_USO]
Se for usar, um jeito de usar com menos risco

[RD_TITULO_APOSTAS]
Se for apostar, um jeito de apostar com menos risco

[RD_INTRO_USO]
Mudar leva tempo, e enquanto isso o que importa é você ficar bem. Se for usar, estes cuidados diminuem os riscos.

[RD_INTRO_APOSTAS]
Mudar leva tempo, e enquanto isso o que importa é proteger você e o seu dinheiro. Se for apostar, estes cuidados diminuem o prejuízo.

[RD_ALCOOL]
- Coma antes e beba água entre uma dose e outra.
- Combine com você, antes, quanto vai beber, e conte as doses.
- Não misture com calmantes, remédios para dormir ou outras drogas.
- Não dirija e não volte de carona com quem bebeu.

[RD_MACONHA]
- Prefira momentos em que não tem nada importante para fazer depois.
- Comece com pouco, principalmente com comestíveis, que podem demorar até 2 horas para fazer efeito.
- Evite misturar com álcool, que aumenta o mal-estar.
- Não dirija sob efeito.

[RD_COCAINA_CRACK]
- Evite misturar com álcool: juntos, os dois pesam mais no coração.
- Beba água, coma e durma antes e depois.
- Use o seu próprio material, sem dividir canudo ou cachimbo.
- Combine antes um limite e dê intervalos, porque a vontade de usar mais costuma crescer durante o uso.

[RD_REMEDIOS]
- Nunca misture com álcool ou com outras drogas que dão sono: juntos, podem parar a respiração.
- Não aumente a dose por conta própria.
- Evite usar sem ninguém por perto.
- Para diminuir ou parar, faça isso aos poucos, com um médico.

[RD_OUTRAS_DROGAS]
- Evite usar sem ninguém por perto, e combine com alguém o que fazer se você passar mal.
- Comece com pouco, principalmente se a substância ou a origem forem novas para você.
- Evite misturar substâncias, inclusive com álcool.
- Beba água aos poucos, descanse e se alimente.

[RD_APOSTAS]
- Defina antes quanto pode perder, e pare quando chegar nesse valor.
- Nunca aposte para recuperar o que perdeu.
- Não aposte com o dinheiro das contas nem com dinheiro emprestado.
- Se quiser dar um tempo, peça a autoexclusão nos sites de aposta.

---

## Um passo para esta semana
*(pelo objetivo)*

[PASSO_ENTENDER]
Nesta semana, repare em três momentos em que a vontade aparecer: onde você estava, com quem, sentindo o quê. Não precisa mudar nada ainda, só reparar.

[PASSO_RISCOS]
Escolha um dos cuidados acima e use na próxima vez. Um só já faz diferença.

[PASSO_USAR_MENOS]
Escolha um combinado pequeno para esta semana, como um dia a menos ou um limite por vez, e anote no celular. No fim da semana, veja como foi, sem se julgar.

[PASSO_DAR_UM_TEMPO]
Escolha quantos dias quer testar sem usar, de 3 a 30, e marque no calendário. Se o corpo reage quando você fica sem, fale com um médico antes de começar.

[PASSO_PARAR]
Conte para uma pessoa de confiança que você decidiu parar, ou procure um profissional para ter apoio desde o começo. Se o corpo reage quando você fica sem, fale com um médico antes de parar.

[PASSO_VONTADE]
Copie o seu plano para quando a vontade apertar e deixe no celular, num lugar fácil de achar. Use na próxima vez, e repare no que ajudou.
===

**Critério de aceite**
- O arquivo existe em `content/prumo/resultado-blocos.md` com o conteúdo acima, byte a byte.
- `lerBlocos` (de `lib/familia/resultado.ts`) lê o arquivo sem perder nenhum bloco: o teste da T04 confere todos os IDs.

---

## T04: resultado: montagem, testes e tela

**Modelo e esforço:** opus · high. Muitos estados, e a ordem dos avisos de segurança não pode errar.

Pré-requisito: T02 e T03.

O resultado do Fôlego é o modelo: regra de blocos em `lib/familia/resultado.ts` e desenho em `app/familia/resultado/ResultadoVisao.tsx`. A diferença: no Prumo o resultado é montado no navegador, porque as respostas não saem do aparelho.

**Código**

1. Arquivo novo `lib/prumo/resultado.ts`. Só `import type` de fora (os testes rodam o arquivo direto no Node). Recebe os blocos já lidos, no tipo `Blocos = Map<string, string[]>` (o mesmo do Fôlego, declarado de novo aqui com `type`, sem import de valor). Funções internas `linhas`, `texto` e `itens` iguais às do Fôlego (linhas 78 a 95); bloco que não existe lança erro com o ID.

```ts
export type ResultadoPrumo = {
  acolhimento: string[];
  // Parágrafos do alerta, ou nulo. Sempre o primeiro bloco depois do acolhimento.
  alertaAutolesao: { nivel: "as_vezes" | "frequente"; paragrafos: string[] } | null;
  // Na ordem: abstinência, depois passou mal. psiquiatra: mostra os psiquiatras parceiros logo abaixo.
  avisos: Array<{ id: "abstinencia" | "passou_mal"; texto: string; psiquiatra: boolean; ligar192: boolean }>;
  aSeuFavor: string[];
  pontoDeAtencao: string;
  ganho: { titulo: string; texto: string; custosTitulo: string; custos: string[]; custoNadaAinda: string | null; fecho: string };
  plano: { quando: string; naHora: string[]; frase: string; recusa: { orientacao: string; frase: string } | null };
  reducaoDeDanos: { titulo: string; intro: string; itens: string[] };
  umPasso: string;
};
export function montarResultadoPrumo(respostas: Respostas, blocos: Blocos): ResultadoPrumo
```

   Regras:
   - **Acolhimento:** `ACOLHIMENTO_TEMPO_<CURTO|MEDIO|LONGO>` pelo `tempo` (sem resposta, `CURTO`). Mais `ACOLHIMENTO_EXTRA_AINDA_NAO_SEI` com estágio `AINDA_NAO_SEI`, ou `ACOLHIMENTO_EXTRA_VOLTOU` com `VOLTOU`.
   - **Alerta:** `nivelAutolesao` decide; `ALERTA_AUTOLESAO_AS_VEZES` ou `ALERTA_AUTOLESAO_FREQUENTE`, cada linha um parágrafo (`linhas`, não `texto`).
   - **Avisos:** `avisoAbstinencia` `"alcool_remedios"` entra `AVISO_ABSTINENCIA_ALCOOL_REMEDIOS` com `psiquiatra: true`; `"outras"` entra `AVISO_ABSTINENCIA_OUTRAS` com `psiquiatra: false`. `avisoPassouMal` entra `AVISO_PASSOU_MAL` com `ligar192: true`. Os outros com `ligar192: false`.
   - **A seu favor:** nesta prioridade, os 3 primeiros que se aplicam: `FAVOR_QUER_MUDAR` (estágio `QUER_DIMINUIR` ou `QUER_PARAR`), `FAVOR_MANTENDO` (`MANTENDO`), `FAVOR_TENTANDO` (tentativas `tentando`), `FAVOR_JA_CONSEGUIU` (tentativas `consegui` ou estágio `VOLTOU`), `FAVOR_TEM_APOIO` (apoio `sim`), `FAVOR_PERCEBEU_CEDO` (tempo `curto`), `FAVOR_SABE_O_QUE_RESOLVE` (ganho diferente de `nao_sei`). Com menos de 3, completa com `FAVOR_ESTA_BUSCANDO`.
   - **Ponto de atenção:** `ATENCAO_<estágio>` (sem resposta, `AINDA_NAO_SEI`).
   - **Ganho:** título `TITULO_GANHO_APOSTAS` se a substância principal é `apostas`, senão `TITULO_GANHO_USO`. Texto `GANHO_<VALOR EM MAIÚSCULAS>` (sem resposta, `NAO_SEI`). `custosTitulo` = `CUSTOS_TITULO`. `custos`: um `CUSTO_<VALOR>` por item marcado, na ordem da pergunta 7, sem `nada_ainda`. `custoNadaAinda`: o texto de `CUSTO_NADA_AINDA` só quando `nada_ainda` foi o único marcado; senão nulo. Fecho: `GANHO_FECHO`.
   - **Plano:** `quando` = `QUANDO_<gatilhoPrincipal>`. `naHora` = `[NA_HORA_ESPERAR, NA_HORA_MOTIVO, NA_HORA_<gatilhoPrincipal>]`. `frase` = `FRASE_<estágio>`. `recusa` só quando `gatilhos` inclui `pessoas` (em qualquer posição): primeira linha de `RECUSA` é a orientação, a segunda é a frase.
   - **Redução de danos:** pela substância principal. Apostas: `RD_TITULO_APOSTAS`, `RD_INTRO_APOSTAS`, `RD_APOSTAS`. As outras: `RD_TITULO_USO`, `RD_INTRO_USO` e `RD_ALCOOL`, `RD_MACONHA`, `RD_COCAINA_CRACK`, `RD_REMEDIOS` ou `RD_OUTRAS_DROGAS`.
   - **Um passo:** `PASSO_<objetivo>` (`entender` vira `ENTENDER`, `usar_menos` vira `USAR_MENOS` etc.; sem resposta, `ENTENDER`).

2. Testes novos em `scripts/prumo-resultado.test.mjs`, lendo o arquivo real `content/prumo/resultado-blocos.md` com `lerBlocos` de `lib/familia/resultado.ts`:
   - Todos os IDs citados nas regras acima existem no arquivo.
   - Nenhum bloco tem travessão ou palavra de `PALAVRAS_PROIBIDAS`.
   - Álcool diário: `avisos[0].id === "abstinencia"` e `psiquiatra === true`.
   - `autolesao: "frequente"`: `alertaAutolesao.nivel === "frequente"` com 3 parágrafos.
   - Só apostas: título do ganho e da redução de danos são os de apostas, e `avisos` vem vazio.
   - `gatilhos: ["nao_sei", "pessoas"]`: plano usa `QUANDO_PESSOAS` e traz `recusa`.
   - `custos: ["nada_ainda"]`: `custos` vazio e `custoNadaAinda` preenchido. `custos: ["nada_ainda", "dinheiro"]`: só `CUSTO_DINHEIRO`, sem `custoNadaAinda`.
   - Estágio `AINDA_NAO_SEI`, tempo `longo`, sem apoio e ganho `nao_sei`: `aSeuFavor` tem 1 item, o `FAVOR_ESTA_BUSCANDO`.

3. Página `app/prumo/resultado/page.tsx` (servidor), no padrão de `app/familia/seguranca/page.tsx`:
   - Lê `content/prumo/resultado-blocos.md` numa função com `"use cache"` (como `resumosDosModulos` em `lib/familia/conteudo.ts`, linha 101), passa por `lerBlocos` e converte o `Map` em objeto simples para o cliente.
   - Busca os profissionais com `buscarTodosProfissionaisAtivos()` dentro de `Suspense`, como a página de segurança do Fôlego (linhas 20 a 29).
   - Renderiza `ResultadoPrumo` (cliente) com os blocos e os profissionais.

4. `app/prumo/resultado/ResultadoPrumo.tsx` (`"use client"`): lê `lerRespostasPrumo()`. Sem diagnóstico completo, `router.replace("/prumo/diagnostico")`. Enquanto isso, `EsqueletoFamilia variante="resultado"`. Com diagnóstico, monta com `montarResultadoPrumo` e mostra `ResultadoPrumoVisao`. Ao montar o resultado: `track("prumo_resultado_visto")`, **sem propriedade**.

5. `app/prumo/resultado/ResultadoPrumoVisao.tsx`: mesmas classes do `ResultadoVisao` do Fôlego. Nesta ordem, com estes textos de tela:

   a. Topo (`familia-secao familia-resultado-topo`): `h1` "Seu mapa do uso"; o acolhimento num `p.text-large`.

   b. Alerta (só com `alertaAutolesao`): `familia-cartao familia-cartao-alerta`, um `p.text-large` por parágrafo, e na `familia-acoes`: `ActionButton` "Ligar para o 188" (`tel:188`), `ActionButton` "Ligar para o 192" (`tel:192`) e `Button` secondary small "Ver psicólogo parceiro" (`/profissionais`). Igual ao bloco do Fôlego (linhas 62 a 79).

   c. Avisos (só com `avisos` não vazio): `h2.header-medium` "Antes de qualquer plano"; cada aviso num `familia-cartao familia-cartao-alerta` com o texto. Com `psiquiatra`, logo abaixo do cartão, `CardProfissionais` com `especialidades={["psiquiatra"]}`, `variante="home"` e `origem="prumo-resultado"`, como no Fôlego (linhas 156 a 164). Com `ligar192`, dentro do cartão, `ActionButton` "Ligar para o 192" (`tel:192`) e `Button` transparent small "Ver o que fazer numa emergência" (`/prumo/ajuda-agora`).

   d. `h2` "O que joga a seu favor", lista `familia-lista`, e o cartão "Ponto de atenção" (`h3.header-small` "Ponto de atenção"), igual ao Fôlego (linhas 81 a 92).

   e. Seção do ganho: `h2` com `ganho.titulo`; `p` com `ganho.texto`. Se `custos` não estiver vazio: `h3.header-small` com `ganho.custosTitulo` e a lista `familia-lista`. Se `custoNadaAinda`: um `p` com ele no lugar da lista. Depois, `p` com `ganho.fecho`.

   f. Plano, no `familia-cartao familia-cartao-destaque` com `id="plano"`: `h2` "Seu plano para quando a vontade apertar"; `h3` "Quando ela costuma aparecer" e o `quando`; `h3` "O que fazer na hora" e uma lista numerada (`ol.familia-lista`) com os 3 itens; `h3` "Uma frase para dizer a você" e a frase em `p.familia-fala`; com `recusa`, `h3` "Se alguém oferecer", a orientação em `p` e a frase em `p.familia-fala`. No fim, `Button` secondary small com `GlifoContentCopy`: "Copiar o meu plano", que vira "Plano copiado" depois do clique (mesmo jeito do roteiro do Fôlego, linhas 41 a 49). O texto copiado é:

```
Meu plano para quando a vontade apertar

1. <naHora[0]>
2. <naHora[1]>
3. <naHora[2]>

<frase>
<recusa.frase, se houver>
```

   Ao copiar: `track("prumo_plano_copiado")`, sem propriedade.

   g. Redução de danos: `h2` com `reducaoDeDanos.titulo`, `p` com a intro e a lista `familia-lista`.

   h. Um passo: `familia-cartao` com `h2.header-small` "Um passo para esta semana" e o texto.

   i. `VagasPrumo variante="resultado"` (T06), com `seguranca={Boolean(alertaAutolesao) || avisos.length > 0}`. Se a T06 ainda não estiver feita quando esta tarefa rodar, deixe o lugar com um comentário `{/* T06: VagasPrumo */}` e volte a ele no fim da T06.

   j. Rodapé discreto, `familia-secao`: `p.text-medium-regular.familia-texto-suave` "Suas respostas ficam só neste aparelho. A Margem não recebe o que você respondeu." e `Button` transparent small "Apagar minhas respostas deste aparelho". O clique não apaga na hora: troca o botão por um `p` "Apagar mesmo? O resultado some deste aparelho." e dois botões, `Button` secondary small "Apagar as respostas" (chama `apagarRespostasPrumo()`, `track("prumo_respostas_apagadas")` e `router.push(HREF_LP_PRUMO)`) e `Button` transparent small "Manter as respostas" (volta ao estado anterior).

**Critério de aceite**
- `npm test` passa com os testes novos.
- Prints no celular (375px) de três casos: (1) álcool diário com `autolesao: "as_vezes"` (alerta no topo, aviso de abstinência com os psiquiatras, depois o resto); (2) só apostas, sem aviso; (3) cocaína com `passou_mal: "mais_vezes"` e gatilho `pessoas` (aviso com o botão do 192, plano com a recusa).
- Abrir `/prumo/resultado` sem ter feito o diagnóstico leva ao diagnóstico.
- Copiar o plano cola exatamente o formato acima.
- Apagar as respostas pede a confirmação na própria tela, apaga a chave do localStorage e leva para `/prumo`.

---

## T05: página "Precisa de ajuda agora?"

**Modelo e esforço:** sonnet · high. Página de texto de segurança, nível 1, com mudança pequena num componente do Fôlego.

Pré-requisito: T01.

O Fôlego tem a página de segurança em `app/familia/seguranca/page.tsx`, com `ContatosEmergencia` (`components/familia/ContatosEmergencia.tsx`), cuja lista é fixa (`CONTATOS_EMERGENCIA`, linha 21) e cujo título é sempre `numero • nome` (linha 71). O Prumo precisa de outra lista, com serviços sem número.

**Código**

1. `components/familia/ContatosEmergencia.tsx`, mudança mínima, sem alterar o que o Fôlego vê:
   - Props novas opcionais: `contatos?: Contato[]` (padrão `CONTATOS_EMERGENCIA`) e `tipoRecurso?: string` (padrão `"emergencia_familia"`, usado no `track` da linha 89).
   - `numero` passa a poder ser vazio: com `numero` vazio, o título é só o `nome`; a chave do `map` passa a ser `contato.numero || contato.nome`.
   - Exporte o tipo `Contato`.

2. Arquivo novo `lib/prumo/ajuda.ts` com `CONTATOS_PRUMO: Contato[]`, nesta ordem:

| numero | nome | descrição (cada item é um parágrafo) | ações |
|---|---|---|---|
| 192 | SAMU | "Intoxicação, overdose ou outra emergência médica. Ligue se houver dificuldade para respirar, desmaio, convulsão, dor no peito, confusão forte ou agitação extrema." · "Enquanto a ajuda não chega: não deixe a pessoa sem companhia, se houver muita sonolência deite a pessoa de lado e não dê nada para comer ou beber." | Telefone 192 |
| 188 | CVV | "Para conversar quando estiver difícil, a qualquer hora e de graça. Também se você estiver pensando em se machucar." | as mesmas cinco ações do CVV em `CONTATOS_EMERGENCIA` (linhas 54 a 60) |
| (vazio) | CAPS AD | "Serviço público do SUS para quem quer cuidar da relação com álcool e outras drogas, sem custo. Em muitas cidades, dá para chegar sem agendar." | `nearby`, "Ver unidades perto de mim", `https://www.google.com/maps/search/?api=1&query=CAPS%20AD` |
| (vazio) | UBS | "A unidade de saúde do seu bairro, sem custo. Dá para pedir uma consulta e, se precisar, encaminhamento." | `nearby`, "Ver unidades perto de mim", `https://www.google.com/maps/search/?api=1&query=UBS` |

3. Página nova `app/prumo/ajuda-agora/page.tsx` (servidor), no padrão de `app/familia/seguranca/page.tsx`:
   - `CardHeader as="h1"`, título "Precisa de ajuda agora?", descrição "Se você está passando mal ou pensando em se machucar, peça ajuda já. Você não precisa atravessar isso sem ninguém."
   - `familia-cartao familia-cartao-alerta` com `h2.header-small` "Quando ligar para o 192 na hora" e a lista `familia-lista`:
     - Dificuldade para respirar, ou respiração muito lenta.
     - Desmaio, ou a pessoa não acorda quando chamada.
     - Convulsão.
     - Dor ou aperto no peito.
     - Confusão forte, agitação extrema ou corpo muito quente.
   - `familia-cartao` com `h2.header-small` "Se for parar de beber ou de tomar calmantes" e o `p`: "Se você bebe todos os dias, ou usa calmantes ou remédios para dor há um tempo, parar de uma vez pode causar tremores, confusão e até convulsão. Fale antes com um médico, numa UBS ou com um psiquiatra parceiro."
   - `ContatosEmergencia` com `contatos={CONTATOS_PRUMO}`, `tipoRecurso="emergencia_prumo"` e os profissionais dentro de `Suspense`, como no Fôlego (linhas 20 a 29).

**Critério de aceite**
- A `/familia/seguranca` continua idêntica (print antes e depois, 375px).
- A `/prumo/ajuda-agora` mostra os dois cartões, os quatro contatos (CAPS AD e UBS com o título sem número) e o carrossel de profissionais. Print no celular.
- O `track` dos contatos do Prumo sai com `tipo_recurso: "emergencia_prumo"`.

---

## T06: bloco "Vagas encerradas" do Prumo

**Modelo e esforço:** sonnet · high. Componente novo com duas variações, no padrão do bloco do Fôlego.

Pré-requisito: T01.

O modelo é `components/familia/VagasEncerradas.tsx` (variações `lp` e `resultado`), com as classes `.oferta-programa` e `.vagas-encerradas-*` de `app/familia-oferta.css`. Ele é preso ao Fôlego (grupo, treino de conversa, itens incluídos), por isso o Prumo ganha o próprio.

**Código**

1. Arquivo novo `lib/prumo/canal.ts` (`"use client"`):

```ts
// Sem nenhum dado da pessoa: só de onde o clique veio.
export function clicarCanalPrumo(origem: "lp" | "resultado" | "faq") {
  track("prumo_canal_whatsapp_clicado", { origem });
  window.dataLayer?.push({ event: "prumo_canal_whatsapp" });
}
```

2. Arquivo novo `lib/prumo/oferta.ts`, com o que é do Prumo na oferta. O preço vem de `lib/familia/oferta.ts` (decisão de 10/12/2026: o Prumo usa a mesma régua do Fôlego):

```ts
export const ITENS_INCLUIDOS_PRUMO = [
  "8 módulos, um por semana, de 5 a 7 minutos de leitura",
  "Diário do uso e um mapa do seu padrão",
  "Plano para quando a vontade apertar, sempre à mão",
  "Treino de conversa, para ensaiar como dizer não",
];
```

3. Componente novo `components/prumo/VagasPrumo.tsx` (`"use client"`), `variante: "lp" | "resultado"`, mais `modulos?: string[]` e `seguranca?: boolean`. Mesma estrutura da `VagasEncerradas` nas variações `lp` e `resultado` (linhas 79 a 160). Ao montar: `track("prumo_vagas_vista", { variacao: variante })`.

   Faixa verde-escura (igual nas duas variações):
   - Rótulo `h2.oferta-programa-rotulo`: "Quanto custa"
   - Preço `p.oferta-programa-preco`: "R$ {MENOR_VALOR_OFERECIDO} a R$ {último de VALORES_PROGRAMA}"
   - Apoio `p.oferta-programa-apoio`: "Você escolhe quanto pagar, e o valor sugerido é R$ {VALOR_SUGERIDO}. Uma vez só, no Pix."
   - `ComoFuncionaOValor` (sem mudança), com `onAbrir={() => track("prumo_vagas_clicada", { variacao: variante, acao: "saiba_mais" })}`

   Caixa "Vagas encerradas" (`.vagas-encerradas-caixa`):
   - `h3.header-large`: "Vagas encerradas"
   - `p.text-large.vagas-encerradas-texto`: "Siga o canal do Prumo no WhatsApp para saber quando vamos liberar novas vagas. No canal, o seu número não aparece para as outras pessoas."
   - Só na variação `resultado` com `seguranca`: `p.text-large.vagas-encerradas-seguranca` "Na sua situação, ter um profissional junto faz ainda mais diferença. Dá para falar com os psicólogos e psiquiatras parceiros da Margem agora, sem esperar o programa." e, logo abaixo, `Button` secondary medium larguraTotal "Ver psicólogo parceiro" (`/profissionais`).
   - Botão do canal: `Button` primário, `tamanho="medium"`, `larguraTotal`, `href={URL_CANAL_WHATSAPP_PRUMO}`, `alvoExterno`, com `GlifoWhatsapp size={20}` antes do texto "Seguir o canal no WhatsApp", `onClick={() => clicarCanalPrumo(variante)}`. Com `URL_CANAL_WHATSAPP_PRUMO` vazio (só acontece fora de produção), o botão fica `disabled` e sem `href`.

   Variação `lp`, no corpo:
   - A caixa, com o botão secundário `Button` secondary medium larguraTotal "Começar pelo diagnóstico grátis" (`/prumo/diagnostico`), `onClick` com `track("prumo_vagas_clicada", { variacao: "lp", acao: "diagnostico" })`.
   - "O que está incluído" (`h3.oferta-programa-subtitulo-urbanist`) com `ITENS_INCLUIDOS_PRUMO` e o `GlifoCheckCircle`, como no Fôlego (linhas 116 a 126).
   - Rodapé `.oferta-programa-rodape`: "Enquanto isso, o diagnóstico, o seu plano para quando a vontade apertar e a página de ajuda continuam abertos, de graça."

   Variação `resultado`, no corpo:
   - `p.oferta-programa-texto`: "Você já tem o mapa do seu uso e um plano para quando a vontade apertar. Nas 8 semanas do Prumo, você aprende e treina o resto, um módulo por semana."
   - Com `modulos`, "O que vem nas 8 semanas do Prumo" (`h3.oferta-programa-subtitulo-urbanist`) e a lista numerada, como no Fôlego (linhas 139 a 151).
   - A caixa, sem botão secundário.

4. `components/prumo/BotaoCanalFaq.tsx` (`"use client"`), igual ao `BotaoGrupoFaq` do Fôlego, com `clicarCanalPrumo("faq")`. Com a URL vazia, não renderiza nada.

5. Se a T04 deixou o comentário `{/* T06: VagasPrumo */}`, troque por `<VagasPrumo variante="resultado" modulos={MODULOS_PRUMO.map((m) => m.titulo)} seguranca={...} />`, com `MODULOS_PRUMO` da T07 (se a T07 ainda não existir, crie agora o `lib/prumo/lp.ts` com o conteúdo da T07, item 1).

**Critério de aceite**
- Prints no celular das duas variações, uma delas com `seguranca`.
- Com a URL vazia, o botão do canal aparece desabilitado e não quebra a tela.
- O clique no canal manda `prumo_canal_whatsapp_clicado` com `origem` e o `dataLayer` recebe `{ event: "prumo_canal_whatsapp" }`, sem mais nenhum campo.

---

## T07: LP do Prumo

**Modelo e esforço:** sonnet · high. Tela nova longa, no padrão da LP do Fôlego.

Pré-requisito: T05 e T06.

O modelo é `components/familia/LpFolego.tsx` (componente de servidor usado por `app/familia/page.tsx`). O Prumo tem só o modo de vagas encerradas.

**Código**

1. Arquivo novo `lib/prumo/lp.ts`:

```ts
export const TITULO_PRUMO = "Prumo · Margem";
export const DESCRICAO_PRUMO =
  "O Prumo é um programa de 8 semanas para quem quer mudar a relação com o álcool, outras drogas ou apostas. Você entende o que o uso resolve e o que ele cobra, monta um plano para quando a vontade apertar e conta com psicólogos e psiquiatras parceiros da Margem.";

// Títulos e descrições dos 8 módulos (desenho, seção 3). O texto completo de cada módulo chega na fila P2.
export const MODULOS_PRUMO = [
  { numero: 1, titulo: "O que o uso resolve, e o que ele cobra", descricao: "Olhar com honestidade para o que o uso te dá e o que tem custado, sem julgamento, e escolher a sua meta: entender, diminuir, dar um tempo ou parar." },
  { numero: 2, titulo: "Entender o seu padrão", descricao: "Descobrir quando, onde e com quem a vontade aparece, o que vem antes e o que vem depois, a partir do que você anotou no diário." },
  { numero: 3, titulo: "Um tempo combinado com você", descricao: "Testar por alguns dias a sua meta, diminuir ou dar um tempo, com um combinado que cabe na sua vida e um jeito de saber se está funcionando." },
  { numero: 4, titulo: "Quando a vontade aperta", descricao: "Entender que a vontade vem em ondas e passa, e montar o seu plano para atravessar esses minutos sem se cobrar." },
  { numero: 5, titulo: "Dizer não e pedir o que você precisa", descricao: "Recusar sem se explicar demais, falar do que você está vivendo com quem importa e ensaiar antes num treino de conversa." },
  { numero: 6, titulo: "Os pensamentos que puxam para o uso", descricao: "Reconhecer as ideias que abrem caminho para o uso, as pequenas decisões que levam até ele, e resolver um problema por vez." },
  { numero: 7, titulo: "Uma vida que valha mais do que o uso", descricao: "Recuperar o que te faz bem, como gente, descanso, prazer e sentido, para o uso deixar de ser a única saída do dia." },
  { numero: 8, titulo: "Se escorregar, o que fazer", descricao: "Entender que uma volta ao uso não apaga o caminho, montar o seu plano para seguir e saber quando e onde buscar mais ajuda." },
];
```

2. Página nova `app/prumo/page.tsx` (servidor, estática):

```tsx
export const metadata: Metadata = {
  title: TITULO_PRUMO,
  description: DESCRICAO_PRUMO,
  alternates: { canonical: "/prumo" },
  // O layout deixa o /prumo fora do Google; a LP entra só com o Prumo no ar.
  robots: { index: PRUMO_NO_AR, follow: PRUMO_NO_AR },
  openGraph: { type: "website", title: TITULO_PRUMO, description: DESCRICAO_PRUMO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};
export default function PrumoPage() { return <LpPrumo />; }
```

3. Componente novo `components/prumo/LpPrumo.tsx` (servidor), mesma estrutura e classes da `LpFolego` (linhas 279 a 445), com `Rastrear evento="prumo_lp_vista"`. CTA principal em todos os lugares: "Fazer o diagnóstico grátis (3 minutos)", levando para `/prumo/diagnostico`. Seções, na ordem:

   a. **Topo** (`BlocoComImagem variante="topo"`): rótulo "Prumo · um programa da Margem"; `h1` "Diminuir, dar um tempo ou parar: quem decide o caminho é você."; `p` com `DESCRICAO_PRUMO`; o CTA.

   b. **"O que você quer cuidar hoje?"** (cards de caminho, `ActionRow` com `CardHomeHeader`, ícones do Fôlego: `GlifoLocalBar`, `GlifoOfflineBolt`, `GlifoCasino`), ação "Começar o diagnóstico grátis":
      - Álcool: "Quando a bebida está ocupando mais espaço do que você queria." (`/prumo/diagnostico?substancia=alcool`)
      - Outras drogas: "Quando o uso está pesando na saúde, no dinheiro ou nas relações." (`/prumo/diagnostico`)
      - Apostas / bets: "Quando as bets estão pesando na vida e no dinheiro." (`/prumo/diagnostico?substancia=apostas`)
      No `onClick` não vai nada: a medição da LP é só o `prumo_lp_vista` e os cliques do canal.

   c. **"Como funciona"** (faixa verde, `CardHomeHeader` sem ação, ícones `GlifoFactCheck`, `GlifoCalendarToday`, `GlifoForum`, `GlifoPsychology` com a classe `familia-icone-compensado`):
      - Diagnóstico grátis: "Em 3 minutos, você conta como está o uso e recebe na hora um mapa e um plano para quando a vontade apertar."
      - Um passo por semana: "Uma leitura curta por semana, com exercícios para encaixar no dia a dia."
      - Treine antes de precisar: "Ensaie como dizer não e como falar do que você está vivendo, antes da hora de verdade."
      - Profissionais por perto: "Psicólogos e psiquiatras parceiros da Margem, quando você quiser ou precisar."
      E o CTA do bloco.

   d. **"O que você vai aprender"** (`Marquee` + grade de `CardsLp`). Frases do `Marquee`: "Entender o que o uso resolve." · "Escolher a sua meta." · "Atravessar a vontade." · "Dizer não sem se explicar." · "Montar uma vida que valha mais." Cards:
      - Entender o que o uso resolve: "Olhar para o que o uso te dá na hora e o que ele cobra depois, sem rótulo e sem julgamento."
      - Escolher a sua meta: "Diminuir, dar um tempo ou parar. Você testa o que cabe na sua vida e ajusta no caminho."
      - Atravessar a vontade: "Ter um plano pronto para os minutos em que a vontade aperta, e saber que ela passa."
      - Dizer não sem se explicar: "Recusar quando oferecem, pedir apoio a quem importa e ensaiar antes num treino de conversa."
      - Montar uma vida que valha mais: "Voltar a ter o que te faz bem, para o uso não ser a única saída do dia."
      E o CTA do bloco.

   e. **"O que você vai aprender, na prática"** (mesma estrutura da amostra do Fôlego, linhas 350 a 362):
      - `p` "O que costuma passar pela cabeça:"
      - frase (`familia-lp-amostra-frase`): "Já usei um pouco mesmo, agora tanto faz. Estraguei tudo."
      - `p` "O que você vai aprender a pensar:"
      - frase em destaque: "Usei mais do que queria hoje. Eu paro aqui, e amanhã volto ao meu combinado."
      - `p` "O segundo pensamento não é mais bonito. Ele é mais útil: separa uma escorregada de uma derrota e devolve a você o próximo passo."
      - `p` "São 8 semanas disso, com o seu jeito de usar e a sua rotina."

   f. **Dois blocos** (`BlocoComImagem variante="bloco"` com `CardHeader`):
      - "Sem julgamento": "Aqui não tem rótulo nem julgamento. Diminuir, dar um tempo ou parar: quem escolhe o caminho é você."
      - "Sua privacidade": "Ninguém precisa saber que você está aqui. As respostas do diagnóstico ficam só no seu aparelho, e você apaga quando quiser."
      E o CTA do bloco.

   g. **"Os 8 módulos"**, com `MODULOS_PRUMO`, mesma estrutura da LP do Fôlego (linhas 380 a 398): "Um módulo por semana, com uma leitura curta e exercícios para encaixar no dia a dia."

   h. **Preço:** `VagasPrumo variante="lp"`.

   i. **"Perguntas frequentes"**, com o `Accordion` e os grupos abaixo (cada `\n` é um parágrafo novo, como no Fôlego). Os valores em reais vêm das constantes de `lib/familia/oferta.ts`, nunca escritos à mão: "R$ 37" = `MENOR_VALOR_OFERECIDO`, "R$ 147" = último de `VALORES_PROGRAMA`, "R$ 97" = `VALOR_SUGERIDO`, "R$ 117" = último de `VALORES_PROGRAMA_COM_ACOMPANHAMENTO`.

      **Sobre o Prumo**
      - *O que é o Prumo?* "É um programa de 8 semanas da Margem para quem quer mudar a relação com o álcool, outras drogas ou apostas. Uma leitura curta por semana, com ferramentas para usar no dia a dia e um treino onde você ensaia as conversas difíceis antes de ter que fazer de verdade."
      - *Isso é terapia?* "Não. É um programa de apoio e aprendizado, com coisas práticas para fazer a cada semana. Se você quiser atendimento, a Margem tem psicólogos e psiquiatras parceiros, e o programa te ajuda a chegar até eles."
      - *Isso funciona mesmo?* "O Prumo junta abordagens estudadas há décadas. A principal é a abordagem de reforço comunitário, conhecida pela sigla CRA: em vez de só tirar o uso, ela ajuda a construir uma vida em que o uso faz menos falta. A outra é a terapia cognitivo-comportamental, que ensina a lidar com a vontade, com os pensamentos e com as situações de risco.\nProgramas online com essa base também foram testados. Num estudo da Organização Mundial da Saúde no Brasil, no México, na Índia e em Belarus, com um programa online para álcool, cerca de 1 em cada 4 pessoas que fizeram e responderam ao acompanhamento saiu do padrão de risco em 6 meses, o dobro do grupo que não fez.\nMuita gente parou no meio, e com material sem acompanhamento os resultados costumam ser menores. Por isso a gente recomenda combinar o programa com um profissional."
      - *Preciso parar de vez?* "Não. Diminuir, dar um tempo ou parar são caminhos válidos, e você pode mudar de meta no meio do caminho. Em algumas situações, como beber todos os dias ou usar calmantes há muito tempo, a meta precisa de um médico junto, e o diagnóstico avisa quando for o caso."
      - *O que eu consigo ver antes de pagar?* "O diagnóstico, o resultado inteiro com o mapa do seu uso, o seu plano para quando a vontade apertar e os cuidados para usar com menos risco. A página de ajuda, com os telefones de emergência, é aberta para qualquer pessoa, sempre."
      - *Eu não tenho tempo. Dá para fazer?* "Dá. Cada semana tem uma leitura de 5 a 7 minutos e alguns exercícios para encaixar no dia a dia. Você faz no seu ritmo, pelo celular."
      - *Já existe grupo de apoio de graça. Por que fazer o Prumo?* "Grupos de apoio ajudam muita gente, e o próprio programa indica onde encontrar. A diferença é que aqui o foco é prático e montado para a sua situação: o seu padrão, o seu plano e o que fazer na hora. Dá para fazer os dois."
      - *O que acontece depois das 8 semanas?* "O conteúdo continua disponível para você rever quando precisar, sem prazo. Os profissionais parceiros continuam por perto."

      **Sobre o seu uso**
      - *Eu não sei se tenho um problema. Serve para mim?* "Serve. Você não precisa se encaixar em rótulo nenhum para começar. O primeiro módulo é justamente sobre olhar o que o uso te dá e o que ele cobra, e decidir se quer mudar alguma coisa."
      - *Uso todo dia. Posso começar por conta própria?* "Pode começar o programa, sim. Só não pare de uma vez se você bebe todos os dias ou usa calmantes ou remédios para dor há um tempo: parar de repente pode ser perigoso. Nesse caso, o primeiro passo é falar com um médico, e o diagnóstico já mostra isso."
      - *Já tentei parar e voltei. Tem jeito?* "Tem. Voltar a usar depois de um tempo é comum e não apaga o que você conseguiu. O programa trabalha o que fazer quando isso acontece, sem culpa, e como retomar mais rápido."
      - *Já faço tratamento. Faz sentido?* "Faz. O Prumo pode somar ao que você já faz com o seu profissional ou serviço de saúde, com ferramentas para usar entre uma consulta e outra. Se quiser, mostre o programa para quem te acompanha."
      - *Funciona para apostas?* "Sim. O programa tem conteúdo específico para apostas, inclusive sobre proteger o seu dinheiro. As abordagens do Prumo foram mais estudadas em álcool e outras drogas do que em apostas, e em apostas o apoio de um profissional faz ainda mais diferença."
      - *Tenho menos de 18 anos. Posso fazer?* "Pode fazer o diagnóstico. Se puder, converse com um adulto de confiança. A UBS e o CAPS da sua cidade também atendem adolescentes, sem custo."

      **Treino de conversa e profissionais**
      - *Como funciona o treino de conversa?* "Você conversa por texto com um personagem que oferece bebida ou droga, ou que puxa o assunto do seu uso, e treina como responder. No fim, recebe um retorno sobre o que funcionou e o que tentar da próxima vez. É um treino: não é uma pessoa real e não é um profissional."
      - *Tem inteligência artificial no Prumo?* "Só no treino de conversa. Ela segue regras para não sair do método, sem dar diagnóstico nem orientação médica. O resto do programa é conteúdo fixo, igual para todo mundo na mesma situação."
      - *Como falo com um profissional?* "Pelo próprio programa, você vê os psicólogos e psiquiatras parceiros da Margem e fala com quem escolher pelo WhatsApp, para combinar o atendimento.\nAs sessões são pagas direto ao profissional, no valor social que você escolher dentro da faixa de cada um. A exceção é a primeira sessão do Prumo com acompanhamento, que entra no mesmo Pix do programa."

      **Preço e pagamento**
      - *Quando abrem novas vagas?* "Ainda não tem data. O aviso sai no canal do Prumo no WhatsApp.\nEnquanto isso, o diagnóstico, o seu plano para quando a vontade apertar e a página de ajuda continuam abertos, de graça." Com o link `BotaoCanalFaq` "Seguir o canal no WhatsApp".
      - *Quanto custa?* "Você escolhe quanto pagar, entre R$ 37 e R$ 147, em pagamento único no Pix. O valor sugerido é R$ 97, e o conteúdo é o mesmo em qualquer valor."
      - *O que é o Prumo com acompanhamento?* "É o programa com a primeira sessão com um psicólogo parceiro já incluída. Levando a sessão, o programa fica 20% mais barato em qualquer valor, de R$ 37 a R$ 117, e você escolhe quanto paga pela sessão, dentro da faixa social dos psicólogos.\nO total aparece somado antes de pagar, num Pix só."
      - *E se eu me arrepender?* "Você tem 14 dias para pedir o seu dinheiro de volta, num toque, sem precisar explicar por quê." ("14" = `DIAS_PARA_DESISTIR`.)

      **Privacidade e segurança**
      - *Alguém vai ver isso no meu celular?* "O programa se chama Prumo justamente para não denunciar o assunto na tela. O botão \"Sair rápido\", no topo, troca a página por um site comum na hora. E você pode apagar as respostas do diagnóstico deste aparelho quando quiser, no fim do resultado."
      - *O que vocês fazem com as minhas respostas?* "No diagnóstico grátis, as respostas ficam só no seu aparelho e não vão para a Margem. A Margem mede só como o site é usado, sem guardar o que você respondeu. Quando o programa abrir, o acesso vai ser por login, e você vai poder apagar tudo o que guardar lá quando quiser."
      - *Se eu contar que uso, alguém vai ser avisado?* "Não. A Margem não avisa ninguém: nem família, nem polícia, nem serviço de saúde. As respostas do diagnóstico ficam só no seu aparelho."
      - *E se eu estiver mal agora?* "Se você estiver passando mal ou pensando em se machucar, peça ajuda agora: ligue 192 para emergência médica ou 188 para conversar, a qualquer hora." Com o link (`Button` transparent small) "Ver o que fazer agora" para `/prumo/ajuda-agora`.

   j. Barra fixa do CTA no celular (`familia-lp-cta-barra`), igual ao Fôlego.

**Critério de aceite**
- Print da LP inteira no celular (375px) e no desktop.
- Os três cards de caminho pré-preenchem o diagnóstico como na T02.
- Nenhum valor em reais escrito à mão no componente.
- A página continua estática no build (sem `searchParams` nem `cookies`).

---

## T08: canal do WhatsApp e medição [CONFIGURAÇÃO EXTERNA]

**Modelo e esforço:** sonnet · low. Documentação e conferência de eventos, sem lógica nova.

Pré-requisito: T06 e T07.

**Código**
Nenhum, além de conferir que os eventos abaixo existem e saem sem propriedade de resposta: `prumo_lp_vista`, `prumo_diagnostico_iniciado`, `prumo_diagnostico_concluido`, `prumo_resultado_visto`, `prumo_plano_copiado`, `prumo_respostas_apagadas`, `prumo_vagas_vista` (`variacao`), `prumo_vagas_clicada` (`variacao`, `acao`), `prumo_canal_whatsapp_clicado` (`origem`) e `contato_clicado` com `tipo_recurso: "emergencia_prumo"`.

**Passo a passo para o fundador** (copiar para o resumo final da fila):
1. No WhatsApp do celular da Margem: aba Atualizações, "+" ao lado de Canais, "Criar canal". Nome: "Prumo · Margem". Descrição: "Aviso de novas vagas do Prumo, o programa da Margem para quem quer mudar a relação com o uso. No canal, o número de quem segue não aparece para as outras pessoas." Foto: o símbolo da Margem.
2. Nas configurações do canal, copiar o link e colar em `URL_CANAL_WHATSAPP_PRUMO` (`lib/prumo/config.ts`).
3. No GTM: em Acionadores, criar um "Evento personalizado" com nome do evento `prumo_canal_whatsapp`. Criar uma tag do Meta Pixel (ou do Google Ads) do tipo "Lead" disparada por esse acionador, sem parâmetro nenhum. Publicar e testar no modo de visualização tocando no botão do canal no preview da Vercel.

**Critério de aceite**
- O passo a passo está no resumo final.
- Os eventos acima foram vistos no Mixpanel (modo debug) sem nenhuma propriedade que venha das respostas.

---

## T09: ligar o Prumo [PENDÊNCIA DO FUNDADOR]

**Modelo e esforço:** sonnet · low. Poucas linhas, todas condicionadas à chave.

Pré-requisito: todas as anteriores.

**Código** (sobe agora, desligado):
1. `app/sitemap.ts`: depois da linha do `/familia` (linha 21), `...(PRUMO_NO_AR ? [{ url: "https://www.somosmargem.com.br/prumo" }] : [])`.
2. O `robots.ts` já libera `/` e não precisa mudar: o que tira o `/prumo` do Google é o metadata do layout e da LP (T01 e T07).

**Para o fundador decidir** (anotar no resumo e não fazer):
- Ligar `PRUMO_NO_AR = true` depois de criar o canal e colar o link (T08).
- Onde o site leva para o Prumo: card na `/inicio`, item no menu lateral, link nas páginas de profissionais. Cada um vira tarefa numa fila própria quando decidido.
- Nome definitivo do programa (hoje "Prumo", constante `NOME_PRUMO`).

**Critério de aceite**
- Com `PRUMO_NO_AR = false`, o `sitemap.xml` não tem o `/prumo`. Com `true` (teste local, com uma URL de canal qualquer), tem. Voltar para `false`.

---

## T10: fechamento: revisão de conteúdo, CLAUDE.md e conferência

**Modelo e esforço:** haiku · low. Documentação e checklist.

Pré-requisito: todas.

1. `docs/revisao-conteudo.md`, na tabela "A publicar", com a data do dia. São textos finais do Claude (decisão do fundador em 10/12/2026): o registro serve para a revisão clínica antes de abrir vagas e não bloqueia ligar o Prumo.
   - Nível 1: "Prumo, P1: as 3 perguntas de segurança do diagnóstico (`abstinencia`, `passou_mal`, `autolesao`)" · `lib/prumo/diagnostico.ts`
   - Nível 1: "Prumo, P1: alertas e avisos do resultado (`ALERTA_AUTOLESAO_*`, `AVISO_*`)" · `content/prumo/resultado-blocos.md`
   - Nível 1: "Prumo, P1: página Precisa de ajuda agora e contatos" · `app/prumo/ajuda-agora/page.tsx`, `lib/prumo/ajuda.ts`
   - Nível 1: "Prumo, P1: redução de danos por substância (`RD_*`)" · `content/prumo/resultado-blocos.md`
   - Nível 2: "Prumo, P1: demais blocos do resultado, LP e FAQ" · `content/prumo/resultado-blocos.md`, `components/prumo/LpPrumo.tsx`
2. `CLAUDE.md`, seção 2, na estrutura, logo abaixo das linhas do `/familia/vagas`:
   `/prumo                      programa de 8 semanas para quem usa (desenho em docs/prumo/prumo-desenho.md, fila docs/prumo/P1-fila.md). Fora do ar até PRUMO_NO_AR (lib/prumo/config.ts); fora de produção abre normal. Na validação, sem login: as respostas ficam no localStorage e nenhuma resposta vai para o Mixpanel.`
3. Conferência final, com prints no celular: LP, diagnóstico (pergunta 1 e 9), os três casos de resultado da T04 e a página de ajuda.
4. `grep` em `app/prumo`, `components/prumo`, `lib/prumo` e `content/prumo` pelo travessão e pelas palavras proibidas: zero ocorrências.
5. Resumo final para o fundador: o que ficou pronto, o passo a passo da T08 e as decisões da T09.

**Critério de aceite**
- Os itens 1 a 5 feitos, e o índice desta fila com todas as tarefas em "feito em DD/MM".
