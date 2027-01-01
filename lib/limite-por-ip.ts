import { randomInt } from "node:crypto";
import { chaveDoLimite, ipDaRequisicao } from "@/lib/prumo/limite-link";
import { getServerClient } from "@/lib/supabase";

// Só servidor. Limite por hora e por IP das rotas abertas, na mesma tabela prumo_limite_link (só o hash do IP,
// apagado depois de 1 hora). Grava antes de contar, para pedidos ao mesmo tempo não passarem juntos. Sem IP ou
// com o banco fora, o pedido segue.

export const LIMITE_POR_HORA = { "texto-ip": 30, "link-ip": 10, "gerar-pix-ip": 10, "cadastro-ip": 5 } as const;

const UMA_HORA_MS = 60 * 60 * 1000;

// No IPv6 cada casa recebe um bloco inteiro (/64) e troca de endereço à vontade: conta o bloco.
function redeDoIp(ip: string) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [antes, depois] = ip.split("::");
  const inicio = antes ? antes.split(":") : [];
  const fim = depois ? depois.split(":") : [];
  const meio = depois === undefined ? [] : Array(Math.max(0, 8 - inicio.length - fim.length)).fill("0");
  return [...inicio, ...meio, ...fim].slice(0, 4).join(":").toLowerCase();
}

// Conta o pedido. `permitido` é false quando o IP passou do limite; `devolver` tira a contagem deste pedido.
export async function reservar(request: Request, tipo: keyof typeof LIMITE_POR_HORA) {
  const livre = { permitido: true, devolver: async () => {} };
  const ip = ipDaRequisicao(request);
  const banco = ip ? getServerClient() : null;
  if (!ip || !banco) return livre;

  const chave = chaveDoLimite(tipo, redeDoIp(ip));
  const agora = new Date();
  const desde = new Date(agora.getTime() - UMA_HORA_MS).toISOString();
  // Microssegundos sorteados: identificam a linha deste pedido.
  const criado_em = agora.toISOString().replace("Z", `${String(randomInt(1000)).padStart(3, "0")}Z`);
  const devolver = async () => {
    await banco.from("prumo_limite_link").delete().eq("chave", chave).eq("criado_em", criado_em);
  };

  await banco.from("prumo_limite_link").delete().lt("criado_em", desde);
  const gravado = await banco.from("prumo_limite_link").insert({ chave, criado_em });
  if (gravado.error) {
    console.error("[limite] gravar falhou:", gravado.error.code ?? gravado.error.message);
    return livre;
  }
  const { count, error } = await banco
    .from("prumo_limite_link")
    .select("chave", { count: "exact", head: true })
    .eq("chave", chave)
    .gte("criado_em", desde);
  if (error) {
    console.error("[limite] contar falhou:", error.code ?? error.message);
    return livre;
  }
  const permitido = (count ?? 0) <= LIMITE_POR_HORA[tipo];
  // Pedido recusado não conta: senão quem insiste nunca sairia do limite.
  if (!permitido) await devolver();
  return { permitido, devolver };
}

export async function podePedir(request: Request, tipo: keyof typeof LIMITE_POR_HORA) {
  return (await reservar(request, tipo)).permitido;
}
