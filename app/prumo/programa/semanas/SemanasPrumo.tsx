"use client";

import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { diaEMes, HREFS_PAINEL_PRUMO, publicadosDosModulos, TEXTOS_PAINEL_PRUMO as T, type SemanaDoPrograma } from "@/lib/prumo/painel";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import type { ModuloDoPainelPrumo } from "../PainelPrumo";
import { Button } from "@/components/ui/Button";
import { ERRO_DO_PROGRAMA, TENTAR_DE_NOVO, useDadosDoPrograma } from "../useDadosDoPrograma";

// Programa: a lista das 8 semanas (redesenho do painel, etapa 1). O rótulo de estado fica acima do título. Três
// estados: concluída (reabre), atual (destacada) e futura (título e data). Semana que chegou mas espera a anterior
// terminar fica cinza, com "Libera depois da semana N". Conta de teste abre as 8.

// Corta na última palavra inteira que cabe em `limite` caracteres, sem deixar pontuação solta antes das reticências.
function cortarPorPalavra(texto: string, limite: number) {
  if (texto.length <= limite) return texto;
  const corte = texto.slice(0, limite);
  const espaco = corte.lastIndexOf(" ");
  const base = espaco > 0 ? corte.slice(0, espaco) : corte;
  return `${base.replace(/[\s,;:.\-]+$/, "")}...`;
}

// Tudo aqui lê `aparencia`: a conta de teste abre as 8 (`abre`), mas a lista tem a cara de cliente.
function rotuloDoEstado(semana: SemanaDoPrograma) {
  const { aparencia } = semana;
  if (aparencia.estado === "concluida") return T.concluida;
  if (aparencia.liberaDepoisDe !== null) return T.liberaDepois(aparencia.liberaDepoisDe);
  if (aparencia.fechada && !aparencia.data && aparencia.estado !== "futura") return T.emBreve;
  if (aparencia.estado === "atual") return T.esteSemana;
  if (aparencia.data) return T.liberaEm(diaEMes(aparencia.data));
  return T.disponivel;
}

export function SemanasPrumo({ modulos }: { modulos: ModuloDoPainelPrumo[] }) {
  const router = useRouter();
  const { semanas, falhou } = useDadosDoPrograma(publicadosDosModulos(modulos));
  if (falhou) return (
    <div className="familia-secao">
      <p className="text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>
      <Button tamanho="medium" larguraTotal onClick={() => window.location.reload()}>{TENTAR_DE_NOVO}</Button>
    </div>
  );
  if (!semanas) return <EsqueletoFamilia variante="painel" />;

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar ao início" onClick={() => router.push(HREF_PAINEL_PRUMO)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{T.programaTitulo}</h1>
        <p className="text-medium-regular familia-texto-suave">{T.programaIntro}</p>
      </header>

      <div className="prumo-itens">
        {semanas.map((semana) => {
          const modulo = modulos.find((item) => item.numero === semana.numero);
          const descricao = modulo?.descricao ?? null;
          return (
            <ItemPrumo
              key={semana.numero}
              numero={semana.numero}
              feito={semana.estado === "concluida"}
              atual={semana.aparencia.estado === "atual"}
              bloqueado={semana.aparencia.fechada && semana.estado !== "concluida"}
              naoIniciado={!semana.aparencia.fechada && semana.estado !== "concluida" && semana.passosFeitos.length === 0}
              href={semana.abre ? HREFS_PAINEL_PRUMO.semana(semana.numero) : undefined}
              rotulo={rotuloDoEstado(semana)}
              titulo={modulo?.titulo ?? T.semana(semana.numero)}
              apoio={semana.aparencia.estado === "futura" ? T.apoioFutura : descricao ? cortarPorPalavra(descricao, 70) : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}
