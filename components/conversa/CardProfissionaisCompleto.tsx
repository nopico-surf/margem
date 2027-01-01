"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { fotoPequena } from "@/lib/foto-pequena";
import { mascararWhatsapp } from "@/lib/familia/whatsapp";
import { rotuloAnosDeExperiencia } from "@/lib/anos-experiencia";
import { BotaoAgendar } from "@/components/ui/BotaoAgendar";
import { Button } from "@/components/ui/Button";
import { GlifoLanguage } from "@/components/icons/glifos";
import { avisarAgendamento } from "@/lib/meta-conversao";
import { track } from "@/lib/mixpanel";
import { nomeDoAtendimento } from "@/lib/consulta/agendamento";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { slugDoNome } from "@/lib/slug-profissional";
import { ehTagDoTema, tagsComTemaPrimeiro } from "@/lib/tags-profissional";
import { useTagsPreenchendo } from "@/lib/use-tags-preenchendo";

// Figma: "card-profissionais-completo".

export const especialidadeLabel: Record<ProfissionalCadastrado["especialidade"], string> = {
  psicologo: "Psicologia",
  psiquiatra: "Psiquiatria",
  assistente_social: "Assistência Social",
};

// O que a pessoa escreveu como especialidade no formulário; sem isso, o rótulo fixo da categoria.
export function rotuloEspecialidade(profissional: Pick<ProfissionalCadastrado, "especialidade" | "especialidade_rotulo">) {
  return profissional.especialidade_rotulo ?? especialidadeLabel[profissional.especialidade];
}

export const registroLabel: Record<ProfissionalCadastrado["especialidade"], string> = {
  psicologo: "CRP",
  psiquiatra: "CRM",
  assistente_social: "CRESS",
};

// Origens do programa para familiares (briefing M56): `programa-painel`, `programa-modulo-5`...
export function veioDoPrograma(origem?: string | null): origem is string {
  return Boolean(origem?.startsWith("programa-"));
}

// Quem vem do programa é familiar e a sessão é pra essa pessoa (briefing M56, item 3). Sem substância
// nem detalhe da situação: a mensagem sai do número da própria pessoa.
// Quem vem do Prumo: só para contar o agendamento. A mensagem do WhatsApp não muda.
export function veioDoPrumo(origem?: string | null): origem is string {
  return origem === "prumo" || Boolean(origem?.startsWith("prumo-"));
}

export function hrefWhatsappProfissional(profissional: ProfissionalCadastrado, origem?: string | null) {
  const digitos = profissional.whatsapp_link?.replace(/\D/g, "");
  if (!digitos) return undefined;
  const mensagem = veioDoPrograma(origem)
    ? `Oi! Encontrei ${profissional.nome} na Margem. Estou fazendo o programa para familiares e queria agendar uma ${nomeDoAtendimento(profissional.especialidade)} para mim.\n\nOs dias e horários que funcionam melhor pra mim são: `
    : `Oi! Encontrei ${profissional.nome} na Margem e gostaria de agendar uma ${nomeDoAtendimento(profissional.especialidade)}.\n\nOs dias e horários que funcionam melhor pra mim são: `;
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
}

// Agendamento pelo site: só pra quem recebe pela Margem. Quem vem do programa leva a origem junto.
export function hrefAgendarPeloSite(profissional: ProfissionalCadastrado, origem?: string | null) {
  if (!profissional.recebe_pela_margem) return undefined;
  return `/agendar/${slugDoNome(profissional.nome)}${veioDoPrograma(origem) ? `?origem=${origem}` : ""}`;
}

// Depois do pagamento (/agendar): o número direto do profissional e a mensagem pronta.
export type ContatoPago = { telefone: string; mensagem: string };

// Modo de escolha (fila N13, T07): o card oferece "Escolher {primeiro nome}" no lugar do WhatsApp.
export type EscolhaDeProfissional = {
  onEscolher: (profissional: ProfissionalCadastrado) => void;
  // O profissional que está sendo gravado agora (botão em carregamento).
  carregandoId?: string | null;
  // O já escolhido: o botão mostra a escolha e não repete.
  escolhidoId?: string | null;
};

type CardProfissionaisCompletoProps = {
  profissional?: ProfissionalCadastrado;
  estado?: "default" | "in-construction";
  // posição na lista filtrada que a pessoa está vendo, começando em 1
  posicao?: number;
  // De onde o perfil foi aberto, quando a rota não basta (nos guias de SEO, o slug do guia).
  origem?: string;
  // Vem do servidor quando o card entra no prerender (/profissionais): ler o relógio no render tira
  // a página do HTML (ver lib/anos-experiencia.ts). Montado só no navegador, pode faltar.
  anoAtual?: number;
  escolha?: EscolhaDeProfissional;
  contatoPago?: ContatoPago;
};

export function CardProfissionaisCompleto({ profissional, estado = "default", posicao, origem, anoAtual, escolha, contatoPago }: CardProfissionaisCompletoProps) {
  const [copiada, setCopiada] = useState(false);
  const pathname = usePathname();
  const tagsRef = useTagsPreenchendo<HTMLDivElement>(profissional?.tags.join("|") ?? "");

  if (estado === "in-construction") {
    return (
      <article className="figma-professional-card figma-professional-card-construction">
        <div className="figma-professional-construction">
          <Avatar className="figma-professional-construction-avatar" />
          <div className="figma-professional-construction-copy">
            <h3 className="header-small">Estamos construindo a nossa rede de profissionais</h3>
            <p className="text-medium-regular">Por enquanto, você pode acessar os serviços públicos gratuitos</p>
          </div>
        </div>
      </article>
    );
  }

  if (!profissional) return null;

  const whatsappHref = hrefWhatsappProfissional(profissional, origem);
  const hrefSite = hrefAgendarPeloSite(profissional, origem);
  // A página do perfil precisa saber que a pessoa veio do programa, pra mensagem do WhatsApp de lá.
  const hrefPerfil = `/profissionais/${slugDoNome(profissional.nome)}${veioDoPrograma(origem) ? `?origem=${origem}` : veioDoPrumo(origem) ? "?origem=prumo" : ""}`;

  return (
    <article className="figma-professional-card">
      <div className="figma-professional-head">
        <Avatar className="figma-professional-avatar" src={profissional.foto_url && fotoPequena(profissional.foto_url)} />
        <div className="figma-professional-copy">
          <div className="figma-professional-identity">
            <strong>
              {/* O ::after do link cobre o card inteiro: tocar em qualquer parte abre a página, menos no botão. */}
              <Link
                className="figma-professional-link"
                href={hrefPerfil}
                onClick={() =>
                  track("card_profissional_clicado", {
                    rota: pathname,
                    profissional_id: profissional.id,
                    recurso_nome: profissional.nome,
                    especialidade: profissional.especialidade,
                    posicao: posicao ?? null,
                    ...(origem ? { origem } : {}),
                  })
                }
              >
                {profissional.nome}
              </Link>
            </strong>
            <span>{rotuloEspecialidade(profissional)}</span>
          </div>
          <small>{profissional.registro_profissional && <>{registroLabel[profissional.especialidade]}: {profissional.registro_profissional}<br /></>}{rotuloAnosDeExperiencia(profissional.ano_inicio_experiencia, anoAtual)}</small>
        </div>
      </div>
      {profissional.tags.length > 0 && (
        <div className="figma-badges" ref={tagsRef}>
          {tagsComTemaPrimeiro(profissional.tags).map((tag) => (
            <span key={tag} data-tema={ehTagDoTema(tag) ? "1" : undefined}>{tag}</span>
          ))}
        </div>
      )}
      {profissional.bio && <p>{profissional.bio}</p>}
      {contatoPago ? (
        <div className="figma-professional-acoes">
          <p>WhatsApp: {mascararWhatsapp(contatoPago.telefone)}</p>
          <BotaoAgendar
            tamanho="medium"
            label="Chamar no WhatsApp"
            href={`https://wa.me/${contatoPago.telefone}?text=${encodeURIComponent(contatoPago.mensagem)}`}
          />
          <Button
            tamanho="medium"
            larguraTotal
            variante="secondary"
            onClick={() => {
              void navigator.clipboard?.writeText(contatoPago.mensagem).then(() => setCopiada(true));
            }}
          >
            {copiada ? "Mensagem copiada" : "Copiar mensagem"}
          </Button>
        </div>
      ) : escolha ? (
        <Button
          larguraTotal
          carregando={escolha.carregandoId === profissional.id}
          disabled={escolha.escolhidoId === profissional.id}
          onClick={() => escolha.onEscolher(profissional)}
        >
          Escolher {profissional.nome.split(" ")[0]}
        </Button>
      ) : (
      <div className="figma-professional-acoes">
      {hrefSite && (
        <Button
          larguraTotal
          href={hrefSite}
          onClick={() => {
            track("agendar_site_clicado", {
              rota: pathname,
              profissional_id: profissional.id,
              recurso_nome: profissional.nome,
              especialidade: profissional.especialidade,
              posicao: posicao ?? null,
              ...(origem ? { origem } : {}),
            });
            avisarAgendamento("site");
          }}
        >
          <GlifoLanguage size={16} />
          Agendar pelo site
        </Button>
      )}
      <BotaoAgendar
        variante={hrefSite ? "secondary" : "primary"}
        label="Agendar por WhatsApp"
        href={whatsappHref}
        disabled={!whatsappHref}
        onClick={() => {
          track("agendar_whatsapp_clicado", {
            rota: pathname,
            tipo_recurso: "profissional",
            profissional_id: profissional.id,
            recurso_nome: profissional.nome,
            especialidade: profissional.especialidade,
            posicao: posicao ?? null,
            ...(origem ? { origem } : {}),
          });
          // Conversão da Meta, configurada no GTM. Vai sem nenhum dado do profissional.
          avisarAgendamento("whatsapp");
        }}
      />
      </div>
      )}
    </article>
  );
}
