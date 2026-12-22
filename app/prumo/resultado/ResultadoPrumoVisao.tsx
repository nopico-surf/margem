"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoContentCopy } from "@/components/icons/glifos";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { CarrosselAvisos } from "@/components/prumo/CarrosselAvisos";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import { ActionButton } from "@/components/ui/ActionButton";
import { OfertaPrumo } from "@/components/prumo/OfertaPrumo";
import { VagasPrumo } from "@/components/prumo/VagasPrumo";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { MapaEmDegraus, type DegrauDoMapa } from "@/components/prumo/MapaEmDegraus";
import { HREF_LP_PRUMO } from "@/lib/prumo/config";
import { rotuloDaOpcao, type Respostas } from "@/lib/prumo/diagnostico";
import { limitarAvisos, rotuloOutrosCuidados } from "@/lib/prumo/limite-avisos";
import { MODULOS_PRUMO } from "@/lib/prumo/lp";
import { useVagasAbertas } from "@/lib/prumo/vagas";
import { apagarRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import type { AvisoPrumo, ResultadoPrumo } from "@/lib/prumo/resultado";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { trackPrumo } from "@/lib/prumo/eventos";

// O desenho do resultado do Prumo (fila P1, T04), com as classes do ResultadoVisao do Fôlego. Ordem:
// acolhimento, alerta de se machucar, avisos de segurança (antes do plano, porque o plano pode sugerir
// dar um tempo), a seu favor e ponto de atenção, ganho e custos, plano, redução de danos, um passo,
// vagas encerradas e o rodapé de apagar as respostas. Os eventos do Mixpanel vão sem propriedade.
// Os avisos vêm na ordem da fila P1b, T05. O de cigarro e vape não é de segurança ("aqui não existe
// emergência"), então sozinho não liga a frase de segurança das vagas.
export function ResultadoPrumoVisao({
  resultado,
  respostas,
  profissionais,
}: {
  resultado: ResultadoPrumo;
  respostas: Respostas;
  profissionais?: ProfissionalCadastrado[];
}) {
  const router = useRouter();
  // As escolhas da pessoa, nas palavras do formulário. "Não sei" e "nada ainda" não viram chip.
  // [PENDÊNCIA DO FUNDADOR] Os títulos dos degraus vêm das frases do mapa do programa (TEXTOS_MAPA_PRUMO), sem os dois pontos.
  const degraus: DegrauDoMapa[] = [
    {
      titulo: "O que costuma vir antes",
      itens: (respostas.gatilhos ?? []).filter((valor) => valor !== "nao_sei").map((valor) => rotuloDaOpcao("gatilhos", valor)),
    },
    {
      titulo: "O que o uso resolve na hora",
      itens: respostas.ganho && respostas.ganho !== "nao_sei" ? [rotuloDaOpcao("ganho", respostas.ganho)] : [],
    },
    {
      titulo: "O que ele tem cobrado",
      itens: (respostas.custos ?? []).filter((valor) => valor !== "nada_ainda").map((valor) => rotuloDaOpcao("custos", valor)),
    },
  ];
  const vagasAbertas = useVagasAbertas();
  const [copiado, setCopiado] = useState(false);
  const [confirmandoApagar, setConfirmandoApagar] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);
  const { alertaAutolesao, avisos, ganho, plano, reducaoDeDanos } = resultado;

  async function copiarPlano() {
    const texto = [
      "Meu plano para quando a vontade apertar",
      "",
      ...plano.naHora.map((item, indice) => `${indice + 1}. ${item}`),
      "",
      plano.frase,
      ...(plano.recusa ? [plano.recusa.frase] : []),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      trackPrumo("prumo_plano_copiado");
    } catch {}
  }

  function apagarRespostas() {
    apagarRespostasPrumo();
    trackPrumo("prumo_respostas_apagadas");
    router.push(HREF_LP_PRUMO);
  }

  // Os avisos de nível 1 abertos sempre, no máximo 2 dos demais abertos e o resto no acordeão (fila P1b, T07).
  const limite = limitarAvisos(avisos);

  // Os links "médico" e "psiquiatra parceiro" dos avisos habilitam o carrossel de psiquiatras (quando ele existe aqui).
  const psiquiatraPedido = avisos.some((aviso) => aviso.psiquiatra);
  const abrirProfissionais = profissionais
    ? (especialidade: Especialidade) => {
        if (especialidade === "psiquiatra") setPsiquiatras(true);
        rolarAoCarrossel(idProfissionaisPrumo(especialidade));
      }
    : undefined;

  function cartaoDeAviso(aviso: AvisoPrumo) {
    return (
        <div key={aviso.id} className="familia-cartao familia-cartao-alerta">
          {aviso.partes.map((parte) => (
            <Fragment key={parte.bloco}>
              {parte.titulo && <h3 className="header-small">{parte.titulo}</h3>}
              {parte.paragrafos.map((paragrafo) => (
                <p key={paragrafo} className="text-large">
                  <TextoComLinks texto={paragrafo} aoAbrir={abrirProfissionais} />
                </p>
              ))}
            </Fragment>
          ))}
          {(aviso.ligar192 || aviso.ajudaAgora) && (
            <div className="familia-acoes">
              {aviso.ligar192 && <ActionButton tamanho="medium" larguraTotal label="Ligar para o 192" icon="phone" href="tel:192" />}
              {aviso.ajudaAgora && (
                <Button variante="transparent" tamanho="medium" larguraTotal href="/prumo/ajuda-agora">
                  Ver o que fazer numa emergência
                </Button>
              )}
            </div>
          )}
        </div>
    );
  }

  return (
    <>
      <section className="familia-secao familia-resultado-topo">
        <h1 className="header-large">Seu mapa do uso</h1>
        <p className="text-large">{resultado.acolhimento.join(" ")}</p>
      </section>

      {alertaAutolesao && (
        <section className="familia-secao">
          <div className="familia-cartao familia-cartao-alerta">
            {alertaAutolesao.paragrafos.map((paragrafo) => (
              <p key={paragrafo} className="text-large">
                {paragrafo}
              </p>
            ))}
            <div className="familia-acoes">
              <ActionButton tamanho="medium" larguraTotal label="Ligar para o 188" icon="phone" href="tel:188" />
              <ActionButton tamanho="medium" larguraTotal label="Ligar para o 192" icon="phone" href="tel:192" />
            </div>
          </div>
          {profissionais && (
            <CardProfissionais profissionais={profissionais} variante="home" id="prumo-profissionais-alerta" origem="prumo-resultado" />
          )}
        </section>
      )}

      {degraus.some((degrau) => degrau.itens.length > 0) && (
        <section className="familia-secao">
          <MapaEmDegraus degraus={degraus} rotulo="Seu mapa do uso" />
        </section>
      )}

      {avisos.length > 0 && (
        <section className="familia-secao">
          <h2 className="header-medium">Antes de qualquer plano</h2>
          <CarrosselAvisos>{limite.abertos.map(cartaoDeAviso)}</CarrosselAvisos>
          {limite.outros.length > 0 && (
            <Accordion titulo={rotuloOutrosCuidados(limite.outros.length)}>
              <CarrosselAvisos>{limite.outros.map(cartaoDeAviso)}</CarrosselAvisos>
            </Accordion>
          )}
          {profissionais && (psiquiatraPedido || psiquiatras) && (
            <CardProfissionais
              profissionais={profissionais}
              variante="home"
              especialidades={["psiquiatra"]}
              id={idProfissionaisPrumo("psiquiatra")}
              origem="prumo-resultado"
            />
          )}
        </section>
      )}

      <section className="familia-secao">
        <div id="plano" className="familia-cartao familia-cartao-destaque">
          <h2 className="header-medium">Seu plano para quando a vontade apertar</h2>
          <h3 className="header-small">Quando ela costuma aparecer</h3>
          <p className="text-large">{plano.quando}</p>
          <h3 className="header-small">O que fazer na hora</h3>
          <ol className="familia-lista text-large">
            {plano.naHora.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <h3 className="header-small">Uma frase para dizer a você</h3>
          <p className="familia-fala text-large">{plano.frase}</p>
          {plano.recusa && (
            <>
              <h3 className="header-small">Se alguém oferecer</h3>
              <p className="text-large">{plano.recusa.orientacao}</p>
              <p className="familia-fala text-large">{plano.recusa.frase}</p>
            </>
          )}
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={copiarPlano}>
            <GlifoContentCopy size={20} />
            {copiado ? "Plano copiado" : "Copiar o meu plano"}
          </Button>
        </div>
      </section>

      <section className="familia-secao">
        <div className="familia-cartao">
          <h2 className="header-small">Um passo para esta semana</h2>
          <p className="text-large">{resultado.umPasso}</p>
        </div>
      </section>

      <section className="familia-secao">
        <Accordion titulo="Ver os detalhes do meu resultado">
          <h2 className="header-medium">O que joga a seu favor</h2>
          <ul className="familia-lista text-large">
            {resultado.aSeuFavor.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="familia-cartao familia-cartao-alerta">
            <h3 className="header-small">Ponto de atenção</h3>
            <p className="text-large">{resultado.pontoDeAtencao}</p>
          </div>

          <h2 className="header-medium">{ganho.titulo}</h2>
          <p className="text-large">{ganho.texto}</p>
          {ganho.custos.length > 0 && (
            <>
              <h3 className="header-small">{ganho.custosTitulo}</h3>
              <ul className="familia-lista text-large">
                {ganho.custos.map((custo) => (
                  <li key={custo}>{custo}</li>
                ))}
              </ul>
            </>
          )}
          {ganho.custoNadaAinda && <p className="text-large">{ganho.custoNadaAinda}</p>}
          <p className="text-large">{ganho.fecho}</p>

          <h2 className="header-medium">{reducaoDeDanos.titulo}</h2>
          <p className="text-large">{reducaoDeDanos.intro}</p>
          <ul className="familia-lista text-large">
            {reducaoDeDanos.itens.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Accordion>
      </section>

      <section className="familia-secao">
        {vagasAbertas ? (
          <OfertaPrumo
            variante="resultado"
            modulos={MODULOS_PRUMO.map((modulo) => modulo.titulo)}
            seguranca={Boolean(alertaAutolesao) || avisos.some((aviso) => aviso.partes.some((parte) => parte.bloco === "AVISO_ABSTINENCIA_ALCOOL_REMEDIOS"))}
            profissionais={profissionais}
          />
        ) : (
          <VagasPrumo
            variante="resultado"
            modulos={MODULOS_PRUMO.map((modulo) => modulo.titulo)}
            seguranca={Boolean(alertaAutolesao) || avisos.some((aviso) => aviso.id !== "nicotina")}
            profissionais={profissionais}
          />
        )}
      </section>

      <section className="familia-secao">
        <p className="text-medium-regular familia-texto-suave">
          As suas respostas não ficam com o seu nome. O que você respondeu é guardado sem nada que identifique você, só para a gente entender o que as pessoas estão vivendo e melhorar o programa. O seu contato, se você deixar, fica separado disso e serve só para avisar das vagas.
        </p>
        {confirmandoApagar ? (
          <>
            <p className="text-medium-regular">Apagar mesmo? O resultado some deste aparelho. A cópia que a Margem guarda como estatística não tem o seu nome, contato nem data, por isso não tem como ser achada nem apagada.</p>
            <div className="familia-acoes">
              <Button variante="secondary" tamanho="medium" larguraTotal onClick={apagarRespostas}>
                Apagar as respostas deste aparelho
              </Button>
              <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => setConfirmandoApagar(false)}>
                Manter as respostas
              </Button>
            </div>
          </>
        ) : (
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => setConfirmandoApagar(true)}>
            Apagar minhas respostas deste aparelho
          </Button>
        )}
      </section>
    </>
  );
}
