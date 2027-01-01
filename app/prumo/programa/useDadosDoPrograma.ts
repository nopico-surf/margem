"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { semanasDoPrograma, type Concluidos, type ExerciciosDasSemanas, type FerramentaComSelo, type FerramentasIniciadas, type Iniciados, type PassosFeitos, type SemanaDoPrograma } from "@/lib/prumo/painel";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";

// Leitura das semanas do programa para as telas Programa, Semana e Passo (redesenho do painel, etapa 1). Mesma
// porta do painel (/api/prumo/programa/painel): sem login vai para o login, sem perfil para a primeira entrada,
// sem acesso para o resultado ou a LP. `publicados` vem do servidor (content/prumo), o resto, da conta.

export type DadosDoPrograma = { testador: boolean; concluidos: Concluidos; inicioSemana1: string | null; passos: PassosFeitos; exercicios: ExerciciosDasSemanas; iniciados?: Iniciados; iniciadas: FerramentasIniciadas; feitasEm?: Partial<Record<FerramentaComSelo, string>>; daSemana?: FerramentaComSelo[]; passosEm?: Record<number, Record<number, string> | undefined>; ultimoRegistro: string | null };

// Quando a leitura falha ou não responde, a tela mostra este texto e o botão de tentar de novo no lugar do esqueleto.
export const ERRO_DO_PROGRAMA = "Não deu para abrir o programa agora. Confira a conexão e tente de novo.";
export const TENTAR_DE_NOVO = "Tentar de novo";
export const PRAZO_DA_LEITURA_MS = 20_000;

export function useDadosDoPrograma(publicados: Record<number, boolean>) {
  const router = useRouter();
  const [dados, setDados] = useState<DadosDoPrograma | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let ativo = true;
    const prazo = setTimeout(() => {
      if (ativo) setFalhou(true);
    }, PRAZO_DA_LEITURA_MS);
    (async () => {
      try {
        const paraOLogin = () => {
          guardarVolta(window.location.pathname);
          router.replace("/prumo/conta");
        };
        const resposta = await chamarApi("/api/prumo/programa/painel");
        if (!ativo) return;
        if (!resposta || resposta.status === 401) return paraOLogin();
        if (resposta.status === 403) {
          const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
          if (!ativo) return;
          if (error === "sem_perfil") return router.replace("/prumo/programa/comecar");
          return router.replace(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
        }
        if (!resposta.ok) return setFalhou(true);
        const lidos = (await resposta.json()) as Partial<DadosDoPrograma>;
        if (!ativo) return;
        setDados({ testador: lidos.testador === true, concluidos: lidos.concluidos ?? {}, inicioSemana1: lidos.inicioSemana1 ?? null, passos: lidos.passos ?? {}, exercicios: lidos.exercicios ?? {}, iniciados: lidos.iniciados ?? {}, iniciadas: lidos.iniciadas ?? {}, feitasEm: lidos.feitasEm ?? {}, daSemana: lidos.daSemana ?? [], passosEm: lidos.passosEm ?? {}, ultimoRegistro: lidos.ultimoRegistro ?? null });
      } catch {
        if (ativo) setFalhou(true);
      }
    })();
    return () => {
      ativo = false;
      clearTimeout(prazo);
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  const semanas: SemanaDoPrograma[] | null = dados ? semanasDoPrograma(publicados, dados.concluidos, dados.passos, dados.inicioSemana1, dados.testador, Date.now(), dados.iniciados) : null;
  return { dados, setDados, semanas, falhou: falhou && !dados };
}

// Marca ou desmarca um passo da semana na conta. Devolve se a semana ficou completa e se o passo é novo, ou null
// quando não gravou.
export async function gravarPasso(modulo: number | null, passo: number, feito: boolean): Promise<{ semana: number; completa: boolean; nova: boolean } | null> {
  const resposta = await chamarApi("/api/prumo/programa/passos", { method: "POST", body: JSON.stringify({ modulo, passo, feito }) }).catch(() => null);
  if (!resposta?.ok) return null;
  const { semana, completa, nova } = ((await resposta.json().catch(() => null)) ?? {}) as { semana?: number; completa?: boolean; nova?: boolean };
  return { semana: semana ?? modulo ?? 0, completa: completa === true, nova: nova === true };
}

// Diário e check-in abrem pelo passo da semana com ?semana=N no endereço. Ao concluir a ação, a tela marca o
// passo na conta. Sem ?semana (aberto por Ferramentas, por exemplo), vale para a semana atual, se o passo anterior
// já estiver feito. Falhar ao marcar não atrapalha a tela.
// Devolve a semana, se ela ficou completa e se o passo é novo (para a aba de conclusão); senão null.
export async function marcarPassoDaSemanaNaUrl(passo: number) {
  return gravarPasso(semanaDaUrl(), passo, true);
}

// A semana do endereço (?semana=N), ou null quando a tela foi aberta fora de um passo. O servidor confere a trava
// do passo com ela (diário e check-in), então ela também segue nas leituras e nas gravações.
export function semanaDaUrl() {
  const semana = Number(new URLSearchParams(window.location.search).get("semana"));
  return Number.isInteger(semana) && semana >= 1 ? semana : null;
}
