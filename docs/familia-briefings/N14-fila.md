# Fila N14: Fôlego com vagas encerradas

Para o Claude Code. Fila nova, não substitui nenhuma outra. Pedido do fundador em 04/12/2026, ajustado em 05/12/2026: enquanto durar a validação, o Fôlego fica com a compra fechada **para todo mundo**. A LP de hoje sai do ar: a `/familia` passa a levar para a `/familia/vagas`, onde o bloco de preço vira "Vagas encerradas", com um botão para o grupo do WhatsApp. O resultado do diagnóstico e o checkout mostram o mesmo aviso. Quem já comprou continua no programa normalmente.

O código da LP de hoje **não é apagado nem alterado**: ela só fica fora do ar. Uma constante desliga tudo de uma vez, e a `/familia` volta exatamente como está hoje.

## Como trabalhar nesta fila

0. Se este arquivo ainda não estiver em `docs/familia-briefings/N14-fila.md`, salve ele lá antes da T01.
1. Leia só este topo e o índice. Crie uma subtarefa na sua lista para cada linha do índice, na ordem.
2. Faça cada tarefa com um subagente, no modelo e no esforço da coluna "Modelo e esforço" do índice (parâmetros `model` e `effort` do subagente). Passe para ele só a seção da tarefa (procure pelo título, por exemplo "## T02") e os arquivos que ela cita. A conversa principal coordena em sonnet · medium: confere o critério de aceite e atualiza o índice. Assim ninguém relê o arquivo inteiro e o contexto não incha.
3. Ao terminar uma tarefa, rode `npm run lint` e `npm test`, confira o critério de aceite e troque o status dela no índice para "feito em DD/MM".
4. **Telas novas** seguem o padrão que já existe: o cartão `.oferta-programa` (faixa verde-escura em cima, corpo branco embaixo) de `components/familia/OfertaPrograma.tsx` e `app/familia-oferta.css`, o `Button` e o `Badge` de `components/ui`. Se o fundador colar junto um handoff do Claude Design feito a partir de `docs/familia-briefings/N14-design.md` (opcional; pode não existir), o desenho do handoff vale sobre a orientação de tela das tarefas; os textos continuam os desta fila. Ao terminar uma tela nova, mostre um print dela no celular (375px).
5. **[CONFIGURAÇÃO EXTERNA]**: o código sobe sem depender dela e não quebra nada; o passo a passo está na tarefa.
6. **[PENDÊNCIA DO FUNDADOR]**: decisão que só o fundador toma. Anote o que falta e siga para a próxima.
7. Os textos de tela estão prontos dentro de cada tarefa. Use exatamente como estão. Foram escritos pelo Claude, a pedido do fundador.

## O desenho em poucas frases

- `VAGAS_ENCERRADAS_LIGADO = true` em `lib/familia/config.ts` liga o modo para todo mundo. Não depende de por onde a pessoa chegou.
- A `/familia` redireciona (307, temporário, com a query) para a `/familia/vagas`. A `/familia/vagas` mostra a mesma LP, com o bloco de preço trocado pelo "Vagas encerradas".
- O resultado do diagnóstico e o checkout mostram "Vagas encerradas" para quem ainda não comprou. Quem já comprou entra no programa como hoje.
- Todo link do site que leva ao Fôlego aponta para a `/familia/vagas` através de uma constante só, `HREF_LP_FOLEGO`. Os que ainda usam `/familia` passam pelo redirecionamento.
- Saída para o time testar a compra de verdade: abrir qualquer página com `?vagas=0` grava um cookie que tira aquele navegador do modo (a `/familia` volta a abrir, o checkout volta a funcionar). `?vagas=1` apaga o cookie.
- `VAGAS_ENCERRADAS_LIGADO = false` desliga tudo: a `/familia` volta a abrir para todo mundo, a `/familia/vagas` passa a levar para a `/familia`, e os links voltam para a `/familia`.

## Regras que valem para toda tela nova

- Sem travessão. Sem palavra com gênero marcado na pessoa que lê.
- Palavras proibidas: viciado, alcoólatra, drogado, jornada, transformar, empoderar, resgatar, "é só", "basta".
- CTA no infinitivo, dizendo o que acontece. Parágrafo de no máximo 3 frases.
- `{{apelido}}` passa sempre por `aplicarApelido` (`lib/familia/diagnostico.ts`, linha 231), que já cai em "quem você ama" com a preposição certa.
- Nenhum dado da pessoa (apelido, respostas, e-mail) vai para o Mixpanel ou para o `dataLayer`.
- Nada de contador, "últimas vagas" ou qualquer pressão de compra.

## Índice

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| T01 | Chave, link do grupo, saída do time e o bloco "Vagas encerradas" | | sonnet · high | feito em 05/12 |
| T02 | LP em componente, a rota `/familia/vagas` e a `/familia` fora do ar | T01 | opus · high | feito em 05/12 |
| T03 | Resultado do diagnóstico com o bloco "Vagas encerradas" | T01 | sonnet · medium | feito em 05/12 |
| T04 | Checkout fechado | T01 | sonnet · high | feito em 05/12 |
| T05 | Links do Fôlego nas páginas de profissionais | T01 | sonnet · low | feito em 05/12 |
| T06 | Medição da campanha [CONFIGURAÇÃO EXTERNA] | T02, T03, T04 | sonnet · low | feito em 05/12 |
| T07 | Fechamento: conferir os dois modos, comentários e CLAUDE.md | todas | haiku · low | feito em 05/12 |

---

## T01: chave, link do grupo, saída do time e o bloco "Vagas encerradas"

**Modelo e esforço:** sonnet · high. Componente novo com três variações e a regra que decide o modo de toda a fila.

Pré-requisito: nenhum.

Hoje não existe nada disso. A oferta vive inteira em `components/familia/OfertaPrograma.tsx` (variações `lp`, `resultado`, `treino`, `bloqueado`), e todo botão de compra leva para `/familia/checkout?origem=<variante>` (linha 146). Essa peça **não muda** nesta fila.

**Código**

1. `lib/familia/config.ts`, no fim do arquivo, junto das outras chaves (padrão do `AUDIO_E_VIDEO_LIGADOS`, linha 63):

```ts
// Fôlego com vagas encerradas (fila N14, 05/12/2026). Ligada, para todo mundo: a /familia leva para a
// /familia/vagas, e o resultado e o checkout mostram "Vagas encerradas" no lugar da compra. Quem já
// comprou segue no programa. ?vagas=0 tira um navegador do modo (teste do time); ?vagas=1 devolve.
// false desliga tudo e a /familia volta como era.
export const VAGAS_ENCERRADAS_LIGADO = true;
export const URL_GRUPO_WHATSAPP = "https://chat.whatsapp.com/DIm8X9xBCc2AalzTyxcqmq";
export const HREF_LP_FOLEGO = VAGAS_ENCERRADAS_LIGADO ? "/familia/vagas" : "/familia";
export const COOKIE_SAIR_DAS_VAGAS = "margem-folego-vagas-sair";
```

2. Arquivo novo `lib/familia/vagas.ts` (cliente):
   - `emModoVagas(): boolean`: `VAGAS_ENCERRADAS_LIGADO && !cookie COOKIE_SAIR_DAS_VAGAS`. Lê `document.cookie` com `try/catch`; no servidor ou com erro, devolve `VAGAS_ENCERRADAS_LIGADO` (na dúvida, a compra fica fechada).
   - Saída do time, no mesmo padrão do `?sem_medicao=0` (`lib/mixpanel.ts`, linhas 17 a 27), na carga do módulo: com `?vagas=0` na URL, grava o cookie `COOKIE_SAIR_DAS_VAGAS=1` (`path=/`, `max-age` de 90 dias, `SameSite=Lax`, `Secure` fora do localhost); com `?vagas=1`, apaga (`max-age=0`). Importe `lib/familia/vagas.ts` no `components/familia/CabecalhoFamilia.tsx` (cliente, está em toda tela do `/familia`), para valer em qualquer página do programa.
   - `sincronizarModoNoMixpanel()`: `registrar({ modo_folego: emModoVagas() ? "vagas_encerradas" : null })` de `lib/mixpanel.ts` (linha 89). A superpropriedade fica salva no localStorage do Mixpanel (`persistence: "localStorage"`, linha 76), então precisa ser reescrita com `null` quando o modo acaba; senão quem compra depois sai marcado como campanha.
   - `clicarGrupo(origem: "lp" | "resultado" | "checkout" | "faq")`: `track("grupo_whatsapp_clicado", { origem })` e `window.dataLayer?.push({ event: "folego_grupo_whatsapp" })`, sem mais nenhum campo. O tipo do `dataLayer` já está declarado em `components/GoogleTagManager.tsx`, linha 9.

3. Componente novo `components/familia/VagasEncerradas.tsx` (`"use client"`), com `variante: "lp" | "resultado" | "checkout"`, mais `apelido?`, `modulos?`, `seguranca?` e `temDiagnostico?`. Usa as classes do `.oferta-programa` que já existem em `app/familia-oferta.css`; o que for novo vai no mesmo arquivo, com prefixo `.vagas-encerradas-`. Nas variações `lp` e `resultado`, a raiz é `<section className="oferta-programa" data-variante={variante} aria-labelledby={id do título}>`, com o `id` no título da faixa: o padding do desktop depende desse `data-variante` (`familia-oferta.css`, linhas 345 a 352). Nunca em modal, sem barra fixa no rodapé. Ao montar: `track("vagas_encerradas_vista", { variacao: variante })`.

   O botão do grupo é o mesmo nas três variações: `Button` primário, `tamanho="medium"`, `larguraTotal`, `href={URL_GRUPO_WHATSAPP}`, `alvoExterno`, com o `GlifoWhatsapp` (o mesmo ícone de WhatsApp do resto do site, `components/icons/glifos.tsx`) antes do texto, e `onClick={() => clicarGrupo(<origem>)}`.

   Preço sempre das constantes de `lib/familia/oferta.ts`, como em `OfertaPrograma.tsx` (linhas 54, 55 e 159 a 164): onde o texto abaixo diz "R$ 47", use `R$ {VALORES_PROGRAMA[0]}`; "R$ 147", `R$ {VALORES_PROGRAMA[VALORES_PROGRAMA.length - 1]}`; "R$ 97", `R$ {VALOR_SUGERIDO}`. Nunca escrito à mão.

**Textos e tela**

*Variação `lp`* (substitui o bloco "Quanto custa" na `/familia/vagas`)

Faixa verde-escura, igual à da variação `lp` de hoje (`OfertaPrograma.tsx`, linhas 154 a 169), sem o link "Ver como funciona o valor" e sem o lightbox:
- Rótulo (`h2`, classe `oferta-programa-rotulo`): "Quanto custa"
- Preço (classe `oferta-programa-preco`): "R$ 47 a R$ 147"
- Apoio (classe `oferta-programa-apoio`): "Você escolhe quanto pagar, e o valor sugerido é R$ 97. Uma vez só, no Pix."

Corpo branco, nesta ordem:
- Título (`h3`, `header-medium`): "Vagas encerradas"
- Texto: "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas."
- Botão primário: "Entrar no grupo do WhatsApp" (origem `lp`)
- Botão secundário: "Começar pelo diagnóstico grátis", `href="/familia/diagnostico"`, com `track("vagas_encerradas_clicada", { variacao: "lp", acao: "diagnostico" })`
- Subtítulo (classe `oferta-programa-subtitulo-urbanist`): "O que está incluído", com a mesma lista de 4 itens e o mesmo ícone de check de `OfertaPrograma.tsx` (linhas 62 a 67 e 199 a 210). Exporte `ITENS_INCLUIDOS` de lá em vez de copiar a lista.
- Rodapé (classe `oferta-programa-rodape`): "Enquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça."

Sem os "dois jeitos de fazer o Fôlego" e sem o selo dos 14 dias: com a compra fechada, eles só confundem.

*Variação `resultado`* (substitui a oferta no fim do resultado)

Faixa verde-escura com título (`h2`, classe `oferta-programa-titulo`): `aplicarApelido("Os próximos passos com {{apelido}}", apelido)`

Corpo branco, nesta ordem:
- Texto: `aplicarApelido("Você já tem o mapa da situação e o roteiro da primeira conversa com {{apelido}}. Nas 8 semanas do Fôlego, você aprende e treina o que dizer e o que fazer, um módulo por semana.", apelido)`
- Lista numerada dos módulos, igual à de hoje (`OfertaPrograma.tsx`, linhas 184 a 196), com o subtítulo "O que vem nas 8 semanas do Fôlego".
- Título (`h3`, `header-medium`): "Vagas encerradas"
- Texto: "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas."
- Só com `seguranca`: "Na sua situação, ter um profissional junto faz ainda mais diferença. Os psicólogos e psiquiatras parceiros da Margem estão mais acima, junto dos contatos de emergência." (É verdade na tela: em modo de segurança o resultado mostra `ContatosEmergencia`, que traz o carrossel de profissionais, `components/familia/ContatosEmergencia.tsx`, linha 104.)
- Botão primário: "Entrar no grupo do WhatsApp" (origem `resultado`)
- Botão secundário: "Treinar o meu roteiro", `href="/familia/programa/simulador/primeira-conversa"`, com `track("vagas_encerradas_clicada", { variacao: "resultado", acao: "treinar" })`
- Rodapé: "Quando as vagas abrirem, você escolhe quanto pagar, de R$ 47 a R$ 147. Uma vez só, no Pix."

*Variação `checkout`* (tela inteira, sem a faixa verde)

- Título (`h1`, `header-large`): "Vagas encerradas"
- Texto: "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas."
- Texto: "Enquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça."
- Botão primário: "Entrar no grupo do WhatsApp" (origem `checkout`)
- Botão secundário: com `temDiagnostico`, "Ver o meu resultado", `href="/familia/resultado"`; sem, "Fazer o diagnóstico grátis", `href="/familia/diagnostico"`. Os dois com `track("vagas_encerradas_clicada", { variacao: "checkout", acao: "resultado" })` ou `acao: "diagnostico"`.

Orientação de tela: o que chama atenção é o "Vagas encerradas" e o botão do grupo. O preço aparece, mas sem destaque de compra. Nada pisca, nada conta tempo.

4. `app/ui/OfertaGaleria.tsx`: acrescente as três variações do `VagasEncerradas` depois das ofertas que já estão lá, com apelido de exemplo e os módulos de exemplo que a galeria já usa, para conferir em `/ui`.

**Critério de aceite**
- `VAGAS_ENCERRADAS_LIGADO`, `URL_GRUPO_WHATSAPP`, `HREF_LP_FOLEGO` e `COOKIE_SAIR_DAS_VAGAS` existem só em `lib/familia/config.ts`.
- `emModoVagas()` devolve `true` com a chave ligada e sem o cookie de saída; `false` com o cookie de saída ou com a chave desligada.
- `?vagas=0` grava o cookie de saída e `?vagas=1` apaga, em qualquer tela do `/familia`.
- As três variações aparecem em `/ui`, com print no celular (375px) e no desktop.
- O botão do grupo abre o link em aba nova e dispara `grupo_whatsapp_clicado` com a origem certa.
- `OfertaPrograma.tsx` só ganhou o `export` de `ITENS_INCLUIDOS`; nenhuma outra linha mudou.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T02: LP em componente, a rota `/familia/vagas` e a `/familia` fora do ar

**Modelo e esforço:** opus · high. Tira do ar a página que vende hoje e mexe no `proxy.ts`, que roda em toda requisição do matcher; um erro aqui derruba a entrada do Fôlego ou a do site.

Pré-requisito: T01.

Hoje a LP inteira está em `app/familia/page.tsx` (431 linhas), com o bloco de preço na linha 392 (`<OfertaPrograma variante="lp" />`) e o evento `lp_visualizada` na linha 284. A página é estática (comentário da linha 272) e precisa continuar estática. O `proxy.ts` só redireciona `/` para `/inicio` (308), com `matcher: ["/"]` (linha 15).

**Antes de mexer:** com `npm run build && npm start`, salve o HTML da LP atual: `curl -s http://localhost:3000/familia > /tmp/familia-antes.html`.

**Código**

1. Componente novo `components/familia/LpFolego.tsx`, de servidor, com `modo: "normal" | "vagas_encerradas"` e `modulos` (o resultado de `resumosDosModulos()`). Leve para ele, sem mudar nenhum texto, o `CTA` (linha 35), o `COR_DO_ICONE` (linha 37) e tudo o que hoje está entre as linhas 48 e 430 de `app/familia/page.tsx`: `PUBLICOS`, `PASSOS`, `APRENDIZADOS`, `EIXOS`, `GRUPOS_FAQ` e o JSX. O `GRUPOS_FAQ` vira `function gruposFaq(modo)`, para receber a pergunta nova só no modo vagas, no padrão `Pergunta | false` que já existe (linha 216). As constantes `TITULO` e `DESCRICAO` vão para `lib/familia/lp.ts`, exportadas, porque a página usa nos metadados e o componente usa no hero.

2. `app/familia/page.tsx` fica só com os metadados de hoje (linhas 39 a 46, sem mudar nada) e:

```tsx
export default async function FamiliaPage() {
  return <LpFolego modo="normal" modulos={await resumosDosModulos()} />;
}
```

3. Diferenças do `modo="vagas_encerradas"`, e só elas:
   - `<Rastrear evento="lp_visualizada" propriedades={{ modo: "vagas_encerradas" }} />`. No modo normal, o `Rastrear` continua sem propriedades, como hoje.
   - No lugar de `<OfertaPrograma variante="lp" />`: `<VagasEncerradas variante="lp" />`.
   - Na FAQ, no grupo "Preço e pagamento", entra uma pergunta antes de "Quanto custa?", como `modo === "vagas_encerradas" && { ... }`:
     - Pergunta: "Quando abrem novas vagas?"
     - Resposta: "Ainda não tem data. O aviso sai no grupo do WhatsApp do Fôlego.\nEnquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça."
     - Link: rótulo "Entrar no grupo do WhatsApp", `href` `URL_GRUPO_WHATSAPP`, externo. Acrescente `externo?: boolean` ao tipo `Pergunta` (linha 109) e passe `alvoExterno` e `onClick={() => clicarGrupo("faq")}` ao `Button` da linha 411 quando ele vier. Como o `onClick` precisa de cliente, o botão do link externo vira um componente cliente pequeno; os links internos continuam como estão.
   - Todo o resto é igual: hero, botões de diagnóstico, barra fixa do diagnóstico no celular, módulos, FAQ.

4. Rota nova `app/familia/vagas/page.tsx`, sem ler `searchParams`:

```tsx
export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  openGraph: { type: "website", title: TITULO, description: DESCRICAO, images: [OG_IMAGE_PADRAO], siteName: OG_SITE_NAME },
};

export default async function FamiliaVagasPage() {
  return <LpFolego modo="vagas_encerradas" modulos={await resumosDosModulos()} />;
}
```

   Indexável e sem `canonical`: enquanto a chave estiver ligada, é ela que aparece no lugar da `/familia`. O redirecionamento é temporário (307), então o Google continua tratando a `/familia` como o endereço do Fôlego; o `app/sitemap.ts` (linha 21) continua listando só a `/familia`. O `openGraph` é o mesmo da `/familia` (linha 45), porque é o link que vai circular no anúncio e no WhatsApp.

5. `proxy.ts`. O projeto usa `cacheComponents: true` (`next.config.mjs`, linha 17, Next 16.4.6): ler `searchParams` ou cookies dentro das páginas fora de `<Suspense>` derruba o build. Por isso a troca entre `/familia` e `/familia/vagas` fica no `proxy.ts`, e as duas páginas continuam estáticas.
   - `matcher: ["/", "/familia", "/familia/vagas"]`.
   - Separe por `request.nextUrl.pathname`. `"/"` continua exatamente como hoje (308 para `/inicio`).
   - Em `"/familia"`, com `VAGAS_ENCERRADAS_LIGADO`:
     - Confira o `?vagas=1` antes de tudo (item de baixo). Com `?vagas=0` na URL ou com o cookie `COOKIE_SAIR_DAS_VAGAS`: `NextResponse.next()` (o time vê a LP de hoje e compra). Com `?vagas=0`, grave também o cookie na resposta, com os mesmos atributos da T01, para não depender do JavaScript.
     - com `?vagas=1`: apague o cookie na resposta e redirecione como no item de baixo.
     - senão: `nextUrl.clone()` com `pathname = "/familia/vagas"` e `NextResponse.redirect(destino, 307)`; a query (UTMs) segue junto.
   - Em `"/familia"`, com a chave desligada: `NextResponse.next()`.
   - Em `"/familia/vagas"`, com a chave desligada: redirect 307 para `/familia`, com a query. Com a chave ligada: `NextResponse.next()`.
   - Importe as constantes de `lib/familia/config.ts`. Não use `export const dynamic` nem `revalidate` em nenhuma das duas páginas.

**Critério de aceite**
- Com o cookie de saída (abrir `/familia?vagas=0`), depois do build: `curl -s -b "margem-folego-vagas-sair=1" http://localhost:3000/familia > /tmp/familia-depois.html` e compare com o de antes **depois de remover todas as tags `<script>`** dos dois arquivos (o payload RSC do Next muda de ids e chunks quando o JSX vai para outro arquivo, mesmo sem mudar a tela) e os nomes com hash de `/_next/static/`. O texto visível e a estrutura do HTML têm que ser os mesmos; diferença só é aceita dentro de scripts. Mostre o diff ao fundador.
- `npm run build` passa, e a saída marca `/familia` e `/familia/vagas` como estáticas.
- Sem o cookie, `/familia?utm_source=teste` leva para `/familia/vagas?utm_source=teste` com status 307.
- `/` continua indo para `/inicio` com 308.
- `/familia/vagas` mostra a mesma LP com o bloco de preço trocado pelo "Vagas encerradas" e a pergunta nova na FAQ. Print no celular (375px) do bloco e da pergunta.
- Com `VAGAS_ENCERRADAS_LIGADO = false`: `/familia` abre a LP de hoje, e `/familia/vagas?utm_source=teste` leva para `/familia?utm_source=teste`.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T03: resultado do diagnóstico com o bloco "Vagas encerradas"

**Modelo e esforço:** sonnet · medium. Troca de um bloco por outro numa condição só, numa tela que já espera os dados antes de desenhar.

Pré-requisito: T01.

Hoje `app/familia/resultado/ResultadoCliente.tsx` busca diagnóstico e perfil (linha 27) e passa `modulosDaOferta` só para quem não comprou (linha 66). `app/familia/resultado/ResultadoVisao.tsx` mostra a oferta nas linhas 144 a 147. A tela só desenha depois da resposta da API (linhas 56 a 60), então decidir o modo ali não faz a oferta piscar.

**Código**

1. `ResultadoVisao.tsx`: prop nova `modoVagas?: boolean` (padrão `false`). Nas linhas 144 a 147, com `modulosDaOferta` e `modoVagas`, entra `<VagasEncerradas variante="resultado" apelido={apelido} modulos={modulosDaOferta} seguranca={!conversa} />`; sem `modoVagas`, fica o `OfertaPrograma` de hoje. O "Começar o módulo 1" de quem já comprou (linhas 148 a 153) não muda.
2. `ResultadoCliente.tsx`: no `carregar()`, depois de ler o perfil, `const modoVagas = emModoVagas()`; guarde em estado e passe para o `ResultadoVisao`. Antes do `track("resultado_visualizado", ...)` da linha 35, chame `sincronizarModoNoMixpanel()`.
3. A página de exemplo (`app/familia/resultado/exemplo/ExemploCliente.tsx`) não muda: sem `modulosDaOferta`, ela já mostra o módulo 1.

**Critério de aceite**
- Com a chave ligada, quem não comprou vê o bloco "Vagas encerradas" no fim, depois dos avisos e, em modo de segurança, depois do cartão de segurança, nunca antes.
- Com o cookie de saída ou com a chave desligada, o resultado é igual ao de hoje, com a oferta e os dois jeitos de fazer o Fôlego.
- Quem já comprou vê "Começar o módulo 1" em qualquer caso.
- Com apelido vazio, o título fica "Os próximos passos com quem você ama".
- Print no celular (375px) do fim do resultado nos dois casos: com conversa e em modo de segurança.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T04: checkout fechado

**Modelo e esforço:** sonnet · high. Fecha a porta da compra; errar para um lado deixa pagar durante as vagas encerradas, errar para o outro tranca quem já comprou ou o teste do time.

Pré-requisito: T01.

Mesmo com a LP e o resultado trocados, ainda há caminhos para o checkout: a oferta do fim do treino grátis e a do módulo bloqueado (`OfertaPrograma`, variações `treino` e `bloqueado`, linha 146), e qualquer link antigo para `/familia/checkout`. Em vez de trocar cada oferta, quem fecha é o checkout.

Hoje `app/familia/checkout/CheckoutCliente.tsx` abre com a conferência do perfil nas linhas 114 a 136: sem sessão vai para o login (linhas 117 a 120), com acesso liberado vai para o painel (linha 127).

**Código**

1. Etapa nova `"vagas"` no tipo `Etapa` (linha 64). Ela não vai para a URL (no `useEtapaNaUrl` da linha 71, trate como `"carregando"` e `"plano"`, que devolvem `null`).
2. No começo do `useEffect` da linha 114, antes de qualquer outra coisa:
   - `sincronizarModoNoMixpanel()` e `const modoVagas = emModoVagas();`
   - Com `modoVagas`: chame `/api/familia/perfil`. Se a resposta for ok e `acessoLiberado`, `router.replace("/familia/programa")`, como hoje. Em qualquer outro caso (401, sem perfil, erro ou sem acesso), guarde `temDiagnostico` (falso quando não souber), `trocar("vagas")` e `track("checkout_bloqueado_vagas", { tem_diagnostico })`. **Não** guarde destino de login nem mande para o login: a pessoa não precisa entrar para ler que as vagas estão fechadas.
   - Sem `modoVagas`: o fluxo de hoje, sem mudar nenhuma linha.
3. Na etapa `"vagas"`, devolva `<div className="plano-pagina familia-checkout" data-etapa="vagas"><ContainerConteudo id="familia-vagas"><VagasEncerradas variante="checkout" temDiagnostico={temDiagnostico} /></ContainerConteudo></div>`, o mesmo invólucro das outras etapas (linhas 321 e 343), sem botão de voltar, plano, valor, dados, Pix nem `track("checkout_iniciado")`.
4. No efeito do funil (linha 141), troque a condição por `etapa !== "carregando" && etapa !== "vagas"`: a tela fechada não é etapa do checkout.
5. Servidor: a rota que gera o Pix do Fôlego (`app/api/familia/pix/route.ts`) **não** muda. O teste do time com `?vagas=0` precisa conseguir pagar, e a porta fechada para todo o resto é o checkout. Deixe um comentário curto explicando isso no topo do `CheckoutCliente.tsx`.

**Critério de aceite**
- Chave ligada, sem login: `/familia/checkout` mostra "Vagas encerradas" sem passar pelo login, com "Fazer o diagnóstico grátis".
- Chave ligada, logado, com diagnóstico e sem compra: mostra o bloco com "Ver o meu resultado".
- Chave ligada e acesso já liberado: vai para o painel.
- Na etapa `"vagas"`, nenhuma chamada a `/api/familia/pix` acontece (confira na aba Rede).
- Com o cookie de saída ou com a chave desligada, o checkout é igual ao de hoje, do plano à confirmação, inclusive o login e o painel para quem já comprou.
- Print no celular (375px) da etapa `"vagas"`.
- Sem travessão, sem gênero marcado, sem palavra proibida.

---

## T05: links do Fôlego nas páginas de profissionais

**Modelo e esforço:** sonnet · low. Troca de um `href` por uma constante e um link novo numa pergunta que já existe.

Pré-requisito: T01.

Hoje as páginas de profissionais falam do Fôlego em dois lugares, os dois em `lib/profissionais/como-funciona.ts`:
- `LINK_CONHECER_FOLEGO` (linha 28) aponta para `"/familia"`. É o botão "Conhecer o Fôlego" do card "Pra quem está perto" (linha 134), que aparece na lista de psicólogos (`/profissionais`) e na de psiquiatras (`/profissionais/psiquiatras`), pela `SecaoComoFunciona` (`components/profissionais/SecaoComoFunciona.tsx`, linhas 140 a 143).
- A resposta de "Posso marcar uma consulta pra alguém que não quer ir?" (linhas 497 a 501) termina em "O Fôlego foi feito pra isso.", sem link. Essa FAQ aparece nas duas listas e no perfil de cada profissional (`components/profissionais/ComoFuncionaComProfissional.tsx`, linha 41).

**Código**

1. `LINK_CONHECER_FOLEGO`: `href: HREF_LP_FOLEGO`, importado de `lib/familia/config.ts`. Com a chave ligada aponta para `/familia/vagas`; desligada, volta para `/familia` automaticamente.
2. Na pergunta "Posso marcar uma consulta pra alguém que não quer ir?", acrescente `link: LINK_CONHECER_FOLEGO`. O `FaqProfissionais` já desenha o botão quando a pergunta tem `link` (`components/profissionais/FaqProfissionais.tsx`, linhas 24 a 30). O texto da resposta não muda.
3. Procure no resto do projeto outros `href` fixos para `"/familia"` que levam à LP (home, menu, rodapé, guias do blog) e troque por `HREF_LP_FOLEGO`. Não troque os que levam a telas internas (`/familia/diagnostico`, `/familia/programa`, `/familia/seguranca` e as outras). Liste no fechamento o que trocou.

**Critério de aceite**
- Em `/profissionais` e `/profissionais/psiquiatras`, "Conhecer o Fôlego" leva direto para `/familia/vagas`, sem passar pelo redirecionamento.
- No perfil de um profissional, a pergunta "Posso marcar uma consulta pra alguém que não quer ir?" tem o botão "Conhecer o Fôlego", que leva para `/familia/vagas`.
- Com `VAGAS_ENCERRADAS_LIGADO = false`, os dois botões levam para `/familia`.
- Nenhum `href` fixo para a LP do Fôlego sobrou fora da constante.

---

## T06: medição da campanha [CONFIGURAÇÃO EXTERNA]

**Modelo e esforço:** sonnet · low. Conferir eventos que as tarefas anteriores já disparam e escrever o passo a passo do GTM.

Pré-requisito: T02, T03, T04.

**Código**

Confira, no Mixpanel em modo de depuração, que saem com as propriedades certas e sem nenhum dado da pessoa:

| Evento | Quando | Propriedades |
|---|---|---|
| `lp_visualizada` | abre `/familia/vagas` | `modo: "vagas_encerradas"` |
| `vagas_encerradas_vista` | o bloco aparece | `variacao: "lp" \| "resultado" \| "checkout"` |
| `grupo_whatsapp_clicado` | toca no botão do grupo | `origem: "lp" \| "resultado" \| "checkout" \| "faq"` |
| `vagas_encerradas_clicada` | toca no botão secundário do bloco | `variacao: "lp"`, `acao: "diagnostico"`; `variacao: "resultado"`, `acao: "treinar"`; `variacao: "checkout"`, `acao: "resultado" \| "diagnostico"` |
| `checkout_bloqueado_vagas` | o checkout fecha | `tem_diagnostico` |

Mais a superpropriedade `modo_folego: "vagas_encerradas"` nos eventos do resultado e do checkout, para montar o funil da campanha: LP, diagnóstico iniciado, diagnóstico concluído, resultado, grupo. Confira também que, depois de `?vagas=0`, os eventos seguintes saem sem `modo_folego`.

O `dataLayer` recebe só `{ event: "folego_grupo_whatsapp" }`, sem mais nada.

**Configuração externa (fundador, no Google Tag Manager), se quiser otimizar o anúncio pelo clique no grupo**
1. Em Acionadores, criar um "Evento personalizado" com nome do evento `folego_grupo_whatsapp`.
2. Criar uma tag do Meta Pixel (ou do Google Ads) do tipo "Lead" disparada por esse acionador. Não mandar parâmetro nenhum junto.
3. Publicar e testar no modo de visualização do GTM tocando no botão do grupo em `/familia/vagas`.

Sem essa configuração, o `push` não faz nada e não quebra nada.

**Critério de aceite**
- Os eventos da tabela aparecem no Mixpanel com as propriedades da tabela e sem apelido, e-mail ou resposta do diagnóstico.
- O `dataLayer` recebe o evento só no clique do grupo.
- O passo a passo do GTM está nesta seção e citado no CLAUDE.md pela T07.

---

## T07: fechamento: conferir os dois modos, comentários e CLAUDE.md

**Modelo e esforço:** haiku · low. Conferência final e documentação.

Pré-requisito: todas.

**Checklist, com a chave ligada**
- Navegador anônimo: `/familia` leva para `/familia/vagas`; LP com "Vagas encerradas"; diagnóstico, login, resultado com o bloco; `/familia/checkout` fechado.
- Uma conta que já comprou: entra no programa e nos módulos normalmente.
- Em `/profissionais`, `/profissionais/psiquiatras` e no perfil de um profissional: os botões "Conhecer o Fôlego" levam para `/familia/vagas`.
- No mesmo navegador, abrir `/familia?vagas=0`: a LP de hoje abre, e o checkout volta a funcionar. Abrir `/familia?vagas=1`: volta ao modo vagas.

**Checklist, com a chave desligada (build local)**
- `/familia` abre a LP de hoje para todo mundo, `/familia/vagas` leva para `/familia`, resultado e checkout iguais aos de antes da fila, os botões dos profissionais levam para `/familia`.

**Documentação**
- `CLAUDE.md`, na parte do `/familia`: uma linha sobre a `/familia/vagas`, a chave `VAGAS_ENCERRADAS_LIGADO`, o redirecionamento no `proxy.ts`, o `?vagas=0` e o `?vagas=1`, o `HREF_LP_FOLEGO` e o passo a passo do GTM da T06.
- Comentário no topo de `components/familia/VagasEncerradas.tsx` e de `lib/familia/vagas.ts` citando esta fila.
- Lista dos `href` trocados na T05.
- Status de todas as tarefas no índice.

**Critério de aceite**
- Os dois checklists passando, com prints.
- `npm run lint` e `npm test` sem erro.
