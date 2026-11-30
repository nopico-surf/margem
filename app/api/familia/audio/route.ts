import { naoAutorizado, usuarioDaRequisicao } from "@/lib/familia/auth-servidor";
import { gerarAudio, hashDoAudio, textoParaAudio, trechosParaAudio } from "@/lib/familia/audio";
import { AUDIO_E_VIDEO_LIGADOS } from "@/lib/familia/config";
import { lerModulo, TOTAL_MODULOS } from "@/lib/familia/conteudo";
import { buscarFlagsDoCheckin } from "@/lib/familia/checkin-servidor";
import { buscarPerfil, buscarUltimoDiagnostico } from "@/lib/familia/dados";
import { moduloChegou } from "@/lib/familia/oferta";
import { PRIORIDADE_REACAO } from "@/lib/familia/resultado";
import { ehTestador } from "@/lib/familia/testadores";
import type { Contexto } from "@/lib/familia/markdown";

// Áudio de um módulo, na versão da pessoa (fila N13, T05). Gerado no primeiro pedido e reaproveitado
// por todo mundo que tem o mesmo texto. Nada pessoal vai para o Google: o texto sai sem apelido.
export const maxDuration = 120;

const PROBLEMAS = new Set(["alcool", "outras_drogas", "apostas"]);

// Só contas de teste podem mandar o contexto, pro script de pré-geração.
function contextoDoCorpo(entrada: unknown): Contexto | null {
  if (!entrada || typeof entrada !== "object") return null;
  const { problemas, seguranca, cautela, reacao } = entrada as Record<string, unknown>;
  const lista = Array.isArray(problemas) ? problemas.filter((item): item is string => typeof item === "string" && PROBLEMAS.has(item)) : [];
  if (!lista.length) return null;
  return {
    principal: lista[0],
    problemas: lista,
    seguranca: seguranca === true,
    cautela: cautela === true,
    reacao: typeof reacao === "string" ? reacao : "ainda_nao_tentei",
  };
}

export async function POST(request: Request) {
  if (!AUDIO_E_VIDEO_LIGADOS) return Response.json({ error: "audio_desligado" }, { status: 404 });
  const sessao = await usuarioDaRequisicao(request);
  if (!sessao) return naoAutorizado();
  const { user, supabase } = sessao;

  const corpo = (await request.json().catch(() => null)) as { modulo?: unknown; contexto?: unknown } | null;
  const numero = Number(corpo?.modulo);
  if (!Number.isInteger(numero) || numero < 1 || numero > TOTAL_MODULOS) return Response.json({ error: "modulo_invalido" }, { status: 400 });

  const [perfil, diagnostico, modulo] = await Promise.all([buscarPerfil(supabase, user.id), buscarUltimoDiagnostico(supabase, user.id), lerModulo(numero)]);
  if (!modulo || !modulo.publicado) return Response.json({ error: "modulo_invalido" }, { status: 404 });

  const testador = ehTestador(user.email ?? perfil?.email);
  if (!testador) {
    // Mesma regra da página do módulo: acesso liberado, módulo já chegado e, em modo segurança, só os
    // módulos que não são bloqueados.
    if (!perfil?.acesso_liberado_em) return Response.json({ error: "sem_acesso" }, { status: 403 });
    const { data: progresso } = await supabase.from("familia_progresso").select("concluido_em").eq("user_id", user.id).eq("modulo", 1).maybeSingle();
    if (!moduloChegou(numero, (progresso?.concluido_em as string | null) ?? null)) return Response.json({ error: "modulo_nao_chegou" }, { status: 403 });
    if (perfil.safety_mode && modulo.bloqueadoEmModoSeguranca) return Response.json({ error: "modulo_bloqueado" }, { status: 403 });
  }

  let contexto: Contexto;
  const doCorpo = testador ? contextoDoCorpo(corpo?.contexto) : null;
  if (doCorpo) contexto = doCorpo;
  else {
    const problemas = diagnostico?.respostas.problemas?.length ? diagnostico.respostas.problemas : ["alcool"];
    const reacoes = diagnostico?.respostas.reacoes ?? [];
    contexto = {
      principal: problemas[0],
      problemas,
      seguranca: Boolean(perfil?.safety_mode),
      cautela: (await buscarFlagsDoCheckin(supabase, user.id)).cautela,
      reacao: PRIORIDADE_REACAO.find((reacao) => reacoes.includes(reacao)) ?? "ainda_nao_tentei",
    };
  }

  const texto = textoParaAudio(modulo, contexto);
  const hash = hashDoAudio(texto);

  const { data: existente } = await supabase.from("familia_audios").select("url").eq("hash", hash).maybeSingle();
  if (existente?.url) return Response.json({ url: existente.url });

  try {
    const mp3 = await gerarAudio(trechosParaAudio(modulo, contexto));
    const caminho = `${hash}.mp3`;
    const { error: erroUpload } = await supabase.storage.from("familia-audio").upload(caminho, mp3, { contentType: "audio/mpeg", upsert: true });
    if (erroUpload) throw new Error(`upload: ${erroUpload.message}`);
    const url = supabase.storage.from("familia-audio").getPublicUrl(caminho).data.publicUrl;
    const { error: erroTabela } = await supabase.from("familia_audios").upsert({ hash, modulo: numero, url }, { onConflict: "hash" });
    if (erroTabela) console.error("[familia] gravar áudio falhou:", erroTabela.message);
    return Response.json({ url });
  } catch (erro) {
    console.error("[familia] gerar áudio falhou:", erro instanceof Error ? erro.message : "erro");
    return Response.json({ error: "audio_indisponivel" }, { status: 503 });
  }
}
