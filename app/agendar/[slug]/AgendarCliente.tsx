"use client";

import { useEffect, useState } from "react";
import { PagarCliente } from "@/app/pagar/[slug]/PagarCliente";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardProfissionaisCompleto, veioDoPrograma } from "@/components/conversa/CardProfissionaisCompleto";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { DiasEHorarios } from "@/components/conversa/DiasEHorarios";
import { IconeConfirmado } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { LoaderTela } from "@/components/ui/LoaderTela";
import {
  mensagemDoAgendamento,
  nomeDoAtendimento,
  type ContatoDoAgendamento,
  type Disponibilidade,
} from "@/lib/consulta/agendamento";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Agendamento pelo site: dias e horários (uma estimativa), o mesmo Pix do /pagar e, com o pagamento
// confirmado, o card do profissional com o WhatsApp dele e a mensagem pronta. As escolhas e o id do
// pagamento ficam no aparelho, pra quem fechar a página e voltar. Página sem medição.

const ROTA = "/agendar";
const INTERVALO_DO_CONTATO = 3000;

type Guardado = { disponibilidade: Disponibilidade; pagamentoId?: string; nome?: string };
type Etapa = "carregando" | "horarios" | "pagamento" | "confirmando" | "contato";

// localStorage pode não existir ou recusar (modo privado, cota): a página só não lembra.
function ler(chave: string): Guardado | null {
  try {
    const dados = JSON.parse(window.localStorage.getItem(chave) ?? "null") as Guardado | null;
    return dados && typeof dados.disponibilidade === "object" ? dados : null;
  } catch {
    return null;
  }
}

function guardar(chave: string, dados: Guardado) {
  try {
    window.localStorage.setItem(chave, JSON.stringify(dados));
  } catch {
    // Sem como guardar: vale enquanto a página estiver aberta.
  }
}

async function buscarContato(pagamentoId: string, profissionalId: string): Promise<ContatoDoAgendamento | null> {
  try {
    const resposta = await fetch(`/api/consulta/${pagamentoId}/contato?profissional=${profissionalId}`, { cache: "no-store" });
    return resposta.ok ? ((await resposta.json()) as ContatoDoAgendamento) : null;
  } catch {
    return null;
  }
}

type AgendarClienteProps = {
  slug: string;
  perfil: ProfissionalCadastrado;
  pagamento: { nome: string; especialidade: string; minimo: number; maximo: number; opcoes: number[] };
};

export function AgendarCliente({ slug, perfil, pagamento }: AgendarClienteProps) {
  const chave = `margem-agendar-${slug}`;
  const [etapa, setEtapa] = useState<Etapa>("carregando");
  const [menuAberto, setMenuAberto] = useState(false);
  const [guardado, setGuardado] = useState<Guardado>({ disponibilidade: {} });
  const [contato, setContato] = useState<ContatoDoAgendamento | null>(null);
  const [familiar, setFamiliar] = useState(false);
  const primeiroNome = perfil.nome.split(" ")[0];

  function salvar(dados: Guardado) {
    setGuardado(dados);
    guardar(chave, dados);
  }

  useEffect(() => {
    let ativo = true;
    const consulta = new URLSearchParams(window.location.search);
    setFamiliar(veioDoPrograma(consulta.get("origem")));

    // Prévia da última tela, só em desenvolvimento: ?previa=contato, sem pagamento e sem número real.
    if (process.env.NODE_ENV !== "production" && consulta.get("previa") === "contato") {
      setGuardado({ disponibilidade: { seg: [18], ter: [10], qui: [14, 19] }, pagamentoId: "a1b2c3d4-previa", nome: "Pessoa de Teste" });
      setContato({ telefone: "5511999999999", valorCentavos: 12000, pagoEm: new Date().toISOString() });
      setEtapa("contato");
      return;
    }

    const lido = ler(chave);
    if (lido) setGuardado(lido);
    if (!lido?.pagamentoId) {
      setEtapa("horarios");
      return;
    }
    void buscarContato(lido.pagamentoId, perfil.id).then((encontrado) => {
      if (!ativo) return;
      setContato(encontrado);
      setEtapa(encontrado ? "contato" : "horarios");
    });
    return () => {
      ativo = false;
    };
  }, [chave, perfil.id]);

  // O Pix caiu: busca o contato até ele vir (falha de rede tenta de novo).
  useEffect(() => {
    if (etapa !== "confirmando" || !guardado.pagamentoId) return;
    let ativo = true;
    let espera: ReturnType<typeof setTimeout>;
    const tentar = async () => {
      const encontrado = await buscarContato(guardado.pagamentoId!, perfil.id);
      if (!ativo) return;
      if (!encontrado) {
        espera = setTimeout(tentar, INTERVALO_DO_CONTATO);
        return;
      }
      setContato(encontrado);
      setEtapa("contato");
    };
    void tentar();
    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [etapa, guardado.pagamentoId, perfil.id]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  if (etapa === "carregando" || etapa === "confirmando") return <LoaderTela />;

  if (etapa === "pagamento") {
    return (
      <PagarCliente
        slug={slug}
        profissional={pagamento}
        agendamento={{
          onVoltarDoValor: () => setEtapa("horarios"),
          onPixGerado: (pagamentoId, nome) => salvar({ ...guardado, pagamentoId, nome }),
          onPago: () => setEtapa("confirmando"),
        }}
      />
    );
  }

  const { disponibilidade } = guardado;
  const mensagem =
    contato && guardado.pagamentoId
      ? mensagemDoAgendamento({
          profissional: perfil.nome,
          especialidade: perfil.especialidade,
          familiar,
          disponibilidade,
          pagamentoId: guardado.pagamentoId,
          contato,
          nome: guardado.nome ?? "",
        })
      : "";

  return (
    <main className="figma-result-page plano-pagina" data-etapa={etapa}>
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} semMenu={etapa === "contato"} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />

      {etapa === "horarios" && (
        <ContainerConteudo id="agendar-horarios">
          <DiasEHorarios
            titulo="h1"
            antesDoPagamento
            primeiroNome={primeiroNome}
            pronome={perfil.pronome}
            disponibilidade={disponibilidade}
            onMudar={(nova) => salvar({ ...guardado, disponibilidade: nova })}
            botao="Continuar para o pagamento"
            onContinuar={() => setEtapa("pagamento")}
          />
        </ContainerConteudo>
      )}

      {etapa === "contato" && contato && (
        <ContainerConteudo id="agendar-contato">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Pagamento confirmado</h1>
          </div>
          <p className="plano-nota">
            Falta combinar o dia e o horário. Chame {primeiroNome} no WhatsApp: a mensagem já vai com seus dias e horários.
          </p>
          <CardProfissionaisCompleto profissional={perfil} contatoPago={{ telefone: contato.telefone, mensagem }} />
          <Button
            variante="transparent"
            tamanho="medium"
            larguraTotal
            onClick={() => {
              salvar({ disponibilidade });
              setContato(null);
              setEtapa("horarios");
            }}
          >
            Agendar outra {nomeDoAtendimento(perfil.especialidade)}
          </Button>
        </ContainerConteudo>
      )}

      <Footer compacto />
    </main>
  );
}
