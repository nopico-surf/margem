// Este arquivo é a ponte entre o desenho e a tela: `glifos.tsx` tem o desenho, sem cor; aqui cada
// export diz onde o ícone aparece e com que cor e tamanho.
//
// Todo ícone é glifo inline. Continuam sendo arquivo em /public/icons só o logo, que é marca, e os
// seis emojis dos cards da home, que são ilustração colorida e não dá para recolorir.
//
// O nome do glifo é o nome do componente no Figma, nunca o lugar onde ele aparece. Foi nomear por
// lugar que gerou `whatsapp-menu`, `whatsapp-rodape` e `whatsapp-card-profissional` para um desenho
// só. Regra completa em /docs/componentes.md, seção 6.
//
// CUIDADO AO MEXER: como estes ícones são <svg> e não <img>, qualquer regra de CSS escrita como
// `.alguma-coisa img` não pega neles. Ao acrescentar um ícone, conferir se o componente tem regra
// assim e estender para `svg`.

import {
  GlifoEmail, GlifoWhatsapp, GlifoInstagram, GlifoFacebook, GlifoMenu, GlifoClose, GlifoArrowBack, GlifoDoubleArrowDown, GlifoCheckBox,
  GlifoQuestionAnswer, GlifoPanTool, GlifoLink, GlifoPlace, GlifoPhone, GlifoMessageFlye,
  GlifoInfo, GlifoLock, GlifoCached, GlifoSick, GlifoSentimentDissatisfied,
  GlifoPersonAddAlt1, GlifoSupport, GlifoMotionPhotosPaused, GlifoCheckCircle, GlifoCheck, GlifoMode, GlifoSearch, GlifoExpandLess,
} from "./glifos";
// O caminho da foto padrão mora no `avatar`, em components/ui. Aqui ele serve só à chave `avatar`
// de ICONES_ACAO, que vem do banco, e ao preload de URLS_DE_ICONE.
import { URL_AVATAR_PADRAO } from "@/components/ui/Avatar";

// Cores que se repetem entre ícones. São as que já estavam dentro de cada SVG.
const ACAO = { color: "var(--colors-brand-primary-800)" } as const;
const SUAVE = { color: "var(--colors-neutral-950)", opacity: 0.64 } as const;

// `size` existe porque a espessura do traço do glifo depende dele (lib/icones-traco.ts). Onde um CSS fixa o
// tamanho do <svg> (`.btn svg`, por exemplo), quem usa passa aqui o mesmo valor.
type IconProps = { className?: string; size?: number };

function icone(src: string, alt = "") {
  return function Icone({ className }: IconProps) {
    return <img className={className} src={src} alt={alt} />;
  };
}

/* Logo */

// Os três apontam para o mesmo arquivo: as cópias `-resultado` e `-modal` eram byte a byte iguais.
export const LogoMargem = icone("/icons/logo-margem.svg", "Margem");
export const LogoMargemResultado = icone("/icons/logo-margem.svg", "Margem");
export const LogoMargemModal = icone("/icons/logo-margem.svg", "Margem");
// Figma: `logo` com Complete?=False, só o símbolo. É a variante do header com seta de voltar no mobile.
export const IconeFavorito = icone("/icons/favorite.svg");

export const LogoMargemIcone = icone("/icons/logo-margem-icone.svg", "Margem");

/* Menu e fechar */

// As cores abaixo são as que já estavam dentro de cada SVG. Ficam explícitas aqui porque agora o
// desenho é um só e quem define a cor é o lugar que usa.
// Uma cor só nas duas telas. Era #012A1C na home e #171B18 no resultado, para o mesmo ícone.
export const IconeMenu = (p: IconProps) => <GlifoMenu {...p} color="var(--colors-neutral-950)" />;
export const IconeVoltar = (p: IconProps) => <GlifoArrowBack {...p} color="var(--colors-neutral-950)" />;
// Branco porque fica sobre o overlay escuro do menu.
export const IconeFecharMenu = (p: IconProps) => <GlifoClose {...p} size={32} color="var(--colors-neutral-0)" />;
// X do header no campo aberto em tela cheia da home: mesma cor e tamanho do menu que ele substitui.
export const IconeFecharHeader = (p: IconProps) => <GlifoClose {...p} color="var(--colors-neutral-950)" />;
export const IconeFecharModal = (p: IconProps) => <GlifoClose {...p} color="var(--colors-brand-primary-950)" />;

// Os dois ícones das laterais do input-text na busca do blog. 16, na cor do ícone do campo
// (.input-text-icone), que muda com erro e sucesso.
export const IconeBusca = (p: IconProps) => <GlifoSearch {...p} size={16} />;
export const IconeLimparBusca = (p: IconProps) => <GlifoClose {...p} size={16} />;

/* Setas */

// seta.svg e seta-resultado.svg eram o mesmo traçado na mesma cor, exportados duas vezes.
// Segue a cor do botão onde está, para acompanhar o hover.
export const IconeSeta = (p: IconProps) => <GlifoDoubleArrowDown {...p} />;
export const IconeSetaResultado = IconeSeta;
// Ao lado de quem abre um conteúdo logo abaixo (nome do paciente no admin). Aponta pra cima; quem usa gira.
export const IconeAbreFecha = (p: IconProps) => <GlifoExpandLess {...p} size={16} />;

/* Home */

// O cadeado do badge "Você não precisa se identificar" (era o escudo de segurança até 07/10/2026).
export const IconeCadeado = (p: IconProps) => <GlifoLock {...p} size={16} color="var(--colors-brand-primary-900)" />;

// Um ícone por card de caminho, na ordem em que os cards aparecem na home. Até 07/10/2026 eram os
// emojis do arquivo Emojis do Figma; o layout novo da home usa glifos verdes de 28.
const ICONES_CAMINHO = [GlifoCached, GlifoSick, GlifoSentimentDissatisfied, GlifoPersonAddAlt1, GlifoSupport, GlifoMotionPhotosPaused];

export function IconeCaminho({ indice, className }: { indice: number; className?: string }) {
  const Glifo = ICONES_CAMINHO[indice];
  return <Glifo className={className} color="var(--colors-brand-primary-700)" />;
}

/* Resultado */

// O anel do loader "Preparando informações...". Em <svg> em vez de <img> para o
// mix-blend-mode: multiply agir entre os dois anéis sobrepostos.
// O desenho vem do componente `loader-content` (632:511) do Margem System: dois vetores, o mesmo anel.
export function IconeLoader({ className }: IconProps) {
  return (
    <svg className={className} width="16" height="15.7409" viewBox="0 0 16 15.7409" fill="none" aria-hidden="true">
      <path d="M13.6705 7.87044C13.6705 4.78949 11.1317 2.2918 8 2.29175C4.86831 2.29175 2.32948 4.78946 2.32948 7.87044C2.32953 10.9514 4.86834 13.4491 8 13.4491V15.7409L7.58749 15.7304C3.49708 15.5261 0.217674 12.2991 0.0106161 8.27478L0 7.87044C0 3.52376 3.58177 0 8 0L8.411 0.0104439C12.6382 0.220951 16 3.6594 16 7.87044L15.9894 8.27478C15.7754 12.4335 12.2803 15.7408 8 15.7409V13.4491C11.1316 13.4491 13.6705 10.9513 13.6705 7.87044Z" fill="var(--colors-alpha-88)" />
    </svg>
  );
}

export const IconeInfo = (p: IconProps) => <GlifoInfo {...p} {...SUAVE} />;
// Segue a cor do botão: branco quando ativo, apagado quando desabilitado.
export const IconeAgendarWhatsapp = (p: IconProps) => <GlifoWhatsapp {...p} />;
export const IconeCheckboxSelecionado = (p: IconProps) => <GlifoCheckBox {...p} color="var(--colors-brand-primary-800)" />;
export const IconeFeito = (p: IconProps) => <GlifoCheck {...p} />;
export const IconeConfirmado = (p: IconProps) => <GlifoCheckCircle {...p} color="var(--colors-status-success-900)" />;
export const IconeEditar = (p: IconProps) => <GlifoMode {...p} color="var(--colors-status-success-900)" />;

/* Contatos
   Menu e rodapé usam o mesmo desenho na mesma cor, mudando só o tamanho: 20 no menu, 16 no rodapé.
   Eram seis arquivos para três desenhos. */

const CONTATO = { color: "var(--colors-neutral-950)", opacity: 0.88 } as const;

export const IconeWhatsappMenu = (p: IconProps) => <GlifoWhatsapp {...p} {...CONTATO} size={20} />;
export const IconeInstagramMenu = (p: IconProps) => <GlifoInstagram {...p} {...CONTATO} size={20} />;
export const IconeEmailMenu = (p: IconProps) => <GlifoEmail {...p} {...CONTATO} size={20} />;
export const IconeFacebookMenu = (p: IconProps) => <GlifoFacebook {...p} {...CONTATO} size={20} />;

// Ícone do botão do card do rodapé: segue a cor do botão (Figma: 12px, antes do texto).
export const IconeInstagramBotao = (p: IconProps) => <GlifoInstagram {...p} />;
// O `.btn svg` fixa 16 nos botões menores, e o padrão do Facebook é 20.
export const IconeFacebookBotao = (p: IconProps) => <GlifoFacebook size={16} {...p} />;

export const IconeWhatsappRodape = (p: IconProps) => <GlifoWhatsapp {...p} {...CONTATO} size={16} />;
export const IconeInstagramRodape = (p: IconProps) => <GlifoInstagram {...p} {...CONTATO} size={16} />;
export const IconeEmailRodape = (p: IconProps) => <GlifoEmail {...p} {...CONTATO} size={16} />;

/* Ações de recurso
   A chave vem do banco (campo `icon` de cada ação), então a busca é por nome, não por componente. */

// A chave não mudou, porque ela vem do banco. `logo` e `avatar` seguem sendo arquivo: um é marca, o
// outro é a foto padrão do profissional.
export const ICONES_ACAO = {
  info: (p: IconProps) => <GlifoInfo {...p} {...SUAVE} />,
  phone: (p: IconProps) => <GlifoPhone {...p} {...ACAO} />,
  chat: (p: IconProps) => <GlifoQuestionAnswer {...p} {...ACAO} />,
  telegram: (p: IconProps) => <GlifoMessageFlye {...p} {...ACAO} />,
  libras: (p: IconProps) => <GlifoPanTool {...p} {...ACAO} />,
  place: (p: IconProps) => <GlifoPlace {...p} {...ACAO} />,
  link: (p: IconProps) => <GlifoLink {...p} {...ACAO} />,
  logo: icone("/icons/logo-margem.svg", "Margem"),
  avatar: icone(URL_AVATAR_PADRAO),
  email: (p: IconProps) => <GlifoEmail {...p} {...ACAO} />,
  whatsapp: (p: IconProps) => <GlifoWhatsapp {...p} {...ACAO} />,
  whatsappSchedule: (p: IconProps) => <GlifoWhatsapp {...p} color="white" />,
  menu: (p: IconProps) => <GlifoMenu {...p} color="var(--colors-neutral-950)" />,
  arrow: (p: IconProps) => <GlifoDoubleArrowDown {...p} {...ACAO} />,
  checkboxSelected: (p: IconProps) => <GlifoCheckBox {...p} {...ACAO} />,
} as const;

// A tela de resultado espera as imagens carregarem antes de aparecer. Glifo inline já vem no HTML e
// não tem o que esperar, então só sobraram estes dois.
export const URLS_DE_ICONE = ["/icons/logo-margem.svg", URL_AVATAR_PADRAO];

export type IconeAcao = keyof typeof ICONES_ACAO;

export function IconeDeAcao({ nome, size }: { nome: IconeAcao; size?: number }) {
  const Icone = ICONES_ACAO[nome];
  return <Icone size={size} />;
}
