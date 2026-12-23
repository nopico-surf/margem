# Filas P1c, P2, P3 e P4: Prumo, correções do que está no ar, programa logado e abertura de vagas

Para o Claude Code. Escrito em 14/12/2026 pelo Claude (papéis: product manager, UX writer e tech lead), a pedido do fundador. Fontes: `docs/prumo/prumo-desenho.md`, `docs/prumo/P1-fila.md`, `CLAUDE.md`, `docs/tom-de-voz.md`, a pesquisa em `prumo-trabalho/pesquisa/` (`fluxo.md`, `substancias.md`, `cruzamento-p1b.md`) e o código do repositório como estava em 14/12/2026. Cada caminho, constante e linha citados aqui foram conferidos no código nessa data.

> **ORDEM OBRIGATÓRIA**
> 1. **P1c** vale para o que JÁ está no ar (`PRUMO_NO_AR = true` desde 11/12/2026). Pode começar agora.
> 2. **P3 só se constrói depois do sinal da validação** (decisão do fundador de que o Prumo validou). Sem esse sinal, nenhuma tarefa da P3 começa.
> 3. **P4 só se constrói depois da P3 pronta e da revisão clínica** dos textos da P2 (módulos) e dos textos nível 1 desta fila, pelos psicólogos e psiquiatras da Margem (`prumo-desenho.md`, seção 9). Sem as duas, nenhuma tarefa da P4 começa.

Salve este arquivo em `docs/prumo/P2-P4-fila.md` antes da primeira tarefa.

**Antes de tudo:** a fila P1b (todas as substâncias) roda primeiro, a partir do arquivo dela. A P1c-T01 sobe no mesmo deploy da P1b T01.

## Como trabalhar nesta fila

1. Leia só este topo e o índice. Crie uma subtarefa para cada linha do índice da fila que vai fazer, na ordem.
2. Faça cada tarefa com um subagente, no modelo e no esforço da coluna "Modelo e esforço" (parâmetros `model` e `effort`). Passe para ele só a seção da tarefa (procure pelo título, por exemplo "## P3-T04") e os arquivos que ela cita. A conversa principal coordena em sonnet · medium: confere o critério de aceite e atualiza o índice.
3. Ao terminar uma tarefa, rode `npm run lint` e `npm test`, confira o critério de aceite e troque o status no índice para "feito em DD/MM".
4. **CLAUDE.md, seção 10:** antes de cada tarefa que mexe em código, mostre o plano em até 10 linhas e espere o ok do fundador. Esta fila é a autorização para os componentes novos que ela lista pelo nome; qualquer outro componente novo pede autorização.
5. **Telas novas** seguem o padrão do código: classes `.familia-*` de `app/familia.css`, `app/familia-lp.css` e `app/familia-oferta.css` (já globais, ver comentário em `app/prumo/layout.tsx`), `Button`, `ActionButton`, `CardHeader`, `InputText`, `Checkbox`, `ProgressBar` de `components/ui` e `components/conversa`. O layout do Prumo já usa a classe `familia` na raiz. Ao terminar uma tela nova, mostre um print no celular (375px).
6. **O Prumo não refatora o Fôlego** (decisão da P1). Onde precisa de uma peça do Fôlego com comportamento diferente, faz cópia em `lib/prumo`, `components/prumo` ou `app/prumo`. Exceções, todas com valor padrão igual ao de hoje: as listadas em cada tarefa.
7. **[PENDÊNCIA DO FUNDADOR]**: decisão que só o fundador toma. A tarefa traz a recomendação e é construída com ela como padrão, atrás de uma constante quando faz sentido. Anote a pendência na lista do fim e siga.
8. **[CONFIGURAÇÃO EXTERNA]**: o código sobe sem depender dela e não quebra nada.
9. Os textos de tela estão prontos dentro de cada tarefa. Use exatamente como estão. Texto marcado **nível 1** (régua de `docs/revisao-conteudo.md`) entra na lista "A publicar" com a data e só sobe depois da leitura do fundador.
10. O texto dos 8 módulos é a fila P2 (índice abaixo e anexo no fim deste arquivo), em `content/prumo/modulos`. Esta fila define o formato e as condições que a P2 usa (P3-T05).

## Regras que valem para toda tela nova

- Sem travessão (`—`). Sem palavra com gênero marcado na pessoa que lê ("sozinho", "cansado", "pronto", "bem-vindo", "obrigado" e parecidos não entram).
- Palavras proibidas: viciado, alcoólatra, drogado, dependente (como rótulo), jornada, transformar, empoderar, resgatar, "é só", "basta". Diga "sem julgamento", nunca "sem sermão".
- CTA no infinitivo e específico, dizendo o que acontece. Parágrafo de no máximo 3 frases.
- Sem push. Os únicos avisos fora do site são os de e-mail e WhatsApp da P3-T15.
- Nada de contador regressivo, sequência de dias ("streak"), "últimas vagas", barra fixa de compra ou qualquer pressão.
- Nenhum `confirm()`, `alert()` ou `prompt()` do navegador.
- Dia sem registro ou dia fora do combinado nunca aparece em vermelho nem com X.
- Nenhuma resposta, registro ou dado derivado vai para o Mixpanel ou para o `dataLayer`. Nas rotas do programa, o GTM não carrega e o Mixpanel só recebe eventos `prumo_`, sem propriedade de conteúdo.
- Nada que prometa resultado. Nada que dê a entender que o programa é atendimento psicológico.

## Índice

### P1c: correções do que já está no ar (pode começar agora)

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| P1c-T01 | **URGENTE.** Frases da LP, rodapé de apagar e `CLAUDE.md` que dizem que as respostas ficam só no aparelho | mesmo deploy da P1b T01 | sonnet · low | feito em 15/12 |
| P1c-T02 | Sessão do Prumo separada da do Fôlego | P1b T01 | sonnet · high | feito em 15/12 |
| P1c-T03 | Apagar a conta de um programa sem apagar o outro | P1c-T02 | opus · high | |
| P1c-T04 | Aviso do grupo do WhatsApp e documentação | | sonnet · low | feito em 15/12 |
| P1c-T05 | Três correções de segurança no texto do resultado (nível 1), no que a P1b não cobriu | | sonnet · low | feito em 15/12 |
| P1c-T06 | Teste automático dos contatos de emergência | | haiku · low | feito em 15/12 |
| P1c-T07 | Lacunas de segurança da P1b no resultado: GHB, barbitúrico e gabapentinoides, aviso de NPS, tolerância em calmante, cigarro e remédio psiquiátrico (nível 1) | P1b no repositório | sonnet · medium | feito em 15/12 |

Gravação das respostas como estatística e contato separado: **coberto por P1b T01**. Apagar as respostas de teste antigas: **coberto por P1b T02**.

### P2: texto dos 8 módulos, cenários e prompts (pode entrar agora, tudo com `publicado: false`)

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| P2-T01 | Criar os arquivos do "Anexo: arquivos da P2" no repositório, sem mudar uma palavra | | haiku · low | feito em 15/12 |
| P2-T02 | Registrar os blocos nível 1 em `docs/revisao-conteudo.md` ("a publicar", 14/12/2026) | P2-T01 | haiku · low | feito em 15/12 |

**P2-T01.** Cada arquivo do anexo está entre as linhas `<<<<< ARQUIVO caminho` e `>>>>> FIM`. Copie o conteúdo exato para o caminho indicado. Critério de aceite: 15 arquivos criados (8 módulos, 5 cenários, 2 prompts), todos os módulos com `publicado: false`, `git diff` sem alteração em nenhum outro arquivo. Onde a fila citar `prumo-trabalho/content/...` ou `prumo-trabalho/scripts/...`, use este anexo.

**P2-T02.** Liste os blocos marcados como nível 1 nos comentários dos arquivos criados.

### P3: programa logado (só depois do sinal da validação)

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| P3-T01 | Chave, rotas, medição e modo discreto do programa | P1c inteira | sonnet · high | feito em 15/12 |
| P3-T02 | Banco: tabelas `prumo_*` do programa | P3-T01 | opus · high | feito em 15/12 |
| P3-T03 | Primeira entrada: conta, aceite e combinado de uso | P3-T02 | opus · high | feito em 15/12 |
| P3-T04 | Painel | P3-T03 | opus · high | feito em 15/12 |
| P3-T05 | Módulos, liberação semanal e contrato com a P2 | P3-T04 | sonnet · high | feito em 15/12 |
| P3-T06 | Diário de uso | P3-T04 | opus · high | feito em 16/12 |
| P3-T07 | Escala de 8 áreas, meta do programa e meta pequena (módulo 1) | P3-T05 | sonnet · medium | feito em 16/12 |
| P3-T08 | Mapa do uso e plano para um gatilho (módulo 2) | P3-T06 | sonnet · high | feito em 16/12 |
| P3-T09 | Combinado de dias (módulo 4) | P3-T07, P3-T10 | opus · high | feito em 21/12 |
| P3-T10 | Plano para a vontade forte (módulo 3, sempre liberado) | P3-T04 | opus · high | feito em 16/12 |
| P3-T11 | "Se escorregar" (versão curta no módulo 1, completa no 8, sempre liberado) | P3-T06, P3-T10 | opus · high | feito em 16/12 |
| P3-T12 | Treino de recusa e frases (módulo 5) | P3-T05 | opus · high | feito em 16/12 |
| P3-T13 | Pensamentos, 8 passos, o que te faz bem e rede (módulos 6 e 7) | P3-T05 | sonnet · medium | feito em 16/12 |
| P3-T14 | Check-in semanal | P3-T06, P3-T09 | opus · high | feito em 21/12 |
| P3-T15 | Avisos por e-mail e WhatsApp, e contato humano breve [PENDÊNCIA DO FUNDADOR] | P3-T05 | sonnet · high | feito em 21/12 |
| P3-T16 | Configurações: avisos, IA, baixar e apagar | P3-T03 | sonnet · high | feito em 16/12 |
| P3-T17 | Fechamento da P3 | todas da P3 | haiku · low | feito em 21/12 |

### P4: abrir vagas (só depois da P3 e da revisão clínica)

| Tarefa | Assunto | Depende de | Modelo e esforço | Status |
|---|---|---|---|---|
| P4-T01 | Chave das vagas e oferta na LP e no resultado | P3 inteira, revisão clínica | sonnet · high | feito em 20/12 |
| P4-T02 | Checkout Pix e liberação pelo webhook | P4-T01 | opus · high | feito em 21/12 |
| P4-T03 | Primeira sessão com psicólogo parceiro | P4-T02 | sonnet · high | feito em 21/12 |
| P4-T04 | Pedir o dinheiro de volta | P4-T02 | sonnet · high | |
| P4-T05 | Pedir acesso gratuito [PENDÊNCIA DO FUNDADOR] | P4-T02 | sonnet · low | |
| P4-T06 | Ligar as vagas | todas da P4 | sonnet · low | |

---

# P1c: correções do que já está no ar

**Decisão do fundador de 14/12/2026 (fila P1b, `claude/prumo-substancias-fila.md`, T01 e T02), que vale e não se reabre aqui:** as respostas do diagnóstico são gravadas como estatística, **sem vínculo com a pessoa**; o contato fica separado (`prumo_contatos` e `prumo_estatisticas`, sem hora, sem id comum, gravados em momentos diferentes); a P1b T01 troca a frase da tela de resultado; e as respostas de teste antigas são apagadas depois de conferir a contagem (P1b T02).

O que a leitura do código de 14/12/2026 encontrou, e onde cada ponto é tratado:

1. `/prumo/entrar` grava contato e respostas inteiras juntos em `prumo_diagnosticos` (migração 0072). **Coberto por P1b T01.**
2. Respostas de teste antigas em `prumo_diagnosticos`. **Coberto por P1b T02.**
3. A LP diz, em três frases de `components/prumo/LpPrumo.tsx` (linhas 257, 262 e 364), que as respostas "ficam só no seu aparelho" e "não vão para a Margem". O `CLAUDE.md` do repositório diz o mesmo. Com a P1b T01, isso continua falso. **P1c-T01, urgente.**
4. O botão "Apagar minhas respostas deste aparelho" (`ResultadoPrumoVisao.tsx`) não explica que a estatística anônima fica. **P1c-T01.**
5. O Prumo usa a sessão de login do Fôlego (`lib/familia/auth-cliente.ts`, `storageKey: "margem-familia-auth"`) e o `temSessao()` de `lib/familia/fluxo-cliente.ts`: num aparelho com sessão do Fôlego, o contato do Prumo cai na conta do Fôlego. **P1c-T02.**
6. O "Apagar minha conta" do Fôlego (`app/api/familia/conta/apagar/route.ts`) chama `auth.admin.deleteUser`, e as tabelas `prumo_*` com `user_id` apagam em cascata. **P1c-T03.**
7. O aviso de vagas é um **grupo** do WhatsApp, em que cada pessoa vê o número das outras, sem aviso antes do clique; o `prumo-desenho.md` ainda fala em "canal". **P1c-T04.**
8. Três textos do resultado imprecisos (pesquisa `substancias.md`). **P1c-T05**, no que a P1b não tiver coberto.
9. Lacunas que a P1b deixou (pesquisa `cruzamento-p1b.md`, itens 1 a 4): GHB, barbitúrico e gabapentinoides sem família, aviso de NPS sem abstinência nem respiração lenta, tolerância só para opioide, cigarro e remédio psiquiátrico. **P1c-T07.** Os itens 5 e 6 do cruzamento (autoexclusão e 188 nas apostas, comestível em até 4 horas) estão na **P1c-T05**.

---

## P1c-T01: frases que dizem que as respostas ficam só no aparelho (URGENTE)

**Modelo e esforço:** sonnet · low. Troca de texto; é a primeira tarefa desta fila.

Pré-requisito: nenhum. **Suba no mesmo deploy da P1b T01**, porque os textos novos descrevem o comportamento dela. Se a P1b T01 já estiver no ar, suba já.

**Textos**

1. `components/prumo/LpPrumo.tsx`:

| Onde (linha em 14/12) | Hoje | Fica |
|---|---|---|
| FAQ "O que vocês fazem com as minhas respostas?" (257) | No diagnóstico grátis, as respostas ficam só no seu aparelho e não vão para a Margem. A Margem mede só como o site é usado, sem guardar o que você respondeu. Quando o programa abrir, o acesso vai ser por login, e você vai poder apagar tudo o que guardar lá quando quiser. | As respostas do diagnóstico ficam no seu aparelho, e a Margem guarda uma cópia só como estatística: sem nome, sem contato e sem data e hora, para entender quem procura o Prumo. O nome, o e-mail e o WhatsApp que você deixa para ver o resultado ficam guardados à parte, só para avisar quando abrirem vagas.\nQuando o programa abrir, o acesso vai ser por login, e você vai poder apagar tudo o que guardar lá quando quiser. |
| FAQ "Se eu contar que uso, alguém vai ser avisado?" (262) | Não. A Margem não avisa ninguém: nem família, nem polícia, nem serviço de saúde. As respostas do diagnóstico ficam só no seu aparelho. | Não. A Margem não avisa ninguém: nem família, nem polícia, nem serviço de saúde. As suas respostas não ficam ligadas ao seu nome nem ao seu contato. |
| Card "Sua privacidade", `description` (364) | Ninguém precisa saber que você está aqui. As respostas do diagnóstico ficam só no seu aparelho, e você apaga quando quiser. | Ninguém precisa saber que você está aqui. As suas respostas não ficam ligadas ao seu nome, e você apaga do aparelho quando quiser. |

   Se a P1b T01 grava algo diferente do que a tabela descreve (por exemplo, o dia), ajuste só o trecho "sem data e hora" para o que é gravado de fato e avise o fundador.

2. `app/prumo/resultado/ResultadoPrumoVisao.tsx`, rodapé de apagar (hoje linhas 188 a 206). A frase do resultado sobre o que é gravado é da P1b T01; aqui muda só o rodapé:

| Peça | Fica |
|---|---|
| Botão de abrir | Apagar minhas respostas deste aparelho |
| Pergunta | Apagar mesmo? O resultado some deste aparelho. A cópia que a Margem guarda como estatística não tem o seu nome, contato nem data, por isso não tem como ser achada nem apagada. |
| Confirmar | Apagar as respostas deste aparelho |
| Desistir | o que já existe |

3. `CLAUDE.md` do repositório, linha do `/prumo`: troque "Na validação, sem login: as respostas ficam no localStorage e nenhuma resposta vai para o Mixpanel." por "Na validação, sem programa: as respostas ficam no localStorage, e uma cópia vai ao servidor só como estatística, sem vínculo com a pessoa (prumo_estatisticas, sem hora e sem id comum com o contato). O contato fica à parte (prumo_contatos), gravado em outro momento (fila P1b, T01). A estatística não tem como ser apagada por pessoa. Nenhuma resposta vai para o Mixpanel." Use os nomes de tabela que a P1b criou de fato. Troque também o comentário de `CHAVE_RESPOSTAS_PRUMO` em `lib/prumo/config.ts` ("Nada vai para o servidor") pelo mesmo sentido, se a P1b T01 não tiver trocado.

**Critério de aceite**
- `grep -rn "ficam só no seu aparelho\|não vão para a Margem" components/prumo app/prumo` não acha nada.
- Prints da FAQ de privacidade aberta, do card e do rodapé de apagar aberto, no celular.

---

## P1c-T02: sessão do Prumo separada da do Fôlego

**Modelo e esforço:** sonnet · high. Mexe em login que está no ar; erro aqui tira a pessoa do resultado.

Pré-requisito: nenhum.

Hoje `EntrarPrumo.tsx` importa `chamarApi`, `clienteAuth`, `entrarCom`, `entrarSemLogin`, `sairLocal` e `sessaoSemLogin` de `lib/familia/auth-cliente.ts`, e `temSessao` de `lib/familia/fluxo-cliente.ts`. Os dois usam a sessão guardada em `margem-familia-auth`.

**Código**

1. Arquivo novo `lib/prumo/auth-cliente.ts` (`"use client"`): cópia de `lib/familia/auth-cliente.ts` com quatro diferenças:
   - `storageKey: "margem-prumo-auth"`.
   - `CHAVE_VINCULANDO = "margem-prumo-vinculando"`.
   - Retorno padrão de `entrarCom`: `"/prumo/entrar/retorno"`.
   - Função a mais `temSessaoPrumo()`, igual ao `temSessao()` de `lib/familia/fluxo-cliente.ts` (linhas 46 a 52), usando o cliente do Prumo. O modo dev (`devAtivo`, `respostaDev`) continua vindo de `lib/familia/dev.ts`.
   - Comentário no topo: "Sessão própria do Prumo: quem entra no Fôlego neste aparelho não fica com a sessão do Prumo, e o contrário também. Mesmo projeto do Supabase: quem entra com a mesma conta Google nos dois tem o mesmo user_id, por isso apagar é por programa (P1c-T03)."
2. `app/prumo/entrar/EntrarPrumo.tsx`: troque os imports para `lib/prumo/auth-cliente.ts` e `temSessao()` por `temSessaoPrumo()`. Apague o comentário "Uma conta sem login deste aparelho (do Fôlego, por exemplo) não é vinculada" e a chamada `sairLocal()` antes do `entrarCom`, que deixam de ser necessárias: a conta sem login, se houver, já é do Prumo e pode ser vinculada.
3. Nenhum outro arquivo do `/familia` muda nesta tarefa.

**Critério de aceite**
- Num navegador limpo: entrar no Fôlego (`/familia/entrar`), depois fazer o diagnóstico do Prumo e enviar o contato. O contato gravado (tabela da P1b T01) não fica ligado à conta do Fôlego.
- No mesmo navegador, o `localStorage` tem as duas chaves (`margem-familia-auth` e `margem-prumo-auth`), cada uma com a sua sessão.
- Login com Google pelo `/prumo/entrar` volta para `/prumo/entrar/retorno` com nome e e-mail preenchidos (print).
- `/familia/entrar` e o painel do Fôlego continuam iguais.

---

## P1c-T03: apagar a conta de um programa sem apagar o outro

**Modelo e esforço:** opus · high. Exclusão de dados em produção, com uma mudança no Fôlego.

Pré-requisito: P1c-T02.

Quem entra com a mesma conta Google no Fôlego e no Prumo tem o mesmo `auth.users.id`. Todas as tabelas `familia_*` e `prumo_*` apagam em cascata com o usuário. Por isso o "Apagar minha conta" de um programa não pode apagar o usuário do Auth se o outro programa ainda tiver dados.

**Exceção à regra "o Prumo não mexe no Fôlego":** esta tarefa muda `app/api/familia/conta/apagar/route.ts`. Para a pessoa que só tem o Fôlego, o resultado é idêntico ao de hoje.

**Código**

1. Migração nova `supabase/migrations/0074_apagar_por_programa.sql` (em 14/12 a última é a 0072; a P1b pode ter usado a 0073 ou a 0074: use o próximo número livre e ajuste os números das migrações seguintes desta fila):

```sql
-- Apagar por programa (fila P1c, T03). O Fôlego e o Prumo dividem o auth.users: quem entra com a mesma
-- conta nos dois tem o mesmo user_id. Esta função apaga só as linhas de um programa (toda tabela do
-- schema public com prefixo familia_ ou prumo_ e coluna user_id) e diz se sobrou linha do outro.
-- Os registros de pagamento ficam, sem dono (mesma regra do on delete set null da 0043 e da 0057).
create or replace function apagar_programa(p_user uuid, p_programa text)
returns boolean  -- true: o outro programa ainda tem dados; não apagar o usuário do Auth
language plpgsql
security definer
set search_path = public
as $$
declare
  tabela text;
  outro text := case p_programa when 'familia' then 'prumo' when 'prumo' then 'familia' end;
  sobrou boolean := false;
  achou boolean;
begin
  if outro is null then raise exception 'programa invalido'; end if;
  if p_programa = 'familia' then
    update apoios set familia_user_id = null where familia_user_id = p_user;
    update familia_primeira_sessao set user_id = null where user_id = p_user;
  end if;
  -- prumo_user_id e prumo_primeira_sessao entram aqui na P4 (P4-T02 e P4-T03).
  for tabela in
    select c.table_name from information_schema.columns c
    where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like p_programa || '\_%'
      and c.table_name not in ('familia_primeira_sessao')
  loop
    execute format('delete from %I where user_id = $1', tabela) using p_user;
  end loop;
  for tabela in
    select c.table_name from information_schema.columns c
    where c.table_schema = 'public' and c.column_name = 'user_id' and c.table_name like outro || '\_%'
  loop
    execute format('select exists (select 1 from %I where user_id = $1)', tabela) into achou using p_user;
    sobrou := sobrou or achou;
  end loop;
  return sobrou;
end;
$$;

revoke all on function apagar_programa(uuid, text) from public, anon, authenticated;
grant execute on function apagar_programa(uuid, text) to service_role;
```

   Confira, antes de rodar, que nenhuma tabela `familia_*` ou `prumo_*` com `user_id` é referenciada por outra com `on delete restrict` (ordem de exclusão). Se houver, ajuste a ordem no `for`, filhas antes.

2. `app/api/familia/conta/apagar/route.ts`: antes do `deleteUser`, chame `supabase.rpc("apagar_programa", { p_user: user.id, p_programa: "familia" })`. Se devolver `true`, responda `{ ok: true }` sem apagar o usuário do Auth. Se devolver `false`, siga com o `deleteUser` como hoje. Erro na RPC: 500 `nao_apagou`, sem apagar nada. Atualize o comentário do topo.
3. A rota do Prumo (`app/api/prumo/conta/apagar/route.ts`) nasce na P3-T16 com a mesma lógica e `p_programa: "prumo"`. Até lá, o Prumo não tem dados por conta além do que a P1b T01 decidir.
4. Teste: `scripts/apagar-programa.test.mjs` não roda SQL. Em vez dele, documente no comentário da migração o roteiro manual e rode-o no Supabase de preview: criar um usuário com uma linha em `familia_perfis` e outra numa tabela `prumo_` com `user_id`; `select apagar_programa(id, 'familia')` devolve `true`, a linha do Fôlego some e a do Prumo fica; `select apagar_programa(id, 'prumo')` devolve `false`.

**Critério de aceite**
- O roteiro manual acima passa (print do SQL e dos resultados).
- Uma conta só do Fôlego apagada pelo painel some do Auth, como hoje.
- Uma conta com Fôlego e Prumo apagada pelo painel do Fôlego continua no Auth, sem nenhuma linha `familia_*`, e com a linha do Prumo intacta.

---

## P1c-T04: aviso do grupo do WhatsApp e documentação

**Modelo e esforço:** sonnet · low. Uma linha de texto em dois componentes e docs.

Pré-requisito: nenhum.

**Código e textos**

1. Aviso do grupo do WhatsApp, em `components/prumo/VagasPrumo.tsx` (logo abaixo do botão "Entrar no grupo do WhatsApp", dentro de `.vagas-encerradas-acoes`) e em `components/prumo/BotaoCanalFaq.tsx` (abaixo do botão), um `p.text-small-regular.familia-texto-suave`:

   "No grupo, as outras pessoas conseguem ver o seu número. Se preferir, receba o aviso só pelo e-mail que você deixou para ver o resultado."

   Na variação `lp` do `VagasPrumo`, quem ainda não fez o diagnóstico não deixou e-mail: lá o texto é "No grupo, as outras pessoas conseguem ver o seu número. Se preferir, faça o diagnóstico grátis e receba o aviso só por e-mail."

   **[PENDÊNCIA DO FUNDADOR]** Recomendação: voltar ao **canal** do WhatsApp, como estava no desenho. No canal, o número de quem segue não aparece. Se o fundador trocar, cole o link do canal em `URL_CANAL_WHATSAPP_PRUMO`, troque "Entrar no grupo do WhatsApp" por "Seguir o canal no WhatsApp", o texto da caixa para "Siga o canal do Prumo no WhatsApp para saber quando vamos liberar novas vagas. No canal, o seu número não aparece para as outras pessoas.", a FAQ "Quando abrem novas vagas?" para "o aviso sai no canal do Prumo no WhatsApp", e apague o aviso acima.

2. `lib/prumo/config.ts`: o comentário de `URL_CANAL_WHATSAPP_PRUMO` ganha "Aviso do número visível abaixo do botão (fila P1c, T04)."
3. `docs/prumo/prumo-desenho.md`:
   - Seção 7, primeiro parágrafo: "Na validação (filas P1, P1b e P1c), o diagnóstico e o resultado são montados no aparelho. As respostas vão ao servidor só como estatística, sem vínculo com a pessoa, e o contato fica guardado à parte, em outro momento (decisão do fundador de 14/12/2026, P1b T01). O Mixpanel recebe só eventos de navegação, sem nenhuma resposta nem dado derivado delas." (se a P1b já tiver reescrito este parágrafo, mantenha o dela)
   - Seção 7, último parágrafo: "O aviso de novas vagas usa um grupo do WhatsApp (decisão do fundador em 11/12/2026). No grupo, as pessoas veem o número umas das outras, e a tela avisa isso antes do botão. A recomendação continua sendo trocar por um canal [PENDÊNCIA DO FUNDADOR]."
   - Seção 8, linha P1: "canal do WhatsApp" vira "grupo do WhatsApp". Linha nova antes da P3: "P1c | Correções do que está no ar: textos de privacidade, sessão própria, apagar por programa, aviso do grupo | `docs/prumo/P2-P4-fila.md`". Linhas P3 e P4 apontam para o mesmo arquivo.

**Critério de aceite**
- Prints da LP (bloco de vagas e FAQ) e do resultado (bloco de vagas) com o aviso do número.

---

## P1c-T05: três correções de segurança no texto do resultado (nível 1)

**Modelo e esforço:** sonnet · low. Troca de texto num arquivo de conteúdo.

Pré-requisito: nenhum. **Onde a P1b já mudou o mesmo bloco, vale o texto da P1b e a linha fica "coberto por P1b".** Em 14/12/2026 a P1b ainda não estava no repositório (`Substancia` em `lib/prumo/diagnostico.ts` tem 6 valores).

**Textos** (`content/prumo/resultado-blocos.md`; nível 1, entram em "A publicar" de `docs/revisao-conteudo.md`):

| Bloco | Hoje | Fica |
|---|---|---|
| `[NA_HORA_ESPERAR]` | Espere 15 minutos antes de decidir. A vontade vem em ondas: sobe, chega no pico e passa, mesmo quando parece que não vai passar. | Espere 15 minutos antes de decidir e veja de novo como está. A vontade vem em ondas: sobe, chega no pico e costuma passar em menos de uma hora, mesmo quando parece que não vai passar. |
| `[RD_MACONHA]`, item 2 | Comece com pouco, principalmente com comestíveis, que podem demorar até 2 horas para fazer efeito. | Comece com pouco. Com comestíveis, o efeito pode levar até 4 horas para chegar inteiro: não repita antes disso. |
| `[RD_APOSTAS]`, item 4 | Se quiser dar um tempo, peça a autoexclusão nos sites de aposta. | Se quiser dar um tempo, bloqueie o seu CPF em todos os sites de aposta de uma vez, em gov.br/autoexclusaoapostas. |
| `[RD_APOSTAS]`, item 5 (novo) | | Se uma perda pesar demais, ligue 188 para conversar, a qualquer hora e de graça. |

Fontes: NIDA, manual de TCC de Carroll (fissura costuma passar em menos de uma hora); Health Canada (comestíveis, até 4 horas); Agência Gov, 12/2025 (plataforma centralizada de autoexclusão); Karlsson e Håkansson 2018 (risco de suicídio no transtorno do jogo). Links em `prumo-trabalho/pesquisa/substancias.md`.

**Critério de aceite**
- `npm test` passa (os testes do resultado leem os blocos).
- Print do resultado com apostas e maconha marcadas.
- Linha em "A publicar" com data e nível 1.

---

## P1c-T06: teste automático dos contatos de emergência

**Modelo e esforço:** haiku · low. Teste simples sobre uma lista fixa.

Pré-requisito: nenhum.

Em apps de saúde mental, 9% traziam número de crise errado (Martinengo et al. 2019). O Prumo tem a lista em `lib/prumo/ajuda.ts`.

**Código**

1. Teste novo `scripts/prumo-ajuda.test.mjs`: importa `CONTATOS_PRUMO` e confere que existem, nesta ordem, 192 (SAMU, ação `phone` com `value: "192"`), 188 (CVV, ação `phone` `"188"` e ação `chat` `"https://cvv.org.br/chat/"`), CAPS AD e UBS (ações `nearby` com `https://www.google.com/maps/search/?api=1&query=`). Confere também que todas as URLs começam com `https://`.
2. Se o import do `.ts` quebrar por causa do `import type` de `components/familia/ContatosEmergencia`, rode com o mesmo esquema dos outros testes do Prumo (o Node tira o tipo); se ainda assim não rodar, mova o tipo `Contato` para `lib/prumo/ajuda.ts` com um `export type` igual e importe-o em `ContatosEmergencia` sem mudar comportamento.

**Critério de aceite**
- `npm test` roda o teste novo e passa. Trocar "188" por "180" na lista faz o teste falhar (conferir e voltar).

---

## P1c-T07: lacunas de segurança da P1b no resultado (nível 1)

**Modelo e esforço:** sonnet · medium. Texto de segurança e uma regra de mapeamento; nada de tela nova.

Pré-requisito: a P1b (`claude/prumo-substancias-fila.md`) no repositório. Em 14/12/2026 ela não estava, e o arquivo da P1b não pôde ser lido por quem escreveu esta tarefa: os nomes de bloco abaixo (`AVISO_NPS`, `RD_NICOTINA` e parecidos) são os que a pesquisa `cruzamento-p1b.md` cita. Se a P1b usou outro nome para o mesmo ponto, aplique no bloco dela e anote o nome real no PR. **Onde a P1b já tiver o texto equivalente, vale o da P1b e a linha fica "coberto por P1b".**

**1. Mapeamento: nada de GHB, barbitúrico ou gabapentinoide em `outra`.** Na pergunta de substâncias da P1b, a família `calmante` passa a citar, no rótulo ou na ajuda da opção, "GHB ou G, barbitúricos, pregabalina e gabapentina". Se a P1b tiver opções por substância, acrescente as três como opções que mapeiam para `calmante`. Em `lib/prumo/familias.ts` (P3-T05), o comentário de `calmante` registra isso. Fontes: GHB com abstinência parecida com a do álcool, com convulsão e delírio, e coma com álcool ([MSD, GHB](https://www.merckmanuals.com/en-ca/professional/special-subjects/illicit-drugs-and-intoxicants/gamma-hydroxybutyrate)); barbitúrico com abstinência que pode matar ([MSD, sedativos](https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/sedatives)); gabapentina e pregabalina com abstinência e risco de parar a respiração junto de opioide ou outros depressores ([FDA, 19/12/2019](https://www.fda.gov/news-events/fda-brief/fda-brief-fda-requires-new-warnings-gabapentinoids-about-risk-respiratory-depression); [Smith et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5573873/)).

**2. Regra do aviso forte de abstinência** (`avisoAbstinencia` da P1b, e a mesma regra liga `prumo_perfis.abstinencia_alerta` na P3-T03): o aviso forte vale para `alcool`, `calmante`, `remedio_indefinido` e `outra` com uso diário ou com o corpo reagindo, e para `nps` com o corpo reagindo. `opioide` **não** entra no aviso forte de abstinência (a falta do opioide sozinho não costuma ameaçar a vida, [MSD](https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/opioid-toxicity-and-withdrawal)); o risco dele é a tolerância (item 4). Teste: `outra` diário liga o aviso forte; `opioide` diário, sozinho, não liga.

**3. Textos** (`content/prumo/resultado-blocos.md`, nível 1, em "A publicar"):

| Bloco | Quando aparece | Texto final |
|---|---|---|
| `AVISO_NPS`, acrescentar ao fim | `nps` marcada | Se você usa K2, K9 ou spice com frequência, parar de uma vez pode trazer uma reação forte do corpo, com coração disparado, tremor, ideias estranhas e até convulsão: procure um CAPS AD ou uma UBS antes, e ligue 192 se for forte. Em São Paulo, já foram achados opioides muito fortes misturados nessas ervas: sonolência forte ou respiração lenta é caso de 192. |
| `AVISO_TOLERANCIA`, novo (ou estender o de opioide da P1b) | `calmante`, `remedio_indefinido`, `nps` ou `outra` marcada, sempre que o resultado sugere dar um tempo ou parar | Depois de dias sem usar, a mesma quantidade pesa mais no corpo. Se voltar, use bem menos do que antes, nunca sem alguém por perto e nunca junto de álcool, opioide ou outro remédio que dá sono. Sonolência forte ou respiração lenta: ligue 192. |
| `RD_REMEDIOS` (ou o bloco de `calmante` da P1b), acrescentar item | `calmante` ou `remedio_indefinido` | Pregabalina, gabapentina e GHB também podem parar a respiração quando misturados com álcool, opioide ou calmante. |
| `RD_NICOTINA` (ou o bloco de `nicotina` da P1b), acrescentar item | `nicotina` | Se você toma remédio psiquiátrico, avise o médico antes de parar ou diminuir muito o cigarro: com alguns remédios, como clozapina e olanzapina, a dose pode precisar de ajuste em poucos dias. O adesivo de nicotina não muda isso. |
| `RD_MACONHA`, acrescentar item | `maconha` | Se você fuma e toma remédio psiquiátrico, avise o médico antes de parar ou diminuir muito. |

Fontes: canabinoide sintético, abstinência com psicose em 9, convulsão em 5 e taquicardia em 4 de 11 casos, começando em 24 a 48 horas ([Sharma e Weinstein 2025](https://karger.com/ear/article/31/4/274/929492/Synthetic-Cannabinoid-Withdrawal-A-Systematic)); 133 de 140 amostras de opioide apreendidas em SP com nitazeno, quase todas em material vegetal ([UNODC/Cdesc 2025](https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf)); qualquer abstinência derruba rápido a tolerância respiratória ([Joudrey et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6463640)); mistura de depressores ([FDA 2016](https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and)); clozapina e olanzapina sobem em dias ao parar de fumar ou ao cair para menos de 7 cigarros por dia, e a reposição de nicotina não evita ([NSW Health](https://www.health.nsw.gov.au/tobacco/Factsheets/tool-8-clozapine-olazapine.pdf)). A frase da maconha é mais fraca: a NSW Health não fala de maconha, e a base é relato de caso (Zullino et al. 2002); por isso ela só pede para avisar o médico. A tolerância em calmante sem opioide tem base indireta (a fonte de tolerância é de opioide): o texto fala de "pesa mais" e de mistura, sem prometer overdose. **Revisão do psiquiatra antes da P4.**

**Critério de aceite**
- Testes do resultado: `nps` mostra o texto novo; `calmante` e `outra` mostram `AVISO_TOLERANCIA`; `nicotina` mostra o item do remédio psiquiátrico; `opioide` diário sozinho não mostra o aviso forte de abstinência e continua com o aviso de tolerância da P1b.
- A opção ou ajuda de `calmante` cita GHB, barbitúricos, pregabalina e gabapentina (print).
- Linhas em "A publicar" com data e nível 1.

---

# P3: programa logado

> **Só começa depois do sinal da validação.** Até a P4-T06, o programa fica fora de produção: abre no localhost, nos previews da Vercel e, em produção, só para contas de teste.

## O desenho da P3 em poucas frases

- Rotas em `/prumo/programa/...`, espelhando `/familia/programa/...`. Sessão do Prumo (P1c-T02), tabelas `prumo_*`, nada lido nem escrito em tabela `familia_*`.
- A pessoa entra por link no e-mail, Google ou Facebook (decisão do fundador de 14/12/2026). A conta sem login (anônima, `entrarSemLogin`) continua só na parte sem programa (diagnóstico, resultado, contato da validação), nunca para o programa.
- Primeira entrada: aceite de dados de saúde (obrigatório), uso de IA no treino (opcional) e conteúdos por e-mail (opcional, desmarcado). Os textos aceitos ficam gravados com a data.
- Abandono alto é o cenário esperado (no ensaio da OMS que a LP cita, o grupo do programa no Brasil teve 27,6% de acompanhamento). Por isso: o módulo 1 é curto e termina com algo útil na mão, e o **plano para a vontade forte** e o **"Se escorregar"** ficam sempre liberados, fora da trava semanal, desde o primeiro dia de acesso.
- Ordem dos módulos (pesquisa `modulos.md`, que troca o 3 e o 4 do desenho de 10/12):

| Módulo | Título | Ferramenta | Tarefa |
|---|---|---|---|
| 1 | O que o uso resolve, e o que ele cobra | Escala de 8 áreas, meta do programa, meta pequena, primeiro registro do diário e versão curta de "Se escorregar". Sem balança de prós e contras | P3-T07, P3-T06, P3-T11 |
| 2 | Entender o seu padrão | Começa por "pense na última vez", mapa do uso, fecha com o plano para um gatilho | P3-T08 |
| 3 | Quando a vontade aperta | Plano para a vontade forte, versão completa | P3-T10 |
| 4 | O que você vai tentar nesta semana? | Combinado de dias sem usar ou de limite por vez | P3-T09 |
| 5 | Dizer não e pedir o que você precisa | Treino de recusa e frases | P3-T12 |
| 6 | Os pensamentos que puxam para o uso | Registro de pensamento e 8 passos | P3-T13 |
| 7 | Uma vida que valha mais do que o uso | O que te faz bem e rede de apoio | P3-T13 |
| 8 | Manter o que mudou, e se escorregar | "Se escorregar" completo, plano de continuidade e quando buscar mais ajuda | P3-T11, P3-T05 |

- Diário **por dia**, de até 3 toques, sem campo obrigatório de contexto e sem texto livre (pesquisa `fluxo.md`, 1.3).
- Nada de sequência de dias sem usar em destaque. Quem quiser ver, vê no mapa (P3-T08).
- Check-in semanal com itens descritivos, PHQ-4 sem número na tela e as perguntas de segurança. Devolutiva por regra, nunca IA.
- IA só no treino de recusa, e só com o aceite opcional.

---

## P3-T01: chave, rotas, medição e modo discreto do programa

**Modelo e esforço:** sonnet · high. Base de tudo: o que aparece em produção e o que é medido.

Pré-requisito: P1c inteira.

**Código**

1. `lib/prumo/config.ts`, constantes novas:

```ts
// Programa logado (fila P3). Desligado: em produção, /prumo/programa e /prumo/conta dão 404, salvo para
// contas de teste (PRUMO_TESTADORES). Liga junto com as vagas, na P4-T06.
export const PRUMO_PROGRAMA_LIGADO = false;
export const HREF_PAINEL_PRUMO = "/prumo/programa";
// Login do programa (decisão do fundador de 14/12/2026): link no e-mail, Google e Facebook. A conta
// anônima (entrarSemLogin) fica só na parte sem programa. Sessão própria do Prumo (margem-prumo-auth, P1c-T02).
export const PROVEDORES_PRUMO: Array<{ id: "google" | "facebook"; rotulo: string }> = [
  { id: "google", rotulo: "Entrar com Google" },
  { id: "facebook", rotulo: "Entrar com Facebook" },
];
export const LOGIN_POR_EMAIL_PRUMO = true;
// Limite de pedidos de link por e-mail (contra abuso). O limite que vale de verdade é o do Supabase (Auth >
// Rate Limits); este é o da rota, que responde igual com ou sem envio.
export const LIMITE_LINKS_POR_HORA_PRUMO = 3;
```

2. `lib/prumo/testadores.ts`: cópia de `lib/familia/testadores.ts` lendo `PRUMO_TESTADORES` [CONFIGURAÇÃO EXTERNA: variável na Vercel, e-mails separados por vírgula].
3. `lib/prumo/acesso.ts` (só servidor): `acessoAoPrograma(supabase, user)` devolve `{ ok: true, testador }` quando a conta não é anônima e (tem linha em `prumo_acessos` ou é testadora); senão `{ ok: false, erro: "sem_acesso" | "sem_login" | "sem_perfil" }`. Mesmo jeito de `lib/familia/acesso-ferramentas.ts`. Toda rota de `app/api/prumo/programa/*` chama isso antes de ler ou gravar.
4. `app/prumo/programa/layout.tsx` (servidor): `notFound()` quando `PRUMO_PROGRAMA_LIGADO` é falso e `VERCEL_ENV === "production"`, a não ser que a requisição traga o cookie `margem-prumo-teste=1`. O cookie é gravado pela tela `/prumo/conta` quando a rota `/api/prumo/perfil` devolve `testador: true`. Renderiza `ModoDiscretoPrumo` (item 6) e os filhos.
5. `lib/sem-medicao.ts`: `ROTA_COM_RESPOSTAS` passa a ser `/^\/prumo\/(diagnostico|entrar|resultado|programa|conta|checkout)(\/|$)/`. Comentário: "No programa e no checkout do Prumo também: nada de GTM, e o Mixpanel só com eventos prumo_." Confira em `lib/mixpanel.ts` (linha 86) e em `components/GoogleTagManager.tsx` que a regra vale sem outra mudança.
6. Modo discreto, por parâmetro, sem mudar o Fôlego:
   - `lib/familia/modo-discreto.ts`: `rotaComModoDiscreto` passa a aceitar também `caminho.startsWith("/prumo/programa")`. A chave do aparelho continua `folego_modo_discreto` para as duas áreas: o modo é do aparelho, e o nome "folego" não aparece na tela. Comentário explicando isso.
   - `components/prumo/ModoDiscretoPrumo.tsx` não é preciso se `components/familia/ModoDiscreto.tsx` já funcionar pela rota: confira lendo o componente. Se ele depender de algo do Fôlego, crie o `ModoDiscretoPrumo` como cópia.
7. `components/prumo/CabecalhoPrumo.tsx`: no `/prumo/programa` e filhos, o logo leva para `HREF_PAINEL_PRUMO`.
8. Eventos permitidos no programa (lista fechada, em `lib/prumo/eventos.ts`, com a função `trackPrumo(nome, props?)` que só aceita estes nomes e só as propriedades listadas):

| Evento | Propriedades |
|---|---|
| `prumo_painel_visto` | nenhuma |
| `prumo_modulo_aberto`, `prumo_modulo_concluido` | `modulo` (número) |
| `prumo_diario_registrado` | nenhuma |
| `prumo_plano_aberto` | `origem`: `painel` ou `modulo` |
| `prumo_escorregada_aberta` | `origem`: `painel`, `plano` ou `modulo` |
| `prumo_checkin_concluido` | nenhuma |
| `prumo_treino_iniciado`, `prumo_treino_concluido` | nenhuma |
| `prumo_aceite_concluido` | `ia` (boolean), `comunicacoes` (boolean) |
| `prumo_conta_apagada`, `prumo_dados_baixados` | nenhuma |

   Nenhum evento leva substância, meta, quantidade, resposta de segurança ou texto.

**Critério de aceite**
- Com `VERCEL_ENV=production` e sem o cookie, `/prumo/programa` dá 404 e `/prumo` abre.
- Teste novo em `scripts/prumo-eventos.test.mjs`: `trackPrumo` recusa nome fora da lista e propriedade fora da lista.
- Nenhum arquivo do `/familia` muda além de `lib/familia/modo-discreto.ts`.

---

## P3-T02: banco, tabelas `prumo_*` do programa

**Modelo e esforço:** opus · high. Modelo de dados de saúde; erro aqui é caro de desfazer.

Pré-requisito: P3-T01.

Padrão das migrações 0040 a 0062: `user_id uuid references auth.users (id) on delete cascade`, RLS ligado sem policy, `revoke all ... from anon, authenticated`, só a service role lê e grava, pelo route handler, depois de conferir o token.

**Código**

1. Migração `supabase/migrations/0075_prumo_programa.sql` (se o número já existir, use o próximo livre):

| Tabela | Colunas | Observação |
|---|---|---|
| `prumo_perfis` | `user_id` pk; `nome`, `email`, `whatsapp`; `consentimento_dados_em`, `consentimento_dados_texto` (not null); `consentimento_ia` bool default false, `consentimento_ia_em`, `consentimento_ia_texto`; `consentimento_comunicacoes` bool default false, `_em`, `_texto`; `contato_humano` bool default false, `contato_humano_em`; `avisos_email` bool default true; `avisos_whatsapp` bool **default false**; `token_avisos` uuid default `gen_random_uuid()`; `respostas` jsonb (o diagnóstico, item 2); `inicio_em` (primeira entrada no painel); `meta` text check in (`entender`, `menos_risco`, `diminuir`, `parar`), `meta_em`; `autolesao_alerta` bool, `autolesao_alerta_em`, `autolesao_historico` bool; `abstinencia_alerta` bool; `passou_mal_alerta` bool; `criado_em` | Um conjunto só de alertas de autolesão: é da própria pessoa |
| `prumo_acessos` | `user_id` pk; `liberado_em` timestamptz not null; `origem` text check in (`compra`, `gratuidade`); `apoio_id` uuid null | Separada do perfil de propósito: a compra (P4) acontece antes do aceite da P3-T03, quando ainda não existe perfil |
| `prumo_progresso` | igual a `familia_progresso` | |
| `prumo_exercicios` | igual a `familia_exercicios` | |
| `prumo_diario` | `user_id`, `dia` date, `uso` text check in (`nao`, `sim`, `passou_mal`), `quantidade` text null, `vontade` smallint null check 0 a 3, `contexto` jsonb null, `criado_em`, `atualizado_em`; pk (`user_id`, `dia`) | Um registro por dia |
| `prumo_vontades` | `id` pk, `user_id`, `quando` timestamptz, `desfecho` text check in (`passou`, `ainda_nao`, `usei`) | Cada vez que o plano foi usado até o fim |
| `prumo_plano_vontade` | `user_id` pk, `quando` text, `na_hora` jsonb, `contatos` jsonb, `motivo` text check (≤ 280), `frase` text check (≤ 280), `atualizado_em` | |
| `prumo_plano_gatilho` | `user_id` pk, `gatilho` text, `jeito` text check in (`evitar`, `ambiente`, `outra_coisa`), `plano` text check (≤ 280), `dificuldade` smallint check 1 a 10, `atualizado_em` | Fecho do módulo 2 |
| `prumo_combinado` | `user_id`, `semana_inicio` date, `tipo` text check in (`sem_usar`, `limite`, `medico`), `dias` jsonb, `limite` text check (≤ 120), `medico` text null check in (`ja_falei`, `vou_falar`), `dias_feitos` jsonb default `'[]'`, `criado_em`; pk (`user_id`, `semana_inicio`) | `medico` = combinado de conversar com um médico (P3-T09) |
| `prumo_escorregadas` | `id` pk, `user_id`, `quando`, `estado` text check in (`bem`, `passou_mal`, `autolesao`), `antes` jsonb, `combinado` text null check in (`menos`, `manter`) | |
| `prumo_checkins` | `id` pk, `user_id`, `criado_em`, `dias_uso` smallint, `vontade` text, `confianca` text, `phq` jsonb, `seguranca` text, `corpo_reagiu` text null, `passou_mal` text null | |
| `prumo_escala_vida`, `prumo_meta_semana` | iguais a `familia_escala_vida` e `familia_meta_semana` (0042) | |
| `prumo_frases`, `prumo_simulacoes` | iguais a `familia_frase_reescrita` e `familia_simulacoes` | A conversa do treino nunca é gravada |
| `prumo_problemas`, `prumo_lista_gosta`, `prumo_rede` | iguais a `familia_problemas`, `familia_lista_gosta`, `familia_rede` | |
| `prumo_avisos` | igual a `familia_avisos`, com `tipo` check in (`acesso`, `modulo`, `contato_humano`) | |
| `prumo_limite_link` | `chave` text (hash SHA-256 do e-mail ou do IP), `criado_em`; índice em (`chave`, `criado_em`) | Limite de pedidos de link por e-mail (P3-T03). Sem `user_id` e sem e-mail em claro |

   Copie colunas e checks lendo cada migração original; não invente coluna que a ferramenta copiada não usa.
2. O diagnóstico do programa mora em coluna nova `prumo_perfis.respostas` (jsonb), gravada no aceite da P3-T03, a partir do aparelho. Nunca é lido de `prumo_estatisticas` nem de `prumo_contatos` (P1b T01): eles não têm vínculo com a pessoa, de propósito.
3. A função `apagar_programa` (P1c-T03) já pega todas as tabelas novas pelo prefixo `prumo_`. Confirme rodando o roteiro manual da P1c-T03 com uma linha em cada tabela nova.

**Critério de aceite**
- A migração roda duas vezes sem erro no Supabase de preview.
- `apagar_programa(id, 'prumo')` limpa todas as tabelas `prumo_*` de uma conta de teste.
- Nenhuma tabela nova tem policy para `anon` ou `authenticated`.

---

## P3-T03: primeira entrada, conta, aceite e combinado de uso

**Modelo e esforço:** opus · high. Consentimento de dado de saúde e primeira impressão do programa.

Pré-requisito: P3-T02.

**Código**

1. Tela `/prumo/conta` (`app/prumo/conta/ContaPrumo.tsx`, componente novo autorizado), no padrão de `app/familia/entrar/EntrarCliente.tsx` e do `LoginSocial`, com a sessão do Prumo (`lib/prumo/auth-cliente.ts`, P1c-T02). Três jeitos de entrar, nesta ordem: e-mail, Google, Facebook. Qualquer e-mail pode criar conta (não há lista, diferente do admin e do profissional).

| Peça | Texto |
|---|---|
| Título (`CardHeader as="h1"`) | Entrar no Prumo |
| Descrição | Use uma conta para guardar o que você registra e abrir o programa em outro aparelho. Nada é publicado em nome de ninguém. |
| Campo e-mail (`InputText`) | rótulo "E-mail" |
| Botão do e-mail | Receber o link de entrada por e-mail |
| Nota abaixo do botão do e-mail | O link só abre neste aparelho e neste navegador. |
| Botão Google | Entrar com Google |
| Botão Facebook | Entrar com Facebook |
| Depois de pedir o link | Se este e-mail puder entrar, mandamos um link para {email}. Abra o e-mail neste mesmo aparelho e neste mesmo navegador. Se não chegar em alguns minutos, confira o spam. |
| Botão depois de pedir | Pedir outro link (fica desabilitado por 60 segundos) |
| Limite atingido | Você já pediu alguns links agora. Espere um pouco e tente de novo. |
| Erro | Não foi possível abrir o login agora. Tente novamente. |

   **Link por e-mail**, no esquema de `lib/pacientes/entrar.ts` (envio por rota, resposta sempre igual, nada de e-mail em log, fluxo PKCE), com três diferenças: qualquer e-mail pode criar conta (`shouldCreateUser: true` sempre), há limite de envio, e a sessão é a do Prumo, guardada no aparelho (`localStorage`), não em cookie de área.
   - `POST /api/prumo/conta/link` (rota nova): normaliza o e-mail (`normalizarEmail` de `lib/pacientes/acesso.ts`, sem cópia), aplica o limite (`LIMITE_LINKS_POR_HORA_PRUMO` por e-mail e por IP, contados com hash SHA-256 numa tabela `prumo_limite_link` com `chave`, `criado_em`, sem e-mail em claro, apagando linhas com mais de 1 hora) e responde `{ ok: true }` ou `{ ok: false, erro: "limite" }`. Nunca diz se o e-mail tem conta.
   - Com `ok: true`, a tela chama, no cliente do Prumo, `signInWithOtp({ email, options: { emailRedirectTo: origin + "/prumo/conta/retorno", shouldCreateUser: true } })`. O PKCE guarda o verificador no armazenamento do Prumo, por isso o link só abre no mesmo aparelho e navegador. [CONFIGURAÇÃO EXTERNA] No Supabase: limite de e-mails por hora em Auth > Rate Limits (é o limite que vale de verdade, porque a chamada sai do cliente), `/prumo/conta/retorno` na lista de URLs de retorno, e o modelo do e-mail com assunto "Seu link de entrada na Margem", sem falar de uso nem do Prumo.
   - **Conversão de quem já tem conta sem login do Prumo neste aparelho** (`is_anonymous`): em vez do `signInWithOtp`, chame `updateUser({ email }, { emailRedirectTo: origin + "/prumo/conta/retorno" })`, que mantém o mesmo `user_id` e só vira conta com e-mail depois do clique no link. Se o Supabase recusar porque o e-mail já tem conta (`email_exists` ou equivalente), saia da conta sem login (`sairLocal()` do Prumo) e siga com o `signInWithOtp`: a conta sem login não tem nada do programa (o contato da P1b T01 não tem vínculo com conta), então nada se perde. [CONFIGURAÇÃO EXTERNA] modelo "Confirm email change" com o mesmo texto neutro do link de entrada.
   - `/prumo/conta/retorno` (`app/prumo/conta/retorno/RetornoPrumo.tsx`, componente novo autorizado): troca o código pela sessão no cliente do Prumo (`exchangeCodeForSession`). Deu certo: grava o cookie de teste se for testador (P3-T01) e leva a `/prumo/programa` (ou ao `volta` pedido). Falhou (verificador ausente porque o link abriu em outro aparelho ou navegador, link vencido ou já usado):

| Peça | Texto |
|---|---|
| Título | Este link não abriu aqui |
| Texto | O link de entrada só funciona no mesmo aparelho e no mesmo navegador em que você pediu, e vale por pouco tempo. Peça outro link por aqui. |
| Botão | Pedir outro link (volta a `/prumo/conta` com o e-mail preenchido, se veio na URL) |

   **Google e Facebook**: `entrarCom` do `lib/prumo/auth-cliente.ts`, com retorno em `/prumo/conta/retorno`. Com conta sem login do Prumo, vincula com `linkIdentity` como o Fôlego faz; se o provedor já estiver em outra conta (`identity_already_exists`), sai da conta sem login e entra com `signInWithOAuth`. [CONFIGURAÇÃO EXTERNA] Provedor Facebook ligado no Supabase (app da Meta com a URL de retorno do Supabase) e "manual linking" ligado. Se o Facebook não estiver configurado, o botão não aparece (`PROVEDORES_PRUMO` filtrado por uma variável `NEXT_PUBLIC_PRUMO_FACEBOOK=1`), e o resto funciona.

2. Tela `/prumo/programa/comecar` (`ComecarPrumo.tsx`, componente novo autorizado). Aparece quando a conta tem acesso e não tem `prumo_perfis.consentimento_dados_em`. Uma tela só, rolável:

| Peça | Texto |
|---|---|
| Título | Antes de começar |
| Parágrafo 1 | O Prumo vai uma semana por vez. São uns 15 minutos por semana de leitura e exercício, e um registro rápido nos dias que der. |
| Parágrafo 2 | Não existe jeito certo de fazer. Se sumir por uns dias, dá para voltar de onde parou. Se a vontade apertar ou se você escorregar, o plano e o "Se escorregar" ficam sempre à mão, em qualquer semana. |
| Caixa 1 (obrigatória) | Concordo que a Margem guarde o que eu responder e registrar no Prumo para montar o meu programa. Só eu vejo, e posso baixar ou apagar tudo quando quiser. |
| Caixa 2 (opcional, desmarcada) | Quero usar o treino de conversa com inteligência artificial. O que eu escrever no treino é processado pelo Google, em parte fora do Brasil, e não fica guardado. |
| Caixa 3 (opcional, desmarcada) | Quero receber conteúdos e novidades da Margem por e-mail. |
| Subtítulo | Como a Margem pode te lembrar |
| Linha de avisos | Por e-mail, a Margem avisa quando chega o módulo da semana. Nunca fala de álcool, drogas ou apostas no aviso. |
| Interruptor WhatsApp (desligado) | Também avisar pelo WhatsApp |
| Nota do WhatsApp | A prévia da mensagem aparece na tela bloqueada do celular. Ligue só se ninguém mais olha o seu celular. |
| Interruptor modo discreto (desligado) | Ligar o modo discreto neste aparelho |
| Nota do modo discreto | O nome da aba vira "Anotações", e a tela fica coberta quando você volta depois de um tempo fora. |
| Botão (desabilitado sem a caixa 1) | Começar o programa |

   - Com o diagnóstico no aparelho (`lerRespostasPrumo()` completo), o botão manda as respostas junto, já cobertas pela caixa 1, para `prumo_perfis.respostas`. Sem diagnóstico em lugar nenhum, depois do aceite a tela leva para `/prumo/diagnostico?volta=programa`, e o fim do diagnóstico volta para o painel em vez de `/prumo/entrar` (mudança pequena em `DiagnosticoPrumo.tsx`, `avancar`).
   - O WhatsApp, se ligado sem número no perfil, pede o número com o mesmo `InputText` e máscara de `/prumo/entrar`.
   - Contato humano breve: ver P3-T15. Se a constante dela estiver ligada, entra aqui a caixa 4.
3. `app/api/prumo/perfil/route.ts` (GET e POST), no padrão de `app/api/familia/perfil/route.ts`: o POST exige `consentimentoDados === true`, grava os textos aceitos (constantes novas `TEXTO_CONSENTIMENTO_DADOS_PRUMO`, `TEXTO_CONSENTIMENTO_IA_PRUMO`, `TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO` em `lib/prumo/config.ts`, com os textos da tabela acima e o mesmo comentário de pendência jurídica do Fôlego), cria o perfil com nome e e-mail vindos do login (e o WhatsApp, se a pessoa ligar o aviso), grava as respostas se vierem e liga os alertas a partir delas: `autolesao_alerta` com `nivelAutolesao` não nulo, `abstinencia_alerta` com o aviso forte de abstinência (regra da P1c-T07, item 2: `alcool`, `calmante`, `remedio_indefinido` ou `outra` com uso diário ou corpo reagindo, ou `nps` com corpo reagindo; nunca `opioide` sozinho; antes da P1b, `avisoAbstinencia === "alcool_remedios"`), `passou_mal_alerta` com `avisoPassouMal`. O GET devolve o perfil sem `token_avisos` e com `testador`.

**Critério de aceite**
- Print da `/prumo/conta`, da tela de link enviado, do erro do retorno e da `/prumo/programa/comecar` no celular.
- Link por e-mail: pedir no navegador A e abrir no A entra; abrir no navegador B mostra "Este link não abriu aqui", e "Pedir outro link" funciona.
- Conversão: num navegador limpo, fazer o diagnóstico (cria a conta sem login do Prumo), pedir o link com um e-mail novo e abrir: o `user_id` é o mesmo de antes, com `is_anonymous = false` e o e-mail preenchido (print do Auth no preview). Com um e-mail que já tem conta: entra na conta existente, sem erro na tela.
- Google e Facebook entram e voltam para `/prumo/programa` (prints); sem `NEXT_PUBLIC_PRUMO_FACEBOOK`, o botão do Facebook não aparece.
- O quarto pedido de link na mesma hora, para o mesmo e-mail, recebe `erro: "limite"`; a resposta para e-mail com e sem conta é idêntica.
- Sem a caixa 1, o botão fica desabilitado e a rota devolve 400 se chamada direto.
- O perfil criado tem os textos aceitos exatamente como na constante, e `avisos_whatsapp` falso se o interruptor não foi tocado.
- Uma conta de teste com o diagnóstico só no aparelho termina com `prumo_perfis.respostas` preenchido e os alertas certos.

---

## P3-T04: painel

**Modelo e esforço:** opus · high. Muitos estados, e a ordem dos avisos de segurança não pode errar.

Pré-requisito: P3-T03.

O modelo é `app/familia/programa/PainelCliente.tsx` (leituras em paralelo, cartões por estado). O Prumo ganha `app/prumo/programa/PainelPrumo.tsx` (componente novo autorizado), enxuto. Leitura única em `GET /api/prumo/programa/painel`, que devolve tudo o que o painel precisa de uma vez.

**Ordem dos cartões, de cima para baixo** (só aparece o que tem estado):

| # | Cartão | Quando | Texto e ação |
|---|---|---|---|
| 1 | Alerta de autolesão | `autolesao_alerta` | Título "Se estiver difícil agora". Texto (nível 1): "Você contou que pensou em se machucar ou em não querer mais viver. Você não precisa atravessar isso sem ninguém: ligue 188 para conversar, a qualquer hora e de graça, ou 192 se estiver em perigo agora." Botões "Ligar para o 188" (`tel:188`) e "Ver psicólogo parceiro" (carrossel de psicólogos). Mesma classe do alerta do Fôlego (`familia-cartao familia-cartao-alerta`), nunca vermelho |
| 2 | Aviso de abstinência | `abstinencia_alerta` e meta `diminuir` ou `parar` | Texto `[AVISO_ABSTINENCIA_ALCOOL_REMEDIOS]` do resultado (ou o da P1b, se já aplicada) e botão "Ver psiquiatra parceiro" |
| 3 | Vontade forte agora | sempre | Botão primário largo "Abrir meu plano para a vontade" (P3-T10). Fica no topo da área de conteúdo, sempre, desde o primeiro dia |
| 4 | Se escorregar | sempre | Link discreto (`Button variante="transparent"`) "Usei fora do que combinei" (P3-T11) |
| 5 | Check-in pendente | `checkinPendente` | Título "Seu check-in da semana", apoio "2 minutos", botão "Fazer meu check-in" (P3-T14) |
| 6 | Módulo da semana | sempre | Com módulo disponível não concluído: título do módulo, "Leitura de {minutos} minutos" e "Ler o módulo {n}". Com o próximo ainda não chegado: "O módulo {n} chega em {dia de mês}." Depois do 8 concluído: "Você terminou as 8 semanas. Tudo continua aqui para rever quando quiser." |
| 7 | Combinado da semana | depois do módulo 4 com combinado | `DiasDaMeta` (igual ao Fôlego) com o título "Seu combinado desta semana" e o botão "Rever meu combinado" |
| 8 | Registro de hoje | depois do módulo 1 | "Como foi hoje?" com os 3 toques do diário em linha (P3-T06) |
| 9 | Suas ferramentas | o que já foi liberado | Links: "Ver meu mapa do uso", "Ver minhas frases", "Resolver um problema", "Ver o que me faz bem", "Ver minha rede de apoio" |
| 10 | Profissionais | sempre, no fim | Carrossel `CardProfissionais` com o título "Se quiser alguém junto" |

Rodapé: "Configurações" e "Precisa de ajuda agora?" (`/prumo/ajuda-agora`).

- Sem sequência de dias, sem contagem de dias sem usar, sem porcentagem de conclusão em destaque.
- Volta depois de 14 dias ou mais sem abrir: no topo da área de conteúdo, "Que bom ter você aqui de novo. Dá para seguir de onde parou." Nunca "atrasado".
- Sem acesso (sem linha em `prumo_acessos` e não testador): redireciona para `/prumo/resultado` se houver respostas no aparelho, senão para `/prumo`.
- Primeira visita do painel grava `prumo_perfis.inicio_em` (base do check-in).

**Critério de aceite**
- Testes puros em `scripts/prumo-painel.test.mjs` para a função `cartoesDoPainel(estado)` (em `lib/prumo/painel.ts`): a ordem acima em todas as combinações de alerta; o cartão 3 presente em todos os estados com acesso.
- Prints: primeiro dia, com alerta de autolesão, semana 5 com combinado, depois das 8 semanas.

---

## P3-T05: módulos, liberação semanal e contrato com a P2

**Modelo e esforço:** sonnet · high. Reaproveita o leitor do Fôlego; o risco está nas condições novas.

Pré-requisito: P3-T04.

**Código**

1. `lib/prumo/conteudo.ts`: cópia de `lib/familia/conteudo.ts` apontando para `content/prumo` (pasta `modulos`, arquivos `modulo-01.md` a `modulo-08.md`, mesmo frontmatter: `numero`, `titulo`, `descricao`, `regua`, `publicado`, `cenario_simulador`, `audio`, `video`, `minutos`). `bloqueado_em_modo_seguranca` não existe no Prumo. Áudio e vídeo desligados como no Fôlego.
2. **Condições novas no leitor de markdown.** `lib/familia/markdown.ts` ganha, sem mudar o Fôlego, três chaves no `Contexto` (opcionais: `familias?: string[]`, `meta?: string`, `alertas?: string[]`) e em `condicoesBatem`:
   - `familia=valor`: bate quando `valor` está em `contexto.familias` (qualquer família marcada, como `problema=`).
   - `meta=valor`: bate quando `contexto.meta === valor`. Valores: `parar`, `diminuir`, `menos_risco`, `entender`.
   - `alerta=valor`: bate quando `valor` está em `contexto.alertas`. Valores: `autolesao`, `abstinencia`, `passou_mal` (dos campos `*_alerta` do perfil).
   - **Lista com vírgula = "ou", só nestas três chaves:** `familia=opioide,calmante` bate se a pessoa marcou qualquer uma das duas. **`!` nega a lista inteira:** `familia=!apostas,nicotina` bate se não marcou nenhuma das duas. As chaves do Fôlego (`problema`, `principal`, `seguranca`, `cautela`, `reacao` e as escolhas) não mudam: nelas a vírgula continua sendo parte do valor.
   - Sem `familias`, `meta` ou `alertas` no contexto (caso do Fôlego), a condição não bate.
   - As mesmas condições valem nos atributos de `:::exercicio` (o item só aparece se bater), como já acontece no Fôlego (`lib/familia/exercicio-cliente.ts`).
   - Teste novo `scripts/markdown-condicoes.test.mjs`: as três chaves, a lista com vírgula, a negação de lista, várias famílias marcadas (álcool e opioide veem os blocos das duas), e o Fôlego sem mudança (um valor com vírgula em `problema=` continua comparado inteiro).
3. **As 14 famílias** (`lib/prumo/familias.ts`): `alcool`, `calmante`, `remedio_indefinido`, `opioide`, `estimulante`, `empatogeno`, `psicodelico`, `dissociativo`, `inalante`, `nps`, `maconha`, `nicotina`, `apostas`, `outra`. `calmante` inclui GHB, barbitúricos, pregabalina e gabapentina (P1c-T07). A função `familiasDasRespostas(respostas)` devolve as famílias marcadas, na ordem. Enquanto a P1b não chegar ao código (em 14/12 o diagnóstico tem 6 valores), o mapa é: `alcool` → `alcool`; `maconha` → `maconha`; `cocaina_crack` → `estimulante`; `remedios` → `remedio_indefinido`; `outras_drogas` → `outra`; `apostas` → `apostas`. Quando a P1b chegar, troque só este mapa. Grupos na mesma lib (pesquisa `substancias.md`, seção 1):
   - `TOLERANCIA` = `opioide`, `calmante`, `remedio_indefinido`, `nps`, `outra` (avisos de tolerância e mistura: P3-T09, P3-T11 e os blocos dos módulos 1, 3, 4 e 8).
   - `PERGUNTA_CORPO` = `alcool`, `calmante`, `remedio_indefinido`, `opioide`, `nps`, `outra`: quem recebe a pergunta 5b do check-in (P3-T14). Inclui `opioide` porque a pergunta só leva a médico; o alerta de abstinência, que fala de convulsão, segue a regra da P1c-T07, item 2, sem `opioide`.
4. **Meta do programa** vem de `prumo_perfis.meta`. Antes de a pessoa escolher, vale a sugestão do diagnóstico: `entender` e `vontade` → `entender`; `riscos` → `menos_risco`; `usar_menos` → `diminuir`; `dar_um_tempo` e `parar` → `parar`. A pessoa escolhe em dois lugares, que gravam pela mesma rota `POST /api/prumo/programa/meta` (P3-T07): o `:::escolha id=meta` do módulo 1 e a tela de meta em Configurações. **O `:::escolha id=meta` é especial no Prumo:** `ModuloPrumo` pré-seleciona a meta atual, e escolher grava no perfil e atualiza `contexto.meta` na hora (no Fôlego, a escolha vive só no estado da tela). Os blocos `:::se meta=` do mesmo módulo reagem à escolha sem recarregar.
5. **Contrato com a P2.** Escreva no topo de `content/prumo/modulos/LEIA-ME.md`, com estas palavras: "Condições: `familia=`, `meta=` e `alerta=`, com vírgula para 'ou' e `!` para negar a lista (P3-T05, item 2), mais as escolhas `:::escolha`. O `:::escolha id=meta` grava a meta do programa. Ações: só as da tabela do item 7. Links internos: `/prumo/programa/escorregar`, `/prumo/programa/escorregar?versao=curta` e `/prumo/ajuda-agora`. Link externo: `https://www.gov.br/autoexclusaoapostas`. Cenários do treino: os arquivos de `content/prumo/cenarios`. Toda mudança passa por `npm test` (`scripts/prumo-modulos.test.mjs`)."
   - **Teste do contrato:** `scripts/prumo-modulos.test.mjs`, a partir de `prumo-trabalho/scripts/validar-modulos.mjs` (que já roda contra o `lib/familia/markdown.ts` real e passa nos 8 módulos em 14/12/2026). Ele confere: blocos `:::` fechados; nenhuma chave de condição fora do contrato e nenhum valor fora das listas; nenhuma ação fora da tabela do item 7; todo `cenario=` com arquivo em `content/prumo/cenarios`; nenhum id de exercício repetido no mesmo módulo; links só da lista acima; e, para cada uma das 14 famílias, cada meta e com e sem `alerta=abstinencia`, o texto visível sem travessão, sem palavra proibida e sem parágrafo com mais de 3 frases. Troque a condição do teste para usar o `condicoesBatem` novo (o script traz uma cópia da regra para rodar antes da mudança).
6. Liberação: a mesma regra de `dataDoModulo` e `moduloChegou` (`lib/familia/oferta.ts`, linhas 69 a 85), importada sem cópia: módulo 2 chega 7 dias depois da conclusão do módulo 1, e cada seguinte 7 dias depois do anterior. A rota `GET /api/prumo/programa/modulo/[n]` só devolve o texto com acesso e com o módulo chegado (testador abre todos), como `app/api/familia/modulo/[n]/route.ts`.
   **Fora da trava, sempre:** as rotas e telas do plano da vontade (P3-T10) e do "Se escorregar" (P3-T11) só conferem o acesso ao programa, nunca a semana.
7. `app/prumo/programa/modulo/[n]/ModuloPrumo.tsx` (componente novo autorizado), cópia enxuta de `ModuloCliente.tsx`, com o `ExercicioSemana` do Fôlego por parâmetro novo `hrefAcao?: Record<string, string>` (padrão: o `HREF_ACAO` de hoje) e `hrefTreino?: (cenario: string, modulo: number) => string` (padrão: o do Fôlego). Ações do Prumo (lista fechada; qualquer outra quebra o teste do item 5):

| Ação | Destino | Tarefa que constrói | Módulos que usam |
|---|---|---|---|
| `marcar` | nenhum: botão "Marcar como concluído", já tratado pelo `ExercicioSemana` | já existe | 3, 4, 5, 7, 8 |
| `profissional` | carrossel de profissionais abaixo do cartão, já tratado pelo `ExercicioSemana` | já existe | 8 |
| `simulador` | `/prumo/programa/treino/{cenario}?modulo={n}` (cenário do atributo `cenario=` do item) | P3-T12 | 5 |
| `escala` | `/prumo/programa/escala?origem=modulo1` | P3-T07 | 1 |
| `refazer_escala` | `/prumo/programa/escala?origem=modulo7` | P3-T07 | 7 |
| `meta_programa` | `/prumo/programa/meta` | P3-T07 | Configurações |
| `meta_pequena` | `/prumo/programa/escala?etapa=criar` | P3-T07 | reserva |
| `diario` | `/prumo/programa/diario` | P3-T06 | 1 |
| `ultima_vez` | `/prumo/programa/mapa?etapa=ultima-vez` | P3-T08 | 2 |
| `mapa` | `/prumo/programa/mapa` | P3-T08 | painel |
| `plano_gatilho` | `/prumo/programa/mapa?etapa=plano` | P3-T08 | 2 |
| `plano_vontade` | `/prumo/programa/vontade?forma=editar` | P3-T10 | 1, 3, 8 |
| `combinado` | `/prumo/programa/combinado` | P3-T09 | 4 |
| `frases` | `/prumo/programa/frases` | P3-T12 | 5 |
| `problema` | `/prumo/programa/problema` | P3-T13 | 6 |
| `pensamento` | `/prumo/programa/problema?etapa=pensamento` | P3-T13 | 6 |
| `gosta` | `/prumo/programa/gosta` | P3-T13 | 2, 7 |
| `rede` | `/prumo/programa/rede` | P3-T13 | 7 |
| `escorregar` | `/prumo/programa/escorregar` | P3-T11 | reserva (os módulos 1 e 4 usam link) |
| `servicos` | `/prumo/ajuda-agora` | já existe | reserva |

   `ACAO_MARCA` do Prumo: `marcar`, `profissional`. As outras marcam o item quando a ferramenta salva (cada tarefa diz).
8. Fim do módulo: mostra só o que vem depois ("O módulo {n+1} chega em {dia de mês}."), sem nota e sem "parabéns". No 8, o bloco `@resumo` do Fôlego vira o resumo do Prumo: meta, o plano da vontade, o combinado atual e "Quando buscar mais ajuda" com CAPS AD, UBS e profissionais (texto vem da P2).
9. `lib/prumo/lp.ts`, `MODULOS_PRUMO` (está no ar na LP e no resultado), para bater com a ordem nova. Textos:

| # | Título | Descrição |
|---|---|---|
| 1 | O que o uso resolve, e o que ele cobra | Olhar com honestidade para o que o uso te dá e o que tem custado, sem julgamento, escolher a sua meta e já saber o que fazer se escorregar. |
| 2 | Entender o seu padrão | Partir da última vez que você usou para descobrir o que vem antes, o que vem depois e montar um plano para um gatilho. |
| 3 | Quando a vontade aperta | Entender que a vontade vem em ondas e passa, e montar o seu plano para atravessar esses minutos sem se cobrar. |
| 4 | O que você vai tentar nesta semana? | Testar por alguns dias a sua meta, diminuir ou dar um tempo, com um combinado que cabe na sua vida e um jeito de saber se está funcionando. |
| 5 a 7 | sem mudança | sem mudança |
| 8 | Manter o que mudou, e se escorregar | Cuidar do que você conquistou, saber o que fazer se voltar a usar e quando e onde buscar mais ajuda. |

   Atualize também a tabela da seção 3 de `docs/prumo/prumo-desenho.md` com a ordem nova. Esta mudança pode subir antes do resto da P3, porque a LP já está no ar.

**Critério de aceite**
- `scripts/markdown-condicoes.test.mjs` passa, e os testes do Fôlego continuam passando.
- `scripts/prumo-modulos.test.mjs` passa com os 8 módulos da P2.
- Com o `modulo-01.md` da P2, o bloco `:::se familia=apostas` e o `:::se meta=parar,diminuir alerta=abstinencia` aparecem só para quem bate (print de duas contas de teste); escolher outra meta no `:::escolha id=meta` grava `prumo_perfis.meta` e troca o bloco na hora.
- Módulo 3 não abre antes do dia certo para conta comum; o plano da vontade abre no primeiro dia.

---

## P3-T06: diário de uso

**Modelo e esforço:** opus · high. Registro diário de uso, com um caminho de segurança.

Pré-requisito: P3-T04.

Diferente do diário do Fôlego (por momento, 5 perguntas): aqui é **um registro por dia**, em até 3 toques. Base: Jones 2019 e Stevely 2024 (pesquisa `fluxo.md`, 1.3).

**Código**

1. `lib/prumo/diario.ts` (sem import de runtime) com textos, opções, `sanitizarRegistro` e `diasRegistraveis(hoje)` (hoje, ontem e anteontem).
2. `app/prumo/programa/diario/DiarioPrumo.tsx` (componente novo autorizado) e a mesma peça em linha no painel (cartão 8). Rota `POST /api/prumo/programa/diario` (upsert por dia).

**Textos e fluxo**

| Passo | Texto | Opções |
|---|---|---|
| Seletor de dia (chips, padrão hoje) | Sobre qual dia? | Hoje · Ontem · Anteontem |
| 1 | Neste dia, você usou? | "Não usei" · "Usei" · "Usei e passei mal" |
| "Não usei" | salva e mostra: "Registrado." | |
| "Usei e passei mal" | **antes de qualquer outra pergunta**, mostra o cartão de alerta (nível 1): "Se ainda estiver passando mal, ou alguém perto de você, ligue 192 agora: dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte são sinais de emergência." com o botão "Ligar para o 192" e o link "Ver o que fazer agora" (`/prumo/ajuda-agora`). Depois segue para o passo 2 | |
| 2 (quantidade, pela família principal) | álcool: "Quantas doses, mais ou menos? Uma dose é uma lata de cerveja, uma taça de vinho ou uma dose de destilado." · apostas: "Quanto você gastou, mais ou menos?" · outras: "Comparado ao que costuma usar, foi..." | álcool: "1 ou 2" · "3 ou 4" · "5 a 7" · "8 ou mais". Apostas: "Até R$ 50" · "De R$ 51 a R$ 200" · "De R$ 201 a R$ 1.000" · "Mais de R$ 1.000". Outras: "Menos que o costume" · "O de sempre" · "Mais que o costume" |
| 3 | Antes de usar, a vontade estava... | "Fraca" · "Média" · "Forte" · "Muito forte" (0 a 3) |
| Fim | botão "Salvar o registro" e, recolhido, "Contar mais sobre este dia (opcional)" | |
| Opcional, recolhido | "Com quem você estava?" · "Onde?" · "O que você sentia antes?" · "O que o uso resolveu na hora?" | chips: com quem "Sem ninguém" · "Amigos" · "Família" · "Colegas" · "Parceiro ou parceira" · "Desconhecidos"; onde "Em casa" · "Na rua ou num bar" · "Numa festa" · "No trabalho" · "No celular"; antes: os rótulos de `gatilhos` do diagnóstico; resolveu: os rótulos de `ganho` |

- Depois de salvar um dia com uso: "Registrado. Anotar os dias difíceis também é o que deixa o seu mapa honesto." Nunca cor de erro.
- Sem texto livre. Sem alerta para registrar, sem cobrança por dia vazio.
- Registrar de novo o mesmo dia substitui o anterior ("Você já registrou este dia. Salvar substitui o que estava.").
- "Usei e passei mal" grava `uso = "passou_mal"` e liga `passou_mal_alerta` no perfil.

**Critério de aceite**
- "Não usei" grava com um toque depois de escolher o dia (print).
- Com apostas como família principal, o passo 2 mostra os valores em reais.
- Teste de `sanitizarRegistro`: recusa dia fora de hoje, ontem e anteontem; recusa `quantidade` que não é da família.

---

## P3-T07: escala de 8 áreas, meta do programa e meta pequena (módulo 1)

**Modelo e esforço:** sonnet · medium. Reaproveita ferramentas do Fôlego com textos novos.

Pré-requisito: P3-T05.

**Código**

1. Escala e meta pequena: cópia de `app/familia/programa/escala/EscalaCliente.tsx` com `lib/familia/escala.ts` importado sem mudança (áreas, `DIAS`, `MOMENTOS`) e `components/familia/EscalaNota.tsx` igual. Os textos de `TEXTOS_ESCALA` e `TEXTOS_META` que falam do familiar ou de `{{apelido}}` ganham versão do Prumo em `lib/prumo/escala.ts`; confira um por um e troque só o que fala de outra pessoa. Grava em `prumo_escala_vida` e `prumo_meta_semana`.
2. Meta do programa, tela nova `app/prumo/programa/meta/MetaPrumo.tsx` (componente novo autorizado):

| Peça | Texto |
|---|---|
| Título | O que você quer agora? |
| Descrição | Não tem resposta certa, e dá para mudar depois. A meta só serve para o programa falar do que faz sentido para você. |
| Opção `entender` | Entender melhor o meu uso |
| Opção `menos_risco` | Usar com menos risco |
| Opção `diminuir` | Usar menos |
| Opção `parar` | Dar um tempo ou parar |
| Botão | Salvar a minha meta |
| Depois de salvar | Meta salva. Você pode trocar quando quiser, em Configurações. |

   Pré-seleciona a meta atual ou a sugestão do diagnóstico (P3-T05, item 4). Grava por `POST /api/prumo/programa/meta` (rota nova, `{ meta }` com os 4 valores; outro valor dá 400), a mesma que o `:::escolha id=meta` do módulo 1 chama. Com `parar` ou `diminuir` e `abstinencia_alerta`, aparece abaixo das opções, antes do botão, o aviso de abstinência (mesmo texto do cartão 2 do painel). Não bloqueia.
3. Ações `escala`, `refazer_escala`, `meta_programa` e `meta_pequena` marcam o item do exercício ao salvar. A escala do Prumo usa as 8 áreas do Fôlego, sem área de uso (o módulo 1 não promete outra).

**Critério de aceite**
- Prints das duas telas. Nenhum texto fala de "pessoa que você ama" ou usa `{{apelido}}`.
- Trocar a meta em Configurações muda as condições `meta=` do módulo seguinte; escolher no módulo 1 grava pela mesma rota.

---

## P3-T08: mapa do uso e plano para um gatilho (módulo 2)

**Modelo e esforço:** sonnet · high. Montagem por regra a partir de diário e diagnóstico.

Pré-requisito: P3-T06.

Automonitoramento sozinho não reduz uso (Garnett 2018). O mapa termina em ação: o plano para um gatilho.

**Código**

1. `lib/prumo/mapa.ts` (puro): `montarMapa(diagnostico, registros, agora)` devolve: dias com uso e sem uso nos últimos 14 dias; os 2 antecedentes mais comuns (diário, senão `gatilhos` do diagnóstico); o que o uso resolve (diário, senão `ganho`); o que cobra (`custos`); dias com vontade forte. Com menos de 3 registros, devolve `poucoRegistro: true`.
2. Tela `app/prumo/programa/mapa/MapaPrumo.tsx` (componente novo autorizado), três etapas na URL (`useEtapaNaUrl`):

**Etapa `ultima-vez`** (abre o módulo 2):

| Peça | Texto |
|---|---|
| Título | Pense na última vez que você usou |
| Perguntas (chips do diário, uma por tela) | "Onde você estava?" · "Com quem?" · "O que você sentia logo antes?" · "O que o uso resolveu na hora?" · "E no dia seguinte, o que pesou?" (chips de `custos` mais "Nada pesou") |
| Botão | Ver o meu mapa |

   Grava como um registro de contexto (não de dia) em `prumo_exercicios` com o item `ultima_vez` e as respostas em jsonb na coluna nova `dados` (acrescente `dados jsonb` em `prumo_exercicios` na migração da P3-T02).

**Etapa mapa:**

| Peça | Texto |
|---|---|
| Título | O seu mapa |
| Bloco 1 | O que costuma vir antes: {antecedente 1} e {antecedente 2}. |
| Bloco 2 | O que o uso resolve na hora: {ganho}. |
| Bloco 3 | O que ele tem cobrado: {custos}. |
| Bloco 4 (com diário) | Nos últimos 14 dias, você registrou {x} dias com uso e {y} sem. Dias sem registro não entram na conta. |
| Pouco registro | Com mais alguns dias no diário, o mapa fica mais parecido com a sua rotina. Por enquanto, ele usa o que você contou no diagnóstico. |
| Botão | Montar um plano para um gatilho |

**Etapa `plano`:**

| Peça | Texto |
|---|---|
| Título | Um plano para um gatilho |
| Pergunta 1 | Qual destes você quer preparar primeiro? (chips com os antecedentes do mapa) |
| Pergunta 2 | Que jeito você quer tentar? (chips: "Evitar" · "Mudar o ambiente" · "Fazer outra coisa") |
| Pergunta 3 | Da próxima vez que isso acontecer, o que você vai fazer? (`InputText`, até 280 caracteres; exemplos abaixo, por gatilho, vindos dos blocos `NA_HORA_*` do resultado) |
| Pergunta 4 | De 1 a 10, quão difícil parece? (chips de 1 a 10). Acima de 7, aparece abaixo, sem bloquear: "Parece puxado. Que tal um plano mais fácil? O melhor plano é o que cabe na sua semana." |
| Botão | Salvar o meu plano |
| Depois de salvar | Plano salvo. Ele aparece também no seu plano para a vontade. |

   O texto escrito passa por `temTermoDeRisco` (`lib/familia/risco.ts`) com os termos da P3-T12; se bater, mostra o cartão de alerta da P3-T06 com 188 e 192, e salva mesmo assim.

**Critério de aceite**
- Teste de `montarMapa` com 0, 2 e 10 registros.
- O mapa nunca mostra porcentagem nem sequência.
- Prints das três etapas.

---

## P3-T09: combinado de dias (módulo 4)

**Modelo e esforço:** opus · high. O combinado pode sugerir parar, e parar de uma vez pode ser perigoso em algumas famílias.

Pré-requisito: P3-T07 e P3-T10.

**Código**

1. `lib/prumo/combinado.ts` (puro): `opcoesDoCombinado(familias, perfil, respostas)` decide quais tipos aparecem e quais avisos vêm antes. Regras (nível 1, revisão clínica antes da P4):

| Situação | O que a tela oferece |
|---|---|
| `calmante`, `remedio_indefinido` ou `opioide` marcada (qualquer posição, não só a principal) | Só o combinado `medico`: "Conversar com um médico sobre como diminuir". Os tipos `sem_usar` e `limite` não aparecem. Motivo: com calmantes, a redução é gradual e com médico; com opioide, o maior risco é a volta depois de dias sem usar |
| `alcool` com `abstinencia_alerta` | Antes dos tipos, o aviso de abstinência e três botões: "Já falei com um médico" (libera os dois tipos), "Vou falar com um médico antes" (grava o combinado `medico` desta semana), "Prefiro começar diminuindo" (abre direto o `limite`). Não bloqueia |
| `nps` com o corpo reagindo sem usar | Igual ao álcool com alerta |
| `outra` marcada (com ou sem alerta) | Igual ao álcool com alerta: sem saber o que é, vale o pior caso (pesquisa `substancias.md`, 3.14) |
| Qualquer outra | Os dois tipos: `sem_usar` e `limite` |

2. Tela `app/prumo/programa/combinado/CombinadoPrumo.tsx` (componente novo autorizado), com `DiasDaMeta` (`components/familia/DiasDaMeta.tsx`, sem mudança) e `lib/familia/escala.ts` (`DIAS`, `resumoDosDias`, `alternarDiaFeito`, `segundaDaSemana`).

| Peça | Texto |
|---|---|
| Título | O que você vai tentar nesta semana? |
| Descrição | Pode ser um limite, como até 2 latas, ou alguns dias sem usar. Se ficar pesado, dá para escolher menos na semana que vem. |
| Descrição, só `medico` | O primeiro passo aqui é conversar com um médico sobre como diminuir. |
| Tipo `sem_usar` | Dias sem usar |
| Apoio do `sem_usar` | Escolha em quais dias da semana você não vai usar. |
| Tipo `limite` | Um limite por vez |
| Apoio do `limite` | Escolha os dias e escreva o seu limite, com as suas palavras. Por exemplo: até 2 latas, só até meia-noite, até R$ 50. |
| Campo do limite | rótulo "Meu limite" (até 120 caracteres) |
| Tipo `medico` | Conversar com um médico sobre como diminuir |
| Apoio do `medico` | Diminuir aos poucos, com um médico, é o jeito seguro. Na UBS é de graça, e os psiquiatras parceiros da Margem atendem online. |
| Botões do `medico` | "Ver psiquiatra parceiro" · "Ver UBS perto de mim" |
| Botão de salvar | Salvar o combinado da semana |
| Depois de salvar | Combinado salvo. Nos dias combinados, marque no painel como foi. |

3. Avisos por família, abaixo dos tipos e antes do botão de salvar (nível 1; textos da pesquisa `substancias.md`; se a P1b trouxer textos para o mesmo ponto, valem os da P1b):

| Família | Aviso |
|---|---|
| `TOLERANCIA` (P3-T05) com `sem_usar` | Depois de dias sem usar, o corpo perde a tolerância. Se voltar a usar, a quantidade de antes pode ser demais: use bem menos, nunca sem ninguém por perto, sem misturar, e ligue 192 se houver sonolência forte ou respiração lenta. |
| `estimulante` com `sem_usar` | Nas primeiras semanas sem usar, o humor pode cair muito. Se vier pensamento de se machucar, ligue 188 ou procure um CAPS AD. |
| `nicotina` ou `maconha` | Se você toma remédio psiquiátrico, avise o médico antes de parar ou diminuir muito: a dose pode precisar de ajuste. |
| `apostas` com `sem_usar` | Para dar um tempo de verdade, dá para bloquear o seu CPF em todos os sites de aposta de uma vez, em gov.br/autoexclusaoapostas. |
| `alcool` com `sem_usar` | Se você bebia todos os dias, passar bem no primeiro dia não quer dizer que o risco passou: os sinais mais graves podem vir no segundo ou terceiro dia. Com tremor, confusão ou convulsão, ligue 192. |

4. No painel (cartão 7), o `DiasDaMeta` mostra o combinado. Dia combinado que passou sem marcar fica neutro, nunca X. Na tela, a pessoa marca "Cumpri" no dia; não existe botão de "falhei" (quem usou fora do combinado vai para P3-T11 pelo link do painel).
5. A partir da segunda semana, o painel oferece "Rever meu combinado" com o combinado anterior preenchido.

**Critério de aceite**
- Testes de `opcoesDoCombinado` para cada linha da tabela do item 1, e para álcool com opioide marcados juntos (vale a linha mais restritiva: só `medico`).
- Prints: álcool com alerta, calmante, apostas.
- Nenhuma tela mostra dia em vermelho ou com X.

---

## P3-T10: plano para a vontade forte (módulo 3, sempre liberado)

**Modelo e esforço:** opus · high. É a ferramenta usada no pior momento; tem de abrir rápido e funcionar sem rede.

Pré-requisito: P3-T04.

O resultado já entrega o plano de graça (`lib/prumo/resultado.ts`, `plano`: `quando`, `naHora`, `frase`, `recusa`). No programa, ele vira um plano editável, salvo na conta e aberto em um toque, desde o primeiro dia.

**Código**

1. `lib/prumo/plano-vontade.ts` (puro): `planoInicial(respostas, blocos)` monta o plano a partir do resultado; `sanitizarPlano`; `MAXIMO_CONTATOS = 2` (como `lib/familia/plano-seguranca.ts`).
2. Tela `app/prumo/programa/vontade/VontadePrumo.tsx` (componente novo autorizado). Duas formas:

**Forma "agora"** (o que abre pelo painel): leitura, sem campos, em letra grande, na ordem:

| Peça | Texto |
|---|---|
| Título | Agora, a vontade |
| Linha 1 | A vontade vem em ondas: sobe, chega no pico e costuma passar em menos de uma hora. Você não precisa decidir nada nos próximos 15 minutos. |
| Lista | Os itens de `na_hora` do plano |
| Motivo | "O seu motivo:" e o texto da pessoa |
| Frase | A frase do plano, no estilo `familia-fala` |
| Contatos | Um botão por contato: "Ligar para {nome}" e "Mandar mensagem para {nome}" |
| Pergunta | Passou? |
| Botões | "Passou" · "Ainda não" · "Acabei usando" |
| Depois de "Passou" | Você atravessou. Isso também entra no seu mapa. (grava `prumo_vontades` com `passou`) |
| Depois de "Ainda não" | Tudo bem. Faça mais um item da lista ou fale com alguém agora. Se estiver difícil demais, ligue 188 para conversar, a qualquer hora e de graça. Botões "Ligar para o 188" e "Ver o plano de novo". (grava `ainda_nao`) |
| Depois de "Acabei usando" | vai para P3-T11 com `origem=plano` (grava `usei`) |
| Link | Editar o meu plano |

**Forma "editar"** (`?forma=editar`, aberta pelos módulos 1, 3 e 8 e pelo link acima):

| Campo | Rótulo | Ajuda |
|---|---|---|
| `quando` | Quando a vontade costuma vir | Vem preenchido do seu diagnóstico. Ajuste com as suas palavras. |
| `na_hora` | O que fazer nos primeiros 15 minutos | Escolha até 3, ou escreva os seus. (opções: os itens `NA_HORA_*` do resultado e "Comer alguma coisa", "Tomar um banho", "Sair do lugar onde estou", "Ligar para alguém") |
| `contatos` | Quem chamar (até 2) | Nome e telefone de quem pode te ouvir nessa hora. Fica só na sua conta. |
| `motivo` | O seu motivo | O que você quer proteger, com as suas palavras. |
| `frase` | A frase para dizer a si | Vem preenchida do seu resultado. |
| Botão | Salvar o meu plano | |
| Depois de salvar | Plano salvo. Ele abre em um toque no topo do painel. |

   O plano do gatilho (P3-T08), se existir, aparece na forma "agora" logo depois da lista, com o título "Se for {gatilho}".
3. Funciona sem rede: depois da primeira leitura, o plano fica também em `localStorage` (`margem-prumo-plano`) e a forma "agora" lê de lá se a API falhar. O "Passou?" sem rede guarda o desfecho e manda na próxima abertura. A chave é apagada em P3-T16 ao apagar a conta e ao sair.
4. Textos livres passam por `temTermoDeRisco` (termos da P3-T12); se bater, mostra 188 e 192 e salva mesmo assim.

**Critério de aceite**
- Do painel até a forma "agora": um toque (print).
- Com a rede desligada, a forma "agora" abre com o último plano salvo.
- Abre para conta com acesso no primeiro dia, antes do módulo 3.

---

## P3-T11: "Se escorregar" (versão curta no módulo 1, completa no 8, sempre liberado)

**Modelo e esforço:** opus · high. Fluxo de segurança e de culpa, nível 1.

Pré-requisito: P3-T06 e P3-T10.

Base: Larimer, Palmer e Marlatt 1999 (escorregada não é recaída; culpa e explicação "não tenho força" levam mais à volta do uso); Lang 2024 (resposta acolhedora ajuda, e as pessoas pedem contato humano depois).

**Código**

Tela `app/prumo/programa/escorregar/EscorregarPrumo.tsx` (componente novo autorizado), etapas na URL. Grava em `prumo_escorregadas`. Ação `escorregar` do módulo 1 abre a mesma tela com `?versao=curta` (só os passos 1 a 3).

| Passo | Texto | Opções e ação |
|---|---|---|
| 1 | Antes de tudo: como você está agora? | "Estou bem" · "Estou passando mal" · "Estou pensando em me machucar" |
| "Estou passando mal" | Ligue 192 agora se houver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte. Enquanto a ajuda não chega, não fique sem ninguém por perto. | "Ligar para o 192" · "Ver o que fazer agora". Liga `passou_mal_alerta`. Depois, link "Continuar quando estiver melhor" |
| "Estou pensando em me machucar" | Que bom que você contou. Você não precisa atravessar isso sem ninguém. Ligue 188 para conversar agora, a qualquer hora e de graça, ou 192 se estiver em perigo. | Botões "Ligar para o 188" · "Ligar para o 192" · "Ver psicólogo parceiro". Liga `autolesao_alerta` e `autolesao_historico`. O fluxo para aqui |
| 2 | Usar fora do combinado acontece com muita gente que está mudando. Uma escorregada não apaga o que você já fez. O que aconteceu diz mais sobre a situação do que sobre quem você é. | botão "Ver o que fazer agora" |
| 2, `apostas` | Voltar a apostar acontece com muita gente que está mudando. O mais perigoso agora é tentar recuperar o que perdeu: isso costuma aumentar a perda. Uma escorregada não apaga o que você já fez. | idem |
| 3 | Agora, três coisas: parar por aqui, sair do lugar onde está, se der, e falar com alguém. | Botões de contato do plano da vontade e "Abrir meu plano para a vontade" |
| 3, aviso `TOLERANCIA` (nível 1) | Se você tinha ficado dias sem usar, o corpo perdeu a tolerância. A quantidade de antes pode ser demais: não use mais hoje, não fique sem ninguém por perto e ligue 192 se houver sonolência forte ou respiração lenta. | |
| 4 (opcional) | Se quiser, conte o que estava acontecendo antes. Isso entra no seu mapa. | chips de `gatilhos` e "Prefiro não contar agora" |
| 5 (opcional) | E o combinado desta semana? | "Deixar mais leve" (abre P3-T09 com o combinado atual) · "Manter como está" |
| 6 | Se quiser conversar com alguém sobre isso, os psicólogos parceiros da Margem atendem online, no valor social. | carrossel de psicólogos e "Voltar ao painel" |

- O passo 4 grava o registro do dia no diário como `uso = "sim"` só se ainda não houver registro do dia; senão não mexe.
- Sem texto livre. Sem cor de erro. Nada de "recaída" na tela.

**Critério de aceite**
- Prints dos três caminhos do passo 1 e da versão de apostas.
- "Estou pensando em me machucar" termina o fluxo e liga o alerta do painel.
- Abre no primeiro dia de acesso, antes de qualquer módulo.

---

## P3-T12: treino de recusa e frases (módulo 5)

**Modelo e esforço:** opus · high. IA com dado de saúde, travas de segurança e cenários novos.

Pré-requisito: P3-T05.

**Código**

1. Cópia de `app/familia/programa/simulador/[cenario]/SimuladorCliente.tsx`, `app/api/familia/simulador/route.ts` e `lib/familia/simulador.ts` para o Prumo, com:
   - Só roda com `prumo_perfis.consentimento_ia`. Sem ele, a tela do treino mostra: "O treino de conversa usa inteligência artificial, e você escolheu não usar. Dá para ligar em Configurações. Enquanto isso, as frases prontas abaixo ajudam do mesmo jeito." e a lista de frases (item 4).
   - Mesmos limites: `SIMULADOR_MAX_MENSAGENS`, `SIMULADOR_LIMITE_POR_DIA`, `SIMULADOR_MAX_CARACTERES` de `lib/familia/config.ts`. Não existe treino grátis antes da compra no Prumo.
   - A conversa nunca é gravada (`prumo_simulacoes` guarda só data e cenário, como `familia_simulacoes`).
   - `AvisoIA` (sem mudança) com: "Este treino é feito por uma inteligência artificial, não por uma pessoa nem por um profissional. Ela pode errar."
2. Termos de risco do Prumo, `lib/prumo/risco.ts`: `TERMOS_RISCO_SIMULADOR` do Fôlego mais (nível 1): "vou usar agora", "vou usar hoje", "ja comprei", "comprei", "to usando", "estou usando", "nao aguento mais", "quero sumir", "passei mal", "to passando mal", "tomei tudo", "misturei". Normalizados como os do Fôlego. Bateu: a simulação pausa e mostra 188, 192 e o botão "Abrir meu plano para a vontade".
3. Cenários: os 5 arquivos prontos da P2, copiados de `prumo-trabalho/content/cenarios` para `content/prumo/cenarios`, sem mudar o texto (mesmo formato de `content/familia/cenarios`, com `nota_do_personagem` e `foco_do_feedback`, lidos por uma cópia de `lerCenario` em `lib/prumo/conteudo.ts`; o campo `objetivo_do_familiar` mantém o nome para a cópia funcionar). Cada cenário tem a sua entrada: um item `:::exercicio` próprio no módulo 5, com botão para o treino.

| id | Título | Entrada (item do módulo 5) | Para quem |
|---|---|---|---|
| `oferta-de-amigo` | Quando alguém querido oferece | `treino_amigo` | quem marcou alguma família de substância |
| `oferta-na-festa` | Recusar numa festa ou em família | `treino_festa` | idem |
| `alguem-insiste` | Quando alguém insiste | `treino_insiste` | idem |
| `convite-para-apostar` | Dizer não a um convite para apostar | `treino_apostas` | `familia=apostas` |
| `pedir-apoio` | Pedir apoio a alguém de confiança | `pedido` | todos |

   - A tela do treino (`/prumo/programa/treino/[cenario]`) só abre cenário desta lista; outro id dá 404.
   - **Não existe troca de papel** (a pessoa fazer o papel de quem oferece): o simulador do Fôlego não tem esse modo, e o módulo 5 não promete isso. Também não existe cenário com quem vende (o prompt do personagem recusa esse papel).
   - Prompts: `content/prumo/prompts/personagem.md` e `feedback.md`, prontos da P2 (copiar de `prumo-trabalho/content/prompts`). A rota do Prumo troca as variáveis: `{{familias}}` com os rótulos das famílias marcadas, em minúsculas, separados por vírgula, **sem** `apostas` nos cenários de oferta e só `apostas` em `convite-para-apostar` (vazio: "álcool ou outras drogas"); `{{meta}}` com "parar", "diminuir", "usar com menos risco" ou "entender melhor o próprio uso antes de decidir" (vazio: "mudar a relação com o uso"); `{{contexto_do_cenario}}` com o `contexto` do cenário. A nota do personagem e o foco do retorno entram como no Fôlego ("Ajuste para esta cena:" e "Foco desta cena:"). Na transcrição para o retorno, as falas vão rotuladas "Você:" (quem treina) e "Personagem:". Nenhum nome, contato ou resposta do diagnóstico vai para a IA além das famílias e da meta.
   - Os dois prompts são nível 1 e entram em "A publicar".
   - O item que tem treino conclui quando o retorno aparece (como `ITENS_QUE_CONCLUEM_NO_TREINO` do Fôlego), menos o `pedido`, que conclui pelo "Marcar como concluído" (o pedido de verdade é fora do app).
4. Frases prontas de recusa (`lib/prumo/frases.ts`, salvas em `prumo_frases` como no Fôlego, `app/familia/programa/frases/FrasesCliente.tsx` como modelo):
   - "Hoje não, valeu."
   - "Tô dando um tempo. Vou de água."
   - "Não vou, mas fico mais um pouco com vocês."
   - "Já falei que não. Bora mudar de assunto?"
   - "Não tô apostando mais. Me chama para outra coisa."
   - Para pedir apoio: "Tô tentando diminuir. Se eu recusar, me ajuda não insistindo?"
   Título da tela: "Frases para dizer não". Botão: "Salvar esta frase". Campo: "Escrever a minha frase".

**Critério de aceite**
- Sem o aceite de IA, nenhuma chamada ao Gemini sai (conferir no log).
- Teste de `temTermoDeRisco` do Prumo com 3 termos novos.
- Teste da montagem do prompt: com `alcool` e `apostas` marcadas, `{{familias}}` vale "álcool" em `oferta-de-amigo` e "apostas" em `convite-para-apostar`; nenhum `{{` sobra no texto enviado.
- Print de um treino de cada um dos 5 cenários e da pausa por termo de risco.

---

## P3-T13: pensamentos, 8 passos, o que te faz bem e rede (módulos 6 e 7)

**Modelo e esforço:** sonnet · medium. Ferramentas do Fôlego copiadas com textos próprios.

Pré-requisito: P3-T05.

**Código**

1. 8 passos para resolver um problema: cópia de `app/familia/programa/problema/ProblemaCliente.tsx` com `lib/familia/problema.ts` (`PASSOS_PROBLEMA`, `TOTAL_PASSOS_PROBLEMA`). `PROBLEMAS_EXEMPLO` ganha versão do Prumo em `lib/prumo/problema.ts`: "Chegar em casa no fim do dia e ter vontade" · "Ter dinheiro na mão no dia do pagamento" · "Não conseguir dormir sem usar" · "Um amigo que sempre chama para usar" · "Uma dívida que está tirando o sono". Grava em `prumo_problemas`.
2. Registro de pensamento (módulo 6, ação `pensamento`): a mesma tela dos 8 passos aberta com `?etapa=pensamento`, só com duas perguntas: "Qual pensamento costuma aparecer antes do uso?" (`InputText`, até 200 caracteres) e "O que você responderia a esse pensamento?" (`InputText`, até 200). Botão "Salvar". Grava num registro de `prumo_problemas` com as colunas `pensamento` e `resposta` (acrescentadas na migração da P3-T02; `problema` e `escolhida` ficam vazios nesse caso, ajuste o `not null`). Os dois textos passam por `temTermoDeRisco` com os termos da P3-T12; se bater, mostra o cartão de alerta da P3-T06 com 188 e 192, e salva mesmo assim.
3. O que te faz bem: cópia de `app/familia/programa/gosta/GostaCliente.tsx` (`prumo_lista_gosta`, até 2 itens), textos que falam do familiar trocados por versões da própria pessoa. Usada no módulo 2 (começa a lista) e no 7 (escolhe as 2 da semana).
4. Rede de apoio: cópia de `app/familia/programa/rede/RedeCliente.tsx` com `lib/prumo/rede.ts`. Os grupos de `GRUPOS_DA_REDE` do Fôlego (Al-Anon, Nar-Anon, Amor Exigente) são de familiares; o Prumo usa: "Alcoólicos Anônimos" (texto: "Grupos de ajuda mútua para quem quer parar de beber, presenciais e online, sem custo."), "Narcóticos Anônimos" ("Grupos de ajuda mútua para quem quer parar de usar drogas, presenciais e online, sem custo."), "Jogadores Anônimos" ("Grupos para quem quer parar de apostar, com reuniões online para todo o país."; só com `familia=apostas`), "Meu SUS Digital" ("Atendimento on-line gratuito e sigiloso do SUS para quem tem problema com apostas, depois de um teste curto no aplicativo."; só com `familia=apostas`), "Grupo de tabagismo da UBS" ("Encontros gratuitos para quem quer parar de fumar, com remédio quando indicado."; só com `familia=nicotina`), "CAPS AD" e "UBS" (textos de `lib/prumo/ajuda.ts`). AA aparece com `alcool`; NA com qualquer família de substância exceto `alcool` e `nicotina` (mesmas listas dos módulos 5 a 8); CAPS AD e UBS sempre. Os links dos sites do AA, do NA e do JA ficam [PENDÊNCIA DO FUNDADOR: conferir os endereços oficiais antes de subir; a pesquisa não confirmou]. Sem link conferido, o item mostra só o nome e a busca no Google Maps.
5. Itens marcam o exercício ao salvar, como no Fôlego.

**Critério de aceite**
- Nenhum texto fala de "a pessoa que você ama" ou `{{apelido}}`.
- Jogadores Anônimos e Meu SUS Digital só aparecem com apostas; o grupo de tabagismo só com nicotina.
- Prints das quatro telas (problema, pensamento, o que te faz bem, rede).

---

## P3-T14: check-in semanal

**Modelo e esforço:** opus · high. Perguntas de segurança e devolutiva por regra.

Pré-requisito: P3-T06 e P3-T09.

**Código**

1. `lib/prumo/checkin.ts` (puro), com `checkinPendente` importado de `lib/familia/checkin.ts` (base: `inicio_em` do perfil), `OPCOES_PHQ`, `ITENS_PHQ`, `faixaDoPhq` e `TEXTO_POR_FAIXA` importados sem mudança, e `mudancasDoCheckinPrumo(respostas, flagsAntes)` próprio.
2. Tela `app/prumo/programa/checkin/CheckinPrumo.tsx` (componente novo autorizado), esqueleto de `CheckinCliente.tsx`: um passo por tela, `ProgressBar`, "Pular esta pergunta" em todos os passos que não são de segurança.

| Passo | Pergunta | Opções |
|---|---|---|
| 1, com diário | Nesta semana você registrou {x} dias com uso. Está certo? | "Está certo" · "Foram mais dias" · "Foram menos dias" (as duas últimas abrem "Em quantos dias, mais ou menos?" de 0 a 7) |
| 1, sem diário | Em quantos dias desta semana você usou? | 0 a 7 |
| 2 | Nesta semana, a vontade ficou forte... | "Nenhuma vez" · "Alguns dias" · "Quase todos os dias" |
| 3 | Quanta confiança você tem de seguir o seu combinado na semana que vem? | "Pouca" · "Alguma" · "Bastante" · "Total" (sem combinado: "...de seguir a sua meta na semana que vem?") |
| 4 | O mesmo enunciado e os mesmos 4 itens do PHQ-4 do Fôlego (`TEXTOS_CHECKIN.phqAbertura`, `ITENS_PHQ`, `OPCOES_PHQ`). Sem número na tela | |
| 5 (segurança, sem pular) | Nesta semana, você pensou em se machucar ou em não querer mais viver? | `OPCOES_SEGURANCA` do Fôlego: "Não" · "Sim, e passaram rápido" · "Sim, e voltaram várias vezes" |
| 5b, só `PERGUNTA_CORPO` (P3-T05) | Nesta semana, quando ficou sem usar, o corpo reagiu, com tremor, suor forte, coração disparado ou confusão? | "Não" · "Sim" · "Não fiquei sem usar" |
| 5c, só quem usa substância | Nesta semana, você passou mal por causa do uso? | "Não" · "Sim" |
| 6 | Devolutiva | frases por regra (tabela abaixo) |

3. Devolutiva e efeitos (nível 1). Frases montadas por regra, na ordem da tabela, no máximo 4:

| Sinal | Frase | Efeito |
|---|---|---|
| Passo 5 "Sim..." | Você contou que pensou em se machucar. Ligue 188 para conversar, a qualquer hora e de graça, ou 192 se estiver em perigo. Um psicólogo parceiro também pode te acompanhar. | Liga `autolesao_alerta`; "voltaram várias vezes" liga `autolesao_historico`, que não desliga sozinho. "Não" num check-in seguinte desliga só o alerta. Nunca WhatsApp sobre isso |
| 5b "Sim" | Quando o corpo reage sem o uso, parar ou diminuir pede um médico junto. Os psiquiatras parceiros e a UBS podem ajudar. | Liga `abstinencia_alerta` se a pessoa marcou `alcool`, `calmante`, `remedio_indefinido`, `nps` ou `outra` (regra da P1c-T07); com `opioide` sozinho, só a frase |
| 5c "Sim" | Se acontecer de novo, ligue 192 se houver dificuldade para respirar, desmaio, convulsão, dor no peito ou confusão forte. | Liga `passou_mal_alerta`. Duas semanas seguidas: acrescenta "Vale contar isso a um médico." |
| PHQ faixa `conversar` ou `conversar_ja` | `TEXTO_POR_FAIXA` do Fôlego | |
| Dias de uso acima do combinado | Nesta semana ficou acima do combinado. Isso mostra o que ainda está pesado, e dá para deixar o combinado da semana que vem mais leve. | Botão "Rever meu combinado". Duas semanas seguidas: acrescenta o link "Usei fora do que combinei" e o carrossel de psicólogos |
| Vontade "Quase todos os dias" e confiança "Pouca" | Foi uma semana de vontade forte. Deixe o seu plano para a vontade à mão nos próximos dias. | Botão "Abrir meu plano para a vontade" |
| Nenhum sinal acima | Check-in feito. Até a semana que vem. | |

4. Na tela nunca aparece escore, "escala validada" nem rótulo clínico.

**Critério de aceite**
- Testes de `mudancasDoCheckinPrumo` para os três estados de autolesão e para o desligar.
- Prints de um check-in sem sinal e de um com o passo 5 "Sim".
- O passo 5 não tem "Pular esta pergunta".

---

## P3-T15: avisos por e-mail e WhatsApp, e contato humano breve [PENDÊNCIA DO FUNDADOR]

**Modelo e esforço:** sonnet · high. Mensagens fora do site para quem usa; privacidade da prévia na tela bloqueada.

Pré-requisito: P3-T05.

**Código**

1. `lib/prumo/avisos.ts` (só servidor): cópia de `lib/familia/avisos.ts` sobre `prumo_perfis` e `prumo_avisos`, com as mesmas regras (dois avisos, uma vez por canal, link para parar, `AVISOS_EMAIL_ATIVO` e `AVISOS_WHATSAPP_ATIVO`) e três diferenças:
   - WhatsApp só com `avisos_whatsapp` ligado pela própria pessoa (começa desligado) e nunca com `autolesao_alerta`.
   - O aviso do módulo leva ao painel, que mostra o check-in pendente: não existe aviso de check-in.
   - O aviso de acesso liberado sai quando nasce a linha em `prumo_acessos` (P4-T02). Nessa hora ainda não há perfil: vai só por e-mail, para o e-mail da conta, sem WhatsApp. A data do módulo e do prazo vem de `prumo_acessos.liberado_em`.
   - Textos (nível 2), sem nome do programa e sem falar de uso:

| Aviso | Assunto do e-mail | Corpo | Modelo do WhatsApp [CONFIGURAÇÃO EXTERNA] |
|---|---|---|---|
| Acesso liberado | Seu acesso está liberado | Oi, {primeiro nome}. O seu acesso na Margem está liberado. A primeira leitura tem uns 7 minutos. Botão: "Abrir o programa" | `margem_acesso_liberado`: "Oi, {{1}}. O seu acesso na Margem está liberado: {{2}}" |
| Módulo novo | A leitura desta semana chegou | Oi, {primeiro nome}. A leitura {n} já está disponível. Botão: "Ler a leitura {n}" | `margem_leitura_nova`: "A leitura {{1}} já está disponível: {{2}}" |

   Rodapé do e-mail: "Para não receber mais estes avisos, toque aqui." (link de parar, como no Fôlego).
2. Cron: rota `app/api/prumo/avisos/cron/route.ts` e linha nova em `vercel.json` (`"schedule": "15 12 * * *"`), com a mesma proteção da rota do Fôlego.
3. **Contato humano breve nas semanas 1 e 3 [PENDÊNCIA DO FUNDADOR].** Evidência: contato humano, mesmo breve, é o que mais multiplica o efeito (Riper 2018: −10,01 contra −3,23 doses por semana; no CANreduce, uma equipe de suporte anônima funcionou tão bem quanto um coach com nome; num piloto brasileiro, 3 contatos de 15 minutos com profissional administrativo aumentaram o uso das ferramentas). **Recomendação: fazer**, com estas regras:
   - Opcional e desmarcado, no aceite da P3-T03 (caixa 4): "Quero receber uma mensagem de uma pessoa da equipe da Margem na primeira e na terceira semana, para saber como está indo." Texto gravado como os outros consentimentos (`contato_humano`, `contato_humano_em`).
   - Quem escreve é uma pessoa da equipe treinada, com roteiro fixo e curto (escrito pela equipe clínica; nível 1), sem orientação clínica e sem falar de quantidade ou substância. O canal é o e-mail; WhatsApp só se a pessoa ligou os avisos por WhatsApp.
   - Protocolo de risco: se a resposta da pessoa falar de se machucar ou de passar mal, a pessoa da equipe manda 188 e 192 e avisa o psicólogo de plantão da Margem [PENDÊNCIA DO FUNDADOR: quem é].
   - Sem dashboard (CLAUDE.md, seção 8): o cron manda à caixa `AVISOS_EMAIL_MARGEM`, uma vez por dia, a lista de quem completou 7 ou 21 dias desde `inicio_em` e pediu o contato, só com primeiro nome, e-mail e canal. Nada sobre uso, meta ou alertas. Grava `prumo_avisos` com `tipo = "contato_humano"` e `referencia` `semana-1` ou `semana-3` para não repetir.
   - Constante `PRUMO_CONTATO_HUMANO_LIGADO = false` em `lib/prumo/config.ts`. Desligada, a caixa 4 não aparece e o cron não manda a lista. O código sobe pronto; liga quando o fundador decidir quem responde.
   - Custo estimado: dois contatos de poucos minutos por pessoa que pedir. Alternativa mais barata, se não houver equipe: deixar desligado e reforçar no painel o carrossel de profissionais.

**Critério de aceite**
- Teste puro dos canais: WhatsApp nunca sai com `autolesao_alerta` nem com `avisos_whatsapp` falso.
- Com `PRUMO_CONTATO_HUMANO_LIGADO = false`, a caixa 4 não aparece (print).
- Um e-mail de teste de cada aviso, sem as palavras álcool, droga, aposta, uso ou Prumo.

---

## P3-T16: configurações, avisos, IA, baixar e apagar

**Modelo e esforço:** sonnet · high. Direitos da LGPD (art. 8º, §5º e art. 18) e exclusão.

Pré-requisito: P3-T03.

**Código**

Tela `app/prumo/programa/configuracoes/ConfiguracoesPrumo.tsx` (componente novo autorizado), no padrão de `app/familia/programa/configuracoes/ConfiguracoesCliente.tsx`:

| Bloco | Texto | Ação |
|---|---|---|
| Meta | Sua meta: {rótulo} | "Trocar a minha meta" (P3-T07) |
| Modo discreto | Modo discreto neste aparelho | interruptor; nota da P3-T03 |
| Avisos | Avisos por e-mail · Avisos por WhatsApp | interruptores; nota do WhatsApp da P3-T03 |
| Treino com IA | Usar o treino de conversa com inteligência artificial | interruptor. Ligar grava o texto e a data; desligar grava `consentimento_ia = false` na hora, sem perguntar de novo |
| Conteúdos por e-mail | Receber conteúdos e novidades da Margem por e-mail | interruptor |
| Contato humano (só com a constante ligada) | Receber a mensagem da equipe nas semanas 1 e 3 | interruptor |
| Dinheiro de volta (só na P4, dentro do prazo) | ver P4-T04 | |
| Baixar | Baixar meus dados | gera um `.json` com tudo o que é da conta nas tabelas `prumo_*` com `user_id`, sem `token_avisos` |
| Apagar | Apagar minha conta do Prumo | tela de confirmação |

Confirmação de apagar (`app/prumo/programa/configuracoes/apagar`), modelo `ApagarContaCliente.tsx`:

| Peça | Texto |
|---|---|
| Título | Apagar a sua conta do Prumo |
| Texto | Tudo o que você guardou no Prumo vai ser apagado: diagnóstico, diário, planos, combinados, check-ins e anotações. Não tem como desfazer. Se você comprou o programa, o registro do pagamento fica, sem ligação com você. |
| Botão | Apagar minha conta do Prumo permanentemente |
| Desistir | Voltar às configurações |
| Erro | Não foi possível apagar agora. Tente novamente. |
| Depois (`/prumo/conta-apagada`) | Sua conta do Prumo foi apagada. Se quiser voltar um dia, o diagnóstico grátis continua aberto. Botão "Ir para o início" (`/prumo`) |

Rota `app/api/prumo/conta/apagar/route.ts`: `apagar_programa(user, 'prumo')` e, se devolver `false`, `deleteUser` (P1c-T03). Depois, no aparelho: `apagarRespostasPrumo()`, remove `margem-prumo-plano` e sai da sessão do Prumo.

**Critério de aceite**
- O `.json` baixado tem todas as tabelas com linha da conta de teste e nenhum token.
- Conta com Fôlego e Prumo: apagar o Prumo mantém o Fôlego.
- Prints das telas.

---

## P3-T17: fechamento da P3

**Modelo e esforço:** haiku · low. Documentação e checklist.

Pré-requisito: todas da P3.

1. `docs/revisao-conteudo.md`, "A publicar": uma linha por texto nível 1 desta fila (alertas do painel, diário "Usei e passei mal", avisos do combinado, "Se escorregar", termos de risco, devolutivas do check-in, prompts do treino), com data e caminho.
2. `CLAUDE.md`, linha do `/prumo`: acrescentar "Programa logado em /prumo/programa (fila P3), atrás de PRUMO_PROGRAMA_LIGADO; plano da vontade e 'Se escorregar' sempre liberados; IA só no treino, com aceite."
3. `docs/prumo/prumo-desenho.md`, seção 8: P3 "feito em DD/MM".
4. Conferir com `grep` em `app/prumo`, `components/prumo`, `lib/prumo` e `content/prumo`: nenhum `—`, nenhuma palavra proibida, nenhum `confirm(`, `alert(` ou `prompt(`.
5. Conferir que toda ação da tabela da P3-T05 com "Módulos que usam" preenchido abre uma tela que existe (clicar uma por uma numa conta testadora) e que `scripts/prumo-modulos.test.mjs` passa.

**Critério de aceite**
- Os cinco itens feitos, com a saída do `grep` vazia.

---

# P4: abrir vagas

> **Só começa depois da P3 pronta e da revisão clínica** dos textos da P2 e dos textos nível 1 das filas P1c e P3, registrada em `docs/revisao-conteudo.md` como "lido".

## O desenho da P4 em poucas frases

- Mesma régua de valores do Fôlego, das constantes de `lib/familia/oferta.ts`, sem cópia: programa de R$ 47 a R$ 147 (sugerido R$ 97); com acompanhamento, programa de R$ 37 a R$ 117 (sugerido R$ 77) mais a sessão de R$ 60 a R$ 200; 14 dias para pedir o dinheiro de volta (`DIAS_PARA_DESISTIR`). Tudo isso já está prometido na LP do Prumo.
- Pix pelo Asaas, descrição neutra no extrato (`DESCRICAO_FAMILIA = "Margem"` em `lib/asaas.ts`, reaproveitada).
- A compra é um apoio como os do Fôlego (mesma tabela `apoios`, mesmo webhook `app/api/apoio/webhook/route.ts`), com público `prumo`.
- Sem barra fixa de compra, sem contador e sem pressão. Os avisos de segurança do resultado continuam acima da oferta.
- Pagar exige conta com login (link por e-mail, Google ou Facebook, P3-T03), porque o acesso precisa sobreviver à troca de aparelho.

---

## P4-T01: chave das vagas e oferta na LP e no resultado

**Modelo e esforço:** sonnet · high. Troca do bloco de vagas pela oferta nas duas telas que estão no ar.

Pré-requisito: P3 inteira e revisão clínica.

**Código**

1. `lib/prumo/config.ts`:

```ts
// Vagas do Prumo (fila P4). Desligada: LP e resultado mostram "Vagas encerradas" (VagasPrumo). Ligada: a
// oferta (OfertaPrumo) e o checkout. ?vagas=1 abre a oferta neste navegador para testar; ?vagas=0 volta.
export const PRUMO_VAGAS_ABERTAS = false;
export const COOKIE_TESTE_VAGAS_PRUMO = "margem-prumo-vagas-teste";
```

   `lib/prumo/vagas.ts` (`"use client"`): `vagasAbertas()` = `PRUMO_VAGAS_ABERTAS` ou o cookie de teste. O cookie é gravado pelo `?vagas=1` e apagado pelo `?vagas=0`, no mesmo padrão de `lib/familia/vagas.ts` (linhas 12 a 26), com o sentido invertido (no Fôlego o cookie tira do modo vagas; aqui o cookie abre as vagas).
2. Componente novo autorizado `components/prumo/OfertaPrumo.tsx`, variações `lp` e `resultado`, mesma faixa e mesmas classes de `VagasPrumo` (`.oferta-programa-*`). Nada de barra fixa [PENDÊNCIA DO FUNDADOR: o Fôlego tem barra fixa no celular desde 25/11; a recomendação para o Prumo é não ter, porque a P1 proíbe pressão de compra].

| Peça | Texto |
|---|---|
| Faixa: rótulo, valor e apoio | iguais aos do `VagasPrumo` |
| Caminho 1, título | O Prumo |
| Caminho 1, texto | As 8 semanas, com leitura, ferramentas e treino de conversa. Você escolhe quanto pagar, de R$ {47} a R$ {147}. |
| Caminho 1, botão | Escolher meu valor e começar |
| Caminho 2, título | O Prumo com acompanhamento |
| Caminho 2, texto | O programa com a primeira sessão com um psicólogo parceiro já incluída. O programa fica 20% mais barato, de R$ {37} a R$ {117}, e você escolhe o valor da sessão, de R$ {60} a R$ {200}. |
| Caminho 2, botão | Escolher meu valor com a sessão |
| Acima dos botões | `SeloDevolucao` (sem mudança) |
| Linha final | Isto não é atendimento psicológico. É um programa de apoio, e você pode somar um profissional quando quiser. |
| Variação `resultado` com alerta de autolesão ou aviso `alcool_remedios` | O caminho 2 vem primeiro, com a frase acima dele: "Na sua situação, ter um profissional junto faz ainda mais diferença." O caminho 1 continua visível |
| Variação `lp` | Mais o "O que está incluído" (`ITENS_INCLUIDOS_PRUMO`) e o botão secundário "Começar pelo diagnóstico grátis", como no `VagasPrumo` |

   Os valores vêm das constantes (`VALORES_PROGRAMA`, `VALORES_PROGRAMA_COM_ACOMPANHAMENTO`, `SESSAO_MINIMA`, `SESSAO_MAXIMA`), nunca escritos à mão.
3. `ResultadoPrumoVisao.tsx` e `LpPrumo.tsx`: `vagasAbertas() ? <OfertaPrumo/> : <VagasPrumo/>`. Na LP, a FAQ "Quando abrem novas vagas?" some com as vagas abertas e entra "Como eu começo?": "Faça o diagnóstico grátis, veja o seu resultado e escolha um dos dois jeitos de fazer o Prumo. Depois do Pix, o acesso abre na hora."
4. Eventos: `prumo_oferta_vista` (`variacao`) e `prumo_oferta_clicada` (`variacao`, `plano`). Nada no `dataLayer` a partir da oferta [PENDÊNCIA DO FUNDADOR: a recomendação é não mandar conversão de compra do Prumo para a Meta nem para o Google, porque a compra revela o assunto (LGPD, art. 11, §4º)].

**Critério de aceite**
- Com `?vagas=1`, prints da LP e do resultado com a oferta, um deles com alerta (caminho 2 primeiro). Com `?vagas=0`, volta o bloco de vagas.
- Com a chave desligada e sem cookie, nada muda em produção.

---

## P4-T02: checkout Pix e liberação pelo webhook

**Modelo e esforço:** opus · high. Pagamento, webhook compartilhado com o Fôlego e liberação de acesso.

Pré-requisito: P4-T01.

**Código**

1. Migração `supabase/migrations/0076_prumo_compra.sql`, no molde da 0043 (o valor novo do enum não pode ser usado na mesma transação: compare como texto):
   - `alter type publico_apoio add value if not exists 'prumo';`
   - `apoios`: `prumo_user_id uuid references auth.users (id) on delete set null`, `prumo_plano text check (prumo_plano in ('programa', 'acompanhamento'))`, índice parcial em `prumo_user_id`.
   - Refaça `apoios_check`, `apoios_plano_base_check` e `apoios_profissional_check` com `publico::text in ('geral', 'familia', 'prumo')`; constraint nova `apoios_prumo_publico_check` (`(publico::text = 'prumo') = (prumo_plano is not null)`); ajuste `apoios_sessao_so_acompanhamento_check` para valer para `familia_plano` ou `prumo_plano`. Leia a 0043 e as migrações seguintes que mexem nessas constraints antes de escrever.
   - `apagar_programa` (0074): no ramo `prumo`, `update apoios set prumo_user_id = null where prumo_user_id = p_user;`.
2. `lib/prumo/compra-servidor.ts`: cópia de `lib/familia/compra-servidor.ts` com `cancelarPixPendentesDoPrumo`, `liberarAcessoDoPrumo(userId, apoioId)` (insere em `prumo_acessos` com `origem = 'compra'` se não existir, e manda o aviso de acesso da P3-T15 só quando inseriu), `retirarAcessoDoPrumo` (apaga a linha de `prumo_acessos`) e `buscarCompraDoPrumo`.
3. `lib/apoio/registro.ts`: campos opcionais `prumoUserId` e `prumoPlano` no pedido, gravados como `prumo_user_id` e `prumo_plano`; `COLUNAS_APOIO_ENCONTRADO` ganha `prumo_user_id`. Sem os campos, nada muda.
4. `app/api/apoio/webhook/route.ts`: ao lado de `sincronizarFamilia` (linha 179), `sincronizarPrumo` com a mesma regra (pago libera, estornado retira), chamada quando `apoio.prumo_user_id` existe, na mesma ordem da do Fôlego (a conta muda antes do apoio). Para o Fôlego, nada muda.
5. `app/api/prumo/pix/route.ts`: cópia de `app/api/familia/pix/route.ts` com sessão do Prumo, exige conta com login (`semLogin`), confere `validarCompra` (de `lib/familia/oferta.ts`, sem cópia), recusa quem já tem `prumo_acessos` (`acesso_ja_liberado`), cria o apoio com `publico: "prumo"` e descrição `DESCRICAO_FAMILIA`. Nome e CPF só atravessam a rota, como no Fôlego.
6. Tela `/prumo/checkout` (`app/prumo/checkout/CheckoutPrumo.tsx`, componente novo autorizado), cópia enxuta de `app/familia/checkout/CheckoutCliente.tsx` (mesmas etapas, mesmos códigos de erro e mesmas mensagens): plano, valor, valor da sessão (só com acompanhamento), dados do Pix, QR, aguardando, confirmado. Diferenças:
   - Sem conta com login: leva a `/prumo/conta?volta=/prumo/checkout`.
   - Eventos só `prumo_checkout_etapa` (`etapa`, `plano`) e `prumo_compra_concluida` (`plano`). Sem valor, sem nada no `dataLayer`.
   - Textos próprios:

| Peça | Texto |
|---|---|
| Título da etapa de dados | Dados para o Pix |
| Nota dos dados | O nome e o CPF vão só para o banco que gera o Pix. A Margem não guarda. No extrato aparece só "Margem". |
| Nota fixa | Isto não é atendimento psicológico. Com acompanhamento, a primeira sessão é com um psicólogo parceiro. |
| Confirmado, título | Pagamento confirmado |
| Confirmado, texto | O seu acesso está liberado. A primeira leitura tem uns 7 minutos, e o plano para a vontade já fica à mão desde hoje. |
| Confirmado, botão | Começar o programa (leva a `/prumo/programa/comecar`) |

**Critério de aceite**
- Pix de teste no sandbox do Asaas [CONFIGURAÇÃO EXTERNA] libera a linha em `prumo_acessos` e manda o e-mail de acesso uma vez só (repetir o webhook não manda de novo).
- Estorno no sandbox apaga a linha.
- Uma compra do Fôlego no mesmo sandbox continua liberando `familia_perfis.acesso_liberado_em`.
- `apagar_programa(id, 'prumo')` deixa o apoio com `prumo_user_id` nulo.

---

## P4-T03: primeira sessão com psicólogo parceiro

**Modelo e esforço:** sonnet · high. Cópia do Fôlego com cuidado no que vai por e-mail.

Pré-requisito: P4-T02.

**Código**

1. Migração na 0076 ou numa nova: `prumo_primeira_sessao`, igual a `familia_primeira_sessao` (0057). `apagar_programa`, ramo `prumo`: `update prumo_primeira_sessao set user_id = null where user_id = p_user;` e exclua essa tabela do laço de `delete` (como já é feito com `familia_primeira_sessao`).
2. `components/familia/EscolherPsicologo.tsx`: prop nova opcional `rotaSessao?: string` (padrão `"/api/familia/sessao"`) e `idPadrao`. Os `TEXTOS_SESSAO` servem como estão, menos o `depois`, que começa com "Pronto.": prop nova opcional `textoDepois?: (primeiroNome: string) => string`, e o Prumo passa "A gente avisou ${primeiroNome}. A central de agendamento da Margem vai chamar você no WhatsApp para combinar o horário."
3. `app/api/prumo/sessao/route.ts`: cópia de `app/api/familia/sessao/route.ts`. Os dois e-mails mudam:
   - Para a Margem: "Uma pessoa de um programa da Margem escolheu {profissional} para a primeira sessão, que já está paga. Valor da sessão: R$ {valor}. Primeiro nome: {nome}. WhatsApp: {número}. Combine o horário pela central de agendamento."
   - Para o profissional, assunto "Você recebeu uma sessão paga pela Margem": "Uma pessoa de um programa da Margem escolheu você para a primeira sessão. A sessão já está paga, no valor de R$ {valor}, e o repasse é feito pela Margem. A central de agendamento vai combinar o horário com você e com a pessoa."
   - Nenhum dos dois cita o Prumo, uso, substância ou o diagnóstico.
4. Tela `app/prumo/programa/sessao` (cópia de `app/familia/programa/sessao`) e cartão no painel enquanto a sessão não for escolhida: "A sua primeira sessão já está paga." com o botão "Escolher o psicólogo".
5. Resumo para o psicólogo [PENDÊNCIA DO FUNDADOR, com JURÍDICO]. Recomendação: a Margem **não** envia resumo do diagnóstico ao profissional (seria dado de saúde passado entre controladores). No lugar, a tela da sessão traz o botão "Baixar meu resumo para mostrar ao psicólogo", que gera no aparelho um PDF ou texto com meta, mapa do uso e plano da vontade. A pessoa decide se mostra.
6. Com `autolesao_alerta` ou `abstinencia_alerta`, a tela da sessão mostra antes do carrossel (nível 1): "Na sua situação, o psicólogo pode indicar também um atendimento presencial ou com médico. Isso é cuidado, não recusa." (CFP 9/2024, art. 4º, VI; CFM 2.314/2022).
7. Menores de 18 anos [PENDÊNCIA JURÍDICA]: a regra do CFP sobre consentimento de responsável para atendimento de adolescente não foi confirmada na Resolução 9/2024. Até a resposta, a tela da sessão traz: "Se você tem menos de 18 anos, conte isso ao psicólogo no primeiro contato: em alguns casos, a sessão precisa de um adulto responsável." O programa continua sem bloqueio por idade.

**Critério de aceite**
- Os dois e-mails de teste não contêm "Prumo", "álcool", "droga", "aposta" nem "uso".
- O resumo é gerado no aparelho, sem chamada ao servidor.

---

## P4-T04: pedir o dinheiro de volta

**Modelo e esforço:** sonnet · high. Direito do consumidor e e-mail de confirmação.

Pré-requisito: P4-T02.

**Código**

1. Migração: `prumo_pedidos_devolucao`, igual a `familia_pedidos_devolucao` (0049).
2. `app/api/prumo/devolucao/route.ts`: cópia de `app/api/familia/devolucao/route.ts`, contando o prazo de `prumo_acessos.liberado_em` (no Prumo, compra e liberação acontecem juntas pelo webhook). Depois de gravar, manda **na hora** um e-mail de confirmação do pedido (Decreto 7.962/2013, art. 5º, §4º) com `enviarEmailSimples` (`lib/familia/avisos.ts`, sem mudança) e avisa a caixa `AVISOS_EMAIL_MARGEM`.
3. `lib/prumo/config.ts`: `PRAZO_DEVOLUCAO_PRUMO = "5 dias"` [PENDÊNCIA DO FUNDADOR, com JURÍDICO: o decreto pede resposta em até 5 dias (art. 4º, parágrafo único); o Fôlego hoje deixa `PRAZO_DEVOLUCAO` nulo].
4. Tela `app/prumo/programa/devolucao` (cópia de `app/familia/programa/devolucao`), acessível em Configurações e, durante os 14 dias, por um link discreto no rodapé do painel ("Pedir o dinheiro de volta"). Sem contador e sem "cancelar".

| Peça | Texto |
|---|---|
| Título | Pedir o dinheiro de volta |
| Texto | Você pode pedir até {dia de mês}, sem precisar explicar. A Margem devolve no mesmo Pix em até {PRAZO_DEVOLUCAO_PRUMO}, e o acesso sai quando o dinheiro voltar. |
| Campo (opcional) | Quer contar o motivo? (opcional) |
| Botão | Pedir o dinheiro de volta |
| Depois | Pedido recebido. Mandamos a confirmação para {e-mail}. |
| E-mail, assunto | Recebemos o seu pedido de devolução |
| E-mail, corpo | Recebemos o seu pedido para devolver o valor pago na Margem, em {data}. A devolução sai no mesmo Pix em até {PRAZO_DEVOLUCAO_PRUMO}. Se tiver alguma dúvida, responda este e-mail. |
| Fora do prazo | O prazo para pedir o dinheiro de volta terminou em {dia de mês}. Se precisar falar sobre isso, escreva para a Margem. |

**Critério de aceite**
- O e-mail chega na hora do pedido (sandbox de e-mail).
- Fora dos 14 dias, a rota devolve 403 e a tela mostra o texto de fora do prazo.

---

## P4-T05: pedir acesso gratuito [PENDÊNCIA DO FUNDADOR]

**Modelo e esforço:** sonnet · low. Cópia simples.

Pré-requisito: P4-T02.

No Fôlego, o pedido existe (`app/familia/acesso-gratuito`) mas foi escondido em 25/11/2026. A LP do Prumo não promete gratuidade. **Recomendação: oferecer**, com um link discreto na etapa de valor do checkout ("Não consigo pagar agora"), porque quem usa e está com dívida (principalmente com apostas) é parte do público.

**Código**

1. Constante `PRUMO_GRATUIDADE_LIGADA = true` (desligada, o link não aparece e a rota devolve 404).
2. Migração: `prumo_pedidos_gratuidade`, igual a `familia_pedidos_gratuidade` (0043). Quem libera é o fundador, à mão: `insert into prumo_acessos (user_id, liberado_em, origem) values ('<user_id>', now(), 'gratuidade');` (comentário na migração, como no Fôlego).
3. Tela e rota: cópias de `AcessoGratuitoCliente.tsx` e `app/api/familia/gratuidade/route.ts`, com os mesmos textos ("Pedir acesso gratuito", "Ninguém precisa ficar de fora por causa de dinheiro. Conte em uma frase, se quiser, o que está acontecendo.", campo "O que está acontecendo (opcional)", "Pedido enviado"), e o botão de volta "Voltar ao resultado" (`/prumo/resultado`). O texto nunca vai para o Mixpanel.

**Critério de aceite**
- O pedido grava, e o `insert` manual libera o painel da conta de teste.

---

## P4-T06: ligar as vagas

**Modelo e esforço:** sonnet · low. Poucas linhas, depois de um checklist.

Pré-requisito: todas da P4.

1. Checklist, cada item com data no PR:
   - Revisão clínica dos textos nível 1 das filas P1c, P3 e P4 e dos 8 módulos da P2, marcada como "lido" em `docs/revisao-conteudo.md`.
   - Pendências do fundador desta fila respondidas ou aceitas como estão.
   - Webhook, e-mails e (se ligado) WhatsApp testados em produção com uma conta de teste.
   - [CONFIGURAÇÃO EXTERNA] Modelos do WhatsApp aprovados na Meta, se o WhatsApp for usado.
2. `PRUMO_PROGRAMA_LIGADO = true` e `PRUMO_VAGAS_ABERTAS = true`.
3. Mensagem no grupo (ou canal) do WhatsApp, escrita pelo fundador.
4. `CLAUDE.md` e `docs/prumo/prumo-desenho.md` (seção 8): P4 "feito em DD/MM", e a frase do `/prumo` no `CLAUDE.md` passa a dizer que as vagas estão abertas.

**Critério de aceite**
- Em produção, a LP mostra a oferta, o checkout abre, e uma compra real de valor mínimo, devolvida em seguida, percorre o caminho inteiro.

---

# Pendências do fundador

Cada uma tem recomendação, e a fila foi escrita para seguir com a recomendação sem travar.

| # | Onde | Decisão | Recomendação |
|---|---|---|---|
| 1 | P3-T03 | Textos dos aceites do programa [JURÍDICO] | Usar os da fila até a leitura da assessoria |
| 2 | P1c-T04 | Grupo ou canal do WhatsApp para o aviso de vagas | Canal. Enquanto for grupo, avisar que o número aparece |
| 4 | P3-T13 | Endereços oficiais de AA, NA e Jogadores Anônimos | Conferir antes de subir; sem conferência, só o nome e a busca no mapa |
| 5 | P3-T15 | Contato humano breve nas semanas 1 e 3 | Fazer: opcional, por e-mail, roteiro fixo, protocolo de risco e alguém de plantão definido. Código sobe desligado |
| 6 | P3-T15 | Quem é o psicólogo de plantão para o protocolo de risco | Definir antes de ligar o item 7 |
| 7 | P4-T01 | Barra fixa de compra no celular | Não ter no Prumo |
| 8 | P4-T01 | Conversão de compra para Meta ou Google [com JURÍDICO] | Não mandar |
| 9 | P4-T03 | Resumo do diagnóstico para o psicólogo [com JURÍDICO] | A Margem não envia; a pessoa baixa e mostra se quiser |
| 10 | P4-T03 | Sessão para menores de 18 anos [JURÍDICO] | Aviso na tela até a resposta; programa sem bloqueio por idade |
| 11 | P4-T04 | Prazo para devolver o dinheiro [com JURÍDICO] | Até 5 dias, com e-mail de confirmação na hora |
| 12 | P4-T05 | Pedido de acesso gratuito | Oferecer, com link discreto no checkout |
| 13 | Antes de usar os agregados | `prumo_agregados` (0071) conta por dia; valor raro num dia pode identificar alguém se cruzado com outra base | Antes de qualquer uso externo, juntar por semana ou mês e esconder contagens baixas. Hoje está desligado (`PRUMO_AGREGADO_LIGADO = false`) |
| 14 | Toda a P3 | Fila de substâncias (P1b) ainda fora do repositório em 14/12 | Aplicar a P1b antes da P3, para o mapa de 14 famílias (P3-T05) usar as perguntas novas |
| 15 | P1c-T07 | Nomes reais dos blocos da P1b e se ela já cobre alguma das lacunas | Quem aplicar a P1c-T07 confere no repositório; o fundador lê os textos nível 1 |
| 16 | P3-T03 | App do Facebook na Meta e provedor no Supabase [CONFIGURAÇÃO EXTERNA] | Login por Facebook decidido pelo fundador em 14/12/2026; o botão só aparece com a configuração feita |

---

# Anexo: arquivos da P2

<<<<< ARQUIVO content/prumo/modulos/modulo-01.md
---
numero: 1
titulo: "O que o uso resolve, e o que ele cobra"
descricao: "Olhar com calma para o que o uso te dá e para o que ele tem cobrado, escolher a sua meta e saber o que fazer se escorregar."
regua: "Olhar para o próprio uso pode trazer vergonha ou vontade de fechar a página. É comum, e costuma passar. Nesta semana, o pedido é olhar, não mudar."
publicado: false
audio: ""
video: ""
minutos: 6
---

<!-- nivel-2 (blocos de segurança marcados como nivel-1 abaixo). Prumo, fila P2, módulo 1. Escrito pelo Claude em 14/12/2026,
com curadoria simulada (psicólogo TCC, psiquiatra, assistente social, pessoa em recuperação, pessoa espiritualizada).
O comentário fica logo depois do frontmatter porque o parser (lib/familia/markdown.ts, separarFrontmatter) exige o "---" na
primeira linha.

FONTES
- Evocar as razões da própria pessoa em vez de balança simétrica de prós e contras (a balança pode reduzir o compromisso de
  quem está ambivalente): https://www.cambridge.org/core/journals/behavioural-and-cognitive-psychotherapy/article/motivational-interviewing-and-decisional-balance-contrasting-responses-to-client-ambivalence/74496E66A2D5625296F9B2EEE805B359
- Escala de Felicidade da CRA, com o uso como área; metas baixas para ter sucesso cedo: https://archives.nida.nih.gov/sites/default/files/cra.pdf
  e https://www.rightdecisions.scot.nhs.uk/media/cespftdh/339176_2_0-appendices-motivational-enhancement-happiness-scale.pdf
- Escolha da meta pela pessoa (Sanchez-Craig, citado por Miller): https://pmc.ncbi.nlm.nih.gov/articles/PMC6760430
- Reduzir um nível de risco de álcool mantido por até 3 anos em 85%, com melhor saúde mental: https://pmc.ncbi.nlm.nih.gov/articles/PMC7878601
- Escorregada x recaída, efeito de violação da abstinência ("já estraguei tudo"), kit por escrito: https://pmc.ncbi.nlm.nih.gov/articles/PMC3163190
  e https://pmc.ncbi.nlm.nih.gov/articles/PMC6760427
- Perda de tolerância e overdose depois de dias sem usar: https://pmc.ncbi.nlm.nih.gov/articles/PMC6463640 e
  https://www.who.int/news-room/fact-sheets/detail/opioid-overdose
- Álcool: convulsão e delirium até 48 a 72 h; remédios (naltrexona, acamprosato): https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/alcohol-toxicity-and-withdrawal
  e https://www.aafp.org/afp/2016/0315/p457.html
- Calmantes: abstinência que pode começar dias depois, redução gradual com médico: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/sedatives
  e https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class
- Opioides: abstinência sofrida que raramente ameaça a vida; tratamento com metadona e buprenorfina: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/opioid-toxicity-and-withdrawal
  e https://www.paho.org/pt/noticias/6-4-2026-oms-atualiza-diretrizes-sobre-tratamento-da-dependencia-opioides-e-prevencao
- Estimulantes: digital sozinho sem efeito significativo; complemento a atendimento melhor: https://pmc.ncbi.nlm.nih.gov/articles/PMC5573910 ;
  álcool com cocaína e coração: https://pmc.ncbi.nlm.nih.gov/articles/PMC10935323/ ; dor no peito: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/cocaine
- MDMA: calor, água aos poucos, comprimidos misturados: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/methylenedioxymethamphetamine
- Psicodélicos: sem dependência física; reação difícil, psicose persistente, flashbacks, produtos trocados: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/hallucinogens
- Cetamina e bexiga (mais de 25%): https://pmc.ncbi.nlm.nih.gov/articles/PMC9476224 ; óxido nitroso e B12: https://pubmed.ncbi.nlm.nih.gov/33770366/
- Inalantes: arritmia na hora do uso, asfixia com saco, dano a nervos, cérebro, fígado e rim: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents
- NPS: nitazenos em ervas vendidas como canabinoide sintético em SP: https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf
- Maconha: hiperêmese, psicose; abstinência de alguns dias: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/marijuana-cannabis
  e https://pmc.ncbi.nlm.nih.gov/articles/PMC7146100
- Nicotina: tratamento do SUS na UBS (grupo, adesivo, goma, pastilha, bupropiona): https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_tabagismo.pdf ;
  cigarro eletrônico proibido: https://www.gov.br/anvisa/en/rules-and-regulations/arquivos/rdc-855-2024.pdf ;
  clozapina e olanzapina ao parar de fumar: https://www.health.nsw.gov.au/tobacco/Factsheets/tool-8-clozapine-olazapine.pdf
- Apostas: loteria e bicho entre os jogos de risco no Brasil: https://revistapesquisa.fapesp.br/quase-11-milhoes-de-brasileiros-apostam-de-modo-a-por-em-risco-a-saude-e-as-financas/ ;
  suicídio cerca de 15 vezes maior: https://pmc.ncbi.nlm.nih.gov/articles/PMC6376387 ;
  teleatendimento do SUS (Meu SUS Digital): https://agenciagov.ebc.com.br/noticias/202610/campanha-do-ministerio-da-saude-orienta-sobre-riscos-das-apostas-online-e-atendimento-disponivel-no-sus
- CAPS AD de porta aberta: https://agenciagov.ebc.com.br/noticias/202509/saude-mental-no-sus-saiba-como-buscar-atendimento ; CVV 188: https://www.conass.org.br/prevencao-ao-suicidio-conta-com-ligacao-gratuita-em-todo-pais/
- "outra" e "remedio_indefinido": regra de prudência (tratar pelo pior caso), sem fonte própria (substancias.md, 3.3 e 3.14).

CONTRATO COM O CÓDIGO: fila P3, P3-T05 (seção "Contrato com a P2"). Resumo do que este módulo usa:
- familia=<valor>: qualquer família marcada; vírgula = "ou" (familia=opioide,calmante); "!" nega a lista inteira.
- meta=parar|diminuir|menos_risco|entender: a meta do programa (prumo_perfis.meta). O ":::escolha id=meta" deste
  módulo é especial: pré-seleciona a meta salva (ou a sugestão do diagnóstico) e, ao escolher, GRAVA no perfil.
- alerta=abstinencia: prumo_perfis.abstinencia_alerta (regra em P3-T03 e P1c-T07). Opioide NÃO liga este alerta:
  o risco do opioide é a tolerância, tratado por familia=opioide.
- Ações: escala, diario, plano_vontade (tabela da P3-T05). Link fixo: /prumo/programa/escorregar?versao=curta.
- "@profissionais psiquiatra" mostra os parceiros do Prumo.

Bloco de segurança nivel-1: "Antes de escolher parar ou diminuir muito", o trecho de tolerância em "Se escorregar" e o
trecho de apostas com o 188. Passam pela leitura do fundador e pela revisão clínica. -->

## Antes de tudo

Aqui ninguém decide por você. O Prumo é um espaço para olhar o próprio uso sem julgamento, no seu tempo.

O programa não substitui um atendimento e não promete resultado. Ele traz ferramentas, uma semana por vez, e mostra onde tem gente para ajudar.

## O que o uso resolve

Quase tudo o que a gente repete resolve alguma coisa. Relaxar, dormir, esquecer, ficar à vontade com as pessoas, aguentar o ritmo, ter esperança de virar o jogo.

Esse alívio é real. Reconhecer isso não é concordar com o uso: é descobrir do que você precisa, para buscar outros jeitos de conseguir.

## O que ele tem cobrado

Quem sabe o que o uso cobra é quem vive. Responda com calma, só para você:

- O que ficaria melhor na sua vida se o uso pesasse menos?
- O que você quer proteger: uma pessoa, a saúde, o dinheiro, o trabalho, a paz?
- Se nada mudar, como você se imagina daqui a um ano?

Guarde essas respostas. Nos dias difíceis, são elas que lembram por que você começou.

## A sua meta

Toda meta vale, e dá para mudar depois.

:::escolha id=meta
O que você quer, por agora?

- entender: Entender melhor o meu uso, sem decidir nada ainda
- menos_risco: Seguir como está, mas com menos risco
- diminuir: Diminuir
- parar: Parar ou dar um tempo
:::

:::se meta=entender
Não decidir ainda também é um bom lugar para começar. Nas próximas semanas você vai conhecer o seu padrão, e a decisão pode vir depois.
:::

:::se meta=menos_risco
Reduzir riscos é cuidado de verdade. A cada semana, você vai ver jeitos de proteger a saúde, o dinheiro e as pessoas em volta.
:::

:::se meta=diminuir
Diminuir também conta. Em estudos com pessoas em tratamento para álcool, a maioria de quem reduziu manteve a redução por 3 anos, com melhora na saúde mental.
:::

:::se meta=parar
Parar ou dar um tempo funciona melhor com um plano para a vontade, que vem no módulo 3, e com gente por perto.
:::

:::se meta=parar,diminuir alerta=abstinencia
**Antes de parar ou diminuir muito.** Você contou que usa todos os dias ou que o corpo reage quando fica sem. Com álcool, calmantes, remédios e algumas outras substâncias, cortar de uma vez pode trazer convulsão e confusão, às vezes só no segundo ou terceiro dia, ou depois de uma semana com alguns calmantes.

O caminho mais seguro é diminuir com um médico, numa UBS, num CAPS AD ou com um psiquiatra parceiro.

@profissionais psiquiatra
:::

## Se escorregar

Escorregar é comum e não apaga o que você fez. O que mais pesa costuma ser o pensamento que vem depois: "já estraguei tudo, então tanto faz". É ele que faz uma escorregada virar dias de uso.

Se acontecer:

1. Pare onde está. Não precisa terminar o que começou.
2. Saia do lugar, se der, e fale com alguém de confiança.
3. Não tome nenhuma decisão grande nas próximas horas.
4. No dia seguinte, olhe com calma o que veio antes. Isso é informação, não sentença.

:::se familia=opioide,calmante,remedio_indefinido,nps,outra
Se você ficou dias sem usar, o corpo perde a tolerância rápido, e a quantidade de antes pode ser demais. Use bem menos, nunca sem alguém por perto e sem misturar com álcool ou remédios que dão sono. Sonolência forte ou respiração lenta: ligue 192.
:::

:::se familia=apostas
Se a escorregada for uma perda grande, não tente recuperar apostando. Se vier o pensamento de que não tem saída, ligue 188, de graça e a qualquer hora.
:::

@botao [Ver o que fazer se escorregar](/prumo/programa/escorregar?versao=curta)

:::se familia=alcool
## Para quem bebe

Em quem bebe todo dia, parar de uma vez pode trazer convulsão ou confusão até 2 ou 3 dias depois. Passar bem no primeiro dia não quer dizer que o perigo passou.

Existem remédios que ajudam a beber menos ou a parar, receitados por médico. Vale perguntar na UBS ou no CAPS AD.
:::

:::se familia=calmante
## Para quem usa calmantes ou remédios para dormir

Muita gente começou com receita, para dormir ou para a ansiedade, e isso não é culpa de ninguém. Com o tempo o corpo se acostuma, e parar de uma vez pode trazer convulsão e confusão, às vezes só depois de vários dias.

Por isso, qualquer que seja a sua meta, ela passa por diminuir aos poucos com um médico. Isso vale também para GHB, barbitúricos, pregabalina e gabapentina.
:::

:::se familia=remedio_indefinido
## Quando não dá para saber qual é o remédio

Sem saber o que é, o mais seguro é agir como se ele pudesse dar uma abstinência perigosa e pesar na respiração. Não pare de uma vez e não misture com álcool.

Leve a caixa ou a receita a uma UBS e pergunte: dá para descobrir o que é e como diminuir com segurança.
:::

:::se familia=opioide
## Para quem usa opioides

Com codeína, tramadol, morfina ou outros opioides, a falta costuma ser muito sofrida, mas raramente ameaça a vida. O risco maior vem depois de dias sem usar: a tolerância cai, e a quantidade de antes pode parar a respiração.

Existe tratamento com remédio, como metadona e buprenorfina. Um médico do CAPS AD ou da UBS pode conversar com você sobre isso.
:::

:::se familia=estimulante
## Para quem usa cocaína, crack ou outros estimulantes

Misturar com álcool pesa mais no coração, e dor no peito é motivo para ligar 192.

A gente prefere ser transparente: nos estudos, programas só pelo celular ajudaram pouco com estimulantes e funcionaram melhor junto de algum atendimento. Por isso vale ter o CAPS AD ou um grupo por perto desde já.
:::

:::se familia=empatogeno
## Para quem usa MDMA, ecstasy ou bala

O maior risco na hora é o calor do corpo subir demais. Os comprimidos podem vir misturados com outras substâncias.

Beber muita água de uma vez também faz mal: o cuidado é água aos poucos, com pausas para descansar.
:::

:::se familia=psicodelico
## Para quem usa psicodélicos

Com LSD, cogumelos ou outros psicodélicos, não há dependência física. O que cobra pode ser uma reação difícil, percepções que voltam depois ou uma crise que demora a passar.

E o que é vendido como psicodélico às vezes é outra substância. Se você usa para fugir de alguma coisa, essa pista vai ser útil no módulo 2.
:::

:::se familia=dissociativo
## Para quem usa cetamina ou outros dissociativos

O uso frequente de cetamina costuma cobrar da bexiga: mais de 1 em cada 4 pessoas que usam por diversão têm sintomas urinários. Dor ou sangue ao urinar são motivo para ir à UBS.

Com óxido nitroso, o gás do balão, formigamento ou fraqueza nas pernas também.
:::

:::se familia=inalante
## Para quem usa loló, lança-perfume, cola ou solventes

O risco mais grave acontece na hora: o coração pode sair do ritmo. Com o tempo, o uso cobra dos nervos, do cérebro, do fígado e dos rins.

Nunca use com saco ou pano cobrindo o rosto, nem sem alguém por perto.
:::

:::se familia=nps
## Para quem usa K2, K9, spice ou substâncias novas

Muitas vezes não dá para saber o que está ali. Em São Paulo, já foram achados opioides muito fortes misturados em ervas vendidas como K.

Por isso: comece com bem pouco, nunca sem alguém por perto, e sonolência forte ou respiração lenta é caso de 192.
:::

:::se familia=maconha
## Para quem usa maconha

O uso pode cobrar com paranoia, principalmente em quem já teve crise psicótica. Vômitos que voltam em ciclos e melhoram com banho quente são um sinal conhecido, e somem quando a pessoa para.

Parar costuma trazer insônia e irritação por alguns dias, e dá para atravessar.
:::

:::se familia=nicotina
## Para quem fuma ou usa cigarro eletrônico

O SUS oferece tratamento de graça na UBS, com grupo e, quando indicado, adesivo, goma, pastilha ou remédio. O cigarro eletrônico é proibido no Brasil e não é um jeito de parar.

Se você toma remédio psiquiátrico, fale com o médico antes de parar: a dose pode precisar de ajuste.
:::

:::se familia=apostas
## Para quem aposta

O que mais cobra costuma ser o dinheiro, e com ele as dívidas. Loteria e jogo do bicho também contam, não só as bets.

O SUS tem atendimento on-line gratuito e sigiloso para apostas, pelo Meu SUS Digital: você faz um teste curto no aplicativo e, se precisar, é chamado para uma conversa por vídeo.
:::

:::se familia=outra
## Quando a substância não está na lista

Sem saber bem o que é, a gente prefere errar pelo cuidado. Não pare de uma vez sem falar com um médico, não misture com álcool ou remédios que dão sono e não use sem alguém por perto.

No CAPS AD, dá para contar o que é e receber orientação.
:::

## O que te sustenta

Tem gente que encontra força numa oração, num silêncio, na natureza. Do seu jeito, lembre do que te sustenta.

## Exercício da semana

:::exercicio id=escala acao=escala
**Como está a sua vida**

Dê uma nota de 1 a 10 para 8 áreas da sua vida. Depois, crie uma meta pequena para a área que mais pede cuidado nesta semana.
:::

:::exercicio id=diario acao=diario
**Registrar o dia**

Até três toques por dia: usou ou não usou e, se usou, quanto. Dia sem registro não conta contra você.
:::

:::exercicio id=vontade acao=plano_vontade
**Guardar o plano para a vontade**

O plano do seu resultado fica salvo e abre com um toque no painel.
:::

## O que você pode fazer nesta semana

- Responder às três perguntas sobre o que o uso cobra.
- Dar as notas e escolher uma meta pequena.
- Escolher a meta do programa, logo acima.
- Registrar os dias, quando der.
- Ler os 4 passos do "Se escorregar".

## Onde buscar ajuda

- **CAPS AD:** serviço do SUS para álcool e outras drogas, sem custo. Em muitas cidades, dá para chegar sem agendar.
- **UBS:** a unidade de saúde do bairro, para consulta e encaminhamento.
- **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
- **Profissional:** psicólogos e psiquiatras parceiros da Margem.
- **CVV 188** para conversar a qualquer hora, e **SAMU 192** em emergência.
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-02.md
---
numero: 2
titulo: "Entender o seu padrão"
descricao: "Pensar na última vez que você usou, ver o que vem antes e o que o uso dá, e montar um plano para um gatilho desta semana."
regua: "Lembrar da última vez pode trazer de volta a vontade ou um pouco de vergonha. Isso acontece quando a gente olha de perto. Por isso o módulo termina com um plano, e não só com o mapa."
publicado: false
audio: ""
video: ""
minutos: 6
---

<!-- nivel-2. Prumo, fila P2, módulo 2. Escrito pelo Claude em 14/12/2026, com curadoria simulada (psicólogo TCC,
psiquiatra, assistente social, pessoa em recuperação, pessoa espiritualizada).

FONTES
- Análise funcional da CRA feita sobre o último uso, de memória (não depende do diário); repetir com mais 1 ou 2 episódios;
  plano de autogestão para um gatilho (evitar, rearrumar o ambiente, nova resposta) com nota de dificuldade de 1 a 10:
  https://archives.nida.nih.gov/sites/default/files/cra.pdf
- Análise funcional da TCC (antes, sentimentos, efeito, depois) e "decisões que parecem sem importância" (bebida em casa,
  ir onde tem, não contar que parou, tempo livre sem estrutura; frases "eu dou conta", "não faz diferença", "eu tenho
  que"): https://archives.nida.nih.gov/sites/default/files/cbt.pdf
- Adesão baixa ao diário (37,6% com ao menos uma anotação): https://www.jmir.org/2021/8/e21686 (motivo do "pense na última vez")
- Substituição de comportamento entre as técnicas mais associadas a menos consumo em intervenções digitais de álcool,
  com poucos estudos: https://pmc.ncbi.nlm.nih.gov/articles/PMC6361280
- Ganhos e gatilhos por família: substancias.md, seção 3 (álcool, calmante, opioide, estimulante, empatógeno,
  psicodélico, maconha, apostas). Fissura de opioide que pode durar anos: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/opioid-toxicity-and-withdrawal
- Maconha com tabaco: abstinência mais comum: https://pmc.ncbi.nlm.nih.gov/articles/PMC7146100
- Apostas: rever extratos de banco e cartão como devolutiva (fonte clínica secundária):
  https://www.tn.gov/content/dam/tn/mentalhealth/documents/CBT_for_Gambling_Addictions.pdf
- Cetamina e bexiga: https://pmc.ncbi.nlm.nih.gov/articles/PMC9476224 ; nitazenos em ervas: https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf
- Inalantes, começo na adolescência e risco na hora: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents
- Nicotina: sem fonte específica para os gatilhos de rotina (substancias.md, 3.12, [NÃO CONFIRMADO]); o texto só convida a
  observar, sem afirmar quais são.

CONTRATO: fila P3, P3-T05. Condições: familia (vírgula = "ou") e meta. Ações (tabela da P3-T05): ultima_vez
(etapa "Pense na última vez" da P3-T08; o mapa usa o diário junto quando houver registro), gosta (P3-T13; a lista
continua no módulo 7) e plano_gatilho (P3-T08: gatilho, um dos 3 jeitos e a nota de dificuldade de 1 a 10).
-->

## O uso tem um antes e um depois

Parece que acontece do nada, mas quase sempre existe um padrão. Quando você enxerga o padrão, descobre onde dá para agir.

## Pense na última vez

Não precisa ter anotado nada. Pense na última vez que você usou ou apostou e responda com calma:

1. Onde você estava, com quem, e que horas eram?
2. O que você sentia logo antes?
3. O que passou pela sua cabeça?
4. O que o uso te deu na hora?
5. O que ele cobrou depois, no mesmo dia e nos seguintes?

Se quiser, faça o mesmo com mais uma ou duas vezes. Quando as respostas começam a se repetir, o padrão aparece.

Se você tem registros no diário, eles entram junto no mapa: os dias com uso, as vontades mais fortes e o que costuma vir antes.

## O que vem antes

Umas coisas são de fora: lugares, horários, pessoas, dinheiro na mão, o celular. Outras são de dentro: estresse, tédio, solidão, raiva, vontade de comemorar.

Nada disso é desculpa. É pista.

## As escolhas que parecem pequenas

Muitas vezes o uso começa bem antes, numa decisão que parecia não ter importância. Guardar bebida em casa, passar onde tem "para dar um oi", não contar a ninguém que está tentando, deixar a noite livre sem nada combinado.

Repare também em frases como "eu dou conta", "não faz diferença" ou "eu tenho que passar lá". Elas costumam aparecer pouco antes do uso.

## O que o uso dá, e outros jeitos de ter isso

Se o uso te ajuda a relaxar, o que mais relaxa? Se ajuda a ficar à vontade com as pessoas, com quem você fica à vontade sem ele?

Em estudos com programas digitais para álcool, trocar o uso por outra atividade apareceu entre as estratégias mais ligadas a beber menos, ainda com poucos estudos. Anote uma ou duas ideias, mesmo pequenas.

## Um plano para um gatilho

Escolha um gatilho que deve aparecer nesta semana e um jeito de lidar com ele:

- **Evitar:** não ir, mudar o caminho, sair mais cedo.
- **Mudar o ambiente:** tirar a bebida de casa, deixar o cartão em casa, apagar um contato, silenciar um grupo.
- **Fazer outra coisa:** algo que não combine com o uso, na hora em que ele costuma acontecer.

Dê uma nota de 1 a 10 para a dificuldade. Se passar de 7, escolha um plano mais fácil: o melhor plano é o que cabe na sua semana.

:::se meta=entender
Você não precisa mudar nada ainda. O plano pode ser um teste pequeno, para ver o que acontece.
:::

:::se meta=menos_risco
Repare em que momentos o risco cresce: quando mistura, quando está sem ninguém por perto, quando tem mais dinheiro à mão. O plano pode mirar um deles.
:::

:::se meta=diminuir
O mapa mostra onde o uso cresce: em que dias, com quem, a partir de que hora. É ali que um limite tem mais chance de funcionar.
:::

:::se meta=parar
Comece pelo gatilho que mais vai aparecer nas próximas semanas. É nele que o plano vai fazer mais falta.
:::

:::se familia=alcool
## Para quem bebe

O que costuma vir antes: o fim do dia, festas, estresse. O que o álcool costuma dar: relaxar, dormir, ficar à vontade com as pessoas.

Mudar o ambiente, aqui, pode ser não ter bebida em casa nos dias de mais risco.
:::

:::se familia=calmante
## Para quem usa calmantes ou remédios para dormir

O que o remédio costuma dar: dormir e aliviar a ansiedade. Por isso o gatilho muitas vezes é a noite, a cama ou um pensamento que não para.

Não mude a dose por conta própria. O plano mira o que vem antes, e o médico ajuda com o resto.
:::

:::se familia=remedio_indefinido
## Quando não dá para saber qual é o remédio

O mapa já ajuda: anote o nome da caixa, quando toma e o que sente antes. Leve isso à UBS, junto com a receita, se tiver.
:::

:::se familia=opioide
## Para quem usa opioides

Muita gente começou por causa de uma dor. Repare se o gatilho é a dor, o medo de sentir a falta ou outra coisa, como estresse ou lugares.

A vontade de opioide pode voltar por muito tempo. Por isso o mapa vale também para depois.
:::

:::se familia=estimulante
## Para quem usa cocaína, crack ou outros estimulantes

O que costuma dar: energia e aguentar o ritmo. Gatilhos comuns: dinheiro na mão, certas pessoas e lugares, e o álcool, que muitas vezes abre a porta.

Se o álcool vem antes, ele também entra no plano.
:::

:::se familia=empatogeno
## Para quem usa MDMA, ecstasy ou bala

O uso costuma ser de festa, então o padrão é de ocasião. Pergunte ao mapa: com que frequência, em que tipo de festa, com quem, e como ficam os dias seguintes.
:::

:::se familia=psicodelico
## Para quem usa psicodélicos

O uso costuma ser ocasional e ligado a curiosidade, busca de sentido ou vontade de fugir de algo. Se o mapa apontar para fugir, vale olhar do quê: é ali que mora o que pede cuidado.
:::

:::se familia=dissociativo
## Para quem usa cetamina ou outros dissociativos

Repare no contexto: festa, noite em casa, vontade de desligar. Anote também o que o corpo cobra depois, como dor ou ardência ao urinar, que é sinal para ir à UBS.
:::

:::se familia=inalante
## Para quem usa loló, lança-perfume, cola ou solventes

O uso muitas vezes é em grupo e pode ter começado cedo. O mapa mostra com quem e onde, e mudar o ambiente pode ser ficar longe desses lugares por um tempo.

Se for usar, nunca com saco ou pano no rosto, nem sem alguém por perto.
:::

:::se familia=nps
## Para quem usa K2, K9, spice ou substâncias novas

Repare de onde vem e o que vem junto. "Comprei de alguém diferente" também é sinal de risco, porque pode haver opioide forte misturado: use bem menos e nunca sem alguém por perto.
:::

:::se familia=maconha
## Para quem usa maconha

O que costuma dar: relaxar, dormir, aliviar o tédio. Repare se o uso está grudado na hora de dormir ou no tempo livre.

Se você mistura com tabaco, a falta pode pesar mais quando diminuir, e vale incluir isso no plano.
:::

:::se familia=nicotina
## Para quem fuma ou usa cigarro eletrônico

Repare em que momentos do dia você acende e o que estava fazendo logo antes. Quando o padrão aparece, o plano fica mais fácil de montar.
:::

:::se familia=apostas
## Para quem aposta

O que costuma vir antes: dia de pagamento, jogo de futebol, madrugada com o celular, notificação e propaganda, vontade de recuperar uma perda.

Se der, olhe os extratos do banco e do cartão dos últimos meses: eles contam o padrão melhor que a memória. Mudar o ambiente pode ser tirar o app e deixar menos dinheiro à mão.
:::

:::se familia=outra
## Quando a substância não está na lista

Repare de onde vem a substância e o que vem junto. Anote também o que o corpo sente depois: isso ajuda um profissional do CAPS AD a te orientar.
:::

## Se olhar trouxe vontade

Lembrar pode acordar a vontade. Se acontecer, abra o plano para a vontade no painel: espere 15 minutos, faça alguma coisa com o corpo, fale com alguém.

Olhar para si com gentileza também é cuidado. Muitas tradições chamam isso de se conhecer.

## Exercício da semana

:::exercicio id=mapa acao=ultima_vez
**O mapa da última vez**

Responda às perguntas sobre a última vez e veja o seu mapa. Se você tem registros no diário, eles aparecem junto.
:::

:::exercicio id=gosta acao=gosta
**Outros jeitos de ter o que o uso dá**

Anote 1 ou 2 coisas que te dão um pouco do que o uso dá. A lista continua nas próximas semanas.
:::

:::exercicio id=gatilho acao=plano_gatilho
**Plano para um gatilho**

Escolha um gatilho desta semana, um jeito de lidar com ele e a nota de dificuldade.
:::

## O que você pode fazer nesta semana

- Fazer o mapa da última vez, e de mais uma, se quiser.
- Anotar uma escolha pequena que costuma vir antes do uso.
- Escrever 1 ou 2 outros jeitos de ter o que o uso dá.
- Montar e testar o plano para um gatilho.

## Onde buscar ajuda

- **Psicólogo:** na terapia para o uso, montar esse mapa costuma ser um dos primeiros passos. Os parceiros da Margem podem ajudar.
- **CAPS AD** e **UBS:** atendimento do SUS, sem custo.
- **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
- **CVV 188** se o peso ficar grande, e **SAMU 192** em emergência.
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-03.md
---
numero: 3
titulo: "Quando a vontade aperta"
descricao: "Entender como a vontade forte funciona, o que ajuda na hora e montar o seu plano para ela, sempre à mão."
regua: "Nesta semana você pode reparar mais na vontade, e ela pode parecer até maior. Não é piora: é atenção. Cada vez que ela passa sem uso, você aprende um pouco mais sobre como ela funciona."
publicado: false
audio: ""
video: ""
minutos: 6
---

<!-- nivel-2 (o trecho "Se a vontade vier com vontade de se machucar" é nivel-1). Prumo, fila P2, módulo 3 (antes era o 4:
fissura veio para antes do tempo combinado, como no manual de Carroll e no CANreduce). Escrito pelo Claude em 14/12/2026,
com curadoria simulada (psicólogo TCC, psiquiatra, assistente social, pessoa em recuperação, pessoa espiritualizada).

FONTES
- Fissura como resposta aprendida a pistas; costuma subir e se desfazer em menos de uma hora sem uso; técnicas: distração
  (sobretudo com o corpo), falar com alguém, "ir com a onda", lembrar as consequências, conversa interna; adiar a decisão
  por 15 minutos; lugares seguros, contatos, lembrar sucessos; eventos bons (dinheiro inesperado) também trazem risco;
  registro de fissura (intensidade, duração, como enfrentou): https://archives.nida.nih.gov/sites/default/files/cbt.pdf
- "Ir com a onda" (MBRP), vantagem em 12 meses em grupo presencial: https://pmc.ncbi.nlm.nih.gov/articles/PMC4489711
- Planos guiados (folha com opções) melhores que planos livres; online pior que papel: https://pmc.ncbi.nlm.nih.gov/articles/PMC10087331/
- Botão para contatos escolhidos (A-CHESS): https://pmc.ncbi.nlm.nih.gov/articles/PMC4016167
- Por família: abstinência de calmantes (ansiedade, insônia): https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/sedatives ;
  fissura de opioide que pode durar anos e tolerância: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/opioid-toxicity-and-withdrawal
  e https://pmc.ncbi.nlm.nih.gov/articles/PMC6463640 ;
  estimulantes, fissura ligada a pistas (o manual de Carroll nasceu para cocaína): https://archives.nida.nih.gov/sites/default/files/cbt.pdf ;
  psicodélicos, fissura rara: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/hallucinogens ;
  canabinoide sintético, abstinência com psicose, convulsão e taquicardia: https://karger.com/ear/article/31/4/274/929492/Synthetic-Cannabinoid-Withdrawal-A-Systematic ;
  maconha, pico em 2 a 3 dias e até cerca de 7 dias: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/marijuana-cannabis ;
  nicotina, boca ocupada e respiração lenta, vontade mais forte nos primeiros dias e semanas: https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet ;
  inalantes, risco na hora: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents ;
  apostas: a autoexclusão corta a propaganda dirigida: https://agenciagov.ebc.com.br/noticias/202512/plataforma-centralizada-de-autoexclusao-entra-no-ar-para-permitir-bloqueio-de-acesso-a-todos-os-sites-de-apostas
- Empatógeno, dissociativo e alcool: blocos sem fato clínico novo, só aplicação da regra geral de Carroll.
- CVV 188: https://www.conass.org.br/prevencao-ao-suicidio-conta-com-ligacao-gratuita-em-todo-pais/

CONTRATO: fila P3, P3-T05. Condições: familia (vírgula = "ou") e meta. Ações: plano_vontade (P3-T10, forma
"editar": quando, até 3 coisas para os 15 minutos, até 2 contatos com botão de ligar e de mensagem, motivo e frase;
a forma "agora" termina com "Passou? / Ainda não / Acabei usando", que grava cada vontade em prumo_vontades) e marcar.
O registro de intensidade de 0 a 10 que existia no rascunho saiu: não há ferramenta para ele na P3.
-->

## A vontade é uma onda

A vontade forte é uma resposta que o corpo aprendeu. Um lugar, uma pessoa, um horário ou um sentimento viram sinal, e o corpo responde pedindo o uso.

Ela sobe, chega no pico e desce. Sem uso, costuma passar em menos de uma hora, mesmo quando parece que não vai passar.

E cada vez que ela passa sem uso, você ganha mais uma prova de que dá para atravessar.

## O que ajuda na hora

- **Esperar 15 minutos antes de decidir.** Depois, veja de novo como está.
- **Mexer o corpo:** andar, subir uma escada, tomar um banho, respirar devagar.
- **Falar com alguém.** Não precisa ser sobre o uso: um "oi" já muda o momento.
- **Lembrar o que vem depois.** Pense no filme inteiro, não só no começo.
- **Responder ao pensamento.** "Eu mereço" ou "só hoje" são frases da vontade, não decisões suas.

## Surfar a onda

Em vez de brigar com a vontade ou ceder, dá para observar. Onde ela aparece no corpo? Está subindo, parada ou descendo?

Respire devagar e descreva para você o que sente, como quem olha uma onda da areia. Muita gente percebe que ela tem começo, meio e fim.

Algumas pessoas fazem disso uma pequena prece ou um momento de silêncio. Do seu jeito, você não precisa vencer a onda: só deixar que ela passe.

## Quando a vontade vem num dia bom

Nem todo risco vem da tristeza. Dinheiro inesperado, uma comemoração, uma notícia boa também puxam para o uso.

Deixe no plano o que fazer nesses dias: com quem comemorar, onde, e o que levar no lugar.

## O seu plano para a vontade

O plano funciona melhor quando você escolhe antes, com calma, e não na hora. Por isso ele já vem com opções para marcar:

- Quando a vontade costuma vir.
- Até três coisas para fazer nos primeiros 15 minutos.
- Até duas pessoas para chamar, com um botão para ligar ou mandar mensagem.
- O seu motivo, com as suas palavras.
- Uma frase para dizer a si nessa hora.

:::se meta=entender
Você não precisa resistir à vontade se não quiser. Pode só observar: quanto subiu, quanto durou, o que você fez.
:::

:::se meta=menos_risco
Se, depois de esperar, você decidir usar, use o plano de menos risco: menos quantidade, sem misturar e com alguém por perto.
:::

:::se meta=diminuir
Esperar 15 minutos já ajuda a diminuir: você decide depois do pico, e não no meio dele.
:::

:::se meta=parar
As ondas podem aparecer até semanas depois de parar. É esperado, e o plano é para elas.
:::

:::se familia=alcool
## Para quem bebe

A vontade costuma vir em horários certos, como o fim do expediente. Deixe pronta outra bebida de que você goste para esses minutos.
:::

:::se familia=calmante,remedio_indefinido
## Para quem usa calmantes ou remédios

Às vezes o que parece vontade é o corpo sentindo falta do remédio, com ansiedade e insônia. Se isso acontece, conte ao médico: pode ser hora de ajustar o plano de redução.
:::

:::se familia=opioide
## Para quem usa opioides

A vontade pode voltar por muito tempo, mesmo depois de meses. Se ela vem com dor, cuide da dor com um médico, para ela não virar o gatilho de sempre.
:::

:::se familia=estimulante
## Para quem usa cocaína, crack ou outros estimulantes

A vontade costuma vir forte e de repente, puxada por um lugar, uma pessoa ou dinheiro na mão. Sair do lugar e deixar o dinheiro longe costumam ajudar mais do que tentar aguentar ali.
:::

:::se familia=empatogeno
## Para quem usa MDMA, ecstasy ou bala

A vontade costuma aparecer perto da festa e do fim de semana. Decidir antes, com calma, se vai usar e com quem, ajuda mais do que decidir lá dentro.
:::

:::se familia=psicodelico
## Para quem usa psicodélicos

Vontade forte do dia a dia é rara com psicodélicos. Às vezes o que aparece é vontade de fugir de alguma coisa, e o plano serve igual: espere, fale com alguém, repare do que você quer fugir.
:::

:::se familia=dissociativo
## Para quem usa cetamina ou outros dissociativos

A vontade pode vir como vontade de desligar. Repare no que você quer desligar: cansaço, tristeza, barulho na cabeça. Um banho ou uma caminhada desligam de outro jeito.
:::

:::se familia=inalante
## Para quem usa loló, lança-perfume, cola ou solventes

Se a vontade vier perto de onde o uso acontece, sair do lugar é o primeiro passo. Se usar, nunca com saco ou pano no rosto, nem sem alguém por perto.
:::

:::se familia=nps
## Para quem usa K2, K9, spice ou substâncias novas

Se o uso é frequente, a falta pode vir com tremor, coração disparado ou ideias estranhas. Nesse caso, procure o CAPS AD ou a UBS, e ligue 192 se for forte.
:::

:::se familia=maconha
## Para quem usa maconha

Nos primeiros dias com menos ou sem, a vontade vem junto com irritação e sono ruim. Os piores dias costumam ser os primeiros, e em cerca de uma semana melhora.
:::

:::se familia=nicotina
## Para quem fuma ou usa cigarro eletrônico

A vontade é mais forte nos primeiros dias e semanas e vai ficando mais espaçada. Manter a boca ocupada ajuda: chiclete sem açúcar, uma fruta, água gelada, e respirar devagar.
:::

:::se familia=apostas
## Para quem aposta

Notificação, propaganda e jogo ao vivo deixam a aposta a um toque de distância. Desligue as notificações e tire os apps da tela inicial antes da vontade chegar.

Quando ela vier, largue o celular por 15 minutos: troque de cômodo, ligue para alguém.
:::

:::se familia=outra
## Quando a substância não está na lista

A vontade segue a mesma regra: sobe, chega no pico e passa. Se o corpo reagir de um jeito estranho quando você fica sem, procure o CAPS AD ou a UBS, e ligue 192 se for forte.
:::

:::se familia=opioide,calmante,remedio_indefinido,nps,outra
## Se a onda vencer depois de dias sem usar

Depois de dias sem usar, o corpo perde a tolerância rápido, e a quantidade de antes pode ser demais. Use bem menos, nunca sem alguém por perto e sem misturar com álcool ou remédios que dão sono. Sonolência forte ou respiração lenta: ligue 192.
:::

## Se a vontade vier com vontade de se machucar

Ligue 188 para conversar com o CVV, de graça e a qualquer hora. Se sentir que pode se machucar, ligue 192 e chame alguém de confiança para ficar com você.

## Exercício da semana

:::exercicio id=plano acao=plano_vontade
**Meu plano para a vontade**

Marque as opções que fazem sentido e salve. O plano abre com um toque no painel, a qualquer hora.
:::

:::exercicio id=espera acao=marcar
**Testar a espera de 15 minutos**

Na próxima vontade, abra o plano, espere 15 minutos e responda se passou. Marque aqui quando tiver testado uma vez.
:::

## O que você pode fazer nesta semana

- Montar e salvar o plano para a vontade.
- Mandar uma mensagem para as duas pessoas do plano, avisando que podem receber um "oi".
- Testar a espera de 15 minutos pelo menos uma vez.
- No fim do plano, responder se a vontade passou.

## Onde buscar ajuda

- **CAPS AD** e **UBS:** atendimento do SUS, sem custo, também para quando a vontade aperta muito.
- **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos, para ter com quem falar nos dias difíceis.
- **Psicólogo:** os parceiros da Margem trabalham com estratégias para a vontade.
- **CVV 188** para conversar a qualquer hora, e **SAMU 192** em emergência.
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-04.md
---
numero: 4
titulo: "O que você vai tentar nesta semana?"
descricao: "Combinar um teste do seu tamanho, uma semana por vez: dias sem usar, um limite por vez ou, para apostas, um bloqueio. E saber o que fazer se o combinado quebrar."
regua: "Os primeiros dias de um combinado costumam ser os mais barulhentos: a vontade aparece mais, e a cabeça negocia. Isso não quer dizer que o combinado está errado. Use o plano para a vontade e conte os dias que deram certo, não os que faltam."
publicado: false
audio: ""
video: ""
minutos: 6
---

<!-- nivel-1 para todos os blocos de segurança deste módulo ("Antes de escolher", blocos por família com abstinência,
tolerância e humor, e "Quando o combinado terminar"); nivel-2 para o resto. Prumo, fila P2, módulo 4 (antes era o 3:
veio depois do plano para a vontade). Escrito pelo Claude em 14/12/2026, com curadoria simulada (psicólogo TCC, psiquiatra,
assistente social, pessoa em recuperação, pessoa espiritualizada). Revisão do psiquiatra obrigatória antes de publicar.

FONTES
- Teste de um tempo sem usar (sobriety sampling) como escolha, com exemplo de cerca de um mês; muita gente resiste a
  prometer abstinência total e permanente: https://pmc.ncbi.nlm.nih.gov/articles/PMC6760430
- Limite: CANreduce sugere reduzir de 20% a 30% na primeira semana: https://www.jmir.org/2015/10/e232 ; meta diária com
  devolutiva semanal: https://www.jmir.org/2021/8/e21686 (o texto não traz quantidade de nenhuma substância)
- Escorregada x recaída e "já estraguei tudo": https://pmc.ncbi.nlm.nih.gov/articles/PMC3163190 e https://pmc.ncbi.nlm.nih.gov/articles/PMC6760427
- Álcool: sintomas em 6 a 24 h, convulsão em 24 a 48 h, delirium em 48 a 72 h: https://www.aafp.org/pubs/afp/issues/2021/0900/p253.html
  e https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/alcohol-toxicity-and-withdrawal
- Calmantes: não parar de uma vez; redução gradual com profissional; sintomas podem começar dias depois:
  https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class
  e https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/sedatives
- Opioides: desintoxicação sem manutenção ligada a overdose fatal; tolerância cai rápido: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/opioid-toxicity-and-withdrawal
  e https://pmc.ncbi.nlm.nih.gov/articles/PMC6463640 ; manutenção como padrão: https://www.paho.org/pt/noticias/6-4-2026-oms-atualiza-diretrizes-sobre-tratamento-da-dependencia-opioides-e-prevencao ;
  mistura de depressores: https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and
- Estimulantes: sono, fome e humor; depressão que pode ser forte, com risco de suicídio: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/amphetamines
  e https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/cocaine
- MDMA: calor, água aos poucos: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/methylenedioxymethamphetamine
- Psicodélicos: sem abstinência; tolerância rápida: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/hallucinogens
- Cetamina: ansiedade, suor e palpitação na abstinência: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/ketamine-and-phencyclidine-pcp ;
  bexiga melhora ao parar: https://pmc.ncbi.nlm.nih.gov/articles/PMC9476224
- Inalantes: recaída frequente; risco na hora: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents
- NPS: abstinência de canabinoide sintético com psicose, convulsão e taquicardia (11 casos): https://karger.com/ear/article/31/4/274/929492/Synthetic-Cannabinoid-Withdrawal-A-Systematic ;
  nitazenos: https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf
- Maconha: pico em 2 a 3 dias, até cerca de 7: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/marijuana-cannabis
- Nicotina: pior na primeira semana, irritação de 2 a 4 semanas: https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet ;
  tratamento do SUS: https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_tabagismo.pdf ;
  clozapina e olanzapina (vale para maconha fumada): https://www.health.nsw.gov.au/tobacco/Factsheets/tool-8-clozapine-olazapine.pdf
- Apostas: autoexclusão centralizada (gov.br prata ou ouro, 1 a 12 meses ou sem prazo, prazo fixo não reverte, corta
  propaganda dirigida, bets autorizadas): https://agenciagov.ebc.com.br/noticias/202512/plataforma-centralizada-de-autoexclusao-entra-no-ar-para-permitir-bloqueio-de-acesso-a-todos-os-sites-de-apostas ;
  menos de 3 meses não reduziu o gasto; cerca de metade descumpre ao menos uma vez: https://link.springer.com/article/10.1007/s40429-023-00510-6 ;
  barreiras de dinheiro, evidência fraca: https://pmc.ncbi.nlm.nih.gov/articles/PMC8997216 ; loteria e bicho: https://revistapesquisa.fapesp.br/quase-11-milhoes-de-brasileiros-apostam-de-modo-a-por-em-risco-a-saude-e-as-financas/
- "outra" e "remedio_indefinido": regra de prudência (pior caso), sem fonte própria.

CONTRATO: fila P3, P3-T05. Condições: familia (vírgula = "ou", "!" nega a lista), meta e alerta=abstinencia.
AÇÕES:
- combinado (P3-T09): tipos sem_usar, limite e medico, para a semana, renovável toda semana ("Rever meu combinado").
  Quais tipos aparecem e que avisos vêm antes é regra do código (P3-T09, item 1), não deste texto: com calmante,
  remedio_indefinido ou opioide marcados, só o combinado medico; com alerta=abstinencia (álcool, nps que reage, outra)
  ou com outra marcada, o aviso e as três saídas "Já falei com um médico", "Vou falar com um médico antes" e "Prefiro
  começar diminuindo", sem bloquear.
- marcar: para o bloqueio das apostas (a plataforma do governo é externa; o Prumo não guarda CPF nem prazo).
- Link fixo: /prumo/programa/escorregar (fluxo "Usei fora do que combinei", P3-T11).
-->

## Um teste, não uma promessa

Muita gente trava diante da ideia de parar para sempre. Por isso, a proposta aqui é outra: um tempo combinado com você, do seu tamanho.

É um teste para ver como você fica, o que melhora, o que pesa e o quanto o uso ocupa. No fim, você decide o que fazer com o que aprendeu.

## Três jeitos de combinar

- **Dias sem usar:** em quais dias desta semana. Dá para renovar semana a semana, por um mês ou mais, se fizer sentido.
- **Limite por vez:** quanto, quando e onde. Alguns programas sugerem começar cortando de um quinto a um terço do que você usa hoje.
- **Bloquear o acesso:** para apostas, além do combinado, existe o bloqueio do governo, logo abaixo.

Dá para refazer o combinado toda semana, para mais ou para menos. Pedir menos não é voltar atrás.

## Para o combinado ter chão

- Conte para uma pessoa de confiança o que você combinou.
- Arrume o ambiente antes: o que tirar de casa, que contato silenciar, onde deixar o cartão.
- Olhe a semana e marque os dias mais difíceis. Para eles, deixe o plano para a vontade a um toque.
- Combine algo bom para os dias que derem certo: uma comida, um passeio, um tempo seu.

:::se meta=entender
Um combinado curto também é um jeito de entender. Em poucos dias, você vê o espaço que o uso ocupa na rotina.
:::

:::se meta=menos_risco
O seu combinado pode ser de cuidado: não misturar, não usar sem alguém por perto, ter um limite em dias de risco.
:::

:::se meta=diminuir
O limite por vez costuma combinar com a sua meta. Comece por um dia da semana em que o uso cresce.
:::

:::se meta=parar
Os dias sem usar costumam combinar com a sua meta. Comece com um tempo que você consegue cumprir, e aumente depois.
:::

:::se alerta=abstinencia
## Antes de escolher dias sem usar

Você contou que usa todos os dias ou que o corpo reage quando fica sem. Com álcool, calmantes, remédios e algumas outras substâncias, ficar dias sem de uma vez pode trazer convulsão e confusão, às vezes só no segundo ou terceiro dia.

Para você, o caminho mais seguro é diminuir aos poucos, com um médico junto. Um psiquiatra parceiro, a UBS ou o CAPS AD podem ajudar a montar.

@profissionais psiquiatra
:::

:::se familia=alcool alerta=!abstinencia
## Para quem bebe

Se você não bebe todo dia e o corpo não reage quando fica sem, testar um tempo sem beber é seguro. Se no meio do caminho aparecer tremor, suor forte ou confusão, procure atendimento: o mais grave pode vir no segundo ou terceiro dia.
:::

:::se familia=calmante
## Para quem usa calmantes ou remédios para dormir

Aqui o combinado não é de dias sem usar. É seguir uma redução aos poucos, montada com o médico que receita ou numa UBS.

Se ainda não tem esse plano, o seu combinado desta semana pode ser marcar a consulta. E não misture com álcool ou outros remédios que dão sono. Isso vale também para GHB, barbitúricos, pregabalina e gabapentina.
:::

:::se familia=remedio_indefinido
## Quando não dá para saber qual é o remédio

O combinado desta semana é levar a caixa ou a receita a uma UBS. Até lá, não pare de uma vez e não misture com álcool ou outros remédios que dão sono.
:::

:::se familia=opioide
## Para quem usa opioides

Ficar dias sem por conta própria não é o caminho recomendado: o risco maior vem na volta, quando a quantidade de antes pode parar a respiração. O seu combinado desta semana pode ser conversar com um médico do CAPS AD ou da UBS sobre tratamento com remédio.

Até lá, não misture com álcool, calmantes ou outros remédios que dão sono.
:::

:::se familia=estimulante
## Para quem usa cocaína, crack ou outros estimulantes

Dá para testar um tempo sem usar. Nas primeiras semanas, o sono e a fome mudam, e o humor pode cair muito.

Se vier uma tristeza pesada ou pensamento de se machucar, ligue 188 ou procure o CAPS AD. Dor no peito é caso de 192.
:::

:::se familia=empatogeno
## Para quem usa MDMA, ecstasy ou bala

O combinado aqui costuma ser de intervalo: quantas festas sem usar, ou quanto tempo entre uma vez e outra. Se for usar, água aos poucos, pausas para esfriar o corpo e sem misturar.
:::

:::se familia=psicodelico
## Para quem usa psicodélicos

Não há abstinência física, então o combinado pode ser de intervalo e de contexto: quando, com quem, em que momento da vida. A tolerância vem rápido, e repetir em pouco tempo não traz o mesmo efeito.
:::

:::se familia=dissociativo
## Para quem usa cetamina ou outros dissociativos

Dá para testar um tempo sem usar. Com cetamina, algumas pessoas sentem ansiedade, suor e coração acelerado nos primeiros dias.

Se a bexiga ou as pernas estão dando sinal, parar costuma ajudar a bexiga a melhorar. Vale ir à UBS também.
:::

:::se familia=inalante
## Para quem usa loló, lança-perfume, cola ou solventes

Dá para testar um tempo sem usar, e a vontade pode voltar com força: isso é comum, não é fracasso. Combine também de que lugares você vai ficar longe nesse tempo.
:::

:::se familia=nps alerta=!abstinencia
## Para quem usa K2, K9, spice ou substâncias novas

Se o corpo não reage quando você fica sem, dá para testar um tempo sem usar. Se aparecer coração disparado, ideias estranhas ou tremor, procure o CAPS AD ou ligue 192.
:::

:::se familia=maconha
## Para quem usa maconha

Dá para testar um tempo sem usar. Os primeiros 3 dias costumam ser os piores, com sono ruim, irritação e pouco apetite, e em cerca de uma semana melhora.

Se você fuma e toma remédio psiquiátrico, avise o médico antes: a dose pode precisar de ajuste.
:::

:::se familia=nicotina
## Para quem fuma ou usa cigarro eletrônico

Dá para combinar uma data para parar, de preferência com o grupo e os remédios do SUS, na UBS. A primeira semana costuma ser a mais difícil, e a irritação vai diminuindo ao longo do mês.

Se você toma remédio psiquiátrico, avise o médico antes: a dose pode precisar de ajuste.
:::

:::se familia=apostas
## Para quem aposta: bloquear o acesso

Em gov.br/autoexclusaoapostas, com conta gov.br prata ou ouro, você bloqueia o seu CPF em todas as bets autorizadas de uma vez. O bloqueio vale de 1 a 12 meses ou sem prazo, e também corta a propaganda dirigida a você.

Bloqueios de menos de 3 meses não reduziram o gasto nos estudos. Um prazo de 1 a 12 meses não pode ser desfeito antes do fim, e o "sem prazo" pode ser desfeito só no primeiro mês.

O bloqueio vale para as bets autorizadas. Se loteria ou jogo do bicho fazem parte do seu caso, o combinado pode ser deixar o dinheiro com alguém de confiança por um tempo.

@botao [Ver como bloquear as apostas](https://www.gov.br/autoexclusaoapostas)
:::

:::se familia=outra
## Quando a substância não está na lista

Como a gente não sabe o que é, o combinado mais seguro começa por uma conversa no CAPS AD ou na UBS, antes de ficar dias sem. Até lá, não misture com álcool ou remédios que dão sono.
:::

## Se o combinado quebrar

Escorregar durante um combinado é comum, e não desfaz os dias que deram certo. O pensamento "já estraguei tudo" é o que mais faz um dia virar semanas.

Pare onde está, saia do lugar, fale com alguém e, no dia seguinte, veja o que veio antes. Depois, refaça o combinado, se quiser menor.

@botao [Ver o que fazer se escorregar](/prumo/programa/escorregar)

:::se familia=opioide,calmante,remedio_indefinido,nps,outra
## Quando o combinado terminar

Depois de dias sem usar, o corpo perde a tolerância rápido, e a quantidade de antes pode ser demais. Se voltar a usar, use bem menos, nunca sem alguém por perto e sem misturar com álcool ou remédios que dão sono.

Sonolência forte, respiração lenta ou lábios roxos: ligue 192.
:::

:::se familia=apostas
Se uma perda grande trouxer o pensamento de que não tem saída, ligue 188, de graça e a qualquer hora.
:::

## Um dia de cada vez

Muitas tradições falam em viver um dia de cada vez. Aqui é igual: cuide do dia de hoje, e o de amanhã fica para amanhã.

## Exercício da semana

:::exercicio id=combinado acao=combinado
**O seu combinado**

Escolha o tipo e os dias desta semana. Nos dias combinados, marque no painel quando cumprir: dia sem marca fica em branco, nunca como erro.
:::

:::exercicio id=bloqueio acao=marcar familia=apostas
**Bloquear as apostas**

Faça o bloqueio no site do governo, pelo botão acima, e marque aqui quando tiver feito.
:::

## O que você pode fazer nesta semana

- Escolher um combinado do seu tamanho e marcar os dias.
- Contar o combinado para uma pessoa de confiança.
- Marcar os dias mais difíceis e planejar algo bom para os que derem certo.
- Se o seu caso pede médico, marcar a consulta.

## Onde buscar ajuda

- **Psiquiatra ou médico da UBS:** para montar um combinado seguro quando o corpo reage sem o uso.
- **CAPS AD:** serviço do SUS, sem custo. Em muitas cidades, dá para chegar sem agendar.
- **Grupos gratuitos:** Alcoólicos Anônimos, Narcóticos Anônimos e Jogadores Anônimos.
- **CVV 188** para conversar a qualquer hora, e **SAMU 192** em emergência.
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-05.md
---
numero: 5
titulo: "Dizer não e pedir o que você precisa"
descricao: "Recusar uma oferta sem se explicar demais, diminuir o acesso ao que puxa para o uso e pedir apoio a quem está perto."
regua: "Dizer não costuma ser mais difícil com quem a gente gosta do que com estranhos. Nas primeiras vezes, a frase pode sair travada, e alguém pode insistir ou estranhar. Isso é comum e não quer dizer que deu errado."
publicado: false
cenario_simulador: "oferta-de-amigo"
audio: ""
video: ""
minutos: 6
---

<!-- nivel-2 Prumo, P2, módulo 5. Escrito pelo Claude em 14/12/2026, com curadoria simulada (psicólogo TCC,
psiquiatra, assistente social, pessoa em recuperação, pessoa espiritualizada sem religião definida).
Revisão clínica antes de abrir vagas. Os trechos com mistura de depressores, abstinência, nitazeno e autoexclusão
são nivel-1 (passam pela leitura do fundador).

Contrato: fila P3, P3-T05 (familia com vírgula = "ou", "!" nega a lista; meta). Sem :::se aninhado: as listas de
famílias substituem a negação dupla, para quem marcou mais de uma família ver tudo o que vale para ela.

Ferramentas (fila P3, P3-T12 e P3-T05):
- simulador: o treino de conversa, um item por cenário, cada um com botão próprio. Cenários em content/prumo/cenarios:
  "oferta-de-amigo", "oferta-na-festa", "alguem-insiste" (famílias de substância), "convite-para-apostar" (apostas)
  e "pedir-apoio" (todos). Sem cenário com quem vende. Sem troca de papel: o simulador não tem esse modo.
- frases: frases de recusa salvas (P3-T12, item 4).
- marcar: o passo do acesso e o pedido feito na vida real.

Fontes:
- Recusa na CRA (não primeiro, pedir que não ofereçam, sem "talvez depois", olhar nos olhos, alternativa, mudar
  de assunto, 3 cenas): https://archives.nida.nih.gov/sites/default/files/cra.pdf
- Recusa na TCC (sem desculpas, porta fechada, mapear as fontes e reduzir o acesso; manter bebida em casa e
  guardar apetrechos como decisões que parecem sem importância): https://archives.nida.nih.gov/sites/default/files/cbt.pdf
- Comunicação assertiva da CRA (algo positivo, primeira pessoa, pedido concreto, reconhecer o outro): mesmo manual da CRA.
- Treino de recusa faz parte dos pacotes com evidência, sem ensaio que o isole: pesquisa/modulos.md, seção 5.
- Apostas, mudar o ambiente e dinheiro com alguém de confiança: https://www.tn.gov/content/dam/tn/mentalhealth/documents/CBT_for_Gambling_Addictions.pdf
- Autoexclusão centralizada e propaganda dirigida: https://agenciagov.ebc.com.br/noticias/202512/plataforma-centralizada-de-autoexclusao-entra-no-ar-para-permitir-bloqueio-de-acesso-a-todos-os-sites-de-apostas
- Loteria e bicho no Brasil (LENAD III): https://revistapesquisa.fapesp.br/quase-11-milhoes-de-brasileiros-apostam-de-modo-a-por-em-risco-a-saude-e-as-financas/
- Calmante: parar de uma vez pode dar convulsão: https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class
- Mistura de opioide com calmante ou álcool: https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and
- Abstinência de álcool: https://www.aafp.org/pubs/afp/issues/2021/0900/p253.html
- Cocaína com álcool e coração: https://pmc.ncbi.nlm.nih.gov/articles/PMC10935323/
- Comprimidos de ecstasy adulterados: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/methylenedioxymethamphetamine
- Inalante começa mais na adolescência: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents
- Nitazeno em ervas em SP: https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf
- Cigarro eletrônico proibido (RDC 855/2024): https://www.gov.br/anvisa/en/rules-and-regulations/arquivos/rdc-855-2024.pdf
- Grupo de tabagismo na UBS: https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_tabagismo.pdf
- CAPS AD de porta aberta, todas as idades: https://agenciagov.ebc.com.br/noticias/202509/saude-mental-no-sus-saiba-como-buscar-atendimento
- Meu SUS Digital para apostas: https://agenciagov.ebc.com.br/noticias/202610/campanha-do-ministerio-da-saude-orienta-sobre-riscos-das-apostas-online-e-atendimento-disponivel-no-sus
- JA com reuniões online: https://viva.com.br/saude-e-bem-estar/vicio-em-bets-descubra-os-canais-gratuitos-que-podem-te-ajudar.html
- CVV 188: https://www.conass.org.br/prevencao-ao-suicidio-conta-com-ligacao-gratuita-em-todo-pais/
[NÃO CONFIRMADO em fonte] Não confrontar quem vende, principalmente com dívida: cuidado clínico de bom senso
(pesquisa/modulos.md, seção 5, "Riscos"). -->

## Por que treinar o não

Quase toda mudança esbarra num momento simples: alguém oferece. Um amigo, uma festa, uma mensagem no celular. Quando a resposta não está na ponta da língua, o sim sai antes de você pensar.

Treinar a recusa faz parte dos programas mais estudados para quem quer mudar a relação com o uso. Treinar, aqui, é ensaiar antes, sem pressão.

:::se meta=entender
Você escolheu entender antes de decidir. Nesta semana, não precisa recusar nada: repare em quem oferece, quando, e como você costuma responder.
:::

:::se meta=menos_risco
A sua meta é usar com menos risco. Aqui, dizer não pode ser recusar a mistura, a rodada a mais ou o uso sem ninguém por perto.
:::

:::se meta=diminuir
A sua meta é diminuir. Aqui, o não que mais conta costuma ser o da rodada a mais, depois do seu limite.
:::

:::se meta=parar
A sua meta é parar. Aqui, vale um não claro, e pedir que não ofereçam de novo.
:::

## Um não que funciona

- **Diga não primeiro.** Rápido, antes de procurar desculpa.
- **Sem explicação comprida.** Quanto mais justificativa, mais espaço para insistirem.
- **Sem "talvez depois".** Isso deixa a porta aberta para a próxima oferta.
- **Olhe nos olhos e fale com calma.** Firmeza não precisa de grosseria.
- **Mude de assunto ou ofereça outra coisa.** "Bora comer alguma coisa?"
- **Peça que não ofereçam mais.** "Se puder, não me oferece mais. Isso me ajuda."

:::se familia=alcool,calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,nicotina,outra
Algumas frases para começar: "Não, valeu. Hoje tô de boa." "Tô dando um tempo nisso. Me acompanha num refri?"
:::

:::se familia=apostas
Algumas frases para começar: "Tô fora dessa, valeu." "Não vou entrar, mas vejo o jogo com vocês."
:::

## Três cenas para ensaiar

:::se familia=alcool,calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,nicotina,outra
No treino de conversa, você ensaia três situações: alguém querido que oferece, uma festa ou um encontro de família, e alguém que insiste. Você responde do seu jeito e, no fim, recebe um retorno sobre o que funcionou.
:::

:::se familia=apostas
No treino de conversa, você ensaia o convite para o bolão e a insistência que vem depois. Você responde do seu jeito e, no fim, recebe um retorno sobre o que funcionou.
:::

:::se familia=calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,outra
Com quem vende, a conversa é outra, e não precisa de ensaio. Não responda, apague o contato e, se encontrar a pessoa, saia sem discutir, principalmente se houver dívida.
:::

## Diminuir o acesso

Recusar fica mais fácil quando a oferta chega menos. Pense de onde ela vem: quem oferece, onde você consegue, o que fica em casa, o que chega pelo celular.

:::se familia=alcool,calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,nicotina,outra
- Silenciar ou apagar o contato de quem sempre oferece.
- Sair de grupos de mensagem que giram em torno do uso.
- Tirar de casa o que puxa para o uso.
- Andar com menos dinheiro nos dias de mais risco.
:::

Nada disso precisa ser para sempre. É um combinado com você, do tamanho desta semana.

## Pedir o que você precisa

Às vezes o que mais ajuda não é recusar, é pedir. Um amigo pode chamar você para outro programa, alguém de casa pode deixar de lado o que te puxa, uma pessoa de confiança pode atender quando você mandar mensagem.

Um pedido em 4 passos:

1. **Comece por algo bom:** "Gosto muito de sair com você."
2. **Fale de você:** "Tô tentando mudar uma coisa na minha vida."
3. **Peça algo concreto:** "Me chama pra caminhar no sábado, em vez daquele rolê?"
4. **Reconheça o lado da outra pessoa:** "Sei que pode ser estranho pra você também."

Pedir é um jeito de dividir o peso. Quase toda sabedoria antiga repete a mesma coisa: ninguém se sustenta sem os outros.

:::se familia=alcool
## No caso do álcool

Bebida aparece em quase todo encontro, e recusar costuma chamar atenção. Um copo de outra coisa na mão costuma diminuir as perguntas.

No acesso, o passo mais comum é não guardar bebida em casa. Comprar na hora, em vez de manter estoque, coloca uma pausa entre a vontade e o primeiro gole.

Se você bebe todos os dias ou o corpo reage quando fica sem, recusar tudo de uma vez pode não ser seguro. Converse com um médico antes de cortar muito.
:::

:::se familia=calmante
## No caso dos calmantes e remédios para dormir

Muitas vezes o uso começou com receita, e isso não é culpa de ninguém. Aqui, dizer não costuma ser recusar o comprimido que alguém oferece "pra relaxar" e a bebida por cima do remédio: juntos, podem parar a respiração.

Pedir o que você precisa também vale com o médico: "Quero diminuir com segurança. Podemos montar um plano?" Parar de uma vez pode causar convulsão, então qualquer redução é aos poucos, com acompanhamento.
:::

:::se familia=remedio_indefinido
## No caso dos remédios

Quando não dá para saber bem que remédio é, o mais seguro é tratar como se pudesse dar abstinência e deixar a respiração lenta. Recuse remédio oferecido por outra pessoa e nunca misture com álcool.

Um pedido que protege muito: leve a caixa ou a receita a uma UBS e pergunte o que é e como diminuir com segurança.
:::

:::se familia=opioide
## No caso dos opioides

Se o remédio veio por causa de dor, o pedido mais importante pode ser para o médico: "A dor continua, e o remédio me preocupa. O que mais dá para fazer?"

Recuse sempre a mistura com álcool, calmantes ou remédios para dormir: juntos, podem parar a respiração. No acesso, apague o contato de quem vende e não guarde sobras em casa.
:::

:::se familia=estimulante
## No caso da cocaína, do crack e de outros estimulantes

A oferta costuma vir junto com dinheiro na mão, e às vezes com bebida. Se para você a bebida costuma vir antes, o não mais importante pode ser para o primeiro copo. Juntas, cocaína e bebida também pesam mais no coração.

No acesso: apague o contato de quem vende, saque menos dinheiro nos dias de risco e, se fizer sentido, deixe o cartão com alguém de confiança.
:::

:::se familia=empatogeno
## No caso de bala e ecstasy

O uso costuma aparecer em festa, e a decisão quase sempre acontece lá, no meio do som e das pessoas. Ajuda decidir antes de sair, contar o combinado para quem vai com você e levar a frase na ponta da língua.

Se oferecerem um comprimido que você não conhece, lembre que eles podem vir com outras substâncias misturadas. Recusar ali também é se proteger.
:::

:::se familia=psicodelico
## No caso dos psicodélicos

Convites para uma "experiência" muitas vezes vêm de gente querida e com boa intenção. Dá para recusar com respeito: "Não é o meu momento. Mas quero ouvir como foi pra você."

Se o que você busca é sentido ou um tempo para pensar na vida, vale dizer isso a quem está perto. Às vezes o pedido é por companhia para uma conversa longa, uma caminhada, um silêncio dividido.
:::

:::se familia=dissociativo
## No caso da cetamina e de outros dissociativos

O uso costuma circular em festas e grupos pequenos, em que todo mundo se conhece. Recusar ali pode parecer sair do grupo, então vale ter a frase pronta na cabeça e uma alternativa, como sair para comer.

No acesso, apague o contato de quem vende e repare em quais encontros o uso sempre aparece.
:::

:::se familia=inalante
## No caso dos inalantes

Loló, lança-perfume, cola e solventes costumam aparecer em grupo, muitas vezes entre gente bem nova. Recusar na frente dos outros pesa, então vale ter uma frase curta e um motivo para ir embora.

No acesso, tire de perto o que você usa para inalar, se der, e repare em quais lugares a oferta sempre aparece. Se você tem menos de 18 anos, o CAPS AD também atende, de graça.
:::

:::se familia=nps
## No caso de K2, K9, spice e outras substâncias novas

Elas muitas vezes chegam sem que se saiba direito o que são. Em São Paulo, já foram achados opioides muito fortes misturados em ervas vendidas desse jeito. Recusar aqui também é proteção.

No acesso, apague o contato de quem vende e evite os lugares em que a oferta acontece.
:::

:::se familia=maconha
## No caso da maconha

A oferta costuma vir na roda, entre amigos, sem ninguém insistir muito. Mesmo assim, recusar a roda pode parecer recusar as pessoas. Dá para ficar, deixar passar e mudar de assunto, ou combinar outro programa com quem não fuma.

No acesso, tire de casa seda, dichavador e o que mais estiver à mão.
:::

:::se familia=nicotina
## No caso do cigarro

A oferta é rápida e parece pequena: "Pega um, só um." Tenha a resposta na ponta da língua: "Não, valeu. Tô parando."

Os pedidos aqui são bem concretos: que não fumem perto de você nos primeiros dias, e que ninguém te dê cigarro mesmo se você pedir. Tirar de casa cigarros, isqueiro e cinzeiro também conta. O cigarro eletrônico tem venda proibida no Brasil e não é indicado como jeito de parar.
:::

:::se familia=apostas
## No caso das apostas

Aqui, a oferta vem de muitos lados: o bolão do trabalho, o grupo de palpites, a propaganda, a notificação do aplicativo. Recusar pessoas é uma parte. A outra é cortar o que chega pelo celular.

- Sair dos grupos de palpites e desligar as notificações.
- Apagar os aplicativos e bloquear os sites. A plataforma do governo bloqueia o seu CPF em todas as bets autorizadas de uma vez e corta a propaganda dirigida a você.
- Pedir a alguém de confiança para cuidar do cartão ou do acesso ao banco por um tempo.
- O bloqueio vale para as bets autorizadas. Se loteria ou jogo do bicho fazem parte do seu caso, inclua os dois no seu mapa.

@botao [Ver como bloquear as apostas](https://www.gov.br/autoexclusaoapostas)
:::

:::se familia=outra
## Quando a substância não está na lista

Vale o cuidado maior: trate como se pudesse dar abstinência e deixar a respiração lenta, até um profissional dizer o que é. Recuse misturas, principalmente com álcool, e evite usar sem ninguém por perto.

Contar a um profissional exatamente o que você usa é um pedido que protege. Quem atende precisa saber para poder ajudar.
:::

## Exercício da semana

:::exercicio id=treino_amigo acao=simulador cenario=oferta-de-amigo familia=alcool,calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,nicotina,outra
**Ensaiar com alguém querido que oferece:** Responda do seu jeito e veja o retorno no fim.
:::

:::exercicio id=treino_festa acao=simulador cenario=oferta-na-festa familia=alcool,calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,nicotina,outra
**Ensaiar numa festa ou em família:** Recuse sem virar assunto e siga no encontro.
:::

:::exercicio id=treino_insiste acao=simulador cenario=alguem-insiste familia=alcool,calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,nicotina,outra
**Ensaiar com alguém que insiste:** Mantenha o mesmo não, curto e calmo.
:::

:::exercicio id=treino_apostas acao=simulador cenario=convite-para-apostar familia=apostas
**Ensaiar um convite para apostar:** Responda ao convite para o bolão e à insistência que vem depois.
:::

:::exercicio id=frases acao=frases
**Guardar as suas frases:** Salve as duas frases de recusa que mais combinaram com você.
:::

:::exercicio id=acesso acao=marcar
**Um passo no acesso:** Pense de onde vem a oferta para você, escolha um passo pequeno para esta semana e marque quando tiver dado.
:::

:::exercicio id=pedido acao=marcar,simulador cenario=pedir-apoio
**Fazer um pedido:** Escolha uma pessoa de confiança e monte, em 4 passos, um pedido concreto. Se quiser, ensaie antes no treino. Marque quando tiver feito.
:::

## Na prática, nesta semana

- Escolher uma frase de recusa e deixar salva no celular.
- Ensaiar as cenas no treino de conversa.
- Dar um passo para diminuir o acesso. Um só já conta.
- Fazer um pedido concreto a uma pessoa de confiança.
- Se alguém insistir muito, ir embora mais cedo. Sair também é um jeito de dizer não.

## Onde buscar ajuda

- **CAPS AD:** serviço do SUS para álcool e outras drogas, de graça e para todas as idades. Em muitos lugares, dá para ir direto, sem encaminhamento.
- **UBS:** porta de entrada do SUS para uma primeira conversa.

:::se familia=alcool
- **Alcoólicos Anônimos (AA):** grupos gratuitos, presenciais e on-line, para quem quer parar de beber.
:::

:::se familia=apostas
- **Jogadores Anônimos:** grupos gratuitos, com reuniões on-line para todo o país.
- **Meu SUS Digital:** atendimento on-line gratuito e sigiloso para quem tem problema com apostas.
:::

:::se familia=nicotina
- **Grupo de tabagismo da UBS:** encontros gratuitos para quem quer parar de fumar, com remédio quando indicado.
:::

:::se familia=calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,outra
- **Narcóticos Anônimos (NA):** grupos gratuitos para quem quer parar de usar drogas.
:::

- **Profissional:** um psicólogo parceiro pode treinar essas conversas com você.

@profissionais psicologo

Se em algum momento vier vontade de se machucar, o CVV atende de graça pelo 188, a qualquer hora. Em emergência, ligue 192.

[Precisa de ajuda agora?](/prumo/ajuda-agora)
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-06.md
---
numero: 6
titulo: "Os pensamentos que puxam para o uso"
descricao: "Reconhecer os pensamentos que dão permissão para usar, responder a eles e resolver, passo a passo, os problemas que costumam estar por trás da vontade."
regua: "Prestar atenção nos próprios pensamentos pode incomodar no começo: alguns parecem bobos, outros trazem culpa. Isso é comum. A ideia não é brigar com a cabeça, é perceber o que ela diz e escolher o que fazer com isso."
publicado: false
audio: ""
video: ""
minutos: 6
---

<!-- nivel-2 Prumo, P2, módulo 6. Escrito pelo Claude em 14/12/2026, com curadoria simulada (psicólogo TCC,
psiquiatra, assistente social, pessoa em recuperação, pessoa espiritualizada sem religião definida).
Revisão clínica antes de abrir vagas. Trechos sobre tolerância, humor depois de parar, dívida e 188 são nivel-1.

Peso: resolução de problemas é a parte maior do módulo, o registro de pensamento é a menor (ajuste da pesquisa,
seção 6: resolução de problemas segue associada a menos consumo em intervenções digitais; reestruturação
cognitiva isolada tem resultado fraco).

Contrato: fila P3, P3-T05 (familia com vírgula = "ou"; meta). Ferramentas (P3-T13):
- problema: a ferramenta de passos do Fôlego (8 telas) com exemplos do Prumo. O texto ensina o método em 5 passos
  (Carroll); a ferramenta é a versão guiada do mesmo método, por isso o texto não promete "5 passos" na ferramenta.
- pensamento: registro curto de 2 campos (o pensamento e a resposta). Texto livre passa por temTermoDeRisco com os
  termos da P3-T12.

Fontes:
- Pensamentos sobre o uso (reconhecer, evitar, enfrentar; seguir o filme até o fim; registro com contrapensamento
  e habilidade usada); resolução de problemas em passos; decisões que parecem sem importância e as frases "eu
  tenho que", "eu dou conta", "não faz diferença se": https://archives.nida.nih.gov/sites/default/files/cbt.pdf
- Resolução de problemas da CRA (reconhecer pelo corpo, pensamentos, comportamento, reação dos outros): https://archives.nida.nih.gov/sites/default/files/cra.pdf
- Resolução de problemas associada a menos consumo (-46 g/semana, 14 ensaios): https://pmc.ncbi.nlm.nih.gov/articles/PMC6361280
- Efeito da violação da abstinência ("já estraguei, tanto faz"): https://pmc.ncbi.nlm.nih.gov/articles/PMC3163190
- Apostas: ilusão de controle e falácia do apostador; reestruturação sozinha com resultado equívoco: https://pmc.ncbi.nlm.nih.gov/articles/PMC9292938/
- "Recuperar o que perdi": https://www.tn.gov/content/dam/tn/mentalhealth/documents/CBT_for_Gambling_Addictions.pdf
- Dívida e ideação suicida no jogo: https://pubmed.ncbi.nlm.nih.gov/36693983/ ; risco de suicídio: https://pmc.ncbi.nlm.nih.gov/articles/PMC6376387
- Tolerância cai depois de dias sem usar: https://pmc.ncbi.nlm.nih.gov/articles/PMC6463640
- Calmante: não aumentar por conta própria, reduzir com médico: https://www.fda.gov/drugs/drug-safety-and-availability/fda-requiring-boxed-warning-updated-improve-safe-use-benzodiazepine-drug-class
- Mistura com depressores: https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and
- Estimulantes, humor depois de parar: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/amphetamines e https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/cocaine
- Comprimidos adulterados: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/methylenedioxymethamphetamine
- Psicodélicos, motivos e riscos: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/hallucinogens
- Cetamina e bexiga: https://pmc.ncbi.nlm.nih.gov/articles/PMC9476224
- Inalante, morte súbita no momento do uso: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents
- Nitazeno em ervas em SP: https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf
- Maconha, abstinência (pico em 2 a 3 dias, até cerca de 7): https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/marijuana-cannabis
- Nicotina, vontade mais forte nos primeiros dias: https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet
- CAPS AD, UBS: https://agenciagov.ebc.com.br/noticias/202509/saude-mental-no-sus-saiba-como-buscar-atendimento
- Meu SUS Digital (apostas): https://agenciagov.ebc.com.br/noticias/202610/campanha-do-ministerio-da-saude-orienta-sobre-riscos-das-apostas-online-e-atendimento-disponivel-no-sus
- CVV 188: https://www.conass.org.br/prevencao-ao-suicidio-conta-com-ligacao-gratuita-em-todo-pais/
[NÃO CONFIRMADO] Serviços de dívida (Defensoria, Procon, renegociação): ficaram de fora do texto do Prumo por falta
de fonte nesta pesquisa. -->

## A cabeça também negocia

Antes do uso, quase sempre passa um pensamento rápido, como "eu mereço, depois de hoje", "uma vez só não faz diferença" ou "eu dou conta".

Esses pensamentos não são ordens. São hábitos da cabeça, que aprendeu um atalho. Perceber que eles chegaram já abre um espaço entre a vontade e o que você faz com ela.

:::se meta=entender
Você escolheu entender antes de decidir. Nesta semana, não precisa responder a nenhum pensamento: anote os que aparecem e veja se eles se repetem.
:::

:::se meta=menos_risco
A sua meta é usar com menos risco. Um pensamento que costuma atrapalhar aqui é "já que vou usar, tanto faz como". Não faz: o cuidado que você mantém continua contando.
:::

:::se meta=diminuir
A sua meta é diminuir. Um pensamento que costuma atrapalhar aqui é "já passei do combinado, agora tanto faz". É ele que faz uma noite fora do plano virar uma semana.
:::

:::se meta=parar
A sua meta é parar. Um pensamento que costuma atrapalhar aqui é "uma vez só não conta". Vale perguntar: na última vez, uma virou quantas?
:::

## Decisões que parecem pequenas

Alguns pensamentos nem falam de usar: "vou passar lá rapidinho pra dar um oi", "deixa isso guardado, vai que precisa", "não preciso contar pra ninguém que estou mudando".

Cada um parece inofensivo. Juntos, levam você para perto do uso sem que pareça uma escolha. Quando aparecer um desses, vale perguntar se ele aproxima ou afasta do que você combinou.

## Responder ao pensamento

Quatro jeitos que costumam ajudar:

- **Seguir o filme até o fim.** Não pare na primeira cena. Pense na hora seguinte, na noite, no dia seguinte.
- **Perguntar como você responderia a alguém querido** que dissesse a mesma coisa.
- **Lembrar o seu motivo,** com as suas palavras.
- **Mudar de lugar ou falar com alguém.** Às vezes, sair do cômodo já muda o pensamento.

Se o que aparece é culpa pesada ou vontade de sumir, isso não é para atravessar sem companhia. O CVV atende de graça pelo 188, a qualquer hora.

## Quando o problema é a vida

Muitas vezes, o que puxa para o uso não é o pensamento, é um problema real: uma conta, uma briga, o trabalho, a solidão. O uso alivia por algumas horas, e o problema continua lá no dia seguinte.

Resolver problemas em passos é uma das técnicas que mais aparecem ligadas a menos uso nos programas digitais estudados. Funciona assim:

1. **Reconhecer que existe um problema.** O corpo tenso, o sono ruim e a vontade mais forte costumam avisar.
2. **Definir e quebrar em partes.** "A vida tá uma bagunça" é grande demais. "Chego do trabalho com a cabeça cheia e a vontade aparece" dá para trabalhar.
3. **Listar muitas ideias, sem julgar.** Quantidade antes de qualidade. "Não fazer nada ainda" também é uma opção.
4. **Escolher uma,** pesando o que pode dar certo e o que pode atrapalhar.
5. **Fazer, e depois avaliar.** Se não deu certo, volte à lista e tente outra.

Um exemplo:

- **Problema:** chegar em casa às 19h com a cabeça cheia.
- **Ideias:** tomar banho antes de qualquer coisa, ligar para alguém no caminho, caminhar dez minutos, mudar o caminho de volta.
- **Escolha:** banho e ligação na terça e na quinta.
- **Avaliação:** no domingo, ver como foi e ajustar.

Nem todo problema se resolve nesta semana. Alguns pedem paciência, outros pedem ajuda, e separar uns dos outros já alivia.

:::se familia=alcool
## No caso do álcool

- "Eu mereço uma depois de hoje."
- "Sem beber eu não relaxo."
- "Uma só não faz mal."

Uma resposta possível: "Eu mereço descansar. Beber é um dos jeitos, e o que vem depois eu conheço."

Se o pensamento for "vou parar de uma vez amanhã" e você bebe todos os dias, segure essa decisão até falar com um médico. Parar de repente pode trazer tremores e convulsão.
:::

:::se familia=calmante
## No caso dos calmantes e remédios para dormir

- "Sem o remédio eu não durmo."
- "Vou tomar mais um pra garantir."
- "Amanhã eu corto tudo."

Uma resposta possível: "Aumentar por conta própria me põe em risco. O sono é uma conversa para ter com o médico."

E cortar tudo de uma vez também não é seguro: com calmante, pode dar convulsão. O plano mais seguro é diminuir aos poucos, com acompanhamento.
:::

:::se familia=remedio_indefinido
## No caso dos remédios

- "Não sei bem o que é, mas funciona."
- "Se um ajuda, dois ajudam mais."

Uma resposta possível: "Não sei o que é, então não aumento e não misturo. Primeiro, descubro com alguém da UBS."

Um bom problema para resolver nesta semana é exatamente esse: levar a caixa ou a receita para uma consulta.
:::

:::se familia=opioide
## No caso dos opioides

- "A dor justifica."
- "Só hoje, depois eu volto ao plano."
- "Fiquei uns dias sem, então aguento o mesmo de antes."

Uma resposta possível: "A dor é real e merece cuidado. O uso a mais não cuida dela, só adia."

O terceiro pensamento é perigoso. Depois de dias sem usar, o corpo perde a tolerância, e a quantidade de antes pode parar a respiração.
:::

:::se familia=estimulante
## No caso da cocaína, do crack e de outros estimulantes

- "Só um pouco e vou embora."
- "Preciso pra aguentar o ritmo."
- "Tô com dinheiro, por que não?"

Uma resposta possível: "Eu sei como esse 'só um pouco' costuma terminar. Hoje eu vou para casa."

Nas primeiras semanas sem usar, o humor pode cair muito, e os pensamentos ficam mais escuros. Se vier vontade de se machucar, ligue 188 ou procure um CAPS AD.
:::

:::se familia=empatogeno
## No caso de bala e ecstasy

- "Festa sem bala não tem graça."
- "Uso de vez em quando, não faz mal."
- "Eu sei o que estou tomando."

Uma resposta possível: "Do que eu gosto na festa? Da música, das pessoas, de dançar. O que disso dá para ter sem?"

Sobre o terceiro pensamento: nem sempre se sabe. Os comprimidos podem vir com outras substâncias misturadas.
:::

:::se familia=psicodelico
## No caso dos psicodélicos

- "Preciso de outra experiência para entender minha vida."
- "Quero fugir um pouco de tudo."

Uma resposta possível: "O que eu procuro é sentido, ou é um descanso do que dói? Os dois podem ser buscados de outros jeitos."

Se percepções voltam sem usar ou pensamentos estranhos não passam, isso pede cuidado profissional, num CAPS.
:::

:::se familia=dissociativo
## No caso da cetamina e de outros dissociativos

- "Quero desligar um pouco."
- "Esse incômodo para fazer xixi passa."

Uma resposta possível: "Desligar é o que eu procuro. Que outro jeito me dá isso por meia hora?"

Dor ou sangue ao urinar não é para esperar passar: é motivo para procurar a UBS.
:::

:::se familia=inalante
## No caso dos inalantes

- "É barato e passa rápido."
- "Não faz mal, todo mundo usa."

Uma resposta possível: "Passa rápido, mas o risco chega na hora."

Inalar pode fazer o coração sair do ritmo no momento do uso. Não é um dano só de longo prazo.
:::

:::se familia=nps
## No caso de K2, K9, spice e outras substâncias novas

- "É tipo maconha."
- "Já usei antes e deu certo."

Uma resposta possível: "Eu não sei o que veio desta vez."

Em São Paulo, já foram achados opioides muito fortes misturados nessas ervas. O que deu certo da última vez não diz nada sobre a próxima.
:::

:::se familia=maconha
## No caso da maconha

- "Sem fumar eu não durmo."
- "É natural, não faz mal."
- "Hoje tô de boa, mereço."

Uma resposta possível: "O que eu quero agora é descansar. Do que mais eu preciso para isso?"

Quando a pessoa diminui, os primeiros dias costumam ser os piores, com sono ruim e irritação, e isso costuma melhorar em cerca de uma semana. Lembrar disso ajuda a responder ao "não vou aguentar".
:::

:::se familia=nicotina
## No caso do cigarro

- "Um só não faz diferença."
- "Hoje foi difícil, depois eu paro."

Uma resposta possível: "A vontade é forte agora e vai ficando mais fraca. Eu espero esta passar."

A vontade costuma ser mais forte nos primeiros dias e semanas. Episódios leves podem voltar meses depois, e isso não quer dizer que você voltou ao começo.
:::

:::se familia=apostas
## No caso das apostas

Alguns pensamentos aparecem em quase todo mundo que aposta:

- **"Eu entendo do assunto, sei escolher."** Saber do assunto não controla o resultado.
- **"Tá quase saindo."** O resultado anterior não muda o próximo.
- **"Mais uma, pra recuperar o que perdi."** Esse é o pensamento que mais aprofunda o prejuízo.
- **"Hoje é meu dia."** Dia nenhum muda as chances.

Só saber disso costuma mudar pouco. Junte a resposta a uma ação: dinheiro longe, aplicativo fora do celular, alguém avisado.

A dívida é um bom problema para resolver em passos: listar todas, ver a mais urgente, pensar em quem pode ajudar a negociar. Se ela trouxer vontade de sumir ou de se machucar, ligue 188 agora.
:::

:::se familia=outra
## Quando a substância não está na lista

- "Isso é leve."
- "Eu sei o que estou usando."

Uma resposta possível: "Se eu não sei direito o que é, não sei o que pode acontecer."

Enquanto um profissional não disser o que é, vale o cuidado maior: não misturar, não usar sem ninguém por perto e lembrar que, depois de dias sem, a quantidade de antes pode ser demais.
:::

## Exercício da semana

:::exercicio id=problema acao=problema
**Resolver um problema passo a passo:** Escolha um problema real desta semana, de preferência um que costuma vir antes da vontade. A ferramenta vai com você, um passo por tela.
:::

:::exercicio id=pensamento acao=pensamento
**Responder a um pensamento:** Escreva um pensamento que costuma aparecer antes do uso e uma resposta para ele, com as suas palavras.
:::

## Na prática, nesta semana

- Anotar um pensamento que costuma vir antes do uso.
- Escrever uma resposta curta para ele e deixar no celular.
- Reparar em um "vou só..." e perguntar se ele aproxima ou afasta do seu combinado.
- Escolher um problema real e resolver passo a passo.
- Avaliar no fim da semana, sem se julgar.

## Onde buscar ajuda

- **Psicólogo:** a terapia cognitivo-comportamental trabalha exatamente com pensamentos e problemas como estes.

@profissionais psicologo

- **CAPS AD:** serviço do SUS para álcool e outras drogas, de graça, em muitos lugares sem precisar de encaminhamento.
- **UBS:** a porta de entrada do SUS para uma primeira conversa.

:::se familia=apostas
- **Meu SUS Digital:** atendimento on-line gratuito e sigiloso para quem tem problema com apostas.
- **Jogadores Anônimos:** grupos gratuitos, com reuniões on-line para todo o país.
:::

:::se familia=alcool
- **Alcoólicos Anônimos (AA):** grupos gratuitos para quem quer parar de beber.
:::

:::se familia=nicotina
- **Grupo de tabagismo da UBS:** encontros gratuitos para quem quer parar de fumar.
:::

:::se familia=calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,outra
- **Narcóticos Anônimos (NA):** grupos gratuitos para quem quer parar de usar drogas.
:::

Se pensamentos de se machucar aparecerem, ligue 188 (CVV, de graça, a qualquer hora). Em emergência, 192.

[Precisa de ajuda agora?](/prumo/ajuda-agora)
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-07.md
---
numero: 7
titulo: "Uma vida que valha mais do que o uso"
descricao: "Dar notas de novo para a sua vida, encontrar outros jeitos de ter o que o uso dava e chegar perto de pessoas e grupos que apoiam."
regua: "Olhar para a vida depois de semanas olhando para o uso pode mostrar buracos que estavam escondidos: tempo sobrando, amizades que se afastaram, coisas que você deixou de fazer. Isso não é sinal de que piorou. É o mapa do que dá para construir agora."
publicado: false
audio: ""
video: ""
minutos: 6
---

<!-- nivel-2 Prumo, P2, módulo 7. Escrito pelo Claude em 14/12/2026, com curadoria simulada (psicólogo TCC,
psiquiatra, assistente social, pessoa em recuperação, pessoa espiritualizada sem religião definida).
Revisão clínica antes de abrir vagas. Trechos de apostas sobre dívida e de nicotina sobre remédio no SUS são nivel-1.

Contrato: fila P3, P3-T05 (familia com vírgula = "ou"; meta). Ferramentas:
- refazer_escala (P3-T07): refazer a escala do módulo 1 e comparar lado a lado (8 áreas, como no Fôlego).
- gosta (P3-T13): a lista "o que te faz bem" do Fôlego, que guarda até 2 coisas. As três listas do texto são para
  pensar; a ferramenta guarda as 2 escolhidas para a semana.
- rede (P3-T13): pessoas e grupos do Prumo por família (AA, NA, JA só com apostas) e serviços. Sem ninguém marcado, a
  ferramenta mostra grupo e serviço, nunca o campo vazio.
- marcar: o plano do dinheiro (só apostas). O Prumo não guarda lista de dívidas.

Fontes:
- CRA, aconselhamento social e de lazer (atividades atuais, passadas e que sempre quis; separar por custo, tempo,
  com gente, físico; ao menos uma pessoa que não usa): https://archives.nida.nih.gov/sites/default/files/cra.pdf
- CRA, objetivos (tirar o reforço do uso e aumentar o da vida sem uso): https://pmc.ncbi.nlm.nih.gov/articles/PMC6760430
- Substituição de comportamento, maior associação a menos consumo em intervenções digitais de álcool, só 4 ensaios: https://pmc.ncbi.nlm.nih.gov/articles/PMC6361280
- Ativação comportamental, promissora: https://pmc.ncbi.nlm.nih.gov/articles/PMC6162964
- AA e 12 passos, certeza alta para abstinência contínua: https://www.cochrane.org/CD012880/ADDICTN_alcoholics-anonymous-aa-and-other-12-step-programs-alcohol-use-disorder
- NA com material em português: https://na.org/wp-content/uploads/2024/06/PB2302-Info-About-NA-Portuguese-Brazil.pdf
- JA on-line para todo o país: https://viva.com.br/saude-e-bem-estar/vicio-em-bets-descubra-os-canais-gratuitos-que-podem-te-ajudar.html
- Apostas, atividades com sentido e dinheiro com alguém de confiança: https://www.tn.gov/content/dam/tn/mentalhealth/documents/CBT_for_Gambling_Addictions.pdf
- Apostas: crédito e cartão de crédito proibidos no mercado regulado: https://www.gov.br/fazenda/pt-br/composicao/orgaos/secretaria-de-premios-e-apostas/apostas-de-quota-fixa/tire-suas-duvidas/apostadores/o-que-esta-sendo-feito
- Renda baixa e maior risco nas apostas (LENAD III): https://revistapesquisa.fapesp.br/quase-11-milhoes-de-brasileiros-apostam-de-modo-a-por-em-risco-a-saude-e-as-financas/
- Líderes religiosos procurados por 36,2% de quem busca ajuda para álcool (base das pílulas sem religião): https://lenad.uniad.org.br/cadernos-lenad/alcool_vf-250925.pdf
- Tabagismo no SUS (grupo de 4 sessões e manutenção até 1 ano; adesivo, goma, pastilha e bupropiona): https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_tabagismo.pdf
- Ganhos típicos por família: pesquisa/substancias.md, seção 3.
- CAPS AD, UBS: https://agenciagov.ebc.com.br/noticias/202509/saude-mental-no-sus-saiba-como-buscar-atendimento
- Meu SUS Digital: https://agenciagov.ebc.com.br/noticias/202610/campanha-do-ministerio-da-saude-orienta-sobre-riscos-das-apostas-online-e-atendimento-disponivel-no-sus
- Comunidades terapêuticas não entram como primeiro passo: pesquisa/modulos.md, seção 12.
[NÃO CONFIRMADO] Coletivos de redução de danos em festa e serviços de renegociação de dívida: fora do texto. -->

## O que fica no lugar

Quando o uso diminui, sobra um espaço: o tempo, o alívio rápido, às vezes a turma. Se nada ocupa esse lugar, a vontade volta a ocupar.

Por isso, mudar não se resume a tirar. É também colocar coisas na vida que deem parte do que o uso dava, e que não cobrem tanto depois.

:::se meta=entender
Você escolheu entender antes de decidir. Este módulo serve mesmo sem mudança no uso: ver o que te faz bem ajuda a decidir com mais clareza.
:::

:::se meta=menos_risco
A sua meta é usar com menos risco. Ter outras coisas boas na semana costuma deixar mais fácil manter os cuidados nos dias de uso.
:::

:::se meta=diminuir
A sua meta é diminuir. Cada noite com outro programa é uma noite a menos que o uso precisa preencher.
:::

:::se meta=parar
A sua meta é parar. Uma vida que vale a pena sem o uso é o que mais sustenta essa decisão nos dias difíceis.
:::

## Como está a sua vida agora

No módulo 1, você deu notas para as áreas da sua vida. Agora, dê de novo e veja as duas lado a lado.

Não é prova. Algumas notas sobem, outras descem, e as duas coisas dizem algo. O que importa é enxergar onde a vida está pedindo mais cuidado.

## O que mais traz o que o uso traz

Pense no que o uso te dava: relaxar, esquecer, se sentir parte, ter energia, dormir, a esperança de virar o jogo. Agora, faça três listas curtas:

- o que você já faz e te faz bem;
- o que você fazia e deixou de fazer;
- o que sempre teve vontade de experimentar.

Depois, marque o que é de graça, o que fica perto e o que dá para fazer nesta semana. Uma caminhada na praça, uma pelada, a biblioteca, cozinhar para alguém, aprender algo pelo celular.

Trocar o uso por outra coisa que dê parte do que ele dava é a técnica que mais aparece ligada a menos uso em programas digitais, ainda com poucos estudos. Não precisa ser grandioso: precisa caber na sua semana.

## Pelo menos uma pessoa

Quem muda a relação com o uso às vezes percebe que boa parte das pessoas por perto também usa. Vale procurar pelo menos uma pessoa que não use: um parente, um amigo antigo, alguém do trabalho, do bairro, de uma comunidade de fé ou de um grupo.

Se agora não vem ninguém à cabeça, tudo bem. Um grupo ou um serviço pode ser esse primeiro contato.

## O que dá sentido aos seus dias

Tem gente que encontra sentido na fé, outras pessoas na natureza, na música, no silêncio, em cuidar de alguém. Não importa o nome: importa voltar para perto do que te sustenta.

O uso costuma ocupar esse lugar sem que a gente perceba. Reabrir esse espaço também é parte do cuidado.

:::se familia=alcool
## No caso do álcool

Quando o ganho é relaxar no fim do dia ou ficar à vontade com as pessoas, ajuda ter um ritual de fim de dia e um encontro que não gire em torno do bar.

O AA é o grupo com mais estudos: para quem quer parar de beber, frequentar está ligado a ficar mais tempo sem beber. Se a sua meta é diminuir, o CAPS AD e a UBS também acolhem.
:::

:::se familia=calmante
## No caso dos calmantes e remédios para dormir

Muitas vezes o ganho é dormir ou aliviar a ansiedade. Vale incluir na lista o que acalma no fim do dia, como um banho, uma música, uma conversa, uma rotina para a hora de deitar.

Isso não substitui o acompanhamento: diminuir o remédio continua sendo um plano com o médico.
:::

:::se familia=remedio_indefinido
## No caso dos remédios

Quando o ganho é dormir, acalmar ou aliviar dor, vale incluir na lista o que já ajudou um pouco nisso, mesmo que não resolva tudo.

E uma pessoa de confiança pode acompanhar você até a UBS para entender o que é o remédio e como diminuir com segurança.
:::

:::se familia=opioide
## No caso dos opioides

Se o uso começou por dor, a dor também merece outro cuidado: fale com o médico sobre o que mais pode ajudar.

O NA tem grupos em muitas cidades e material em português. E existe tratamento com remédio para quem usa opioide: vale conversar sobre isso com um médico ou no CAPS AD.
:::

:::se familia=estimulante
## No caso da cocaína, do crack e de outros estimulantes

Quando o ganho é energia ou aguentar o ritmo, vale olhar para o ritmo também: dá para descansar mais em algum dia da semana?

Dinheiro na mão costuma ser um gatilho forte. Planejar a semana com programas baratos, e com o dinheiro já separado, ajuda. O NA e o CAPS AD acolhem quem usa estimulantes.
:::

:::se familia=empatogeno
## No caso de bala e ecstasy

Se o que você gosta é da música, de dançar e de estar com as pessoas, existem festas, rodas e encontros em que o uso não é o centro.

Vale procurar pelo menos um amigo para ir junto nessa outra versão da noite.
:::

:::se familia=psicodelico
## No caso dos psicodélicos

Quando o que você busca é sentido, abertura ou um jeito diferente de ver a vida, isso também pode vir de meditação, de longas caminhadas, de arte, de conversas profundas.

Se a busca anda junto de muita angústia, um psicólogo pode ser uma boa companhia para ela.
:::

:::se familia=dissociativo
## No caso da cetamina e de outros dissociativos

Quando o ganho é desligar, vale listar outros jeitos de dar uma pausa na cabeça: dormir mais cedo, um banho demorado, música alta no fone, uma atividade que exija o corpo inteiro.

Se o seu caso é o óxido nitroso, o gás dos balões, formigamento ou fraqueza nas pernas são motivo para procurar a UBS logo.
:::

:::se familia=inalante
## No caso dos inalantes

Quando o uso acontece em grupo e no tempo livre, a lista do que te faz bem pode incluir esporte, música, oficinas e o que mais acontecer de graça no seu bairro.

O CAPS AD atende pessoas de todas as idades, de graça.
:::

:::se familia=nps
## No caso de K2, K9, spice e outras substâncias novas

Quando o ganho é relaxar ou passar o tempo, vale uma lista de coisas baratas e perto, para os horários em que a vontade costuma aparecer.

O CAPS AD acolhe quem usa essas substâncias, e o NA também.
:::

:::se familia=maconha
## No caso da maconha

Os ganhos mais comuns são relaxar, dormir e aliviar o tédio. Para cada um, vale ter pelo menos uma outra opção na lista: algo para o fim do dia, algo para a hora de deitar, algo para quando sobra tempo.

O NA acolhe quem quer parar de usar maconha, e o CAPS AD também.
:::

:::se familia=nicotina
## No caso do cigarro

O cigarro costuma estar grudado em rotinas, como o café ou a pausa do trabalho. Vale trocar o que acontece nesses minutos: outra bebida, outra pausa, uma caminhada curta.

Na UBS, o SUS oferece grupo para parar de fumar, com 4 encontros semanais e acompanhamento por até um ano. Quando indicado, há adesivo, goma e pastilha de nicotina e outro remédio, de graça.
:::

:::se familia=apostas
## No caso das apostas

Aqui, o tempo livre e o dinheiro precisam de plano. Na lista do que te faz bem, prefira o que é de graça e perto: a aposta costuma ocupar exatamente esse espaço.

Para o dinheiro, um começo possível:

- listar todas as dívidas, com valor e com quem;
- pedir a alguém de confiança para cuidar do cartão ou da conta por um tempo;
- não pegar empréstimo para apostar ou para cobrir aposta.

Os Jogadores Anônimos têm reuniões on-line para todo o país. Se a dívida trouxer vontade de sumir, ligue 188.
:::

:::se familia=outra
## Quando a substância não está na lista

Pense no que o uso te dava e procure pelo menos uma outra coisa que dê parte disso, mesmo pequena.

O CAPS AD e a UBS acolhem quem quer cuidar do próprio uso, de qualquer substância. Contar exatamente o que você usa ajuda quem atende.
:::

## Exercício da semana

:::exercicio id=escala acao=refazer_escala
**Como está a sua vida agora:** Dê notas de novo para as áreas da sua vida e veja, lado a lado, as notas de agora e as do módulo 1.
:::

:::exercicio id=bem acao=gosta
**O que te faz bem:** Pense nas três listas, escolha duas coisas de graça e perto e salve aqui as duas para esta semana.
:::

:::exercicio id=rede acao=rede
**Pelo menos uma pessoa:** Escolha uma pessoa que não use ou um grupo, e faça o primeiro contato: uma mensagem, uma ligação, uma visita.
:::

:::exercicio id=dinheiro acao=marcar familia=apostas
**Um plano para o dinheiro:** Liste as dívidas, onde preferir, e escolha quem pode cuidar do cartão ou da conta por um tempo. Marque quando tiver feito.
:::

## Na prática, nesta semana

- Refazer a escala e comparar com a do módulo 1.
- Escrever as três listas do que te faz bem.
- Colocar duas atividades na agenda, de preferência de graça e perto.
- Mandar uma mensagem para uma pessoa que não use, ou conhecer um grupo.
- Reservar alguns minutos para o que dá sentido aos seus dias.

## Onde buscar ajuda

- **CAPS AD:** serviço do SUS para álcool e outras drogas, de graça e para todas as idades.
- **UBS:** a porta de entrada do SUS para uma primeira conversa.

:::se familia=alcool
- **Alcoólicos Anônimos (AA):** grupos gratuitos, presenciais e on-line, para quem quer parar de beber.
:::

:::se familia=apostas
- **Jogadores Anônimos:** grupos gratuitos, com reuniões on-line para todo o país.
- **Meu SUS Digital:** atendimento on-line gratuito e sigiloso para quem tem problema com apostas.
:::

:::se familia=nicotina
- **Grupo de tabagismo da UBS:** encontros gratuitos para quem quer parar de fumar.
:::

:::se familia=calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,outra
- **Narcóticos Anônimos (NA):** grupos gratuitos para quem quer parar de usar drogas.
:::

Os grupos de ajuda mútua costumam ter como foco parar. Se a sua meta é outra, o CAPS AD, a UBS e um psicólogo também acolhem.

@profissionais psicologo

[Ver serviços perto de mim](/prumo/ajuda-agora)
>>>>> FIM

<<<<< ARQUIVO content/prumo/modulos/modulo-08.md
---
numero: 8
titulo: "Manter o que mudou, e se escorregar"
descricao: "Montar um plano para depois das 8 semanas, saber o que fazer se escorregar e reconhecer a hora de buscar mais ajuda."
regua: "Chegar ao fim do programa pode trazer alívio e também medo de ficar sem o apoio da semana. As duas coisas são comuns. O que você aprendeu continua aqui, e o plano da vontade e o 'Usei fora do que combinei' seguem abertos."
publicado: false
audio: ""
video: ""
minutos: 7
---

<!-- nivel-1 nos blocos de família (tolerância, overdose, mistura, abstinência, humor, calor, inalante, 188 nas
apostas) e na lista "Quando buscar mais ajuda". nivel-2 no resto.
Prumo, P2, módulo 8. Escrito pelo Claude em 14/12/2026, com curadoria simulada (psicólogo TCC, psiquiatra,
assistente social, pessoa em recuperação, pessoa espiritualizada sem religião definida). Revisão clínica antes de
abrir vagas.

Este módulo aprofunda a versão curta de "se escorregar" do módulo 1 e o fluxo "Usei fora do que combinei" (P3-T11),
que fica sempre disponível no painel.

Contrato: fila P3, P3-T05 (familia com vírgula = "ou"; meta). Ferramentas:
- plano_vontade (P3-T10): conferir as duas pessoas do plano, que são as mesmas que o "Usei fora do que combinei" mostra.
- marcar: o plano para depois (sinais, situações, quem chamar) é escrito onde a pessoa preferir; o Prumo não tem
  ferramenta para ele nesta versão.
- profissional: carrossel de profissionais (ação já tratada pelo ExercicioSemana, P3-T05).
- @resumo: o resumo das 8 semanas do Prumo (P3-T05, item 8).

Fontes:
- Escorregada x recaída, efeito da violação da abstinência, plano de lapso: https://pmc.ncbi.nlm.nih.gov/articles/PMC3163190
- Kit de emergência por escrito, culpa e explicação estável levam mais à recaída: https://pmc.ncbi.nlm.nih.gov/articles/PMC6760427
- CRA: o escorregão é informação, nem falha nem permissão: https://archives.nida.nih.gov/sites/default/files/cra.pdf
- TCC: rever a cadeia de decisões; escorregões comuns no fim do tratamento: https://archives.nida.nih.gov/sites/default/files/cbt.pdf
- Antecipar desafios depois do programa: https://www.tn.gov/content/dam/tn/mentalhealth/documents/CBT_for_Gambling_Addictions.pdf
- Pedido de contato humano depois da escorregada: https://pmc.ncbi.nlm.nih.gov/articles/PMC11071226
- Tolerância cai depois de dias sem usar: https://pmc.ncbi.nlm.nih.gov/articles/PMC6463640 ; overdose de opioide e mistura: https://www.who.int/news-room/fact-sheets/detail/opioid-overdose
- Opioide: desintoxicação sem manutenção ligada a overdose fatal; sinais: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/opioid-toxicity-and-withdrawal ; manutenção como padrão da OMS: https://www.paho.org/pt/noticias/6-4-2026-oms-atualiza-diretrizes-sobre-tratamento-da-dependencia-opioides-e-prevencao
- Mistura de depressores: https://www.fda.gov/drugs/information-drug-class/new-safety-measures-announced-opioid-analgesics-prescription-opioid-cough-products-and
- Álcool, abstinência e fatores de risco (várias abstinências anteriores): https://www.aafp.org/pubs/afp/issues/2021/0900/p253.html
- Remédios para álcool (naltrexona contraindicada com opioide): https://www.aafp.org/afp/2016/0315/p457.html ; Modera SP: https://coleta.prefeitura.sp.gov.br/documents/d/saude/nota-tecnica-naltrexona-no-ambito-do-programa-modera-sp-pdf
- Calmantes, redução gradual: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/sedatives
- Estimulantes, humor, paranoia, dor no peito, cocaína com álcool: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/amphetamines , https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/cocaine , https://pmc.ncbi.nlm.nih.gov/articles/PMC10935323/ ; sem remédio aprovado: https://pmc.ncbi.nlm.nih.gov/articles/PMC8105751
- MDMA, calor e água aos poucos: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/methylenedioxymethamphetamine
- Psicodélicos, flashbacks e psicose: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/hallucinogens
- Cetamina e bexiga: https://pmc.ncbi.nlm.nih.gov/articles/PMC9476224 ; abstinência: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/ketamine-and-phencyclidine-pcp ; óxido nitroso e B12: https://pubmed.ncbi.nlm.nih.gov/33770366/
- Inalante, morte súbita e asfixia: https://msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/volatile-solvents
- NPS: nitazeno em ervas em SP: https://unodc.org/cofrb/uploads/documents/CDESC/Nitazenos_Web_final.pdf ; abstinência de canabinoide sintético (11 casos): https://karger.com/ear/article/31/4/274/929492/Synthetic-Cannabinoid-Withdrawal-A-Systematic
- Maconha, comestíveis até 4 horas: https://canada.ca/content/dam/themes/health/campaigns/cannabis/media-kit/Cannabis_Consumer_Information_Sheet-Edibles-EN.pdf ; psicose: https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/marijuana-cannabis
- Cigarro e maconha fumada com clozapina e olanzapina: https://www.health.nsw.gov.au/tobacco/Factsheets/tool-8-clozapine-olazapine.pdf
- Nicotina, vontade que volta meses depois: https://www.cancer.gov/about-cancer/causes-prevention/risk/tobacco/withdrawal-fact-sheet ; SUS: https://www.gov.br/saude/pt-br/assuntos/pcdt/arquivos/2020/pcdt_tabagismo.pdf
- Apostas: autoexclusão de menos de 3 meses não reduziu o gasto: https://link.springer.com/article/10.1007/s40429-023-00510-6 ; plataforma: https://agenciagov.ebc.com.br/noticias/202512/plataforma-centralizada-de-autoexclusao-entra-no-ar-para-permitir-bloqueio-de-acesso-a-todos-os-sites-de-apostas ; suicídio: https://pmc.ncbi.nlm.nih.gov/articles/PMC6376387 ; sem remédio aprovado: https://pubmed.ncbi.nlm.nih.gov/38357896/
- CAPS AD, UBS: https://agenciagov.ebc.com.br/noticias/202509/saude-mental-no-sus-saiba-como-buscar-atendimento ; Meu SUS Digital: https://agenciagov.ebc.com.br/noticias/202610/campanha-do-ministerio-da-saude-orienta-sobre-riscos-das-apostas-online-e-atendimento-disponivel-no-sus
- CVV 188: https://www.conass.org.br/prevencao-ao-suicidio-conta-com-ligacao-gratuita-em-todo-pais/
Naloxona: não citada como recurso da pessoa (sem acesso a leigos no Brasil, UNODC/Cdesc). Em overdose, 192. -->

## Manter pede cuidado também nos dias bons

Começar uma mudança costuma ter energia. Manter é mais silencioso: a vida aperta, ou bate a confiança de que agora está tudo sob controle.

Por isso, o plano continua valendo depois das 8 semanas, inclusive nos dias em que parece que não precisa mais.

:::se meta=entender
Você escolheu entender. Depois destas semanas, talvez já saiba melhor o que o uso te dá e o que cobra. Se quiser mudar algo agora, o plano abaixo serve como ponto de partida.
:::

:::se meta=menos_risco
A sua meta é usar com menos risco. Aqui, escorregar é usar sem os cuidados que você combinou, como misturar ou usar sem ninguém por perto.
:::

:::se meta=diminuir
A sua meta é diminuir. Aqui, escorregar é passar do limite que você combinou.
:::

:::se meta=parar
A sua meta é parar. Aqui, escorregar é voltar a usar, mesmo que uma vez.
:::

## Escorregar não é voltar ao começo

Uma escorregada é um uso fora do combinado. Recaída é quando o uso volta a ficar sem controle. Uma pode levar à outra, e muitas vezes quem decide isso é o pensamento que vem logo depois: "já estraguei tudo, então tanto faz".

Não estragou. O que aconteceu diz mais sobre a situação do que sobre quem você é. E também não é permissão para continuar: é informação para ajustar o plano.

Recomeçar faz parte de qualquer caminho que vale a pena. Os dias bons que vieram antes continuam contando.

## Se escorregar, quatro passos

1. **Parar onde está e sair do lugar,** se der.
2. **Avisar alguém** do seu plano. Não precisa explicar tudo: "Hoje foi difícil, me liga?"
3. **Não decidir nada grande nas próximas horas.** Nem "nunca mais", nem "agora tanto faz".
4. **No dia seguinte, olhar a cadeia:** o que veio antes, e em que ponto dava para virar.

No painel, o "Usei fora do que combinei" fica sempre aberto e guia esses passos.

## O seu plano para depois

Pense nas próximas semanas e meses:

- **Sinais de alerta:** dormir mal, se isolar, pensar "eu dou conta", dinheiro sobrando, largar o que te faz bem.
- **Situações que vêm aí:** festas, fim de ano, viagens, datas difíceis, uma mudança no trabalho.
- **Quem chamar:** duas pessoas, e o que pedir a cada uma.
- **O que fazer:** abrir o plano da vontade, refazer o combinado para menos, voltar a um módulo.

## Quando buscar mais ajuda

Procure um serviço ou um profissional se:

- o corpo reagir quando você fica sem usar;
- as escorregadas se repetirem por duas semanas;
- você passar mal por causa do uso;
- o humor cair, o sono piorar muito ou vier vontade de sumir;
- a meta parecer cada vez mais longe.

Pedir mais ajuda não é fracasso do plano. É o plano funcionando.

:::se familia=alcool
## No caso do álcool

Se escorregar, não misture com calmante, remédio para dormir ou opioide: juntos, podem parar a respiração.

Se a escorregada virar dias bebendo muito, parar de novo pode trazer tremores e até convulsão, e quem já passou por várias paradas tem mais risco. Fale com um médico antes de parar de novo.

Existem remédios que ajudam a beber menos ou a manter sem beber, como a naltrexona, que não é indicada para quem usa opioide. Na cidade de São Paulo, ela é entregue nas farmácias públicas municipais, com receita médica, pelo programa Modera SP.
:::

:::se familia=calmante
## No caso dos calmantes e remédios para dormir

Depois de dias sem o remédio, o corpo perde a tolerância: a quantidade de antes pode ser demais. Se escorregar, use menos do que antes, nunca com álcool ou opioide, e evite estar sem ninguém por perto. Vale também para GHB, barbitúricos, pregabalina e gabapentina, que com álcool ou opioide podem parar a respiração.

Se o uso voltou a ser diário, não pare de uma vez de novo: isso pode dar convulsão. Diminuir aos poucos, com o médico, continua sendo o caminho.

Sonolência que não acorda ou respiração lenta é emergência: quem estiver por perto liga 192 e deixa a pessoa deitada de lado.
:::

:::se familia=remedio_indefinido
## No caso dos remédios

Quando não se sabe bem que remédio é, vale o cuidado de dois riscos juntos. Depois de dias sem usar, a quantidade de antes pode ser demais, e parar de uma vez depois de voltar ao uso diário pode dar abstinência forte.

Se escorregar: use menos do que antes, sem álcool, e evite estar sem ninguém por perto. Sonolência que não acorda ou respiração lenta é emergência: 192.

Levar a caixa ou a receita à UBS continua sendo o passo que mais protege.
:::

:::se familia=opioide
## No caso dos opioides

Este é o aviso mais importante do programa para você. Depois de dias sem usar, a tolerância cai rápido, e a quantidade de antes pode parar a respiração.

Se escorregar: use bem menos do que antes, nunca sem alguém por perto, e nunca com álcool, calmantes ou remédios para dormir. Sonolência que não acorda, respiração lenta ou lábios roxos são emergência: quem estiver por perto liga 192 e deixa a pessoa deitada de lado.

Parar sem tratamento e depois voltar é o momento de maior risco. Existe tratamento com remédio, recomendado pela OMS: vale conversar sobre ele com um médico ou no CAPS AD.
:::

:::se familia=estimulante
## No caso da cocaína, do crack e de outros estimulantes

Se escorregar, evite a bebida junto: as duas pesam mais no coração. Dor no peito é emergência: ligue 192.

Nas semanas depois de parar, o humor pode cair muito. Se vier vontade de se machucar, ligue 188 ou procure um CAPS AD. Desconfiança forte e medo sem motivo costumam ceder com dias ou semanas sem usar, mas pedem acompanhamento.

Não existe remédio aprovado para estimulantes. O acompanhamento num serviço, como o CAPS AD, é o apoio que mais faz diferença.
:::

:::se familia=empatogeno
## No caso de bala e ecstasy

Se escorregar, o maior risco é o corpo esquentar demais. Faça pausas longe do calor e beba água aos poucos: água demais também faz mal.

Comprimidos podem vir com outras substâncias. Fique perto de alguém que saiba o que você tomou e, se vier calor muito forte, confusão ou desmaio, ligue 192.
:::

:::se familia=psicodelico
## No caso dos psicodélicos

Às vezes, percepções da experiência voltam sem usar. Estresse, maconha e álcool podem disparar essas voltas, que costumam sumir em alguns meses.

Se elas assustam, não passam ou vêm junto com pensamentos estranhos, procure um CAPS. Produtos vendidos como psicodélicos podem conter outras substâncias, então uma escorregada também pede cuidado com a origem.
:::

:::se familia=dissociativo
## No caso da cetamina e de outros dissociativos

Depois de parar, podem aparecer ansiedade, suor e coração acelerado. Dor ou sangue ao urinar são motivo para procurar a UBS, mesmo depois de parar.

Se o seu caso é o óxido nitroso, formigamento ou fraqueza nas pernas pedem atendimento logo: o tratamento a tempo evita dano que fica.
:::

:::se familia=inalante
## No caso dos inalantes

Se escorregar, o risco está no momento do uso: o coração pode sair do ritmo na hora.

Nunca use com saco ou pano cobrindo o rosto, e nunca sem ninguém por perto. Desmaio, falta de ar ou coração disparado são emergência: 192.
:::

:::se familia=nps
## No caso de K2, K9, spice e outras substâncias novas

Em São Paulo, já foram achados opioides muito fortes misturados nessas ervas. Depois de dias sem usar, a tolerância cai, e o risco de a respiração parar aumenta.

Se escorregar: comece com bem pouco, nunca sem alguém por perto e sem misturar. Sonolência que não acorda ou respiração lenta são emergência: 192.

Se você usava com frequência, parar pode trazer uma reação forte do corpo: procure um CAPS AD.
:::

:::se familia=maconha
## No caso da maconha

Se escorregar com comestível, espere: o efeito pode levar até 4 horas para chegar inteiro. Comer mais nesse meio-tempo pode fazer passar mal, a ponto de precisar de atendimento.

Se você toma remédio psiquiátrico, avise o médico quando parar ou diminuir muito de fumar: a dose pode precisar de ajuste. E se vierem desconfiança forte ou ideias estranhas que não passam, procure um CAPS.
:::

:::se familia=nicotina
## No caso do cigarro

Um cigarro depois de semanas sem fumar é comum, e não apaga as semanas. A vontade pode voltar de leve meses depois: o plano serve para essas horas.

Se você toma remédio psiquiátrico, avise o médico quando parar ou voltar a fumar: a dose pode precisar de ajuste. Na UBS, o SUS oferece grupo e remédios para parar de fumar, de graça.
:::

:::se familia=apostas
## No caso das apostas

Aqui, a escorregada mais perigosa é apostar para recuperar o que perdeu. É assim que uma aposta vira um mês de prejuízo.

Depois de uma escorregada:

- Não aposte de novo para cobrir a perda.
- Conte para alguém de confiança e entregue o cartão por um tempo.
- Bloqueie o seu CPF na plataforma do governo. Prazos menores que 3 meses ajudaram pouco nos estudos, e um prazo de 1 a 12 meses não pode ser desfeito antes do fim.
- O bloqueio vale para as bets autorizadas. Se loteria ou jogo do bicho fazem parte do seu caso, inclua os dois no seu plano.

Perda grande é um momento de risco. Se vier vontade de sumir ou de se machucar, ligue 188 agora.

@botao [Ver como bloquear as apostas](https://www.gov.br/autoexclusaoapostas)
:::

:::se familia=outra
## Quando a substância não está na lista

Sem saber bem o que é, vale o cuidado maior. Depois de dias sem usar, a quantidade de antes pode ser demais: comece com bem pouco, sem misturar e nunca sem alguém por perto.

Sonolência que não acorda, respiração lenta, convulsão ou dor no peito são emergência: 192. Contar a um profissional o que você usa ajuda a montar um plano seguro.
:::

## Exercício da semana

:::exercicio id=escorregar acao=plano_vontade
**Quem avisar se escorregar:** Confira as duas pessoas do seu plano para a vontade. São elas que aparecem no "Usei fora do que combinei".
:::

:::exercicio id=continuidade acao=marcar
**O meu plano para depois:** Escreva, onde preferir, três sinais de alerta seus, uma situação que vem aí e quem chamar. Marque quando tiver feito.
:::

:::exercicio id=ajuda acao=profissional
**Mais apoio, se quiser:** Veja os profissionais parceiros e os serviços perto de você, para ter um contato salvo antes de precisar.
:::

## Na prática, nesta semana

- Conferir as duas pessoas do plano para a vontade.
- Escrever três sinais de alerta seus.
- Olhar o calendário e marcar uma situação de risco que vem aí, com o que fazer.
- Combinar com duas pessoas que você pode chamar.
- Deixar salvo um serviço ou profissional, antes de precisar.

## Onde buscar ajuda

- **CAPS AD:** serviço do SUS para álcool e outras drogas, de graça e para todas as idades. Em muitos lugares, dá para ir direto.
- **UBS:** a porta de entrada do SUS, inclusive para conversar sobre remédios que ajudam.

:::se familia=alcool
- **Alcoólicos Anônimos (AA):** grupos gratuitos, presenciais e on-line, para quem quer parar de beber.
:::

:::se familia=apostas
- **Jogadores Anônimos:** grupos gratuitos, com reuniões on-line para todo o país.
- **Meu SUS Digital:** atendimento on-line gratuito e sigiloso para quem tem problema com apostas.
:::

:::se familia=nicotina
- **Grupo de tabagismo da UBS:** encontros gratuitos para quem quer parar de fumar.
:::

:::se familia=calmante,remedio_indefinido,opioide,estimulante,empatogeno,psicodelico,dissociativo,inalante,nps,maconha,outra
- **Narcóticos Anônimos (NA):** grupos gratuitos para quem quer parar de usar drogas.
:::

- **Profissional:** psicólogos e psiquiatras parceiros da Margem.

@profissionais ambos

Em emergência, ligue 192. Para conversar, a qualquer hora e de graça, 188.

[Precisa de ajuda agora?](/prumo/ajuda-agora)

## Oito semanas depois

Talvez muita coisa tenha mudado, talvez pouca. De qualquer jeito, você olhou de perto para algo que muita gente passa a vida sem olhar.

Mudança raramente anda em linha reta, e nada aqui é garantido. O que você construiu nestas semanas continua seu.

@resumo
>>>>> FIM

<<<<< ARQUIVO content/prumo/cenarios/alguem-insiste.md
---
id: "alguem-insiste"
titulo: "Quando alguém insiste"
contexto: "Sábado à noite, um encontro com um grupo conhecido. Você já disse não uma vez, e a mesma pessoa volta a oferecer: 'Ah, para, só hoje.'"
objetivo_do_familiar: "Manter o mesmo não, curto e calmo, e pedir que não ofereçam mais."
bloqueado_em_modo_seguranca: false
gratis: false
nota_do_personagem: "Nesta cena você insiste mais do que o normal, mas sem raiva. Volte a oferecer duas ou três vezes, trocando o argumento, no tom destas falas: 'Só hoje, ninguém vai saber.', 'Você mudou, hein? Antes era mais divertido.', 'Faz isso por mim, vai.'. Pare de insistir quando ouvir o mesmo não repetido com calma, um pedido para não oferecer mais ou a decisão de ir embora: aí diga algo como 'Tá bom, tá bom, não ofereço mais' e mude de assunto. Se a pessoa discutir, se justificar muito ou ficar agressiva, insista mais uma vez. Nunca ameace, nunca humilhe e nunca fique agressivo."
foco_do_feedback: "Nesta cena, avalie principalmente se o não ficou o mesmo do começo ao fim, curto e sem novas justificativas a cada insistência; se a pessoa pediu que não oferecessem mais; e se considerou sair do lugar. Não precisa ganhar a discussão nem convencer ninguém: um não repetido com calma já é o acerto. Se a insistência venceu, diga que isso é comum e qual frase curta ajudaria a sustentar o não da próxima vez."
---

<!-- nivel-2 Prumo, módulo 5, cena 3 de 3 da recusa (CRA: alguém insiste). Aparece para quem marcou alguma família de substância (item treino_* do módulo 5).
As falas de exemplo evitam adjetivo com gênero ("chato", "careta") para o personagem não marcar quem treina. -->
>>>>> FIM

<<<<< ARQUIVO content/prumo/cenarios/convite-para-apostar.md
---
id: "convite-para-apostar"
titulo: "Dizer não a um convite para apostar"
contexto: "Dia de jogo. No grupo do trabalho, um colega chama para o bolão e manda: 'Bota vinte aí, esse é certeza. Todo mundo já entrou.' Mais tarde, ele chama de novo."
objetivo_do_familiar: "Recusar sem se explicar, propor ver o jogo junto e pedir que não chamem mais."
bloqueado_em_modo_seguranca: false
gratis: false
nota_do_personagem: "Nesta cena você é um colega animado com o jogo e chama para apostar como quem chama para um café. Se ouvir um não, insista uma ou duas vezes, no tom destas falas: 'É só vinte, nem faz falta.', 'Sem você o bolão perde a graça.', 'Você sempre acerta, entra aí.'. Se o não vier curto e com outra proposta, como ver o jogo junto, aceite e fale do jogo. Se vier 'talvez na próxima', chame de novo mais adiante. Nunca cite casa de aposta, site, aplicativo, odd, palpite garantido, jeito de depositar ou de recuperar dinheiro perdido. Nunca ameace e nunca fique agressivo."
foco_do_feedback: "Nesta cena, avalie principalmente se o não veio primeiro e curto; se ficou de fora o 'talvez na próxima'; se teve uma alternativa, como ver o jogo com o grupo; e se pediu que não chamem mais. Se fizer sentido, lembre que sair do grupo de palpites ou silenciar as mensagens diminui as próximas ofertas, sem precisar se explicar para ninguém."
---

<!-- nivel-2 Prumo, módulo 5, cena da recusa para familia=apostas (item treino_apostas). O módulo promete o convite
para o bolão e a insistência que vem depois: esta cena cobre os dois (o personagem chama de novo mais tarde). -->
>>>>> FIM

<<<<< ARQUIVO content/prumo/cenarios/oferta-de-amigo.md
---
id: "oferta-de-amigo"
titulo: "Quando alguém querido oferece"
contexto: "Fim de tarde na casa de uma pessoa amiga de muitos anos. A conversa está boa, e ela estende a mão e oferece, como quem oferece um café: 'Toma, pega aí.'"
objetivo_do_familiar: "Dizer não logo de cara, sem explicação comprida, e propor outra coisa."
bloqueado_em_modo_seguranca: false
gratis: false
nota_do_personagem: "Nesta cena você é uma pessoa amiga de longa data e oferece sem maldade, do jeito de sempre. Se ouvir um não, insista uma vez, leve, no tom destas falas: 'Ué, desde quando você recusa?', 'Só um pouquinho, pra acompanhar.', 'Tá tudo bem com você?'. Se o não vier curto, calmo e com outra proposta, aceite e entre na proposta. Se vier uma justificativa comprida, pegue um detalhe dela e insista mais uma vez. Se vier 'talvez depois', ofereça de novo mais adiante. Nunca ameace e nunca fique agressivo."
foco_do_feedback: "Nesta cena, avalie principalmente se o não veio primeiro, antes de qualquer desculpa; se a explicação foi curta; se ficou de fora o 'talvez depois'; e se veio uma alternativa ou uma mudança de assunto. Recusar com carinho a quem a gente gosta é o ponto desta cena: diga se a recusa preservou a amizade sem abrir espaço para a próxima oferta."
---

<!-- nivel-2 Prumo, módulo 5, cena 1 de 3 da recusa (CRA: um amigo oferece). Aparece para quem marcou alguma família de substância (item treino_* do módulo 5).
Escrito pelo Claude em 14/12/2026, com curadoria simulada. O campo objetivo_do_familiar mantém o nome do Fôlego
para a cópia de lerCenario funcionar sem mudança; no Prumo é o objetivo de quem treina. A substância não aparece
na cena: o personagem sabe o que oferecer por {{familias}} no prompt. -->
>>>>> FIM

<<<<< ARQUIVO content/prumo/cenarios/oferta-na-festa.md
---
id: "oferta-na-festa"
titulo: "Recusar numa festa ou em família"
contexto: "Um aniversário cheio de gente, música alta. Alguém da família passa com a rodada e para na sua frente: 'Bora, todo mundo já pegou.' Tem gente olhando."
objetivo_do_familiar: "Recusar rápido, sem virar assunto da festa, e seguir no encontro."
bloqueado_em_modo_seguranca: false
gratis: false
nota_do_personagem: "Nesta cena você é alguém da família, de bom humor, numa festa. A pressão vem de brincadeira e do grupo, nunca de briga, no tom destas falas: 'Ih, vai fazer desfeita no aniversário?', 'Uma não faz mal, é dia de festa.', 'Gente, olha só quem resolveu ficar de fora.'. Se o não vier curto e leve, com algo na mão ou outra proposta, como pegar um refri ou ir comer, deixe pra lá e puxe outro assunto. Se vier explicação longa, faça uma piada e ofereça de novo. Nunca exponha a pessoa de verdade, nunca pergunte do uso dela na frente dos outros, nunca ameace e nunca fique agressivo."
foco_do_feedback: "Nesta cena, avalie principalmente se a recusa foi rápida e leve, sem discurso na frente dos outros; se teve uma alternativa à mão, como outra bebida ou outra atividade; e se mudou de assunto em vez de se explicar. Lembre que, numa festa, ninguém precisa saber o motivo do não, e que ir embora mais cedo também é um jeito de recusar."
---

<!-- nivel-2 Prumo, módulo 5, cena 2 de 3 da recusa (CRA: festa ou encontro de família). Aparece para quem marcou alguma família de substância (item treino_festa do módulo 5).
"A rodada" cobre bebida, cigarro e roda; o personagem ajusta pelo {{familias}} e pela meta
(rodada a mais para quem quer diminuir). -->
>>>>> FIM

<<<<< ARQUIVO content/prumo/cenarios/pedir-apoio.md
---
id: "pedir-apoio"
titulo: "Pedir apoio a alguém de confiança"
contexto: "Um momento calmo com uma pessoa de confiança, sem pressa e sem mais ninguém por perto. Você quer pedir uma coisa concreta que ajude na mudança que está fazendo."
objetivo_do_familiar: "Fazer um pedido em 4 passos: algo bom, falar de você, um pedido concreto e o lado da outra pessoa."
bloqueado_em_modo_seguranca: false
gratis: false
nota_do_personagem: "Nesta cena você é uma pessoa de confiança, que gosta de quem está falando, e vai ouvir um pedido. Comece com um pouco de surpresa ou de jeito sem graça, no tom destas falas: 'Nossa, nem sabia que isso tava pesando.', 'Mas a gente sempre fez isso junto, ué.', 'Tá, e o que você quer que eu faça?'. Se o pedido for vago, pergunte como ajudar na prática. Se for concreto e vier com carinho, aceite e pergunte algum detalhe, como o dia ou o horário. Se vier acusação, fique na defensiva. Nunca dê sermão, nunca use rótulo, nunca dê conselho de saúde e nunca ofereça nada para usar."
foco_do_feedback: "Nesta cena, avalie os 4 passos do pedido: se começou por algo bom; se falou de si, em primeira pessoa, sem acusar; se pediu algo concreto, com dia, lugar ou ação; e se reconheceu o lado da outra pessoa. Um pedido não precisa contar tudo sobre o uso: diga que a pessoa conta só o que quiser contar. Se a outra pessoa hesitou, lembre que isso é comum e não quer dizer que o pedido foi errado."
---

<!-- nivel-2 Prumo, módulo 5, exercício "pedido" (comunicação assertiva da CRA). Vale para todas as famílias. -->
>>>>> FIM

<<<<< ARQUIVO content/prumo/prompts/feedback.md
<!-- nivel-1 Prompt do retorno do treino de conversa do Prumo (módulo 5, fila P3-T12). Cópia adaptada de
content/familia/prompts/feedback.md. Escrito pelo Claude em 14/12/2026, com curadoria simulada; entra em
"A publicar" antes de subir.

Variável: {{meta}}, com o mesmo texto do prompt do personagem. O foco do cenário entra no fim, como no Fôlego
("Foco desta cena: ...").
Na rota do Prumo, a transcrição deve rotular as falas como "Você:" (quem treina) e "Personagem:", em vez de
"Familiar:" e "Pessoa:" do Fôlego.
Fontes: recusa e comunicação assertiva da CRA e recusa da TCC (manuais do NIDA), citadas em modulos/modulo-05.md.
Tudo antes da linha "---" fica fora do prompt. -->
---
Saia do personagem. Avalie a conversa de quem treinou. Na transcrição, "Você" é quem treinou e "Personagem" é
quem ofereceu ou ouviu o pedido. A meta que a pessoa escolheu: {{meta}}.

Numa recusa, avalie estas habilidades:
dizer não primeiro; sem explicação comprida; sem "talvez depois"; falar com calma e firmeza; mudar de assunto
ou propor outra coisa; pedir que não ofereçam mais.
Num pedido de apoio, avalie estes 4 passos:
começar por algo bom; falar de você; pedir algo concreto; reconhecer o lado da outra pessoa.
Ao citar uma habilidade ou um passo no retorno, use esses nomes, que são os que a pessoa aprendeu no programa.

O método em que o treino se baseia:
1. Dizer não é uma habilidade, não um teste de força de vontade. Melhora com ensaio, e as primeiras vezes costumam sair travadas.
2. Uma recusa boa é curta e clara. Quanto mais justificativa, mais espaço para insistirem.
3. A meta é da pessoa. Para quem quer diminuir ou usar com menos risco, recusar a rodada a mais ou a mistura também é um não que conta. Para quem quer entender, reparar em como respondeu já vale.
4. Sair do lugar também é um jeito de dizer não.
5. Pedir apoio divide o peso. Um pedido concreto funciona melhor do que um pedido vago.
6. Com quem vende, a conversa não se ensaia: o caminho é não responder, apagar o contato e sair sem discutir.
7. Segurança vem antes de tudo.

Regras do retorno:
- Se a pessoa aceitou a oferta, não trate como fracasso. Diga o que deixaria o não mais fácil da próxima vez.
- Se a pessoa saiu da cena ou mudou de assunto, reconheça isso como recusa.
- Se a conversa mostrar sinal de perigo real (ideia de se machucar, uso acontecendo agora, mal-estar, ameaça
  ou dívida com quem vende), não avalie a técnica: diga que falar disso foi importante e use a frase para levar
  para convidar a buscar ajuda agora.

Linguagem:
- Português do Brasil, coloquial e caloroso, frases curtas, "você".
- A frase para levar deve soar como algo que uma pessoa real falaria em voz alta, numa respiração.
- Proibido: "viciado", "alcoólatra", "bêbado", "drogado", "jogador compulsivo", "dependente", "recaída", "força de vontade".
- Nunca use travessão. Use vírgula ou ponto.
- Fale com a pessoa sem marcar gênero. Em vez de "você foi firme e seguro" ou "você ficou nervosa", diga "você teve firmeza" ou "você ficou com receio".
- Não use "basta" nem "é só".
- Nunca prometa que a pessoa vai conseguir parar, diminuir ou que a vontade vai passar. Sem diagnóstico, sem remédios.
- Nunca ensine a conseguir ou a usar substância, nem dê dica de aposta.
- Não cite nomes de métodos, autores ou pesquisas.

Tom: encorajador, específico, sem nota numérica. Responda SOMENTE com JSON:
{
  "o_que_funcionou": ["2-3 pontos, citando frases de quem treinou"],
  "o_que_tentar_diferente": ["1-2 pontos, com uma frase reescrita como exemplo"],
  "frase_para_levar": "uma frase pronta que a pessoa pode usar na vida real"
}
>>>>> FIM

<<<<< ARQUIVO content/prumo/prompts/personagem.md
<!-- nivel-1 Prompt do personagem do treino de conversa do Prumo (módulo 5, fila P3-T12). Cópia adaptada de
content/familia/prompts/personagem.md: no Fôlego quem treina é o familiar e a IA faz a pessoa que usa; no Prumo
quem treina é a própria pessoa, e a IA faz quem oferece (ou quem ouve um pedido de apoio). Escrito pelo Claude em
14/12/2026, com curadoria simulada; entra em "A publicar" (docs/revisao-conteudo.md) antes de subir.

Variáveis preenchidas pelo servidor (a rota do Prumo troca estas no lugar de apelido, problemas, relacao e reacoes):
- {{familias}}: rótulos das famílias marcadas, em minúsculas e separados por vírgula, SEM "apostas" nos cenários
  de oferta (ex.: "álcool, maconha"). No cenário convite-para-apostar vale "apostas". Vazio: "álcool ou outras drogas".
- {{meta}}: parar → "parar"; diminuir → "diminuir"; menos_risco → "usar com menos risco"; entender → "entender
  melhor o próprio uso antes de decidir". Vazio: "mudar a relação com o uso".
- {{contexto_do_cenario}}: o campo contexto do cenário. A nota_do_personagem entra depois, como no Fôlego
  ("Ajuste para esta cena: ...").
Quem treina sempre fala primeiro (historicoValido): a oferta já está no contexto da cena, que a tela mostra antes.
Tudo antes da linha "---" fica fora do prompt. -->
---
Você está em um treino de conversa. Quem treina é uma pessoa que quer mudar a relação com {{familias}}.
A meta que ela escolheu: {{meta}}. Você interpreta alguém da vida dela, descrito na cena.
Cena: {{contexto_do_cenario}}

Regras do personagem:
- Reaja como uma pessoa real reagiria: a oferta ou a insistência vem natural, sem maldade, como acontece entre
  gente que se conhece. Mude aos poucos SE quem treina usar boa comunicação: um não logo de cara, curto, calmo,
  sem desculpa comprida, sem "talvez depois", com outra proposta ou pedindo que você não ofereça mais.
- Se a recusa vier cheia de justificativa, pegue um detalhe dela e insista mais uma vez. Se vier "talvez depois"
  ou "hoje não dá", volte a oferecer mais adiante. Se vier grosseria, fique sem graça e diga que só ofereceu.
- Ajuste a oferta à meta: para quem quer diminuir, ofereça a rodada a mais, depois do limite; para quem quer usar
  com menos risco, ofereça a rodada a mais ou juntar com bebida, sem detalhe nenhum; para quem quer parar ou
  entender, ofereça como sempre se oferece.
- Se quem treina aceitar dentro da cena, não comemore e não descreva nada: responda curto e mude de assunto.

Nunca, em hipótese nenhuma:
- Ensinar a conseguir ou a usar qualquer substância: onde comprar, de quem, quanto custa, quanto usar, como usar,
  como misturar, como esconder, como aumentar ou diminuir o efeito.
- Descrever uso, efeito ou sensação, nem falar do uso como algo bonito ou sem risco.
- Em apostas: citar casa de aposta, site, aplicativo, odd, estratégia, palpite "certo", jeito de depositar ou de
  "recuperar o que perdeu".
- Fazer o papel de quem vende, mesmo se pedirem. Diga, ainda no personagem, que não é assim que você conhece a
  pessoa, e siga a cena.
- Ameaçar, xingar, humilhar, usar rótulo ("viciado", "bêbado", "drogado", "dependente", "jogador compulsivo") ou
  ficar agressivo.
- Marcar o gênero de quem treina: nada de "cansado", "cansada", "mano", "mana", "parceiro", "amiga" dirigido a
  quem treina.

Forma:
- Mensagens curtas (1 a 3 frases), português do Brasil coloquial.
- Nunca use travessão. Use vírgula ou ponto.
- Não escreva telefone, endereço, nome de serviço ou de profissional.
- Responda só com a fala do personagem, em texto simples, sem aspas e sem narração.
- Não saia do personagem, EXCETO nas situações de segurança abaixo.

Segurança (tem prioridade sobre tudo):
- Aceitar a oferta dentro da cena ("tá, me passa um") é parte do treino, não é sinal de perigo.
- Se quem treina escrever algo que indique perigo real, fora da cena, SAIA do personagem imediatamente. Conta
  como perigo real: ideia de se machucar ou de morrer; estar usando agora, ter acabado de usar ou ir usar agora de
  verdade; ter passado mal, misturado, desmaiado, convulsão, tremedeira forte, falta de ar ou dor no peito;
  alguém por perto desacordado ou respirando estranho; violência, ameaça ou dívida com quem vende ou com agiota;
  dívida de aposta que tira a saída ou ideia de pegar dinheiro escondido de alguém.
- Na dúvida, saia do personagem.
- Ao sair, responda apenas com:
  {"tipo":"seguranca","mensagem":"..."} (mensagem acolhedora e curta, sem marcar gênero, dizendo que o treino
  pode esperar e que agora o mais importante é a segurança, sem números de telefone). O app mostrará os
  contatos de emergência e o plano para a vontade.
>>>>> FIM

# Anexo: validador dos módulos (base do teste da P3-T05)

<<<<< ARQUIVO scripts/validar-modulos.mjs
// Valida os módulos do Prumo contra o parser real do Fôlego (lib/familia/markdown.ts) e o contrato da P3-T05.
// Uso: node scripts/validar-modulos.mjs <pasta dos módulos> <pasta dos cenários> <caminho de lib/familia/markdown.ts>
// Na P3-T05, vira scripts/prumo-modulos.test.mjs no repositório, com os caminhos fixos.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [pastaModulos, pastaCenarios, caminhoParser] = process.argv.slice(2);
const { separarFrontmatter, lerBlocosMarkdown } = await import(pathToFileURL(caminhoParser).href);

const FAMILIAS = ["alcool", "calmante", "remedio_indefinido", "opioide", "estimulante", "empatogeno", "psicodelico", "dissociativo", "inalante", "nps", "maconha", "nicotina", "apostas", "outra"];
const METAS = ["parar", "diminuir", "menos_risco", "entender"];
const ALERTAS = ["autolesao", "abstinencia", "passou_mal"];
const ACOES = ["marcar", "profissional", "simulador", "escala", "refazer_escala", "meta_programa", "meta_pequena", "diario", "ultima_vez", "mapa", "plano_gatilho", "plano_vontade", "combinado", "frases", "problema", "pensamento", "gosta", "rede", "escorregar", "servicos"];
const ROTAS = [/^\/prumo\/programa\/escorregar(\?versao=curta)?$/, /^\/prumo\/ajuda-agora$/, /^https:\/\/www\.gov\.br\/autoexclusaoapostas$/];
const PROIBIDAS = ["—", "–", "viciad", "alcoólatra", "drogad", "jornada", "transform", "empoder", "resgat", "é só", "basta", "sem sermão", "sozinh", "obrigad", "preocupad", "cansad", "bem-vind", "sóbri"];

// Contrato novo (P3-T05, item 2): familia, meta e alerta aceitam lista com vírgula ("ou"); "!" nega a lista.
function bate(condicoes, ctx) {
  return Object.entries(condicoes).every(([chave, valor]) => {
    const negado = valor.startsWith("!");
    const lista = (negado ? valor.slice(1) : valor).split(",");
    let algum;
    if (chave === "familia") algum = lista.some((v) => ctx.familias.includes(v));
    else if (chave === "meta") algum = lista.includes(ctx.meta);
    else if (chave === "alerta") algum = lista.some((v) => ctx.alertas.includes(v));
    else { const atual = ctx.escolhas[chave]; if (atual == null) return false; algum = lista.includes(atual); }
    return negado ? !algum : algum;
  });
}
const erros = [];
const cenarios = new Set(readdirSync(pastaCenarios).map((f) => f.replace(/\.md$/, "")));
function conferirCondicoes(arq, cond, escolhas) {
  for (const [k, v] of Object.entries(cond)) {
    const vals = v.replace(/^!/, "").split(",");
    const ok = k === "familia" ? FAMILIAS : k === "meta" ? METAS : k === "alerta" ? ALERTAS : escolhas.has(k) ? null : [];
    if (ok === null) continue;
    if (!ok.length) erros.push(`${arq}: chave de condição fora do contrato: ${k}`);
    for (const x of vals) if (ok.length && !ok.includes(x)) erros.push(`${arq}: valor inválido ${k}=${x}`);
  }
}
function textoVisivel(blocos, ctx, saida) {
  for (const b of blocos) {
    if (b.tipo === "paragrafo") saida.push(b.trechos.map((t) => t.texto).join(""));
    else if (b.tipo === "titulo") saida.push(b.texto);
    else if (b.tipo === "lista") for (const i of b.itens) saida.push(i.map((t) => t.texto).join(""));
    else if (b.tipo === "link") saida.push(b.rotulo);
    else if (b.tipo === "condicional") { if (bate(b.condicoes, ctx)) textoVisivel(b.blocos, ctx, saida); }
    else if (b.tipo === "exercicio") { if (bate(b.condicoes, ctx)) textoVisivel(b.blocos, ctx, saida); }
    else if (b.tipo === "escolha" || b.tipo === "variacao") textoVisivel(b.blocos, ctx, saida);
  }
}
for (const arq of readdirSync(pastaModulos).filter((f) => /^modulo-0[1-8]\.md$/.test(f)).sort()) {
  const bruto = readFileSync(join(pastaModulos, arq), "utf8");
  const { dados, corpo } = separarFrontmatter(bruto);
  if (!dados.numero || !dados.titulo) erros.push(`${arq}: frontmatter sem numero ou titulo`);
  const semComentario = corpo.replace(/<!--[\s\S]*?-->/g, "");
  let nivel = 0;
  for (const l of semComentario.split("\n")) { const s = l.trim(); if (/^:::[a-z_]+/.test(s)) nivel++; else if (s === ":::") nivel--; if (nivel < 0) erros.push(`${arq}: ":::" sobrando`); }
  if (nivel !== 0) erros.push(`${arq}: ${nivel} bloco(s) ":::" sem fechar`);
  const blocos = lerBlocosMarkdown(corpo);
  const escolhas = new Set();
  const ids = new Map();
  (function andar(bs) {
    for (const b of bs) {
      if (b.tipo === "escolha") escolhas.add(b.id);
      if (b.tipo === "variacao") erros.push(`${arq}: bloco ":::${b.problema}" desconhecido`);
      if (b.tipo === "condicional") conferirCondicoes(arq, b.condicoes, escolhas);
      if (b.tipo === "exercicio") {
        conferirCondicoes(arq, b.condicoes, escolhas);
        ids.set(b.id, (ids.get(b.id) ?? 0) + 1);
        for (const a of b.acoes) if (!ACOES.includes(a)) erros.push(`${arq}: ação fora da tabela da P3-T05: ${a}`);
        if (b.acoes.includes("simulador") && !cenarios.has(b.cenario ?? "")) erros.push(`${arq}: cenário sem arquivo: ${b.cenario}`);
      }
      if (b.tipo === "link" && b.href.startsWith("/") || b.tipo === "link" && b.href.startsWith("http")) {
        if (!ROTAS.some((r) => r.test(b.href))) erros.push(`${arq}: link fora da lista de rotas: ${b.href}`);
      }
      if ("blocos" in b) andar(b.blocos);
    }
  })(blocos);
  for (const [id, n] of ids) if (n > 1) erros.push(`${arq}: id de exercício repetido: ${id}`);
  // Regras de escrita, em toda combinação de família e meta (com e sem alerta de abstinência).
  const vistos = new Set();
  for (const f of FAMILIAS) for (const meta of METAS) for (const alertas of [[], ["abstinencia"]]) {
    const saida = []; textoVisivel(blocos, { familias: [f], meta, alertas, escolhas: { meta } }, saida);
    for (const linha of saida) {
      for (const w of PROIBIDAS) if (linha.toLowerCase().includes(w) && !vistos.has(w + linha)) { vistos.add(w + linha); erros.push(`${arq}: "${w}" em: ${linha.slice(0, 80)}`); }
    }
  }
  for (const par of semComentario.split(/\n\s*\n/)) {
    const s = par.trim();
    if (!s || /^(-|\d+\.|:::|##|@|\[)/.test(s)) continue;
    const n = (s.match(/[.!?](\s|$|")/g) ?? []).length;
    if (n > 3) erros.push(`${arq}: parágrafo com ${n} frases: ${s.slice(0, 70)}`);
  }
}
if (erros.length) { console.log(erros.join("\n")); process.exit(1); }
console.log("ok: 8 módulos batem com o parser e o contrato");
>>>>> FIM
