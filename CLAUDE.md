# CLAUDE.md — Margem (v0)

Este arquivo fica na raiz do repositório. É a primeira coisa que você lê antes de escrever qualquer linha.

---

## 1. O que estamos construindo

Uma plataforma web onde alguém que usa álcool ou outras drogas, ou alguém próximo dessa pessoa, chega, descreve o que está vivendo e recebe na mesma tela: acolhimento, orientação prática, um checklist do que dá pra fazer agora e contatos reais de quem pode ajudar.

A Margem realiza atendimento psicológico e psiquiátrico online com valor social, com especialidade no cuidado de pessoas em uso de álcool e outras drogas, e atende também quem não está nessa condição (texto do Importante da `/inicio`, desde 18/11/2026). Além do atendimento, a plataforma conecta a serviços públicos, grupos de apoio e profissionais que já existem. Não é chat de conversa contínua.

Consequência prática disso: nenhuma tela pode dar a entender que a Margem resolve sozinha, e nenhuma tela pode prometer resultado.

---

## 2. Front e back moram no mesmo repositório

**Next.js (App Router), hospedado na Vercel. O backend são Route Handlers dentro do mesmo projeto.**

Não existe serviço Python, não existe Fastify separado, não existe fila, não existe worker. O motor de regras determinístico foi descartado, e era ele que justificava um backend próprio. O que sobrou é: ler do Supabase, chamar o Gemini quando não tem resposta salva, montar o JSON, devolver.

Tudo que toca chave de API ou banco roda server-side. A chave do Gemini e a service role do Supabase nunca chegam ao browser.

Estrutura esperada:

```
proxy.ts                        manda "/" pra /inicio no servidor, sem piscar
/app
  layout.tsx                  metadataBase, JSON-LD, fonts
  robots.ts                   libera /inicio, /privacidade e as respostas dos cards; bloqueia o resto
  sitemap.ts                  lista /inicio, /privacidade, profissionais e respostas dos cards
  /inicio
    page.tsx                  entrada única: campo livre, cards, profissionais, sobre a Margem + painel de dados e cookies
  (/bem-vindo e /protecao-de-dados   desativadas: redirecionam pra /inicio, ver next.config.mjs)
  /conversa/page.tsx          cards + campo aberto + resposta
  /privacidade/page.tsx       política completa, texto longo
  /ui/page.tsx                galeria de componentes (só dev)
  /familia                    programa de 8 semanas para familiares (briefing em docs/familia-briefing.md), com login social
                              Segurança (fila N15): 4 perguntas no diagnóstico (agressao_fisica, medo_agressao, ameacas, pessoa_autolesao); duas fontes de cautela, caution_mode (check-in, expira) e caution_diagnostico (só muda refazendo o diagnóstico); self_harm_* é do familiar, pessoa_autolesao_* é da pessoa.
  /familia/vagas              Fôlego com vagas encerradas (fila docs/familia-briefings/N14-fila.md). Com VAGAS_ENCERRADAS_LIGADO
                              (lib/familia/config.ts) em true, o proxy.ts leva /familia para /familia/vagas, e o resultado e o
                              checkout mostram "Vagas encerradas". ?vagas=0 tira o navegador do modo (volta a LP de hoje e o
                              checkout), ?vagas=1 devolve. HREF_LP_FOLEGO aponta para a rota certa. Campanha no GTM:
                              1. Em Acionadores, criar um "Evento personalizado" com nome do evento folego_grupo_whatsapp.
                              2. Criar uma tag do Meta Pixel (ou do Google Ads) do tipo "Lead" disparada por esse acionador. Não mandar parâmetro nenhum junto.
                              3. Publicar e testar no modo de visualização do GTM tocando no botão do grupo em /familia/vagas.
  /prumo                      programa de 8 semanas para quem usa (desenho em docs/prumo/prumo-desenho.md, fila docs/prumo/P1-fila.md). No ar desde 11/12/2026 (PRUMO_NO_AR em lib/prumo/config.ts; desligado, dá 404 em produção). O aviso de vagas é um grupo do WhatsApp, e nenhuma tela promete sigilo do número. Privacidade (fila docs/prumo/P1b-fila.md, T01): as respostas ficam no localStorage, e é delas que o resultado sai. Ao fechar o diagnóstico, uma cópia sem a autolesão (fora até a revisão jurídica) vai para `prumo_estatisticas`, só com o mês, sem sessão, cookie nem IP. Depois, em `/prumo/entrar`, o contato (nome, e-mail e WhatsApp) vai para `prumo_contatos`, sem nenhuma resposta. As duas rotas não podem se encontrar, e nenhuma resposta vai para o Mixpanel. Desde 31/12/2026, o contato leva junto uma cópia criptografada das respostas (`prumo_contatos.respostas_cifradas`, 0089), só para a pessoa não responder de novo em outro aparelho: `/api/prumo/respostas` devolve a quem entra com o mesmo e-mail confirmado, e ela é apagada quando passa para o perfil. Isso substitui o “sem nenhuma resposta” do contato; a estatística continua sem vínculo. `prumo_diagnosticos` (0072) saiu de uso. No diagnóstico e no resultado o GTM não carrega (nem Clarity) e o Mixpanel só recebe os eventos `prumo_`, mais o `pagina_visualizada` (rota e tema) no diagnóstico, no contato e no resultado (30/12/2026). **Gravação e toques (31/12/2026, substitui o que acima limita o registro no programa):** todas as telas do /prumo registram `pagina_visualizada` e `prumo_toque` (rota e nome de botão da lista em `lib/prumo/toques.ts`; botão novo entra lá, opção de resposta nunca). Respostas e o que a pessoa escreve continuam fora. **Entrada direta (01/01/2027):** quem entra no programa sem diagnóstico vai direto para “Hoje”, sem questionário. Na semana 1, antes do texto, uma tela diz o que a pessoa ganha ao responder, e vêm só as perguntas de segurança (o que usa, frequência, corpo sem usar, passou mal, autolesão; `perguntasDeSeguranca`). Pergunta nunca aparece no meio de uma leitura, e tela que pede resposta diz o benefício de responder. O resto do mapa do começo fica no "Mapa do meu uso" (Ferramentas): quem respondeu fora vê ali o mesmo mapa de depois do cadastro desde o primeiro dia; quem não respondeu completa a partir da semana 2, só o que falta (`/prumo/diagnostico?volta=mapa`). Programa logado em /prumo/programa (fila P3), atrás de PRUMO_PROGRAMA_LIGADO; plano da vontade e "Se escorregar" sempre liberados; IA só no treino, com aceite.
/content/familia              blocos do resultado, módulos e cenários do simulador, em markdown
  /api/orientacao/route.ts    o endpoint que importa
/components
  /icons                      um componente por ícone, nunca SVG inline duplicado
/lib
  supabase.ts
  gemini.ts
  cache.ts
  risco.ts
  normalizar.ts
/docs
  instrucoes-design.md        ponto de entrada para criar tela nova
  tom-de-voz.md
  spec-visual.md
  componentes.md
  prompt-gemini.md
```

---

## 3. O fluxo, do começo ao fim

**Primeira visita.** Uma tela só, `/inicio` (desde 07/10/2026 ela juntou a antiga `/bem-vindo` e a home: campo livre, faixa "Como funciona", cards, profissionais, cannabis medicinal, "Para quem é a Margem" e o Importante), com o painel de "Dados e cookies" subindo por cima. Desde 01/01/2027 o painel tem dois momentos. **Na abertura:** "Medimos o uso do site sem identificar você.", com "Entendi" e "Ver como a gente cuida dos seus dados". "Entendi" (ou tocar fora do aviso) só fecha o aviso (`margem-aviso-visto`), não é aceite. **Na hora do uso** (tocar num card, enviar o campo livre ou abrir a resposta de um card sem aceite): "Para responder, uma IA lê o que você contar aqui. Sem seu nome, isso pode ajudar pesquisas.", com "Aceitar personalização", "Navegar sem personalização" e o link dos dados. O painel de uso não tem X: fechar é escolher. O texto sobre processamento fora do Brasil e dado sensível fica na `/privacidade`. A tela traz também o aviso de que, pra quem é menor de 18, conversar com um responsável pode ser importante. Sem pedir declaração de idade, sem bloqueio, sem avisar ninguém.

Não há mais card de emergência (CVV 188, SAMU 192, Polícia 190, Disque Social 121) na entrada: os seis designs de 25/09/2026 não o trazem, e a decisão foi começar sem. Os contatos de emergência continuam existindo na resposta (ver "Sempre, em paralelo").

**Recusar não bloqueia a navegação, só a personalização.** "Navegar sem personalização" fecha o painel e a pessoa segue navegando, e a medição anônima continua. Conversar exige o aceite: sem ele, cada tentativa na `/inicio` (clicar num card ou enviar o campo livre) reabre o painel em vez de seguir, e nada é gravado nem enviado à IA até a pessoa aceitar. Se ela recusar de novo, o card não abre, o texto continua no campo e nada acontece. O aceite grava em `localStorage`, em `sessoes.consentimento_lgpd` e em um cookie `margem-consentimento=true` que sobrevive por 400 dias (`lib/consentimento.ts`). Quem já consentiu não vê o painel de novo. A recusa não grava cookie: fica só na aba (`sessionStorage`), pra o painel não voltar a cada tela, e quem recusou vê o painel de novo ao abrir `/` numa próxima visita.

**Medição.** O Mixpanel mede navegação mesmo depois da recusa (o painel avisa; legítimo interesse). Card e texto do campo livre só chegam a ele depois do aceite: `card_selecionado` e `card_titulo` levam o título do card, `texto_livre_enviado` só o tamanho do texto. `orientacao_recebida` leva `fala_de_substancia` e `rede_completa` (se a tela mostrou serviços públicos e espaços de apoio), nunca o texto. `consentimento_concedido` e `consentimento_recusado` levam `rota` e `gatilho` (`abertura`, `card` ou `texto_livre`), nunca o card nem o texto. O `identify` usa o mesmo UUID de sessão do Supabase, de propósito.

**Meta (pixel via GTM).** Decidido em 16/10/2026: mede todo mundo, sem depender do aceite, e a `/privacidade` avisa. Desde 31/12/2026, a conversão é o evento `agendar` no `dataLayer`, disparado nos botões "Agendar por WhatsApp" e "Agendar pelo site" (card e página do profissional), sem nenhum parâmetro. Junto sai `agendar_botao_whatsapp` ou `agendar_botao_site`, pra ver na Meta qual botão foi. O WhatsApp continua mandando também `agendar_whatsapp` (é o único que as telas de convite do Fôlego mandam). Tudo em `avisarAgendamento` (`lib/meta-conversao.ts`). Card e texto nunca vão pra Meta. A configuração das tags fica no GTM, não no código. **Toques fora do Prumo (01/01/2027):** cada link tocado vira `link_tocado` no Mixpanel (rota, destino e nome da lista de `lib/prumo/toques.ts`), menos no Fôlego e na `/conversa`; as quantidades da rede saem em `recursos_recebidos`. **Prumo (29/12/2026):** nas telas sem GTM, Lead (contato aceito), InitiateCheckout (Pix gerado) e Purchase (webhook do Asaas) saem só do servidor (`lib/prumo/meta-eventos.ts`), só para quem veio de anúncio, uma vez cada, sem resposta nem dado pessoal. A origem (utm e fbclid) fica em `prumo_contatos.origem` e `apoios.origem`, nunca vai como parâmetro. Precisa de `META_CAPI_TOKEN` na Vercel. A Meta classificou o site como "Estado de saúde e bem-estar" e pode bloquear eventos padrão: não renomear evento para driblar. **Pixel nas telas sem GTM do Prumo (30/12/2026):** `components/PixelPrumo.tsx` carrega só o pixel, só com PageView, com a leitura automática de cliques e textos desligada. O Clarity não entra nessas telas; a gravação é a do Mixpanel (seção 10, aviso de gravação).

**Tela principal.** Seis cards que representam estados emocionais distintos, mais um sétimo para familiares e pessoas próximas. Em paralelo, um campo de texto livre. A pessoa escolhe qualquer um dos caminhos, não é um funil.

**Se clicou num card.** A resposta já está no banco (`cards_predefinidos` → `respostas`). Zero chamada de IA, zero token. Renderiza direto.

**Se escreveu no campo livre.** Por enquanto, sempre uma chamada ao Gemini, mesmo que o texto seja igual a um já enviado. Salva a resposta nova com `origem = gerada_gemini` e `chave_busca` vazia, e devolve. Não existe reaproveitamento de resposta salva no campo livre hoje (ver seção 5).

**Sempre, em paralelo.** Checagem dos `termos_risco` contra o texto original. Se bater, **não desvia o fluxo e não abre tela separada**: apenas reordena a resposta, subindo os contatos de emergência pro topo junto com a mensagem de escalação já escrita no banco. Essa detecção é nossa, hardcoded, e nunca é responsabilidade do Gemini.

**Montagem da resposta.** A plataforma junta o que veio do Gemini (ou do cache) com profissionais, instituições, serviços públicos e telefones buscados no nosso banco por `categoria_resposta_relevante`. Quem decide o que exibir e em que ordem somos nós, não a IA.

**Quando a pessoa não fala de substância** (decidido em 09/11/2026). No campo livre, se o Gemini devolve `fala_de_substancia: false` e não bateu termo de risco, a tela mostra só profissionais e os dois checklists: serviços públicos e espaços de apoio ficam de fora, e os links deles saem do "Além disso, você pode ver". Com risco, mostra tudo, porque o CVV e o SAMU estão nos serviços públicos. Campo ausente mostra tudo. Os cards sempre mostram tudo. O texto do Gemini segue a mesma regra: sem menção a uso, ele não fala de substância.

**Ordem dos serviços públicos.** Vem do banco, nunca de heurística sobre o texto do serviço. A coluna `natureza` diz o que o serviço é, e a ordem de exibição é a ordem de declaração do enum: `saude_drogas`, `saude_mental`, `saude_geral`, `assistencia_social`, `seguranca`. Dentro de cada natureza, a coluna `ordem` (int) é prioridade manual, preenchida no dashboard do Supabase, provisória até existir uma regra baseada no relato da pessoa. Na rede de apoio (`instituicoes_apoio`) existe só a `ordem`. Cadastrar serviço novo sem definir a `natureza` não é possível: a coluna é `not null`.

Toda query que lista serviço ou instituição ordena explicitamente. Sem `order by`, o Postgres devolve as linhas em ordem indeterminada e a tela muda de ordem a cada carregamento.

**Registro.** Grava `historico_interacoes` (com `foi_cache_hit`) e `auditoria_sessoes`. Tudo anônimo, por UUID de sessão, sem login.

**Perguntas de acompanhamento.** O Gemini já devolve três perguntas com opções multiselect. Construir o campo no contrato e o componente, mas deixar **desligado por feature flag** no v0.

---

## 4. Contrato do Gemini

O Gemini gera **seis coisas e só seis**: `acolhimento`, `orientacao`, `pilula_espiritual`, `checklist_agora`, `checklist_proximo`, `perguntas_aprofundamento`.

Além delas, devolve um sinal que não vira texto na tela: `fala_de_substancia` (boolean), se a mensagem menciona uso. Serve só pra decidir se serviços públicos e espaços de apoio aparecem (ver seção 3). Não é gravado em `respostas`. Ausente ou fora do formato vale como `true`, e não conta como falha do Gemini.

Ele **nunca** gera telefone, endereço, nome de profissional, nome de instituição ou número de emergência. Se qualquer um desses aparecer no texto gerado, é bug: descarta e trata como falha do Gemini (ver abaixo). Essa checagem ainda não está implementada.

Saída esperada:

```json
{
  "acolhimento": "string",
  "orientacao": "string",
  "pilula_espiritual": "string",
  "checklist_agora": ["string"],
  "checklist_proximo": ["string"],
  "perguntas_aprofundamento": [
    { "pergunta": "string", "opcoes": ["string"] }
  ],
  "fala_de_substancia": true
}
```

O que a plataforma acrescenta antes de renderizar:

```json
{
  "telefones": [],
  "profissionais": [],
  "instituicoes": [],
  "servicos_publicos": [],
  "emergencia_no_topo": false
}
```

O system prompt vive em `/docs/prompt-gemini.md`, com o documento de Tom de Voz embutido por inteiro (não por URL, o ambiente não busca link externo). Ler de arquivo, nunca hardcodar dentro do route handler.

Validar o JSON antes de renderizar.

**Quando o Gemini falha** (timeout de 30s, erro do Google, resposta vazia, JSON inválido ou campo fora do formato):
- **Nunca** devolver uma resposta genérica pré-escrita. Uma resposta única gravada pra qualquer mensagem é pior do que não responder. Isso também vale pra não gravar nada em `respostas`.
- O route handler devolve `503` com `error: "gemini_indisponivel"` e o `motivo`. A tela **continua no loading**. Isso é temporário: o fallback de "tentar novamente" ainda vai ser desenhado, e quando existir substitui o loading.
- A falha precisa ser monitorável: `console.error` com o motivo (log da Vercel), evento `gemini_falhou` no Mixpanel (motivo, detalhe, tempo, origem, nunca o texto da pessoa) e a interação registrada em `historico_interacoes` com `resposta_id` vazio.

---

## 5. Cache

Nosso, não da IA. A IA não decide nada sobre reuso.

**Hoje:** só os cards usam resposta salva (busca por `chave_busca` em `respostas`). O campo livre **não** tem cache: toda mensagem gera resposta nova.

**Por que o cache do campo livre foi desligado.** A versão anterior comparava o texto normalizado letra por letra. Isso só acertava mensagens idênticas, nunca mensagens parecidas, e ainda deixava presa pra sempre a resposta genérica de quando o Gemini falhava.

**O que o cache deveria ser (próxima fase, ainda sem forma definida).** Reaproveitar a resposta quando duas pessoas dizem a mesma coisa com palavras diferentes. Exemplo: "vou usar cocaína amanhã" e "quero usar pó depois de amanhã" deveriam cair na mesma resposta salva. Isso exige algum tipo de similaridade, o que hoje está na lista do que não construir (seção 8). Decidir a abordagem antes de implementar, com dado real de uso. As respostas geradas continuam sendo gravadas justamente pra servir de base pra isso.

---

## 6. Banco (Supabase / Postgres)

- `sessoes`: id (UUID anônimo), timestamp_criacao, localizacao_usuario (opcional), consentimento_lgpd, timestamp_encerramento
- `historico_interacoes`: sessao_id, tipo (campo_aberto | card | pergunta_aprofundamento), texto_original, resposta_id (vazio quando o Gemini falhou), foi_cache_hit, timestamp. É aqui que se vê o que foi escrito e o que foi respondido.
- `respostas`: origem (gerada_gemini | escrita_manual), chave_busca (índice único; preenchida só nas respostas dos cards, vazia nas geradas pelo Gemini), acolhimento, orientacao, pilula_espiritual, checklist_agora (JSON), checklist_proximo (JSON), perguntas_aprofundamento (JSON), revisado_por_clinica, criado_em
- `cards_predefinidos`: titulo, resposta_id, ordem
- `profissionais_cadastrados`: nome, especialidade, telefone, email, localizacao, status, categoria_resposta_relevante
- `instituicoes_apoio`: nome, descricao, tipo, contatos (JSON), categoria_resposta_relevante, ativo, ordem
- `servicos_publicos`: nome, descricao, natureza (saude_drogas | saude_mental | saude_geral | assistencia_social | seguranca), endereco, acoes (JSON), categoria_resposta_relevante, ativo, ordem
- `telefones_uteis`: tipo, numero, descricao, categoria_resposta_relevante
- `termos_risco`: termo, tipo_emergencia, numero_contato, mensagem_escalacao
- `auditoria_sessoes`: sessao_id, acao, timestamp

Retenção indefinida. A Margem não coleta dado pessoal identificável; a Meta, pelo pixel, pode ligar a visita à conta da pessoa no Instagram ou no Facebook.

---

## 7. Regras invioláveis

Não são preferência de estilo. São critério de aceite.

- **Zero travessão** (`—`) em qualquer texto de interface. Sinaliza texto gerado por IA.
- **CTA sempre no infinitivo e sempre específico.** "Ver psicólogo parceiro", nunca "Ver profissional", nunca "Clique aqui", nunca "Saiba mais" solto.
- **CTA com no máximo 3 palavras.** Se com 3 não der para entender, pode ir até 4.
- **CTA nunca maior que o necessário.** Usar no máximo o tamanho `medium` do `Button`, sem aumentar altura, fonte ou padding por conta própria. Um botão primário por tela; os demais em `secondary`, `small` ou `transparent`. O destaque vem de cor e posição, nunca de tamanho. Se um botão pedir mais que `medium`, perguntar antes.
- **Tela com mais de um botão: mesmo tamanho em todos.** Decidido em 22/12/2026. Todos em `medium`, `larguraTotal` quando empilhados; o que diferencia é só a variante. Primário é a ação principal da tela (um só), secundário é a alternativa, `transparent` é o que a pessoa pode pular (ex.: "Ver mais passos"). Se um passo tem uma ação que vem antes de avançar (ex.: "Escolher quem chamar"), ela é o primário e "Seguir" cai para secundário. Link de edição ou de configuração não entra numa tela de fluxo com vários botões. Exceção, 01/01/2027: no "Se eu escorregar", o cartão das respostas da pessoa tem um "Editar" transparente, que volta ao mesmo passo.
- **Botão que liga ou chama leva ícone.** Telefone (`GlifoPhone`) ou WhatsApp (`GlifoWhatsapp`), para se distinguir dos outros botões da tela. Nunca o mesmo ícone para os dois.
- **Botão de navegação fica fora do bloco de contatos.** Decidido em 01/01/2027. Botão que leva a outro lugar não fica colado nos de "Mandar WhatsApp" e "Ligar" das pessoas: vai em outro bloco.
- **Nome da pessoa não vai no botão.** Decidido em 01/01/2027. Em contato de pessoa, o nome aparece uma vez, acima, e os botões dizem só "Mandar WhatsApp" e "Ligar".
- **Botão dentro de aviso amarelo é totalmente arredondado.** Decidido em 23/12/2026. Todo botão dentro de `.familia-cartao-alerta`, seja `Button` ou `ActionButton`; a regra está no `app/familia.css`.
- **Cartões lado a lado: título e subtítulo alinhados.** Decidido em 31/12/2026. Título na mesma altura em um e outro, subtítulo também, e o mesmo para botão e foto, em qualquer largura, mesmo que um texto quebre em mais linhas. Resolver com linhas de grid compartilhadas (`subgrid`, como em `app/footer.css`) e conferir na tela larga.
- **Largura igual, e transparente só à esquerda.** Decidido em 01/01/2027. Botões da mesma tela têm o mesmo tamanho, inclusive a largura (empilhados: `larguraTotal`). `transparent` só alinhado à esquerda e com `semPadding` (sem mouse over, o padding faz parecer desalinhado); se não for assim, vira `secondary`. No cartão "Valor do programa" da LP do Prumo, os dois botões dividem a largura toda do cartão. Exceção, 01/01/2027: o "Não se aplica" das notas por área no Prumo é `transparent` centralizado (`larguraTotal`), abaixo do "Continuar". O mesmo para o "Tirar passo" do plano da vontade (01/01/2027): transparente embaixo de uma pilha de botões largos ocupa a mesma largura (`larguraTotal`, centralizado).
- **Todo campo de preenchimento tem máscara.** Decidido em 01/01/2027. WhatsApp, CPF, data, valor e os demais, igual em toda tela, reaproveitando a máscara que já existe.
- **Telefone tem uma regra só.** Decidido em 01/01/2027. No banco fica com o código do país (`+5511912345678`), na tela com a máscara de `lib/mascaras.ts`. Gravar, conferir e saber se tem WhatsApp: `lib/telefone.ts`. Link `wa.me` sempre com o 55. Faltam o Fôlego e `pacientes.whatsapp` (ainda `55…`, sem `+`, por causa da restrição do banco).
- **Check marcado é preenchido.** Decidido em 01/01/2027. Quadrado preenchido e o ícone dentro em outra cor, nunca só o contorno (`Checkbox`, `GlifoCheckBox`).
- **Link só dentro de texto corrido.** Decidido em 01/01/2027. Verde e sublinhado, no claro e no escuro (estilo em `app/globals.css`). Link isolado vira `Button` `transparent`.
- **O canto do botão diz o que ele faz.** Decidido em 01/01/2027. Totalmente arredondado: abre ou mostra algo sem sair da tela. Menos arredondado: ação principal ou avançar. Aviso amarelo continua todo arredondado (regra acima).
- **Copy conversacional não tem título de seção.** Prosa corrida, uma pessoa falando com outra.
- **Conteúdo é aditivo, nunca filtrante.** Responder uma pergunta acrescenta conteúdo na tela. Nada desaparece com base no que a pessoa respondeu. A regra vale para o que some depois de a pessoa interagir, não para o conjunto que entra na montagem inicial da resposta (ex.: sem serviços públicos quando ela não fala de substância, seção 3).
- **Nunca exibir que o sistema consulta banco, documento ou IA.** Sem "estou buscando", sem "de acordo com nossa base", sem spinner narrado.
- **WhatsApp usa ícone distinto do telefone.**
- **Sem notificação push.** É gatilho de recaída documentado. No Fôlego (/familia), os únicos avisos são o do acesso liberado e o do módulo da semana, por e-mail e WhatsApp, e nunca WhatsApp em modo segurança. Check-in e datas combinadas ficam só no painel.
- **Sem bloqueio por idade.** Quem usa e é adolescente é exatamente quem precisa de acesso.
- **Pessoa antes da situação.** "Pessoas que fazem uso", nunca "usuários de drogas", nunca "viciado" ou "dependente" como rótulo.
- **Nada que culpe** ("é só procurar ajuda", "basta se organizar") e nada que prometa o que não dá pra garantir.
- **Exemplo de preenchimento é sempre tocável.** Decidido em 27/12/2026. Quando uma tela dá exemplos de como preencher um campo, eles são botões com o componente `ExemplosTocaveis` (components/ui), antes do campo: tocar preenche o campo (ou acrescenta, em campo de lista). Nunca em texto corrido, "Por exemplo: ...", placeholder ou "Ver um exemplo". Ficam fora: formato de telefone e e-mail, mensagens de erro e exemplo do que não fazer (que não vira botão).
- **Convite para fazer leva à ferramenta.** Decidido em 01/01/2027. Trecho de leitura do Prumo que manda escolher, listar ou deixar algo por perto tem ali um botão para a ferramenta, e ela devolve a pessoa à leitura com "Continuar". Exceção, 01/01/2027: nas semanas do Prumo a leitura é só leitura, e os exercícios vêm todos no fim.
- **Telas abertas dentro de um fluxo devem respeitar o container do fluxo.** Modais e páginas acionados a partir do onboarding devem manter as mesmas margens e largura máxima do `IntroShell`, sem ocupar a viewport inteira.
- **Nunca usar URL de asset do Figma no código.** Os links `https://www.figma.com/api/mcp/asset/...` que o MCP do Figma devolve expiram em 7 dias. Todo ícone, imagem ou SVG vindo do Figma é baixado e salvo no nosso servidor (`/public/icons` ou `/public/assets`) e referenciado pelo caminho local. Antes de salvar, checar se o mesmo arquivo já existe lá.
- **Avatar fallback de profissional.** O arquivo `/public/assets/professional-avatar-fallback.svg` deve manter o desenho do Figma sem o retângulo técnico externo `fill="#1E1E1E"`, que cria bordas pretas nos cantos arredondados. Ao substituir esse SVG, remover esse retângulo antes de validar ou subir.
- **Tags do card de profissional.** Vale pra todo card (home, `/profissionais`, guias, resposta, programa); a página do perfil mostra todas, sem corte. O card tem 2 linhas. Regras, em ordem de prioridade:
  1. **Tag do tema** é a que casa com os termos de `lib/tags-profissional.ts` (álcool, drogas, dependência, redução de danos, abstinência, recaída, substância, compulsão, cannabis). Tag do tema sempre vem antes de qualquer outra.
  2. **Tag do tema nunca é espremida no resto de uma linha.** Se não cabe inteira no que sobrou, vai pra o começo da linha seguinte. Só é cortada com "..." se sozinha numa linha ainda for maior que a linha.
  3. **Tag que não é do tema** pode ser cortada com "..." pra completar o espaço que sobrou na linha, desde que sobrem 72px ou mais. Com menos que isso, fica sem corte e vai pra linha seguinte.
  4. **Nenhuma linha termina com buraco** se ainda existe tag pra encaixar: antes de cortar, entra qualquer tag (do tema ou não) que caiba inteira.
  5. O que passar da segunda linha fica escondido. A ordem na tela é feita com CSS `order`, o DOM não muda (`lib/use-tags-preenchendo.ts`).

- **Foto de fundo claro tem versão escura.** Decidido em 25/12/2026. O site segue o tema do aparelho (`app/tema-escuro*.css`, sem botão). Foto nova ou trocada que acenda demais no escuro (fundo claro) ganha a versão `<nome>-escuro.webp`: anotar o contorno das pessoas em `scripts/fotos-escuras.mjs`, rodar o script e usar com `<picture>` e `getImageProps`, como em `components/app/BlocoCannabis.tsx`. A sombra é suave e acompanha o formato das pessoas: nunca recorte com borda marcada, nunca escurecer a foto toda por CSS. Conferir a foto no escuro antes de publicar.
- **Branco no tema escuro.** Decidido em 28/12/2026. No escuro, `--colors-neutral-0` vira cor escura. Ícone ou texto que precisa continuar branco sobre fundo escuro (ex.: o X do menu lateral) usa `--escuro-neutro-0`. Os verdes claros da marca (50 a 200) não invertem no escuro: botão que os usa como fundo de mouse over precisa de outro `--btn-agua` no escuro, ou fica letra clara em fundo claro. Conferir o mouse over de botão também no escuro. Vale para cartão e faixa: fundo verde claro leva `--escuro-fundo-verde` ou `--escuro-fundo-verde-forte` no escuro (01/01/2027, cartões do `/admin/painel`).
- **Foto de profissional tem duas versões.** A original (1200x1200) serve a página interna; os cards usam a versão `-192.webp` ao lado dela (`lib/foto-pequena.ts`). Ao cadastrar ou trocar foto em `/public/assets`, rodar `node scripts/fotos-pequenas.mjs`, senão o card mostra o avatar fallback.

- **Imagem do blog tem duas versões.** A do topo (`/public/blog/<slug>.webp`, 2:1, ex.: 2400x1200) serve o banner; o card da lista usa o recorte `<slug>-card.webp`, gerado por `node scripts/cards-blog.mjs`. O recorte do card centraliza os elementos centrais (as pessoas) com a mesma distância nas duas laterais: cada guia declara no script o intervalo `sujeito` e o script calcula o corte, nunca se escolhe o x no olho. Guia novo: adicionar a linha em `RECORTES`, rodar, olhar o card e marcar `imagemCard: true` em `lib/guias.ts`. A imagem é gerada no Google Flow pela skill `imagem-blog-margem`.

---

## 8. O que não construir no v0

Se aparecer alguma dessas, o escopo vazou:

- motor de regras, rapidfuzz, fuzzy matching, dicionário de gírias
- Google Maps API (é link de redirect com parâmetros, e só)
- Gemini como classificador (única exceção: o sinal `fala_de_substancia`, seção 4)
- login, conta, histórico de longo prazo (exceção, decidida em 09/11/2026: o programa para familiares em `/familia` tem login social, Google e Facebook, e a Apple quando a variável estiver ligada, sem senha; o resto da Margem continua anônimo)
- embeddings ou busca semântica
- dashboard de qualquer tipo
- backend separado do Next.js

A página "Arquitetura Técnica do Motor da Margem" no Notion ainda descreve o motor de regras antigo. Está desatualizada. Este arquivo vale mais.

---

## 9. Variáveis de ambiente

```
GEMINI_API_KEY
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_MIXPANEL_TOKEN
```

Só as `NEXT_PUBLIC_` podem aparecer no cliente. `.env.local` fora do git desde o primeiro commit.

**Cuidado com `vercel env pull`.** Variáveis marcadas como *Sensitive* no dashboard da Vercel (é o caso de `GEMINI_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY`) não são baixadas com o valor real: o comando escreve o literal `"[SENSITIVE]"` no `.env.local`. Isso não dá erro visível na hora, só quebra depois em runtime (ex: clique num card cai no fallback do Gemini com chave inválida, ou a service role key retorna 401 do Supabase). Depois de rodar `vercel env pull`, sempre conferir se `GEMINI_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` não ficaram como `[SENSITIVE]`; se ficaram, colar o valor real manualmente (Supabase: Project Settings → API → `service_role`; Gemini: Google AI Studio → API keys).

---

## 10. Como trabalhar comigo

- Sempre mostrar o plano (até 10 linhas) e esperar meu ok antes de fazer qualquer alteração: código, docs, config, migração, commit. Vale para feature, ajuste pequeno e correção de bug. Só leitura e investigação dispensam plano. **Exceção, decidida em 28/12/2026:** coisa simples e óbvia (ex.: a cor de um ícone), sem texto novo nem escolha de produto, é fazer, conferir, commitar e subir sem perguntar.
- **Migração no Supabase quem aplica é o Claude Code.** Sempre que houver migração, salvar o `.sql` em `supabase/migrations/`, aplicar no banco pelo conector do Supabase e conferir se entrou. Nunca pedir pra eu rodar. A migração entra no plano do item acima e, com o meu ok, não precisa de um segundo pedido.
- **Mudou uma regra, vem o mapa do que ela afeta.** Decidido em 01/01/2027. Preço, prazo, acesso, quem atende ou dado pedido: o plano já lista tudo o que a mudança toca (telas, textos do programa, LP e FAQ, telas desligadas que podem voltar, termos, privacidade, llms.txt, blog, e-mails, mensagens prontas, legendas, posts agendados e anúncios), sem eu pedir.
- **Zero invenção quando eu mando referência.** Quando eu mando uma referência (link do Figma, print, texto exato que eu escrevi), o que está nela é o teto e o chão: implementar exatamente aquilo, nem mais nem menos.
  - Não criar botão, campo, CTA, texto, ícone, estado ou seção que não esteja na referência, mesmo que pareça óbvio, mesmo que "toda tela parecida tem isso".
  - Não completar texto que eu mandei incompleto, não trocar palavra por sinônimo, não adicionar frase de transição, não inventar microcopy de placeholder ou de erro que eu não escrevi.
  - Se a referência não cobre uma parte da tela, ou parece faltar algo (ex: não dá pra saber o texto de um estado de erro), **parar e perguntar antes de implementar essa parte**, nunca preencher o vazio com um chute plausível. "Não vejo o texto do estado de erro na referência, qual é?" é a resposta certa. Inventar um texto de erro plausível não é.
  - Isso vale mesmo quando a referência é o Figma: se um componente do Figma não define um estado (hover, erro, vazio), esse estado fica pendente de definição, não é motivo pra criar um do zero.
- **Tela nova ou mexida se testa usando.** Decidido em 01/01/2027: o Vitor não deve achar coisa básica navegando. Antes de dizer que está pronto, percorrer como pessoa no celular: tocar em tudo, voltar, preencher, enviar vazio, recarregar no meio, gravar e conferir se aparece depois, olhando o print de cada passo.
- **Antes de criar qualquer componente, varrer o código, não o Figma.** Decidido em 21/12/2026: o Figma deixou de ser etapa obrigatória. A fonte de verdade é o código que já existe (`components/ui`, `components/icons`, `app/tokens.css`, `docs/componentes.md`). Nessa ordem:
  1. **Existe ou não existe.** Procurar no código se o componente pedido já existe, com esse nome ou outro, e se pode nascer da composição do que já está lá.
  2. **Hierarquia.** Ver como as telas parecidas já aninham os componentes (ícone dentro de botão, botão dentro de cartão, cartão dentro de lista) e seguir o mesmo caminho.
  3. **Ícone repetido.** Antes de criar ou exportar um ícone, checar `/components/icons` e `/public/icons`. Se já existe, reaproveitar o mesmo, nunca duplicar.
  4. **Relatar a varredura.** O plano de até 10 linhas inclui o resultado: quais componentes do código serão reaproveitados e quais seriam novos (estes só com autorização, ver adiante).
  5. O Figma só entra quando eu mandar um link ou uma referência dele; aí vale a regra de "Zero invenção quando eu mando referência".
- **Componentes primeiro, telas depois.** Todo componente aparece em `/ui` com todos os estados (hover, focus, disabled, carregando, erro) antes de ser usado numa tela.
- **Reaproveitar antes de criar.** Antes de escrever markup, estilo, comportamento ou componente novo, procurar equivalentes já existentes no código. Reutilizar ou compor os equivalentes sempre que atenderem ao caso, preservando seus tokens, estados, propriedades e regras de posicionamento. Reaproveitar é usar os mesmos componentes, não necessariamente o mesmo layout, se o layout for ruim. Só criar algo novo quando não houver equivalente ou quando a referência definir uma diferença estrutural real. Não duplicar componentes, estilos, ícones, tokens ou comportamentos sem justificar a necessidade.
- **Antes de criar ferramenta ou campo, tabela de dados no plano.** Decidido em 27/12/2026. O plano traz, para cada dado que a novidade pede: **que dado pede, onde ele já existe (tela e tabela) e quem vai ler**. Se o dado já existe, reaproveitar o mesmo, nunca pedir de novo. Botão de ligar ou de WhatsApp sempre com destino. No Prumo, as pessoas são uma lista só: `prumo_plano_vontade.contatos`.
- **Nome de pessoa vem com telefone.** Decidido em 01/01/2027. Onde o Prumo pede o nome de alguém da pessoa, vão os mesmos campos de "Quem me apoia" (nome ou apelido e telefone), da mesma lista, e o botão de WhatsApp fala com essa pessoa. Em ficha, registrar o campo em `CAMPO_DE_PESSOA` (`lib/prumo/fichas.ts`).
- **Autorização para componente novo.** Sempre pedir autorização antes de criar um componente novo no código. A solicitação deve explicar quais equivalentes foram procurados, por que não podem ser reutilizados e qual será o escopo do novo componente. Sem autorização, reutilizar ou compor os componentes existentes e não criar outro.
- **Apostas entram sempre.** Decidido em 01/01/2027. Onde o texto falar de álcool e outras drogas, dizer "álcool, outras drogas e apostas" (ou "ou apostas"). O `npm run lint` confere.
- **Antes de escrever texto de tela, mensagem pronta ou e-mail, ler `/docs/expressoes.md`** e procurar no código como o site já diz aquilo. Se a expressão já existe, copiar igual. Expressão nova entra no documento junto com o texto.
- **SEO e GEO sempre que fizer sentido.** Decidido em 27/12/2026. Em tudo que pode ser achado no Google ou citado por uma IA (título, h1, h2, descrição, texto de página pública, blog, dados estruturados, legenda, vídeo), pensar nas palavras que a pessoa busca e em frases que respondem a pergunta sozinhas. Onde não faz sentido (tela logada, botão, aviso interno), não forçar.
- **O único e-mail que recebe é vitor@somosmargem.com.br.** Informado em 27/12/2026. `avisos@` é só remetente, não é uma caixa. Endereço para a pessoa escrever (tela, e-mail, política) é sempre o vitor@.
- **Texto que vai ao ar quem escreve é o Gemini.** Decidido em 27/12/2026. Seguir `/docs/textos/fluxo-gemini.md`: notebook "Margem textos" pelo navegador do app, modelo Neon; o Claude dá o contexto, confere e critica, e o Vitor decide.
- **Primeira sessão paga (Prumo e Fôlego): contato direto.** Decidido em 28/12/2026. A pessoa escolhe o psicólogo, sugere dias e horários, aparece o card dele e ela mesma manda a mensagem pronta no WhatsApp do profissional. Sem central no meio (a Margem ajuda com dúvida ou apoio) e sem falar em atendimento presencial.
- **Consulta dentro da plataforma (direção, ainda sem implementar).** Decidido em 31/12/2026. A agenda continua por sugestão: a pessoa indica dias e horários e o profissional responde (ou combinam por WhatsApp), sem agenda definitiva. O que muda é só não entregar o número do profissional. O vídeo é próprio, sem cota de serviço. Os avisos à pessoa e ao profissional são mandados à mão pelo WhatsApp da Margem, e o agendamento por esse WhatsApp continua ativo ao lado do site.
- **Prumo é gratuito.** Decidido em 31/12/2026. Sem preço, Pix nem devolução em texto do Prumo; o acesso nasce no primeiro login (`PRUMO_GRATUITO`, `lib/prumo/config.ts`). O programa tem 8 semanas e as ferramentas ficam liberadas para sempre. Não vale para o Fôlego. Desde 31/12/2026, para usar é preciso nome, e-mail e WhatsApp (os mesmos do diagnóstico), inclusive de quem já tinha o acesso liberado (01/01/2027; contas de teste e profissionais da Margem ficam fora, e plano da vontade e "Se escorregar" não são tirados de quem já tinha acesso), e sem conta a pessoa vê o programa normal (semanas e ferramentas), e o cadastro só é pedido quando ela tenta usar, ou seja, gravar algo (`lib/prumo/visitante.ts`). Plano da vontade e "Se escorregar" nunca levam ao cadastro. "Começar o programa" abre o cadastro primeiro; só ver é pelo botão transparente "Ver o programa", no fim dele. O cadastro vem preenchido para quem já deixou o contato no aparelho. O botão de onde a pessoa veio fica em `prumo_contatos.entrada` (`lib/prumo/entrada.ts`), e botão novo para o programa ganha um nome próprio.
- **Nada vai para o Fôlego por enquanto.** Decidido em 29/12/2026. Não aplicar correção nem novidade em `/familia`, e cuidar para mudança em código comum não alterar o Fôlego. Anotar o que ficaria para lá, para um de/para depois.
- **Profissionais da Margem em primeiro.** Decidido em 28/12/2026. Sempre que couber indicar ajuda, incluir os psicólogos e psiquiatras parceiros da Margem, antes de UBS, CAPS AD e outros. Telefone de emergência (188, 192) continua vindo primeiro quando há risco na hora.
- **Terapia e psiquiatria são serviços separados.** Decidido em 01/01/2027. Em lista, painel, filtro ou campanha do admin, cada um tem nome e filtro próprios, e a lista de pessoas mostra a data do cadastro em cada serviço.
- **Apagar a conta apaga também o aparelho.** Decidido em 01/01/2027. Tudo o que o programa guarda sobre a pessoa no aparelho sai junto (`lib/prumo/aparelho.ts`); chave nova de armazenamento entra lá. Ficam o aceite de "Dados e cookies" e o modo discreto.
- **Tela que pede uma escolha não avança sem ela.** Decidido em 01/01/2027. Quando o texto manda tocar em uma opção, o "Continuar" fica desativado até tocar.
- **Preencher no meio de um fluxo segue o fluxo.** Decidido em 01/01/2027. Campo aberto por um botão de dentro de um passo: salvar vai para o passo seguinte, e cancelar ou voltar devolvem ao mesmo passo. Nunca cair na lista com “Salvo”.
- **Terminou, aparece a animação de concluído.** Decidido em 01/01/2027. Todo fim de fluxo, semana ou exercício abre a animação (`PainelInferior variante="concluido"`), não só uma linha de "salvo". Fluxo novo já nasce com ela. **Ler ou fazer de novo dá o mesmo retorno da primeira vez** (01/01/2027): a animação abre outra vez e os mesmos botões de seguir ficam na tela; "já concluído" nunca esconde a saída. **Marcar o dia também é concluir** (01/01/2027): no cuidado da semana e no combinado, marcar um dia abre a animação, e a tela com o cuidado salvo tem o botão de sair. **Saiu do meio de um fluxo, volta para ele** (01/01/2027): o que foi aberto a partir de um passo termina com "Continuar" e abre o passo seguinte, nunca "Voltar ao início". **Erro só quando falhou de verdade** (01/01/2027): sem conta não há o que gravar, então nem erro nem "salvo"; e gravação que depende de outra espera por ela, mesmo com toques rápidos. **A animação nunca cobre uma etapa** (01/01/2027): se o último passo tem o que ler ou tocar (ex.: os psicólogos no "Se eu escorregar"), ele tem o botão "Concluir", e a animação só abre no toque.
- **Etapas mostram o que já foi e o que falta.** Decidido em 01/01/2027. No Prumo, tudo que tem mais de uma etapa com total definido diz quantas foram e quantas faltam (`lib/prumo/contagem.ts`); nas telas com barra isso é o "n/N" à direita da barra (`TopoComProgresso`), com o título, se houver, em cima; nunca uma linha embaixo da barra. Fluxo novo já nasce assim.
- **Fim de exercício da semana no Prumo.** Decidido em 01/01/2027, no lugar do "Continuar" da regra acima para os exercícios da semana. Ao terminar: "Voltar aos exercícios" (primário) e "Voltar à semana" (secundário). No último exercício da semana, só "Voltar à semana". O que a pessoa já respondeu (ex.: as notas da vida) reabre salvo, com "Editar" transparente e centralizado no fim; nunca começa do zero.
- **Conferir também marca.** Decidido em 01/01/2027. Exercício que pede para conferir algo fica marcado quando a pessoa confirma sem mudar nada. Na edição de um plano, cada campo aparece ligado ao momento em que é usado, na ordem da tela de uso, nunca numa lista à parte.
- **Um assunto é um item só nas Ferramentas.** Decidido em 01/01/2027. Usar na hora e preparar o mesmo plano ficam num item só: o preenchimento e a edição são feitos dentro da própria ferramenta, e preencher não conta como uso. O plano para a vontade não tem item nas Ferramentas: usar é o botão "Vontade" da barra, e editar é o "Editar plano" da primeira tela dela (01/01/2027). É exceção à regra do link de edição em tela de fluxo.
- **Arquivar em vez de excluir.** Decidido em 01/01/2027. Cadastro de teste no admin se arquiva (`pacientes.arquivado_em`): sai das listas e dos totais e dá para desarquivar. Lista ou total novo de pacientes filtra o arquivado.
- **Tela que ainda pode redirecionar mostra só o spinner.** Decidido em 01/01/2027. Enquanto confere se a pessoa pode ver o conteúdo (perguntas pendentes, trava, acesso), `LoaderTela`, sem título nem esqueleto de texto.
- **Sem resposta não é resposta.** Decidido em 01/01/2027. Pergunta que a pessoa não respondeu não vira "Não sei dizer", "ainda não sei" nem valor padrão na tela, no plano salvo ou no resumo para o profissional. Nenhum texto diz o que ela contou ou respondeu sem ela ter respondido. Pergunta tirada da entrada: conferir tudo o que lia aquela resposta, testando com ela vazia.
- **Quem já parou também responde.** Decidido em 01/01/2027. Pergunta sobre o uso de hoje tem opção para quem já parou, e a pergunta seguinte não presume que a pessoa ainda usa. Vale para diagnóstico, check-in, registro e ferramentas.
- **Caso apontado é amostra.** Decidido em 01/01/2027. Procurar a mesma causa no produto todo e entregar o mapa junto. Campo que em outra tela tem opções tocáveis ganha as mesmas opções.
- **Sugestão da Margem é fixa; a pessoa muda o miolo.** Decidido em 01/01/2027. Título curto que não se edita, opções para tocar e campo para a própria, ou tirar o passo. Só o que ela escreveu do zero é editável por inteiro.
- **Item vazio diz o que fazer.** Decidido em 01/01/2027. O que pede preenchimento e está vazio mostra "Ainda em branco" e um botão com a ação ("Escrever motivo"), nunca "Editar", que só vale depois de preenchido. Um botão de preenchimento por item.
- **Estado de item no Prumo.** Decidido em 01/01/2027. "Toque para começar" é verde (convite, nunca amarelo) e, nas ferramentas, só aparece nas da semana atual ainda não usadas. O que está fechado ("Abre na semana N") é cinza. O que foi feito leva o selo com a data ("Feito hoje", "Feito ontem", "Feito dia 28/12"), em Ferramentas e em "O que fazer esta semana"; o diário segue com "Último registro". Ferramenta nova entra no painel com a data (`lib/prumo/painel.ts`).
- **Ação concreta direto, sem categoria antes.** Decidido em 01/01/2027. Não pedir que a pessoa escolha um tipo de estratégia ("Ficar longe", "Sair do lugar", "Fazer outra coisa") antes de ver o que fazer: mostrar já as frases prontas, misturando os tipos.
- **"Anotar meu dia" não depende dos passos anteriores.** Decidido em 01/01/2027. No Prumo, o registro do dia (passo 3) abre sempre que a semana está aberta; os outros passos seguem em sequência, e a semana seguinte continua pedindo os 4. Não travar registro atrás de leitura ou exercício.
- **Ferramenta que pede treino segue fechada até a semana dela.** Decidido em 01/01/2027. Em Ferramentas, "O que me faz bem" (2), "Meu combinado" (4), "Frases para dizer não" (5), "Resolver um problema" e "Meus pensamentos" (6) e "Quem me apoia" (7) continuam abrindo só na semana. Não propor abrir.
- **Cada semana do Prumo dura no mínimo 7 dias.** Decidido em 01/01/2027. A seguinte só abre com os passos da atual feitos e a semana passada. Quem termina os exercícios antes espera, porque anota os dias e só depois conta a semana: não dá para fazer tudo de uma vez, nem quem está atrasado.
- **Pílula espiritual nunca sai.** Decidido em 28/12/2026. As frases de fundo espiritual (ex.: "Olhar para si com gentileza também é cuidado. Muitas tradições chamam isso de se conhecer.") estão em todo o produto de propósito. Revisão de texto não apaga nenhuma, mesmo que uma revisão antiga sugira tirar.
- **Aviso de gravação e medição é um só.** Decidido em 31/12/2026. O painel "Dados e cookies" (na abertura, o aviso curto da seção 3), no site todo (`components/Medicao.tsx`), subindo 3 segundos depois de a tela abrir (`ESPERA_DO_PAINEL_MS`). A tela é gravada (session replay do Mixpanel, textos e campos escondidos) como condição de uso, sem aceite próprio nem aviso no painel: quem conta é a `/privacidade`. Fora: Fôlego e telas de pagamento, admin e profissional (`ROTA_SEM_GRAVACAO`). Vale no lugar de "Gravação de tela não entra sem a pessoa aceitar".
- **Gravação continua como está.** Decidido em 01/01/2027, depois da auditoria de métricas: Clarity, session replay do Mixpanel e GA4 seguem gravando como hoje (campo livre, diagnóstico do Prumo e Fôlego). Não mascarar, bloquear nem propor de novo.
- **"Avisos importantes" do Prumo fica fechado.** Reafirmado em 29/12/2026. Inclusive o aviso de autolesão; não propor abrir.
- **Sugestão de tela vai com print.** Decidido em 29/12/2026. Achado ou proposta de mudança em tela é mostrado com imagem, como está e como ficaria, nunca só descrito em texto.
- **Proposta só sobre tela real.** Decidido em 29/12/2026. O teste chega na tela antes de propor mudança; nada de desenho simplificado.
- **Texto de botão não presume uso.** Decidido em 29/12/2026. "Contar que usei" presume que a pessoa usou; o convite serve para quem usou e para quem não usou.
- **Texto de apresentação não lista os dados pedidos.** Decidido em 01/01/2027. Card, FAQ e chamada não falam em nome, e-mail, WhatsApp nem cadastro obrigatório: isso já cria barreira. O pedido dos dados aparece só na tela do cadastro. No primeiro cartão, também não falar em perguntas sobre o uso de álcool, outras drogas ou apostas (soa como invasão de privacidade): dizer que são perguntas rápidas para o programa se ajustar à pessoa.
- **Aviso só cita álcool para quem marcou álcool.** Decidido em 29/12/2026. Citar calmantes para quem marcou álcool pode ficar.
- **Botão de emergência não é o destaque da tela.** Decidido em 31/12/2026. "Ligar 192" e "Ligar 188" vão em `secondary`, nunca em `primary`.
- **Telefone de emergência diz para que serve.** Decidido em 30/12/2026. Onde a tela citar o 192, dizer que é para risco físico, de saúde; onde citar o CVV, explicar o que ele é. É um padrão num lugar só: toda tela que mostra esse aviso consome o mesmo texto, sem escrever de novo (30/12/2026). Quando ligar para cada um (Vitor, 30/12/2026): quem já se machucou liga 192; quem não se machucou liga 188. O texto não diz "prestes a se machucar" nem "se sentir que pode se machucar, ligue 192": soa como incentivo (30/12/2026).
- **Antes de desenhar ou implementar qualquer tela, ler `/docs/instrucoes-design.md`.** Ele é o ponto de entrada e aponta para os outros três: tom de voz, spec visual e inventário de componentes. As regras de nomenclatura de token, componente, variante e ícone estão lá, e valem para quem mexer no Figma também.
- A spec visual é `/docs/spec-visual.md`. Para este projeto o código é a fonte de verdade (decisão de 21/12/2026); o Figma só vale quando eu mandar uma referência dele. Os quatro arquivos do Figma, caso eu mande um link: Margem System `9YYcL4yrp6oB65cJFbLPRf`, Experiência do produto `h1TYaQfUXC8FdbWkY6tkLd`, Ícones `PPrJDgaNCTx52XSQSVcopK`, Emojis `biLPoOkfG2vQJTP4DqdaX9`.
- **Carrossel: tudo está na skill `carrossel-margem`** (`~/.claude/skills/carrossel-margem`). Decidido em 31/12/2026. Criar, revisar ou ajustar: invocar a skill antes de qualquer passo (`carrossel-abas-abertas` para o 10 Abas Abertas). Texto aprovado antes do desenho. Regra nova de carrossel entra na skill, não aqui.
- Um arquivo por vez, diff pequeno, sem refatoração não pedida.
- Se algo que eu pedir contradisser este documento, apontar a contradição antes de implementar.
- Não criar abstração pra caso que ainda não apareceu.

---

## 11. Definição de pronto do v0

- [x] Boas-vindas em tela única (era em dois steps), com painel de consentimento gravado e não repetido
- [x] Seis cards renderizando resposta do banco sem chamar IA (v0; 7º "para familiares" pode vir depois)
- [x] Campo livre sempre chamando o Gemini, com resposta salva no banco (cache do campo livre desligado, ver seção 5)
- [ ] Cache do campo livre por mensagens parecidas (abordagem a definir)
- [ ] Detecção de termo de risco reordenando a resposta
- [x] Bloco de contatos montado a partir do nosso banco (profissionais, serviços públicos, instituições dinâmicas)
- [ ] Link de redirect pro Google Maps funcionando
- [ ] `/privacidade` publicada
- [ ] `/ui` com todos os componentes e estados
- [x] Nenhuma chave sensível no bundle do cliente (Service Role Key roda server-side)
- [ ] Fallback de "tentar novamente" quando o Gemini falha (hoje a tela fica no loading, ver seção 4)
- [x] Falha do Gemini monitorável (log da Vercel, evento `gemini_falhou` no Mixpanel, histórico sem resposta)
- [x] SEO básico: metadataBase, robots.txt, sitemap.xml, JSON-LD Organization
- [x] h1 nas telas de entrada (`/inicio`, `/privacidade`)
- [x] Redirecionamento sem piscar: `/` vai pra `/inicio` no proxy, sem tela vazia
- [x] Consentimento condicional em painel inferior (pra quem recusou): reabre ao clicar num card ou enviar o campo livre na `/inicio`
- [x] Analytics e recusa (decidido em 26/09/2026): a medição anônima de navegação continua depois da recusa e o painel avisa; card e tamanho do texto só entram no Mixpanel depois do aceite
- [ ] Revogar o consentimento com a mesma facilidade do aceite (LGPD art. 8º, §5º): hoje só por e-mail, pedindo com o código da sessão

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
