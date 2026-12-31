import { naoAutorizado } from "@/lib/familia/auth-servidor";
import { usuarioDoPrograma } from "@/lib/prumo/visitante";
import { acessoAoPrograma } from "@/lib/prumo/acesso";
import { sanitizarRespostas } from "@/lib/prumo/diagnostico";
import { diasRegistraveis, hojeEmBrasilia, sanitizarRegistro, tipoDeQuantidade } from "@/lib/prumo/diario";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirPassoDoPedido } from "@/lib/prumo/ferramentas-servidor";

// Diário de uso do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T06). Um registro por dia (prumo_diario, pk
// user_id e dia). GET devolve o tipo da pergunta de quantidade (pela família principal do diagnóstico) e quais
// dos três dias registráveis já têm registro. POST grava por cima do mesmo dia, marca o item "diario" do
// módulo 1 e, com "Usei e passei mal", liga passou_mal_alerta no perfil.
// Respostas: 401 sem sessão; 403 com o erro do acesso ou "sem_perfil" (a tela leva para a primeira entrada).
// Com semana (?semana=N no GET, "semana" no corpo do POST), vale a trava do passo 3 da semana
// (conferirPassoDoPedido): 403 "semana_anterior_pendente", "passo_anterior_pendente" ou "modulo_nao_chegou".

const semCache = { headers: { "Cache-Control": "no-store" } };

async function conferir(request: Request) {
  const sessao = await usuarioDoPrograma(request);
  if (!sessao) return { erro: naoAutorizado() };
  const { user, supabase } = sessao;
  const acesso = await acessoAoPrograma(supabase, user);
  if (!acesso.ok) return { erro: Response.json({ error: acesso.erro }, { status: 403 }) };
  const { data: perfil, error } = await supabase.from("prumo_perfis").select("consentimento_dados_em, respostas").eq("user_id", user.id).maybeSingle();
  if (error) {
    console.error("[prumo] diário: buscar perfil falhou:", error.message);
    return { erro: Response.json({ error: "falha_ao_ler" }, { status: 500 }) };
  }
  if (!perfil?.consentimento_dados_em) return { erro: Response.json({ error: "sem_perfil" }, { status: 403 }) };
  const familiaPrincipal = familiasDasRespostas(perfil.respostas ? sanitizarRespostas(perfil.respostas) : null)[0] ?? null;
  return { user, supabase, tipo: tipoDeQuantidade(familiaPrincipal), testador: acesso.testador };
}

export async function GET(request: Request) {
  const conferido = await conferir(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, tipo, testador } = conferido;
  // Aberto pelo passo 3 de uma semana (?semana=N): a semana e o passo anterior precisam estar liberados.
  const recusa = await conferirPassoDoPedido(supabase, user.id, testador, new URL(request.url).searchParams.get("semana"), 3);
  if (recusa) return recusa;
  const dias = diasRegistraveis(hojeEmBrasilia());
  const { data, error } = await supabase.from("prumo_diario").select("dia").eq("user_id", user.id).in("dia", dias);
  if (error) console.error("[prumo] diário: ler registros falhou:", error.message);
  return Response.json({ tipo, registrados: (data ?? []).map((linha) => String(linha.dia)).filter((dia) => dias.includes(dia)) }, semCache);
}

export async function POST(request: Request) {
  const conferido = await conferir(request);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, tipo, testador } = conferido;
  const corpo = (await request.json().catch(() => null)) as { registro?: unknown; semana?: unknown } | null;
  const recusa = await conferirPassoDoPedido(supabase, user.id, testador, corpo?.semana, 3);
  if (recusa) return recusa;
  const registro = sanitizarRegistro(corpo?.registro, hojeEmBrasilia(), tipo);
  if (!registro) return Response.json({ error: "registro_invalido" }, { status: 400 });

  const { error } = await supabase
    .from("prumo_diario")
    .upsert({ user_id: user.id, ...registro, atualizado_em: new Date().toISOString() }, { onConflict: "user_id,dia" });
  if (error) {
    console.error("[prumo] diário: gravar falhou:", error.message);
    return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
  }

  const [alerta, item] = await Promise.all([
    registro.uso === "passou_mal"
      ? supabase.from("prumo_perfis").update({ passou_mal_alerta: true }).eq("user_id", user.id)
      : Promise.resolve({ error: null }),
    // O primeiro registro conclui o item "Registrar o dia" do módulo 1.
    supabase.from("prumo_exercicios").upsert({ user_id: user.id, modulo: 1, item: "diario" }, { onConflict: "user_id,modulo,item", ignoreDuplicates: true }),
  ]);
  if (alerta.error) console.error("[prumo] diário: ligar passou_mal_alerta falhou:", alerta.error.message);
  if (item.error) console.error("[prumo] diário: marcar item do módulo 1 falhou:", item.error.message);
  return Response.json({ ok: true });
}
