"use client";

import { useEffect, useState } from "react";
import { chamarApi, clienteAuth } from "./auth-cliente";

// Rascunho das telas em passos do programa: cópia na aba (grava na hora, cobre o recarregar logo depois de um
// toque) e na conta (/api/prumo/programa/rascunho, grava meio segundo depois, cobre fechar e trocar de
// aparelho). Vale a mais nova das duas.

const ROTA = "/api/prumo/programa/rascunho";
const PREFIXO = "margem-prumo-rascunho-";
const ESPERA = 500;
export const UM_DIA = 24 * 60 * 60 * 1000;
export const UMA_SEMANA = 7 * UM_DIA;

// contexto: os parâmetros com que a tela foi aberta. Quem chega por outro caminho começa do jeito que pediu.
// fim: tela de conclusão. Fica só na aba e só volta ao atualizar a página.
type Registro<T> = { dados: T; contexto: string; em: number; fim?: boolean; de?: string };

function contextoDaUrl() {
  const busca = new URLSearchParams(window.location.search);
  busca.delete("tela");
  busca.delete("passo");
  busca.delete("lista");
  return busca.toString();
}

function foiRecarregada() {
  const [navegacao] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return navegacao?.type === "reload";
}

function criarRascunho<T>(tela: string, validade: number) {
  let contexto = "";
  let de: string | undefined;
  let ultimo: string | null = null;
  let pendente: Registro<T> | null = null;
  let espera: ReturnType<typeof setTimeout> | undefined;
  // As gravações saem em ordem: um apagar nunca passa na frente de um gravar.
  let fila: Promise<unknown> = Promise.resolve();

  const naFila = (pedido: () => Promise<unknown>) => {
    fila = fila.then(pedido).catch(() => null);
  };
  const naAba = (registro: Registro<T> | null) => {
    try {
      if (registro) window.sessionStorage.setItem(PREFIXO + tela, JSON.stringify({ ...registro, de }));
      else window.sessionStorage.removeItem(PREFIXO + tela);
    } catch {}
  };
  const lerDaAba = () => {
    try {
      const registro = JSON.parse(window.sessionStorage.getItem(PREFIXO + tela) ?? "null") as Registro<T> | null;
      return registro?.de === de ? registro : null;
    } catch {
      return null;
    }
  };
  const enviar = () => {
    clearTimeout(espera);
    const registro = pendente;
    pendente = null;
    if (registro) naFila(() => chamarApi(ROTA, { method: "PUT", keepalive: true, body: JSON.stringify({ tela, dados: registro }) }));
  };
  const apagarDaConta = () => {
    clearTimeout(espera);
    pendente = null;
    naFila(() => chamarApi(`${ROTA}?tela=${tela}`, { method: "DELETE", keepalive: true }));
  };

  return {
    enviar,

    async ler(): Promise<{ dados: T; fim: boolean } | null> {
      contexto = contextoDaUrl();
      de = (await clienteAuth()?.auth.getSession())?.data.session?.user.id;
      const daConta = await chamarApi(`${ROTA}?tela=${tela}`)
        .then(async (r) => (r?.ok ? ((await r.json()) as { rascunho: Registro<T> | null }).rascunho : null))
        .catch(() => null);
      const daAba = lerDaAba();
      const registro = daAba && (!daConta || daAba.em >= daConta.em) ? daAba : daConta;
      if (!registro || registro.contexto !== contexto || Date.now() - registro.em > validade) return null;
      if (registro.fim && !foiRecarregada()) {
        naAba(null);
        return null;
      }
      return { dados: registro.dados, fim: registro.fim === true };
    },

    // A primeira chamada é o estado em que a tela abriu: só o que mudar depois é gravado.
    guardar(dados: T) {
      const texto = JSON.stringify(dados);
      if (ultimo === null || ultimo === texto) {
        ultimo = texto;
        return;
      }
      ultimo = texto;
      pendente = { dados, contexto, em: Date.now() };
      naAba(pendente);
      clearTimeout(espera);
      espera = setTimeout(enviar, ESPERA);
    },

    encerrar(dados: T) {
      const texto = `fim:${JSON.stringify(dados)}`;
      if (ultimo === texto) return;
      ultimo = texto;
      naAba({ dados, contexto, em: Date.now(), fim: true });
      apagarDaConta();
    },

    apagar() {
      naAba(null);
      apagarDaConta();
    },
  };
}

export function useRascunho<T>(tela: string, validade = UMA_SEMANA) {
  const [rascunho] = useState(() => criarRascunho<T>(tela, validade));
  // Saindo da página com uma gravação na espera, ela sai agora.
  useEffect(() => {
    window.addEventListener("pagehide", rascunho.enviar);
    return () => {
      window.removeEventListener("pagehide", rascunho.enviar);
      rascunho.enviar();
    };
  }, [rascunho]);
  return rascunho;
}
