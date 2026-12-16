"use client";

import { chamarApi, clienteAuth } from "./auth-cliente";
import { HREF_LP_PRUMO } from "./config";
import { guardarVolta } from "./conta-cliente";
import { diagnosticoAbreResultado } from "./diagnostico";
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
    router.replace(error === "sem_perfil" ? "/prumo/programa/comecar" : diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
    return null;
  }
  return resposta.ok ? resposta : null;
}
