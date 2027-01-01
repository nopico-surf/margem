"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BotaoFecharMenu } from "@/components/ui/BotaoFecharMenu";
import { MenuContatos } from "./MenuContatos";
import { track } from "@/lib/mixpanel";
import { HREF_LP_PRUMO, PRUMO_NO_AR } from "@/lib/prumo/config";
import { urlDaEspecialidade, type Especialidade } from "@/components/conversa/FiltroEspecialidade";
import type { TipoRede } from "@/lib/redes-apoio";

type SideMenuProps = {
  open: boolean;
  onClose: () => void;
  rota: string;
  // Dentro da /profissionais a troca de especialidade é só no cliente: na mesma rota o router.push
  // mantém a tela antiga parada, sem skeleton, até o servidor responder.
  onSelecionarEspecialidade?: (especialidade: Especialidade) => void;
  // Idem para a /redes-de-apoio e a troca entre públicas e independentes.
  onSelecionarRede?: (tipo: TipoRede) => void;
  // Só o bloco "Fale com a Margem" (Figma: anotação 1538:39869, nas telas de pagamento do profissional).
  soContatos?: boolean;
  // Só os links "Pacientes", "Painel" e "Prumo", nas telas do admin. Sem título de grupo e sem contatos.
  admin?: boolean;
  // Quando vem, o menu termina com "Sair" (áreas do admin e do profissional).
  onSair?: () => void;
};

// A saída tem animação, então o painel continua montado por mais 350ms depois de fechar.
const DURACAO_FECHAMENTO = 350;

export function SideMenu({ open, onClose, rota, onSelecionarEspecialidade, onSelecionarRede, soContatos = false, admin = false, onSair }: SideMenuProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(open);
  const [isClosing, setIsClosing] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  function irParaProfissionais(especialidade: Especialidade) {
    track("profissionais_menu_clicado", { especialidade, rota });
    onClose();
    if (onSelecionarEspecialidade) {
      onSelecionarEspecialidade(especialidade);
      return;
    }
    router.push(urlDaEspecialidade(especialidade));
  }

  function irParaRedesDeApoio(tipo: TipoRede) {
    track("redes_apoio_menu_clicado", { tipo, rota });
    onClose();
    if (onSelecionarRede) {
      onSelecionarRede(tipo);
      return;
    }
    router.push(`/redes-de-apoio?tipo=${tipo}`);
  }

  function irParaBlog() {
    track("blog_menu_clicado", { rota });
    onClose();
    router.push("/blog");
  }

  function irParaMochila() {
    track("mochila_menu_clicado", { rota });
    onClose();
    router.push("/mochila/cenarios");
  }

  function irParaQuemSomos() {
    track("quem_somos_menu_clicado", { rota });
    onClose();
    router.push("/quem-somos");
  }

  function irParaPrumo() {
    track("prumo_menu_clicado", { rota });
    onClose();
    router.push(HREF_LP_PRUMO);
  }

  function irParaTelaDoAdmin(destino: string) {
    onClose();
    if (destino !== rota) router.push(destino);
  }

  // Botão com router.push não tem o prefetch automático do <Link>, então sem isto a /profissionais só
  // começa a baixar no clique e a tela anterior fica parada até o servidor responder. Baixando quando
  // o menu abre, o clique já mostra o skeleton. As duas URLs são a mesma rota: o Next baixa uma vez só.
  useEffect(() => {
    if (!open || soContatos) return;
    if (admin) {
      router.prefetch("/admin/pacientes");
      router.prefetch("/admin/painel");
      router.prefetch("/admin/prumo");
      router.prefetch("/admin/pessoas");
      return;
    }
    router.prefetch(urlDaEspecialidade("psicologo"));
    router.prefetch(urlDaEspecialidade("psiquiatra"));
    router.prefetch("/redes-de-apoio?tipo=publicas");
    router.prefetch("/redes-de-apoio?tipo=independentes");
    router.prefetch("/blog");
    router.prefetch("/mochila/cenarios");
    if (PRUMO_NO_AR) router.prefetch(HREF_LP_PRUMO);
  }, [open, router, soContatos, admin]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (open) {
      setMounted(true);
      setIsClosing(false);
    } else if (mounted) {
      setIsClosing(true);
      timeoutId = setTimeout(() => {
        setMounted(false);
        setIsClosing(false);
      }, DURACAO_FECHAMENTO);
    }

    return () => {
      clearTimeout(timeoutId);
    };
  }, [open, mounted]);

  // Com o menu aberto a página atrás não rola, e Esc fecha.
  useEffect(() => {
    if (!mounted || !open) return;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const previousDocumentOverscrollBehavior = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      document.documentElement.style.overscrollBehavior = previousDocumentOverscrollBehavior;
    };
  }, [mounted, onClose, open]);

  if (!mounted) return null;

  const botaoSair = onSair && <button type="button" onClick={onSair}>Sair</button>;

  return (
    <div
      className={`side-menu ${isClosing ? "side-menu--closing" : "side-menu--open"}`}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div className="side-menu-backdrop" onClick={onClose} aria-hidden="true" />
      <BotaoFecharMenu onClick={onClose} ref={closeButtonRef} />
      <aside className="side-menu-panel">
        {admin ? (
          <div className="side-menu-professionals">
            <button type="button" onClick={() => irParaTelaDoAdmin("/admin/pacientes")}>Pacientes</button>
            <button type="button" onClick={() => irParaTelaDoAdmin("/admin/painel")}>Painel</button>
            <button type="button" onClick={() => irParaTelaDoAdmin("/admin/prumo")}>Prumo</button>
            <button type="button" onClick={() => irParaTelaDoAdmin("/admin/pessoas")}>Pessoas</button>
            {botaoSair}
          </div>
        ) : (
          <>
            {!soContatos && (
              <>
                <h2>Atendimento</h2>
                <div className="side-menu-professionals">
                  <button type="button" onClick={() => irParaProfissionais("psicologo")}>Psicólogos</button>
                  <button type="button" onClick={() => irParaProfissionais("psiquiatra")}>Psiquiatras</button>
                </div>
                <h2>Redes de apoio</h2>
                <div className="side-menu-professionals">
                  <button type="button" onClick={() => irParaRedesDeApoio("publicas")}>Públicas</button>
                  <button type="button" onClick={() => irParaRedesDeApoio("independentes")}>Independentes</button>
                </div>
                <h2>Outros links</h2>
                <div className="side-menu-professionals">
                  <button type="button" onClick={irParaBlog}>Blog</button>
                  <button type="button" onClick={irParaMochila}>Mochila do rolê</button>
                  {PRUMO_NO_AR && <button type="button" onClick={irParaPrumo}>Prumo</button>}
                  <button type="button" onClick={irParaQuemSomos}>Quem somos</button>
                </div>
              </>
            )}
            <h2>{soContatos ? "Fale com a Margem" : "Contatos e redes"}</h2>
            <MenuContatos comGrupo={!soContatos} />
          </>
        )}
        {!admin && onSair && <div className="side-menu-professionals">{botaoSair}</div>}
      </aside>
    </div>
  );
}
