"use client";

import { esquecerExercicio } from "@/lib/prumo/volta-exercicio";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { Button } from "@/components/ui/Button";
import { destinoDoPasso, diaDeMes, diaEMes, HREFS_PAINEL_PRUMO, PASSOS_DA_SEMANA, proximoPasso, publicadosDosModulos, seloDeFeito, seloDoRegistro, TEXTOS_PAINEL_PRUMO as T, TOTAL_MODULOS_PRUMO } from "@/lib/prumo/painel";
import { hojeEmBrasilia } from "@/lib/prumo/diario";
import type { ModuloDoPainelPrumo } from "../../PainelPrumo";
import { ERRO_DO_PROGRAMA, TENTAR_DE_NOVO, useDadosDoPrograma } from "../../useDadosDoPrograma";
import { voltarTela } from "@/lib/voltar";

// Uma semana do programa (redesenho do painel, etapa 1): o resumo do módulo, os 4 passos marcáveis e a ida para
// a semana anterior e a seguinte. Semana que a pessoa não pode abrir volta para a lista do programa.
export function SemanaPrumo({ numero, modulos }: { numero: number; modulos: ModuloDoPainelPrumo[] }) {
  const router = useRouter();
  const { dados, semanas, falhou } = useDadosDoPrograma(publicadosDosModulos(modulos));
  const semana = semanas?.find((item) => item.numero === numero);
  const fechada = semanas !== null && !semana?.abre;

  useEffect(() => esquecerExercicio(), []);

  useEffect(() => {
    if (fechada) router.replace(HREFS_PAINEL_PRUMO.semanas);
  }, [fechada, router]);

  if (falhou) return (
    <div className="familia-secao">
      <p className="text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>
      <Button tamanho="medium" larguraTotal onClick={() => window.location.reload()}>{TENTAR_DE_NOVO}</Button>
    </div>
  );
  if (!semanas || !semana || fechada) return <EsqueletoFamilia variante="painel" />;

  const modulo = modulos.find((item) => item.numero === numero);
  const seguinte = semanas.find((item) => item.numero === numero + 1);
  const passoAtual = proximoPasso(semana.passosFeitos);

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label={T.voltarAoPrograma} onClick={() => voltarTela(router, HREFS_PAINEL_PRUMO.semanas)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{modulo?.titulo ?? T.semana(numero)}</h1>
        <p className="text-medium-regular familia-texto-suave">{T.semanaDe8(numero)}</p>
        {modulo?.descricao && <p className="text-large">{modulo.descricao}</p>}
      </header>

      <h3 className="label-small-medium familia-texto-suave prumo-grupo-titulo">{T.passosDaSemana}</h3>
      {semana.passosFeitos.length > 0 && <p className="text-medium-regular familia-texto-suave">{T.passosFeitos(semana.passosFeitos.length)}</p>}
      <div className="prumo-itens">
        {PASSOS_DA_SEMANA.map((passo) => {
          const feito = semana.passosFeitos.includes(passo.numero);
          // `bloqueado` é a aparência de cliente; na conta de teste o passo aparece cinza, mas abre (passosBloqueados vazio).
          const bloqueado = !feito && semana.aparencia.passosBloqueados.includes(passo.numero);
          const fechadoDeVerdade = !feito && semana.passosBloqueados.includes(passo.numero);
          const selo = feito && passo.numero === 3 ? seloDoRegistro(dados?.ultimoRegistro, hojeEmBrasilia()) : null;
          const exercicios = !feito && !bloqueado && passo.numero === 2 ? dados?.exercicios[numero] : undefined;
          return (
            <ItemPrumo
              key={passo.numero}
              numero={passo.numero}
              feito={feito}
              atual={passo.numero === passoAtual}
              bloqueado={bloqueado}
              naoIniciado={!bloqueado && !exercicios}
              aviso={exercicios ? T.exerciciosFeitos(exercicios.feitos, exercicios.total) : null}
              href={fechadoDeVerdade ? undefined : destinoDoPasso(numero, passo.numero)}
              titulo={`${passo.nome} (${passo.minutos} min)`}
              apoio={selo ? undefined : feito ? T.passoFeito : bloqueado ? (passo.numero === 4 && semana.contarEm ? T.liberaEm(diaDeMes(semana.contarEm)) : T.passoBloqueado) : undefined}
              selo={selo ?? (feito ? seloDeFeito(dados?.passosEm?.[numero]?.[passo.numero], hojeEmBrasilia()) : null)}
            />
          );
        })}
      </div>

      <div className="prumo-botoes-linha">
        {numero < TOTAL_MODULOS_PRUMO && seguinte?.abre && !seguinte.aparencia.fechada && (
          <Button variante="secondary" tamanho="medium" larguraTotal href={HREFS_PAINEL_PRUMO.semana(numero + 1)}>
            {T.proximaSemana}
          </Button>
        )}
      </div>
      {numero < TOTAL_MODULOS_PRUMO && seguinte && seguinte.aparencia.fechada && (
        <>
          {seguinte.aparencia.liberaDepoisDe !== null ? (
            <p className="text-medium-regular familia-texto-suave">{T.proximaLiberaDepois(numero + 1, seguinte.aparencia.liberaDepoisDe)}</p>
          ) : (
            seguinte.aparencia.data && <p className="text-medium-regular familia-texto-suave">{T.proximaLibera(numero + 1, diaEMes(seguinte.aparencia.data))}</p>
          )}
        </>
      )}
    </section>
  );
}
