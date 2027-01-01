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
import { voltarTela } from "@/lib/voltar";

// Programa: a lista das 8 semanas (redesenho do painel, etapa 1). O rótulo de estado fica acima do título. Três
// estados: concluída (reabre), atual (destacada) e futura (título e data). Semana que chegou mas espera a anterior
// terminar fica cinza, com "Abre quando você terminar a semana N". Conta de teste abre as 8.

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
  const { dados, semanas, falhou } = useDadosDoPrograma(publicadosDosModulos(modulos));
  if (falhou) return (
    <div className="familia-secao">
      <p className="text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>
      <Button tamanho="medium" larguraTotal onClick={() => window.location.reload()}>{TENTAR_DE_NOVO}</Button>
    </div>
  );
  if (!semanas) return <EsqueletoFamilia variante="painel" />;

  const feitas = semanas.filter((semana) => semana.estado === "concluida").length;

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar ao início" onClick={() => voltarTela(router, HREF_PAINEL_PRUMO)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{T.programaTitulo}</h1>
        <p className="text-medium-regular familia-texto-suave">{T.programaIntro}</p>
        {feitas > 0 && <p className="label-medium-medium">{T.semanasFeitas(feitas)}</p>}
      </header>

      <div className="prumo-itens">
        {semanas.map((semana) => {
          const modulo = modulos.find((item) => item.numero === semana.numero);
          const descricao = modulo?.descricao ?? null;
          const aberta = !semana.aparencia.fechada && semana.estado !== "concluida";
          const passos = semana.passosFeitos.length;
          return (
            <ItemPrumo
              key={semana.numero}
              numero={semana.numero}
              feito={semana.estado === "concluida"}
              atual={semana.aparencia.estado === "atual"}
              bloqueado={semana.aparencia.fechada && semana.estado !== "concluida"}
              naoIniciado={aberta && passos === 0 && !dados?.exercicios[semana.numero]}
              aviso={aberta && passos > 0 ? T.passosFeitos(passos) : null}
              href={semana.abre ? HREFS_PAINEL_PRUMO.semana(semana.numero) : undefined}
              rotulo={rotuloDoEstado(semana)}
              titulo={modulo?.titulo ?? T.semana(semana.numero)}
              apoio={semana.aparencia.estado === "futura" ? T.apoioFutura : (descricao ?? undefined)}
            />
          );
        })}
      </div>
    </section>
  );
}
