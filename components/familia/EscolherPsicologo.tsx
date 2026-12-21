"use client";

import { useEffect, useState } from "react";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { Button } from "@/components/ui/Button";
import { chamarApi as chamarApiFolego } from "@/lib/familia/auth-cliente";
import { track } from "@/lib/mixpanel";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Escolha do psicólogo da primeira sessão paga do Fôlego com acompanhamento (fila N13, T07).
// Usado na confirmação do checkout e na rota /familia/programa/sessao. O WhatsApp de todo profissional
// é o da central de agendamento (migração 0036): quem combina o horário é a central.
const WHATSAPP_CENTRAL = "5511966289223";

export const TEXTOS_SESSAO = {
  antes: "A sua primeira sessão já está paga. Escolha abaixo o psicólogo parceiro que vai atender você.",
  abaixoDoCarrossel: "Ao escolher, a gente avisa o psicólogo, e a central de agendamento da Margem chama você no WhatsApp para combinar o horário.",
  depois: (primeiroNome: string) =>
    `Pronto. A gente avisou ${primeiroNome}. A central de agendamento da Margem vai chamar você no WhatsApp para combinar o horário.`,
  chamarCentral: "Chamar a central no WhatsApp",
  trocar: "Trocar de psicólogo",
  tituloDaRota: "Escolha quem vai atender você",
};

export function hrefCentral(nomeDoProfissional: string) {
  const texto = `Olá! Escolhi ${nomeDoProfissional} no Fôlego para a minha primeira sessão, que já está paga. Podemos combinar o horário?`;
  return `https://wa.me/${WHATSAPP_CENTRAL}?text=${encodeURIComponent(texto)}`;
}

type Escolhido = { id: string; nome: string };

type ChamarApi = (caminho: string, init?: RequestInit) => Promise<Response | null>;

// Props opcionais para o Prumo (P4-T03): rota, texto de depois, sessão de login, link da central e evento próprios.
// Sem elas, o Fôlego fica como sempre foi.
type Props = {
  profissionais: ProfissionalCadastrado[];
  origem: string;
  id?: string;
  mostrarTextoAntes?: boolean;
  rotaSessao?: string;
  textoDepois?: (primeiroNome: string) => string;
  chamarApi?: ChamarApi;
  hrefDaCentral?: (nomeDoProfissional: string) => string;
  aoEscolher?: () => void;
};

export function EscolherPsicologo({
  profissionais,
  origem,
  id = "familia-escolher-psicologo",
  mostrarTextoAntes = true,
  rotaSessao = "/api/familia/sessao",
  textoDepois = TEXTOS_SESSAO.depois,
  chamarApi = chamarApiFolego,
  hrefDaCentral = hrefCentral,
  aoEscolher,
}: Props) {
  const [escolhido, setEscolhido] = useState<Escolhido | null>(null);
  const [trocando, setTrocando] = useState(false);
  const [carregandoId, setCarregandoId] = useState<string | null>(null);
  const [carregado, setCarregado] = useState(false);

  // Quem já escolheu antes vê a escolha, e não o carrossel de novo.
  useEffect(() => {
    let cancelado = false;
    void (async () => {
      const resposta = await chamarApi(rotaSessao);
      const dados = resposta?.ok ? ((await resposta.json()) as { escolha: { profissional_id: string; nome: string } | null }) : null;
      if (cancelado) return;
      if (dados?.escolha) setEscolhido({ id: dados.escolha.profissional_id, nome: dados.escolha.nome });
      setCarregado(true);
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  async function escolher(profissional: ProfissionalCadastrado) {
    setCarregandoId(profissional.id);
    const resposta = await chamarApi(rotaSessao, { method: "POST", body: JSON.stringify({ profissional_id: profissional.id }) });
    setCarregandoId(null);
    // [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar a escolha: não está na especificação. Por ora o
    // botão só volta a ficar disponível.
    if (!resposta?.ok) return;
    if (aoEscolher) aoEscolher();
    else track("sessao_psicologo_escolhido", { origem });
    setEscolhido({ id: profissional.id, nome: profissional.nome });
    setTrocando(false);
  }

  if (!carregado) return null;

  if (escolhido && !trocando) {
    return (
      <section className="familia-confirmado-textos" aria-live="polite">
        <p className="text-medium-regular">{textoDepois(escolhido.nome.split(" ")[0])}</p>
        <div className="familia-acoes">
          <Button variante="secondary" tamanho="medium" larguraTotal href={hrefDaCentral(escolhido.nome)} alvoExterno>
            {TEXTOS_SESSAO.chamarCentral}
          </Button>
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => setTrocando(true)}>
            {TEXTOS_SESSAO.trocar}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="familia-confirmado-textos">
      {mostrarTextoAntes && <p className="text-medium-regular">{TEXTOS_SESSAO.antes}</p>}
      <CardProfissionais
        profissionais={profissionais}
        variante="home"
        especialidades={["psicologo"]}
        id={id}
        origem={origem}
        titulo="Profissionais que podem atender você"
        escolha={{ onEscolher: (profissional) => void escolher(profissional), carregandoId, escolhidoId: escolhido?.id ?? null }}
      />
      <p className="text-medium-regular">{TEXTOS_SESSAO.abaixoDoCarrossel}</p>
    </section>
  );
}
