"use client";

import { chamarApi, clienteAuth } from "./auth-cliente";
import { HREF_LP_PRUMO, HREF_PAINEL_PRUMO } from "./config";
import { guardarVolta } from "./conta-cliente";
import { diagnosticoAbreResultado } from "./diagnostico";
import { HREFS_PAINEL_PRUMO } from "./painel";
import { lerRespostasPrumo } from "./respostas-cliente";

// Primeira leitura de uma ferramenta do programa: sem login vai para a conta (e volta para `volta`), sem aceite
// para a primeira entrada, sem acesso para o resultado ou a LP. Devolve a resposta só quando ela vale.
export async function abrirFerramenta(router: { replace: (href: string) => void }, volta: string, rota: string) {
  const paraOLogin = () => {
    guardarVolta(volta);
    router.replace("/prumo/conta");
    return null;
  };
  const { data } = (await clienteAuth()?.auth.getSession()) ?? { data: { session: null } };
  if (!data.session || data.session.user.is_anonymous === true) return paraOLogin();
  const resposta = await chamarApi(rota);
  if (!resposta || resposta.status === 401) return paraOLogin();
  if (resposta.status === 403) {
    const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
    // Ferramenta de um módulo que ainda não chegou, ou semana/passo ainda bloqueado pela sequência: com ?semana=N
    // (diário e check-in abertos por um passo) volta para a tela da semana, senão para o painel.
    if (error === "modulo_nao_chegou" || error === "semana_anterior_pendente" || error === "passo_anterior_pendente") {
      const semana = Number(new URLSearchParams(window.location.search).get("semana"));
      router.replace(Number.isInteger(semana) && semana >= 1 ? HREFS_PAINEL_PRUMO.semana(semana) : HREF_PAINEL_PRUMO);
      return null;
    }
    router.replace(error === "sem_perfil" ? "/prumo/programa/comecar" : diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
    return null;
  }
  return resposta.ok ? resposta : null;
}
