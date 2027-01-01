"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { voltarTela } from "@/lib/voltar";
import { rolarAteSecao } from "@/components/ui/SectionJump";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { CardProfissionaisCompleto } from "@/components/conversa/CardProfissionaisCompleto";
import { CardProfissionalSkeleton } from "@/components/conversa/CardProfissionalSkeleton";
import {
  FiltroEspecialidade,
  OPCOES_ESPECIALIDADE,
  especialidadeDaUrl,
  urlDaEspecialidade,
  type Especialidade,
} from "@/components/conversa/FiltroEspecialidade";
import { ValorSessaoPsicologos } from "@/components/ui/ValorSessaoPsicologos";
import { URL_AVATAR_PADRAO } from "@/components/ui/Avatar";
import { fotoPequena } from "@/lib/foto-pequena";
import { track } from "@/lib/mixpanel";
import { carregarImagem } from "@/lib/carregar-imagem";
import { embaralharComSeed } from "@/lib/embaralhar";
import { getOrCreateSessaoId } from "@/lib/sessao-client";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { BarraVerProfissionais } from "@/components/profissionais/BarraVerProfissionais";
import { ID_LISTA_PROFISSIONAIS, H1_PSICOLOGOS, H1_PSIQUIATRAS, TITULO_PSICOLOGOS, TITULO_PSIQUIATRAS } from "@/lib/profissionais/como-funciona";

type ProfissionaisClienteProps = {
  profissionais: ProfissionalCadastrado[];
  especialidadeInicial: Especialidade;
  anoAtual: number;
  // A seção "Como funciona" de cada aba, pronta do servidor, entre a lista e o rodapé.
  secoes: Record<Especialidade, ReactNode>;
};

export function ProfissionaisCliente({ profissionais, especialidadeInicial, anoAtual, secoes }: ProfissionaisClienteProps) {
  // A especialidade continua morando na URL, mas lida depois da hidratação, não com useSearchParams:
  // o hook suspende a árvore do cliente e o HTML que chega a quem não roda JavaScript (robô de IA)
  // fica sem a lista. O primeiro quadro usa a aba da rota, que já vem certa nos dois links do menu.
  const [especialidadeSelecionada, setEspecialidadeSelecionada] = useState<Especialidade>(especialidadeInicial);
  const [menuOpen, setMenuOpen] = useState(false);

  // Aberta pelo Prumo (?de=prumo), a lista ganha o cabeçalho com a seta de voltar.
  const router = useRouter();
  const [doPrumo, setDoPrumo] = useState(false);
  useEffect(() => setDoPrumo(new URLSearchParams(window.location.search).get("de") === "prumo"), []);

  // Link antigo (?especialidade=, já redirecionado pra rota da aba): aplica a aba e limpa o endereço.
  useEffect(() => {
    const daUrl = new URLSearchParams(window.location.search).get("especialidade");
    if (daUrl) trocarEspecialidade(especialidadeDaUrl(daUrl));
  }, []);
  const [fotosCarregadas, setFotosCarregadas] = useState<string[]>([]);

  const urlsDasFotos = profissionais.map((profissional) => fotoPequena(profissional.foto_url || URL_AVATAR_PADRAO));
  const chaveDasFotos = urlsDasFotos.join("|");

  useEffect(() => {
    let cancelado = false;

    if (urlsDasFotos.length === 0) {
      setFotosCarregadas([]);
      return;
    }

    Promise.all(urlsDasFotos.map(carregarImagem)).then(() => {
      if (!cancelado) setFotosCarregadas(urlsDasFotos);
    });

    return () => { cancelado = true; };
  }, [chaveDasFotos]);

  // Mesma ordem aleatória por sessão da home e da resposta (ver CardProfissionais). O esqueleto fica até
  // a sessão ser lida no navegador, então os cards já nascem na ordem final.
  const [sessaoId, setSessaoId] = useState<string | null>(null);
  useEffect(() => setSessaoId(getOrCreateSessaoId()), []);

  const fotosProntas =
    sessaoId !== null && (urlsDasFotos.length === 0 || urlsDasFotos.every((url) => fotosCarregadas.includes(url)));

  // Quem chega por #como-funciona (link dos perfis): a lista muda de altura quando os cards entram e o
  // navegador não acompanha, então a rolagem até a seção é refeita nessa hora, uma vez.
  useEffect(() => {
    if (fotosProntas && window.location.hash === "#como-funciona") document.getElementById("como-funciona")?.scrollIntoView();
  }, [fotosProntas]);

  function abrirMenu() {
    setMenuOpen(true);
    track("menu_clicado", { rota: "/profissionais" });
  }

  function fecharMenu() {
    setMenuOpen(false);
    track("menu_fechado", { rota: "/profissionais" });
  }

  function trocarEspecialidade(especialidade: Especialidade) {
    setEspecialidadeSelecionada(especialidade);
    // O ?de=prumo continua no endereço, para a seta não sumir ao voltar de um perfil.
    const veioDoPrumo = new URLSearchParams(window.location.search).get("de") === "prumo";
    window.history.replaceState(null, "", urlDaEspecialidade(especialidade) + (veioDoPrumo ? "?de=prumo" : ""));
    document.title = especialidade === "psiquiatra" ? TITULO_PSIQUIATRAS : TITULO_PSICOLOGOS;
  }

  function selecionarEspecialidade(especialidade: Especialidade) {
    trocarEspecialidade(especialidade);
    track("filtro_profissional_clicado", {
      filtro: especialidade === "psicologo" ? "psicologos" : "psiquiatras",
    });
  }

  // Os botões "Ver psicólogos" e "Ver psiquiatras" que apontam pro topo da lista sobem rolando, sem pulo.
  function subirAteALista(evento: MouseEvent<HTMLElement>) {
    if (!(evento.target as Element).closest(`a[href="#${ID_LISTA_PROFISSIONAIS}"]`)) return;
    evento.preventDefault();
    rolarAteSecao(ID_LISTA_PROFISSIONAIS);
  }

  const profissionaisOrdenados = sessaoId
    ? embaralharComSeed([...profissionais].sort((a, b) => a.nome.localeCompare(b.nome)), sessaoId)
    : profissionais;

  const profissionaisFiltrados = profissionaisOrdenados.filter(
    (profissional) => profissional.especialidade === especialidadeSelecionada,
  );

  return (
    <main className="figma-result-page profissionais-pagina" onClickCapture={subirAteALista}>
      <Header
        onOpenMenu={abrirMenu}
        hrefDoLogo="/inicio"
        onLogoClick={() => track("logo_clicado", { rota: "/profissionais" })}
        mostrarProfissionais={false}
        onVoltar={doPrumo ? () => voltarTela(router, "/prumo/programa") : undefined}
      />
      <SideMenu
        open={menuOpen}
        onClose={fecharMenu}
        rota="/profissionais"
        onSelecionarEspecialidade={trocarEspecialidade}
      />

      <div id={ID_LISTA_PROFISSIONAIS}>
        <div className="profissionais-cabecalho">
          <CardHeader as="h1" title={especialidadeSelecionada === "psiquiatra" ? H1_PSIQUIATRAS : H1_PSICOLOGOS} />
          <FiltroEspecialidade opcoes={OPCOES_ESPECIALIDADE} selecionada={especialidadeSelecionada} onChange={selecionarEspecialidade} />
          <ValorSessaoPsicologos especialidade={especialidadeSelecionada} />
        </div>

        {profissionaisFiltrados.length === 0 ? (
          <ContainerConteudo id="profissionais-sem-resultado">
            <CardProfissionaisCompleto estado="in-construction" />
          </ContainerConteudo>
        ) : !fotosProntas ? (
          <>
            <div className="profissionais-grid">
              {profissionaisFiltrados.map((profissional) => (
                <CardProfissionalSkeleton key={profissional.id} />
              ))}
            </div>
            {/* Enquanto o skeleton aparece, os cards de verdade (em ordem alfabética, sem o sorteio da
                sessão) ficam no HTML fora da tela, pros robôs que não rodam JavaScript. Quem usa a tela
                e o leitor de tela não vê nem alcança: aria-hidden e inert. Some quando os cards entram. */}
            <div className="profissionais-grid figma-oculto-visual" aria-hidden="true" inert>
              {profissionaisFiltrados.map((profissional) => (
                <CardProfissionaisCompleto profissional={profissional} anoAtual={anoAtual} key={profissional.id} />
              ))}
            </div>
          </>
        ) : (
          <div className="profissionais-grid">
            {profissionaisFiltrados.map((profissional, index) => (
              <CardProfissionaisCompleto profissional={profissional} posicao={index + 1} anoAtual={anoAtual} origem={doPrumo ? "prumo" : undefined} key={profissional.id} />
            ))}
          </div>
        )}
      </div>

      {secoes[especialidadeSelecionada]}

      <Footer />

      <BarraVerProfissionais especialidade={especialidadeSelecionada} />
    </main>
  );
}
