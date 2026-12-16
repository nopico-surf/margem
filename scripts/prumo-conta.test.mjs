// Testes da primeira entrada no programa do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T03): alertas que as
// respostas ligam no perfil, respostas aceitas do aparelho, limite de pedidos de link, botão do Facebook e os
// textos aceitos exatamente como na fila. Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const RAIZ = new URL("../", import.meta.url);

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? new URL(especificador.slice(2), RAIZ).href : especificador;
    if (/^(\.{1,2}\/|file:)/.test(alvo) && !/\.[a-z]+$/.test(alvo)) alvo = `${alvo}.ts`;
    return proximo(alvo, contexto);
  },
});

const { alertasDasRespostas, alertasParaLigar, respostasDoAparelho, voltaValida } = await import("../lib/prumo/perfil.ts");
const { chaveDoLimite, dentroDoLimite } = await import("../lib/prumo/limite-link.ts");
const config = await import("../lib/prumo/config.ts");

const COMUM = {
  frequencia: "semanal",
  tempo: "medio",
  estagio: "QUER_DIMINUIR",
  gatilhos: ["estresse"],
  ganho: "relaxar",
  custos: ["saude"],
  tentativas: "nunca",
  autolesao: "nao",
  apoio: "sim",
  objetivo: "usar_menos",
  abstinencia: "nao",
  passou_mal: "nao",
};

test("respostas do aparelho: só o diagnóstico que abre o resultado, limpo", () => {
  assert.equal(respostasDoAparelho({ substancias: ["alcool"] }), null);
  assert.equal(respostasDoAparelho("lixo"), null);
  const respostas = respostasDoAparelho({ ...COMUM, substancias: ["alcool"], nome: "Fulano" });
  assert.ok(respostas);
  assert.equal("nome" in respostas, false);
});

test("alertas: autolesão com qualquer frequência, abstinência só com o aviso forte, passou mal", () => {
  const nenhum = { autolesao_alerta: false, abstinencia_alerta: false, passou_mal_alerta: false };
  assert.deepEqual(alertasDasRespostas({ ...COMUM, substancias: ["alcool"] }), nenhum);
  assert.equal(alertasDasRespostas({ ...COMUM, substancias: ["alcool"], autolesao: "as_vezes" }).autolesao_alerta, true);
  assert.equal(alertasDasRespostas({ ...COMUM, substancias: ["alcool"], autolesao: "frequente" }).autolesao_alerta, true);
  assert.equal(alertasDasRespostas({ ...COMUM, substancias: ["alcool"], frequencia: "diario" }).abstinencia_alerta, true);
  assert.equal(alertasDasRespostas({ ...COMUM, substancias: ["alcool"], abstinencia: "sim" }).abstinencia_alerta, true);
  // Maconha reagindo dá o aviso fraco: não liga o alerta.
  assert.equal(alertasDasRespostas({ ...COMUM, substancias: ["maconha"], abstinencia: "sim" }).abstinencia_alerta, false);
  // Opioide sozinho nunca liga o forte (P1c-T07, item 2).
  assert.equal(
    alertasDasRespostas({ ...COMUM, substancias: ["remedio"], tipo_remedio: ["remedio_dor"], frequencia: "diario", abstinencia: "sim" }).abstinencia_alerta,
    false,
  );
  assert.equal(alertasDasRespostas({ ...COMUM, substancias: ["alcool"], passou_mal: "uma_vez", precisou_reanimar: "nao" }).passou_mal_alerta, true);
});

test("respostas que chegam depois só ligam alertas, nunca desligam", () => {
  assert.deepEqual(alertasParaLigar({ ...COMUM, substancias: ["alcool"] }, "agora"), {});
  assert.deepEqual(alertasParaLigar({ ...COMUM, substancias: ["alcool"], autolesao: "as_vezes", frequencia: "diario" }, "agora"), {
    autolesao_alerta: true,
    autolesao_alerta_em: "agora",
    abstinencia_alerta: true,
  });
});

test("volta só para caminhos do Prumo", () => {
  assert.equal(voltaValida("/prumo/programa"), "/prumo/programa");
  assert.equal(voltaValida("/prumo/programa/comecar"), "/prumo/programa/comecar");
  for (const ruim of ["//exemplo.com", "https://exemplo.com", "/familia/programa", "/prumoX", null, 3]) assert.equal(voltaValida(ruim), null, String(ruim));
});

// Banco falso: só o que dentroDoLimite usa.
function bancoDoLimite() {
  const linhas = [];
  return {
    linhas,
    from(tabela) {
      assert.equal(tabela, "prumo_limite_link");
      return {
        delete: () => ({ lt: async () => ({ error: null }) }),
        select: () => {
          const filtro = {};
          const consulta = {
            eq: (_coluna, valor) => ((filtro.chave = valor), consulta),
            gte: async () => ({ count: linhas.filter((linha) => linha.chave === filtro.chave).length, error: null }),
          };
          return consulta;
        },
        insert: async (novas) => (linhas.push(...novas), { error: null }),
      };
    },
  };
}

test("o quarto pedido de link na mesma hora, para o mesmo e-mail, passa do limite", async () => {
  const banco = bancoDoLimite();
  const email = chaveDoLimite("email", "pessoa@exemplo.com");
  for (let i = 0; i < 3; i++) assert.equal(await dentroDoLimite(banco, [email, chaveDoLimite("ip", `10.0.0.${i}`)], config.LIMITE_LINKS_POR_HORA_PRUMO), true);
  assert.equal(await dentroDoLimite(banco, [email, chaveDoLimite("ip", "10.0.0.9")], config.LIMITE_LINKS_POR_HORA_PRUMO), false);
  // Outro e-mail, de um IP novo, segue.
  assert.equal(await dentroDoLimite(banco, [chaveDoLimite("email", "outra@exemplo.com"), chaveDoLimite("ip", "10.0.0.8")], 3), true);
  // Nenhum e-mail em claro no banco.
  assert.ok(banco.linhas.every((linha) => /^[0-9a-f]{64}$/.test(linha.chave)));
});

test("o botão do Facebook só aparece com NEXT_PUBLIC_PRUMO_FACEBOOK=1", () => {
  const antes = process.env.NEXT_PUBLIC_PRUMO_FACEBOOK;
  delete process.env.NEXT_PUBLIC_PRUMO_FACEBOOK;
  assert.deepEqual(config.provedoresPrumo().map((p) => p.id), ["google"]);
  process.env.NEXT_PUBLIC_PRUMO_FACEBOOK = "1";
  assert.deepEqual(config.provedoresPrumo().map((p) => p.id), ["google", "facebook"]);
  if (antes === undefined) delete process.env.NEXT_PUBLIC_PRUMO_FACEBOOK;
  else process.env.NEXT_PUBLIC_PRUMO_FACEBOOK = antes;
});

test("os textos aceitos são os da fila", () => {
  assert.equal(
    config.TEXTO_CONSENTIMENTO_DADOS_PRUMO,
    "Concordo que a Margem guarde o que eu responder e registrar no Prumo para montar o meu programa. Só eu vejo, e posso baixar ou apagar tudo quando quiser.",
  );
  assert.equal(
    config.TEXTO_CONSENTIMENTO_IA_PRUMO,
    "Quero usar o treino de conversa com inteligência artificial. O que eu escrever no treino é processado pelo Google, em parte fora do Brasil, e não fica guardado.",
  );
  assert.equal(config.TEXTO_CONSENTIMENTO_COMUNICACOES_PRUMO, "Quero receber conteúdos e novidades da Margem por e-mail.");
});
