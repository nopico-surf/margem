"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { itensDoExercicio, type EstadoExercicio } from "@/lib/familia/exercicio-cliente";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import type { ModuloPrumoDados } from "@/lib/prumo/conteudo";
import { HREFS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { contarExercicios } from "@/lib/prumo/passos-modulo";

// Fim de um exercício aberto por uma semana (01/01/2027): "Voltar aos exercícios" e "Voltar à semana"; no último,
// só "Voltar à semana". A semana deixa a marca ao tocar no exercício, e ela só vale na tela que foi aberta.
// Sem a marca (ferramenta aberta pela lista ou pelo painel), a tela termina como sempre.

const CHAVE = "margem-prumo-volta-exercicio";

export function marcarExercicio(semana: number, href: string) {
  try {
    window.sessionStorage.setItem(CHAVE, JSON.stringify({ semana, caminho: new URL(href, window.location.origin).pathname }));
  } catch {}
}

export function esquecerExercicio() {
  try {
    window.sessionStorage.removeItem(CHAVE);
  } catch {}
}

function lerSemana(): number | null {
  try {
    const marca = JSON.parse(window.sessionStorage.getItem(CHAVE) ?? "null") as { semana: number; caminho: string } | null;
    return marca && marca.caminho === window.location.pathname ? marca.semana : null;
  } catch {
    return null;
  }
}

async function faltaExercicio(semana: number) {
  const resposta = await chamarApi(`/api/prumo/programa/modulo/${semana}`).catch(() => null);
  if (!resposta?.ok) return true;
  const dados = (await resposta.json()) as { modulo: ModuloPrumoDados; familias: string[]; meta: string | null; alertas: string[]; feitos: EstadoExercicio };
  const contexto = { principal: "", problemas: [], seguranca: false, cautela: false, reacao: "", escolhas: {}, familias: dados.familias, meta: dados.meta ?? undefined, alertas: dados.alertas };
  const { feitos, total } = contarExercicios(itensDoExercicio(dados.modulo.blocos, contexto), dados.feitos);
  return feitos < total;
}

// `fim`: a tela chegou ao fim (já salvou). Devolve null quando a ferramenta não foi aberta por uma semana; senão, a
// função que desenha os botões (`semPrimario` quando a tela já tem um botão principal).
export function useVoltaExercicio(fim: boolean) {
  const [semana, setSemana] = useState<number | null>(null);
  const [falta, setFalta] = useState<boolean | null>(null);

  // Os botões continuam na tela depois que a aba de concluído fecha; só somem quando a tela sai.
  useEffect(() => () => setSemana(null), []);

  useEffect(() => {
    if (!fim) return;
    const marcada = lerSemana();
    setSemana(marcada);
    setFalta(null);
    if (marcada !== null) void faltaExercicio(marcada).then(setFalta);
  }, [fim]);

  if (semana === null) return null;
  return (semPrimario = false) => (
    <div className="familia-acoes">
      {falta !== false && (
        <Button variante={semPrimario ? "secondary" : "primary"} tamanho="medium" larguraTotal carregando={falta === null} href={falta === null ? undefined : `${HREFS_PAINEL_PRUMO.modulo(semana)}?passo=exercicio`}>
          Voltar aos exercícios
        </Button>
      )}
      <Button variante={semPrimario || falta !== false ? "secondary" : "primary"} tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.semana(semana)}>
        Voltar à semana
      </Button>
    </div>
  );
}
