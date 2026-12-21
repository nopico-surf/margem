"use client";

import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { diaEMes, HREFS_PAINEL_PRUMO, publicadosDosModulos, TEXTOS_PAINEL_PRUMO as T, type SemanaDoPrograma } from "@/lib/prumo/painel";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import type { ModuloDoPainelPrumo } from "../PainelPrumo";
import { ERRO_DO_PROGRAMA, useDadosDoPrograma } from "../useDadosDoPrograma";

// Programa: a lista das 8 semanas (redesenho do painel, etapa 1). O rótulo de estado fica acima do título. Três
// estados: concluída (reabre), atual (destacada) e futura (título e data). Conta de teste abre as 8, e as que
// ainda não foram publicadas levam a etiqueta "Rascunho".

function rotuloDoEstado(semana: SemanaDoPrograma) {
  if (semana.estado === "concluida") return T.concluida;
  if (!semana.abre && !semana.data && semana.estado !== "futura") return T.emBreve;
  if (semana.estado === "atual") return T.esteSemana;
  if (semana.data) return T.liberaEm(diaEMes(semana.data));
  if (semana.estado === "futura") return T.liberaDepois(1);
  return T.disponivel;
}

export function SemanasPrumo({ modulos }: { modulos: ModuloDoPainelPrumo[] }) {
  const router = useRouter();
  const { semanas, falhou } = useDadosDoPrograma(publicadosDosModulos(modulos));
  if (falhou) return <p className="familia-secao text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>;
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
              atual={semana.estado === "atual"}
              bloqueado={!semana.abre}
              naoIniciado={semana.abre && semana.estado !== "concluida" && semana.passosFeitos.length === 0}
              href={semana.abre ? HREFS_PAINEL_PRUMO.semana(semana.numero) : undefined}
              rotulo={
                <>
                  {rotuloDoEstado(semana)}
                  {semana.rascunho && <span className="prumo-rascunho">{T.rascunho}</span>}
                </>
              }
              titulo={modulo?.titulo ?? T.semana(semana.numero)}
              apoio={semana.estado === "futura" ? T.apoioFutura : descricao ? `${descricao.slice(0, 70)}...` : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}
