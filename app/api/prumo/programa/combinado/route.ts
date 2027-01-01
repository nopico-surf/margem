import { alternarDiaFeito, dataValida, IDS_DIAS, segundaDaSemana } from "@/lib/familia/escala";
import { opcoesDoCombinado, sanitizarCombinado } from "@/lib/prumo/combinado";
import { sanitizarRespostas, segurancaRespondida } from "@/lib/prumo/diagnostico";
import { ID_VISITANTE } from "@/lib/prumo/entrada";
import { sanitizarFicha } from "@/lib/prumo/fichas";
import { familiasDasRespostas } from "@/lib/prumo/familias";
import { conferirFerramentaDoModulo, marcarItensPorAcao } from "@/lib/prumo/ferramentas-servidor";

// Combinado de dias do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T09, módulo 4), em prumo_combinado (um por
// semana, pk user_id + semana_inicio). Ferramenta do módulo 4: confere acesso, aceite e a chegada do módulo.
// GET ?hoje=AAAA-MM-DD: as opções (opcoesDoCombinado), as famílias (para os avisos da tela), o combinado da
// semana de `hoje` e o mais recente (para o "Rever meu combinado" vir preenchido).
// POST { combinado, hoje }: grava o da semana de `hoje` por cima (os dias já marcados ficam) e marca o item de
// ação combinado. PATCH { data, hoje }: marca ou desmarca o "Cumpri" de um dia. Não existe "falhei".

const CAMPOS = "semana_inicio, tipo, dias, limite, medico, dias_feitos";
const DATA = /^\d{4}-\d{2}-\d{2}$/;

type Linha = { semana_inicio: string; tipo: string; dias: unknown; limite: string | null; medico: string | null; dias_feitos: unknown };

function limpar(linha: Linha | null) {
  if (!linha) return null;
  const dias = Array.isArray(linha.dias) ? IDS_DIAS.filter((dia) => (linha.dias as unknown[]).includes(dia)) : [];
  const feitos = Array.isArray(linha.dias_feitos) ? linha.dias_feitos.filter((data): data is string => typeof data === "string" && DATA.test(data)) : [];
  return { semana_inicio: String(linha.semana_inicio), tipo: linha.tipo, dias, limite: linha.limite, medico: linha.medico, dias_feitos: feitos };
}

const semCache = { headers: { "Cache-Control": "no-store" } };
const falhaAoLer = (mensagem: string) => {
  console.error("[prumo] combinado: ler falhou:", mensagem);
  return Response.json({ error: "falha_ao_ler" }, { status: 500 });
};
const falhaAoSalvar = (mensagem: string) => {
  console.error("[prumo] combinado: gravar falhou:", mensagem);
  return Response.json({ error: "falha_ao_salvar" }, { status: 500 });
};

export async function GET(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 4);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil } = conferido;
  const hoje = new URL(request.url).searchParams.get("hoje");
  if (!dataValida(hoje)) return Response.json({ error: "data_invalida" }, { status: 400 });
  // Sem saber o que a pessoa usa, não há aviso de risco antes dos dias sem usar. Quem não tem conta só vê.
  if (user.id !== ID_VISITANTE && !segurancaRespondida(perfil.respostas ? sanitizarRespostas(perfil.respostas) : {})) {
    return Response.json({ perguntarSeguranca: "combinado" }, { headers: { "Cache-Control": "no-store" } });
  }

  const { data, error } = await supabase.from("prumo_combinado").select(CAMPOS).eq("user_id", user.id).order("semana_inicio", { ascending: false }).limit(1).maybeSingle();
  if (error) return falhaAoLer(error.message);

  // "Arrumar o ambiente": o que ajuda a cumprir aparece junto dos dias.
  const ficha = await supabase.from("prumo_fichas").select("dados").eq("user_id", user.id).eq("ficha", "ambiente").maybeSingle();
  if (ficha.error) console.error("[prumo] combinado: ler ambiente falhou:", ficha.error.message);
  const ambiente = sanitizarFicha("ambiente", ficha.data?.dados);
  const ajuda = (
    [
      ["Contar para", ambiente?.contar],
      ["Silenciar", ambiente?.contato],
      ["Tirar de casa", ambiente?.tirar],
      ["Dinheiro", ambiente?.dinheiro],
      ["Nos dias difíceis", ambiente?.nesses_dias],
      ["Prêmio se você cumprir", ambiente?.premio],
    ] as const
  ).flatMap(([rotulo, texto]) => (typeof texto === "string" ? [{ rotulo, texto }] : []));

  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  const familias = familiasDasRespostas(respostas);
  const ultimo = limpar(data as Linha | null);
  return Response.json(
    {
      opcoes: opcoesDoCombinado(familias, perfil, respostas),
      familias,
      atual: ultimo && ultimo.semana_inicio === segundaDaSemana(hoje) ? ultimo : null,
      anterior: ultimo,
      ajuda,
    },
    semCache,
  );
}

export async function POST(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 4);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase, perfil } = conferido;
  const corpo = (await request.json().catch(() => null)) as { combinado?: unknown; hoje?: unknown } | null;
  const respostas = perfil.respostas ? sanitizarRespostas(perfil.respostas) : null;
  const { tipos } = opcoesDoCombinado(familiasDasRespostas(respostas), perfil, respostas);
  const combinado = sanitizarCombinado(corpo?.combinado, tipos);
  if (!combinado || !dataValida(corpo?.hoje)) return Response.json({ error: "combinado_invalido" }, { status: 400 });

  const { error } = await supabase
    .from("prumo_combinado")
    .upsert({ user_id: user.id, semana_inicio: segundaDaSemana(corpo.hoje as string), ...combinado }, { onConflict: "user_id,semana_inicio" });
  if (error) return falhaAoSalvar(error.message);
  await marcarItensPorAcao(supabase, user.id, ["combinado"]);
  return Response.json({ ok: true });
}

export async function PATCH(request: Request) {
  const conferido = await conferirFerramentaDoModulo(request, 4);
  if ("erro" in conferido) return conferido.erro;
  const { user, supabase } = conferido;
  const corpo = (await request.json().catch(() => null)) as { data?: unknown; hoje?: unknown } | null;
  if (!dataValida(corpo?.hoje) || !dataValida(corpo?.data)) return Response.json({ error: "data_invalida" }, { status: 400 });
  const semana = segundaDaSemana(corpo.hoje as string);

  const { data, error } = await supabase.from("prumo_combinado").select(CAMPOS).eq("user_id", user.id).eq("semana_inicio", semana).maybeSingle();
  if (error) return falhaAoLer(error.message);
  const atual = limpar(data as Linha | null);
  if (!atual) return Response.json({ error: "sem_combinado" }, { status: 404 });
  const dias_feitos = alternarDiaFeito(atual, corpo.data as string, corpo.hoje as string);
  if (!dias_feitos) return Response.json({ error: "dia_fora_da_semana" }, { status: 400 });
  const { error: erroGravar } = await supabase.from("prumo_combinado").update({ dias_feitos }).eq("user_id", user.id).eq("semana_inicio", semana);
  if (erroGravar) return falhaAoSalvar(erroGravar.message);
  return Response.json({ combinado: { ...atual, dias_feitos } });
}
