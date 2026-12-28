"use client";

import { useEffect, useState } from "react";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { Button } from "@/components/ui/Button";
import { CardProfissionaisCompleto } from "@/components/conversa/CardProfissionaisCompleto";
import { DiasEHorarios } from "@/components/conversa/DiasEHorarios";
import { mensagemDaPrimeiraSessao, type Disponibilidade } from "@/lib/consulta/agendamento";
import { chamarApi as chamarApiFolego } from "@/lib/familia/auth-cliente";
import { track } from "@/lib/mixpanel";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Escolha do psicólogo da primeira sessão paga do Fôlego com acompanhamento (fila N13, T07).
// Usado na confirmação do checkout e na rota /familia/programa/sessao. Depois da escolha a pessoa sugere
// dias e horários e manda a mensagem pronta no número do psicólogo (campo telefone), sem passar pela central.
export const TEXTOS_SESSAO = {
  antes: "A sua primeira sessão já está paga. Veja abaixo os psicólogos parceiros.",
  abaixoDoCarrossel: "Quando escolher, a Margem avisa o psicólogo por e-mail. Você fala direto no WhatsApp para combinar dia e horário e tirar dúvidas.",
  depois: (primeiroNome: string) =>
    `Falta combinar o dia e o horário. Chame ${primeiroNome} no WhatsApp: a mensagem já vai com seus dias e horários.`,
  continuar: "Continuar para o WhatsApp",
  apoio: "Se tiver qualquer dúvida ou precisar de apoio, estamos no WhatsApp.",
  apoioLink: "Falar com a Margem",
  trocar: "Trocar de psicólogo",
  tituloDaRota: "Escolha quem vai atender você",
  tituloEscolhido: "Quem vai atender você",
};

// O WhatsApp da Margem, para dúvida ou apoio. A sessão se combina direto com o psicólogo.
const HREF_APOIO_DA_MARGEM = "https://wa.me/5511966289223";

type Escolhido = { id: string; nome: string; telefone?: string | null };

// Os dias sugeridos ficam só no aparelho.
function lerDias(chave: string): Disponibilidade {
  try {
    return (JSON.parse(window.localStorage.getItem(chave) ?? "null") as Disponibilidade | null) ?? {};
  } catch {
    return {};
  }
}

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
  mensagemDoContato?: (nome: string, disponibilidade: Disponibilidade) => string;
  aoMudarEscolha?: (escolhido: boolean) => void;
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
  mensagemDoContato = (nome, disponibilidade) => mensagemDaPrimeiraSessao(nome, disponibilidade, "Fôlego"),
  aoMudarEscolha,
  aoEscolher,
}: Props) {
  const [escolhido, setEscolhido] = useState<Escolhido | null>(null);
  const [trocando, setTrocando] = useState(false);
  const [carregandoId, setCarregandoId] = useState<string | null>(null);
  const [carregado, setCarregado] = useState(false);
  const [disponibilidade, setDisponibilidade] = useState<Disponibilidade>({});
  const [diasProntos, setDiasProntos] = useState(false);
  const chaveDosDias = `margem-sessao-dias:${rotaSessao}`;

  // Quem já escolheu antes vê a escolha, e não o carrossel de novo.
  useEffect(() => {
    let cancelado = false;
    void (async () => {
      const resposta = await chamarApi(rotaSessao);
      const dados = resposta?.ok ? ((await resposta.json()) as { escolha: { profissional_id: string; nome: string; telefone: string | null } | null }) : null;
      if (cancelado) return;
      setDisponibilidade(lerDias(chaveDosDias));
      if (dados?.escolha) setEscolhido({ id: dados.escolha.profissional_id, nome: dados.escolha.nome, telefone: dados.escolha.telefone });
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
    const salvo = (await resposta.json().catch(() => null)) as { profissional?: { telefone?: string | null } } | null;
    setEscolhido({ id: profissional.id, nome: profissional.nome, telefone: salvo?.profissional?.telefone });
    setTrocando(false);
  }

  const mostraEscolha = Boolean(escolhido) && !trocando;
  useEffect(() => {
    aoMudarEscolha?.(mostraEscolha);
  }, [mostraEscolha]);

  function mudarDias(nova: Disponibilidade) {
    setDisponibilidade(nova);
    try {
      window.localStorage.setItem(chaveDosDias, JSON.stringify(nova));
    } catch {
      // Sem como guardar: vale enquanto a tela estiver aberta.
    }
  }

  if (!carregado) return null;

  if (escolhido && !trocando) {
    const primeiroNome = escolhido.nome.split(" ")[0];
    const perfil = profissionais.find((profissional) => profissional.id === escolhido.id);
    const telefone = (escolhido.telefone ?? "").replace(/\D/g, "").replace(/^55(?=\d{11}$)/, "");
    return (
      <section className="familia-confirmado-textos" aria-live="polite">
        {diasProntos ? (
          <>
            <p className="text-medium-regular">{textoDepois(primeiroNome)}</p>
            {telefone && (
              <CardProfissionaisCompleto
                profissional={perfil}
                contatoPago={{ telefone: `55${telefone}`, mensagem: mensagemDoContato(escolhido.nome, disponibilidade) }}
              />
            )}
            <p className="text-small-regular">
              {TEXTOS_SESSAO.apoio}{" "}
              <a href={HREF_APOIO_DA_MARGEM} target="_blank" rel="noopener noreferrer">
                {TEXTOS_SESSAO.apoioLink}
              </a>
            </p>
          </>
        ) : (
          <DiasEHorarios
            primeiroNome={primeiroNome}
            pronome={perfil?.pronome}
            disponibilidade={disponibilidade}
            onMudar={mudarDias}
            botao={TEXTOS_SESSAO.continuar}
            onContinuar={() => setDiasProntos(true)}
          />
        )}
        <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => { setDiasProntos(false); setTrocando(true); }}>
          {TEXTOS_SESSAO.trocar}
        </Button>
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
