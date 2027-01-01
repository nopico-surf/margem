"use client";

import { COOKIE_SESSAO } from "../sessao-client";
import { apagarRespostasPrumo, CHAVE_RESPOSTAS_NOVAS_PRUMO, CHAVES_DAS_RESPOSTAS_PRUMO } from "./respostas-cliente";

// O que o Prumo guarda neste aparelho: as respostas do diagnóstico, o plano para a vontade com os desfechos que
// ainda não foram (margem-prumo-plano), a data da última abertura do painel (margem-prumo-painel-visto) e
// qualquer outra chave margem-prumo- ou prumo-modulo- (o passo em que parou em cada semana). Sai em "Apagar
// deste aparelho" e ao apagar a conta, junto com o que está em TAMBEM_SAEM. "Sair da conta" não apaga nada. O
// modo discreto (folego_modo_discreto) é do aparelho, das duas áreas, e fica.
const PREFIXOS = ["margem-prumo-", "prumo-modulo-"];
// Fora do prefixo: o que as telas de agendar e pagar lembram, os dias sugeridos para a sessão (só os do Prumo),
// a origem do anúncio e o código anônimo de sessão. O aceite de "Dados e cookies" fica.
const TAMBEM_SAEM = ["margem-agendar-", "margem-pagar-paciente", "margem-sessao-dias:/api/prumo/", "margem-origem", "margem-anuncio", COOKIE_SESSAO];

// De qual conta são os dados que estão no aparelho (só o user_id).
const CHAVE_DONO = "margem-prumo-dono";

// A sessão do Prumo (e o verificador do PKCE, que começa igual) não é apagada aqui: apagar não desloga.
const CHAVE_SESSAO = "margem-prumo-auth";
// Entrada em andamento: fica quando outra conta entra, para ela chegar à tela pedida.
const DA_ENTRADA = ["margem-prumo-volta", "margem-prumo-entrando", "margem-prumo-vinculando"];

function apagarChaves(ficam: string[]) {
  for (const nome of ["localStorage", "sessionStorage"] as const) {
    try {
      const armazenamento = window[nome];
      for (const chave of Object.keys(armazenamento)) {
        if (!PREFIXOS.some((prefixo) => chave.startsWith(prefixo))) continue;
        if (chave.startsWith(CHAVE_SESSAO) || ficam.includes(chave)) continue;
        armazenamento.removeItem(chave);
      }
    } catch {}
  }
}

export function limparAparelhoPrumo() {
  apagarRespostasPrumo();
  apagarChaves([]);
  try {
    for (const chave of Object.keys(window.localStorage)) {
      if (TAMBEM_SAEM.some((inicio) => chave.startsWith(inicio))) window.localStorage.removeItem(chave);
    }
    // O código de sessão também pode estar num cookie antigo, que o traria de volta.
    document.cookie = `${COOKIE_SESSAO}=; path=/; max-age=0`;
  } catch {}
}

// Chamada a cada sessão com login. Se os dados são de outra conta, saem antes que qualquer tela os mande para
// a conta que entrou. Ficam só as respostas de um diagnóstico respondido sem login, que são de quem está
// entrando agora.
export function conferirDonoDoAparelho(userId: string) {
  try {
    const antes = window.localStorage.getItem(CHAVE_DONO);
    if (antes && antes !== userId) {
      const respondidoAgora = window.localStorage.getItem(CHAVE_RESPOSTAS_NOVAS_PRUMO) !== null;
      apagarChaves(respondidoAgora ? [...DA_ENTRADA, ...CHAVES_DAS_RESPOSTAS_PRUMO] : DA_ENTRADA);
    }
    window.localStorage.removeItem(CHAVE_RESPOSTAS_NOVAS_PRUMO);
    window.localStorage.setItem(CHAVE_DONO, userId);
  } catch {}
}
