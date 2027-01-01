// Um componente por glifo. A cor, a opacidade e o tamanho são parâmetro, e é por isso que o mesmo
// desenho serve a todos os lugares onde ele aparece. Estes 21 desenhos estavam espalhados em 26
// arquivos, que diferiam só em cor e em escala.
//
// O nome do componente é o nome do glifo no Figma, em PascalCase. Todos vêm do arquivo Ícones
// (PPrJDgaNCTx52XSQSVcopK, página Icons):
//
//   GlifoEmail            email               (Communication)
//   GlifoPhone            phone               (Communication)
//   GlifoWhatsapp         whatsapp            (Social)
//   GlifoInstagram        instagram           (Social)
//   GlifoMenu             menu                (Navigation)
//   GlifoClose            close               (Navigation)
//   GlifoArrowBack        arrow_back          (Navigation)
//   GlifoDoubleArrowDown  double_arrow_down   (Navigation)
//   GlifoArrowForwardIos  arrow_forward_ios   (Navigation)
//   GlifoCheckBox         check_box           (Toggle)
//   GlifoQuestionAnswer   question_answer     (Action)
//   GlifoPanTool          pan_tool            (Action)
//   GlifoInfo             info                (Action)
//   GlifoLink             link                (Content)
//   GlifoPlace            place               (Maps)
//   GlifoMessageFlye      message_flye        (AV)
//   GlifoSecurity         security            (Hardware)
//   GlifoVerifiedUser     verified_user       (Action)
//   GlifoLock             lock                (Action)
//   GlifoHealing          healing             (Image)
//   GlifoWork             work                (Action)
//   GlifoGroups           groups              (Social)
//   GlifoCached           cached              (Action)
//   GlifoSick             sick                (Social)
//   GlifoSentimentDissatisfied  sentiment_dissatisfied  (Social)
//   GlifoPersonAddAlt1    person_add_alt_1    (Social)
//   GlifoSupport          support             (Action)
//   GlifoMotionPhotosPaused  motion_photos_paused  (AV)
//   GlifoCannabis         cannabis
//   GlifoExpandLess       expand_less         (Navigation)
//   GlifoCheckCircle      check_circle        (Action)
//   GlifoMode             mode                (Editor)
//   GlifoSearch           search              (Action)
//   GlifoPlayArrow        play_arrow          (AV)
//   GlifoPause            pause               (AV)
//   GlifoStop             stop                (AV)
//   GlifoSend            send                (Content)
//   GlifoLocalBar             local_bar
//   GlifoOfflineBolt     offline_bolt
//   GlifoCasino               casino
//   GlifoFactCheck            fact_check
//   GlifoCalendarToday        calendar_today
//   GlifoLanguage             language
//   GlifoForum                forum
//   GlifoPsychology           psychology
//   GlifoAutoAwesome          auto_awesome        (sem par no Figma ainda)
//   GlifoWbSunny              wb_sunny            (barra do Prumo; sem par no Figma ainda)
//   GlifoRoute                route               (barra do Prumo; sem par no Figma ainda)
//   GlifoWaves                waves               (barra do Prumo; sem par no Figma ainda)
//   GlifoGridView             grid_view           ("Ver partes" da leitura do Prumo; sem par no Figma ainda)
//
// Não há divergência entre os dois lados: todo componente aqui tem o nome do componente no Figma.
//
// CANTOS (01/01/2027): todo canto do desenho é arredondado com arco (a), como no GlifoLock. Ponta e junção
// redondas do traço não bastam: no tamanho 16 o canto sai quase em ponta. Glifo novo é conferido na tela, ao lado
// de outro que já existe, antes de ser mostrado.
//
// PADRÃO DE TRAÇO (22/12/2026): grade 24, viewBox 0 0 24 24, sem fill, um único <path> por glifo, com
// pontas e junções redondas. Pontos viram <circle> preenchidos, com raio traco(size) * 0.75. Os desenhos
// não vêm mais do Figma; os nomes continuam sendo os do Material Symbols. A espessura vem de traco(size),
// em lib/icones-traco.ts, e só acerta se o tamanho chegar pelo prop `size` (onde o CSS redimensiona o
// svg, passar o mesmo valor em `size`). Tabela e fórmula em /docs/componentes.md, seção 6.
//
// PARA TROCAR UM DESENHO: substituir aqui só o `d` do `<path>` pelo novo traço, na grade 24 e sem fill.
// Manter o viewBox, `stroke={color}` e `strokeOpacity={opacity}`. Nos pontos, manter `fill={color}` e
// `fillOpacity={opacity}`. Não colar o SVG inteiro, senão a cor volta a ficar presa no desenho.
//
// PARA ACRESCENTAR UM GLIFO: procurar antes no arquivo Ícones e usar o nome de lá. Nunca inventar
// nome, e nunca nomear pelo lugar onde o ícone aparece. Regra completa em /docs/componentes.md.

import { useId } from "react";
import { traco } from "@/lib/icones-traco";

type GlifoProps = { className?: string; color?: string; opacity?: number; size?: number };

export function GlifoEmail({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3.800 7.500L12 13l8.200-5.5" />
    </svg>
  );
}

// WhatsApp tem três versões com o mesmo balão e o mesmo telefone; só muda o que é pintado. Em 16 px ou
// menos o telefone vem pintado; acima disso, só traço. A toda pintada ("cheio") só aparece na /ui.
const BALAO_WHATSAPP = "M3 21l1.400-4.800a9 9 0 1 1 3.400 3.400z";
const TELEFONE_WHATSAPP = "M8.800 8.500c0 3.700 3 6.700 6.700 6.700l.9-1.600l-2.300-1.1l-.9 1c-1.3-.5-2.300-1.5-2.800-2.800l1-.9l-1.100-2.300z";

export type VersaoWhatsapp = "traco" | "telefone" | "cheio";

export function GlifoWhatsapp({ className, color = "currentColor", opacity = 1, size = 16, versao = size <= 16 ? "telefone" : "traco" }: GlifoProps & { versao?: VersaoWhatsapp }) {
  const mascara = useId();
  const telefonePintado = (cor: string) => <path d={TELEFONE_WHATSAPP} fill={cor} stroke={cor} strokeWidth={0.8} />;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {versao === "traco" && <path d={BALAO_WHATSAPP + TELEFONE_WHATSAPP} />}
      {versao === "telefone" && (
        <>
          <path d={BALAO_WHATSAPP} />
          <g opacity={opacity} strokeOpacity={1}>{telefonePintado(color)}</g>
        </>
      )}
      {versao === "cheio" && (
        <>
          <mask id={mascara} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" strokeOpacity={1}>
            <rect width="24" height="24" fill="white" stroke="none" />
            {telefonePintado("black")}
          </mask>
          <g mask={`url(#${mascara})`} opacity={opacity} strokeOpacity={1}>
            <path d={BALAO_WHATSAPP} fill={color} />
          </g>
        </>
      )}
    </svg>
  );
}

export function GlifoInstagram({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3.500h8A4.500 4.500 0 0 1 20.500 8v8a4.500 4.500 0 0 1-4.500 4.500H8A4.500 4.500 0 0 1 3.500 16V8A4.500 4.500 0 0 1 8 3.500zM8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0" />
      <circle cx="17" cy="7.05" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

export function GlifoMenu({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function GlifoGridView({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.500 4h3A1.500 1.500 0 0 1 10 5.500v3A1.500 1.500 0 0 1 8.500 10h-3A1.500 1.500 0 0 1 4 8.500v-3A1.500 1.500 0 0 1 5.500 4zM15.500 4h3A1.500 1.500 0 0 1 20 5.500v3A1.500 1.500 0 0 1 18.500 10h-3A1.500 1.500 0 0 1 14 8.500v-3A1.500 1.500 0 0 1 15.500 4zM5.500 14h3A1.500 1.500 0 0 1 10 15.500v3A1.500 1.500 0 0 1 8.500 20h-3A1.500 1.500 0 0 1 4 18.500v-3A1.500 1.500 0 0 1 5.500 14zM15.500 14h3a1.500 1.500 0 0 1 1.500 1.500v3a1.500 1.500 0 0 1-1.500 1.500h-3a1.500 1.500 0 0 1-1.500-1.500v-3a1.500 1.500 0 0 1 1.500-1.500z" />
    </svg>
  );
}

export function GlifoClose({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function GlifoArrowBack({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12H4.5M11 5.5L4.5 12l6.5 6.5" />
    </svg>
  );
}

export function GlifoDoubleArrowDown({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6l6 6l6-6M6 12.5l6 6l6-6" />
    </svg>
  );
}

export function GlifoCheckBox({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* Marcado: quadrado preenchido, e o check em outra cor (a do fundo, nos dois temas). */}
      <path d="M7 3.500h10a3.500 3.500 0 0 1 3.500 3.500v10a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 17V7A3.500 3.500 0 0 1 7 3.500z" fill={color} fillOpacity={opacity} />
      <path d="M8 12.200l2.800 2.800L16 9.500" stroke="var(--colors-neutral-0)" />
    </svg>
  );
}

export function GlifoQuestionAnswer({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6a2.5 2.5 0 0 1 2.5-2.5h8A2.5 2.5 0 0 1 16 6v4.5a2.5 2.5 0 0 1-2.5 2.5H7.6q-.6 0-1.05.4L4.6 15.1Q3 16.5 3 14.4zM19 8.5a2.5 2.5 0 0 1 2 2.5v7.4q0 2.1-1.6.7l-1.95-1.7q-.45-.4-1.05-.4h-5.9A2.5 2.5 0 0 1 8 16" />
    </svg>
  );
}

export function GlifoPanTool({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 12V6a1.500 1.500 0 0 1 3 0v5V4a1.500 1.500 0 0 1 3 0v7V5.500a1.500 1.500 0 0 1 3 0V13V8.500a1.500 1.500 0 0 1 3 0V15a6.500 6.500 0 0 1-6.500 6.5c-3 0-4.500-1.5-6-3.8l-2-3.2a1.500 1.500 0 0 1 2.500-1.600L8 15" />
    </svg>
  );
}

export function GlifoLink({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 7.500H7.500a4.500 4.500 0 0 0 0 9H10M14 7.500h2.500a4.500 4.500 0 0 1 0 9H14M8.500 12h7" />
    </svg>
  );
}

export function GlifoPlace({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21.500c-4.500-4.5-7-8-7-11.500a7 7 0 0 1 14 0c0 3.500-2.500 7-7 11.500zM9.500 10a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0" />
    </svg>
  );
}

export function GlifoPhone({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.500 3.500h2.3a1 1 0 0 1 1 .8l.8 3.6a1 1 0 0 1-.4 1L8.500 10.200a12 12 0 0 0 5.3 5.3l1.3-1.7a1 1 0 0 1 1-.4l3.600.8a1 1 0 0 1 .8 1v2.3a3 3 0 0 1-3 3C9.500 20.500 3.500 14.500 3.500 6.500a3 3 0 0 1 3-3z" />
    </svg>
  );
}

export function GlifoMessageFlye({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18.15 3.95Q21.00 3.00 20.05 5.85L15.95 18.15Q15.00 21.00 13.66 18.32L11.89 14.79Q11.00 13.00 9.21 12.11L5.68 10.34Q3.00 9.00 5.85 8.05ZM11 13L20.05 3.95" />
    </svg>
  );
}

export function GlifoSecurity({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7.5 3v5.500c0 4.5-3 8-7.5 9.500c-4.500-1.500-7.500-5-7.500-9.500V6zM12 3v18M4.500 12h15" />
    </svg>
  );
}

export function GlifoArrowForwardIos({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.5 4.5L16 12l-7.5 7.5" />
    </svg>
  );
}

export function GlifoInfo({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5.5" />
      <circle cx="12" cy="7.85" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

export function GlifoWarning({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.27 4.9a2 2 0 0 1 3.46 0l7.36 12.6a2 2 0 0 1-1.73 3H4.64a2 2 0 0 1-1.73-3zM12 9.5v4.5" />
      <circle cx="12" cy="17.2" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

export function GlifoVerifiedUser({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7.5 3v5.500c0 4.5-3 8-7.5 9.500c-4.500-1.500-7.500-5-7.500-9.500V6zM8.500 11.800l2.500 2.500l4.500-4.800" />
    </svg>
  );
}

export function GlifoLock({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.500 10h9a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zM8 10V7a4 4 0 0 1 8 0v3M12 14.500v2" />
    </svg>
  );
}

export function GlifoHealing({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13.500 4.500a4.200 4.200 0 0 1 6 6l-9 9a4.200 4.200 0 0 1-6-6zM8.500 9.500l6 6" />
    </svg>
  );
}

export function GlifoAutoAwesome({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.5 4.5c.9 4.6 3 6.7 7.5 7.5c-4.5.8-6.6 3-7.5 7.5c-.9-4.5-3-6.7-7.5-7.5c4.5-.8 6.6-2.9 7.5-7.5zM18.5 2.5v4M16.5 4.5h4" />
    </svg>
  );
}

export function GlifoWork({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.500 8h11a3.500 3.500 0 0 1 3.500 3.500v5a3.500 3.500 0 0 1-3.500 3.500h-11A3.500 3.500 0 0 1 3 16.500v-5A3.500 3.500 0 0 1 6.500 8zM8.500 8V6.500A2.500 2.500 0 0 1 11 4h2a2.500 2.500 0 0 1 2.500 2.500V8M3 13h18" />
    </svg>
  );
}

export function GlifoGroups({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M7 19c.3-3.300 2.200-5 5-5s4.700 1.700 5 5M3 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0M2 18c.2-2.300 1.300-3.500 3.500-3.700M22 18c-.2-2.300-1.300-3.500-3.500-3.700" />
    </svg>
  );
}

export function GlifoCached({ className, color = "currentColor", opacity = 1, size = 28 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12a7 7 0 0 1 12-4.900L19 9M19 4.500V9h-4.500M19 12a7 7 0 0 1-12 4.900L5 15M5 19.500V15h4.500" />
    </svg>
  );
}

export function GlifoSick({ className, color = "currentColor", opacity = 1, size = 28 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M7 8.500l3 1.5l-3 1.5M17 8.500L14 10l3 1.500M8 16.500l1.3-1.200l1.400 1.2l1.3-1.200l1.3 1.200l1.4-1.200l1.3 1.200" />
    </svg>
  );
}

export function GlifoSentimentDissatisfied({ className, color = "currentColor", opacity = 1, size = 28 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 16.500c1-1.500 2.300-2.200 4-2.200s3 .7 4 2.200" />
      <circle cx="8.500" cy="9.55" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="15.500" cy="9.55" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

export function GlifoPersonAddAlt1({ className, color = "currentColor", opacity = 1, size = 28 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7.500a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 20c.5-3.800 3.300-5.500 7-5.500s6.500 1.700 7 5.500M18.500 8v6M15.500 11h6" />
    </svg>
  );
}

export function GlifoSupport({ className, color = "currentColor", opacity = 1, size = 28 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5.600 5.600l3.600 3.600M14.800 14.800l3.6 3.6M18.400 5.600l-3.600 3.600M9.200 14.800l-3.600 3.600" />
    </svg>
  );
}

export function GlifoMotionPhotosPaused({ className, color = "currentColor", opacity = 1, size = 28 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M10 9v6M14 9v6" />
    </svg>
  );
}

// 26x26 no selo do bloco Cannabis medicinal e 16 no atalho verde da faixa "Como funciona": o mesmo
// desenho nos dois, só muda o tamanho.
export function GlifoCannabis({ className, color = "currentColor", opacity = 1, size = 26 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 16c-1.8-3-1.8-9 0-13c1.800 4 1.800 10 0 13zM12 16c-3-.8-6-4-6.500-8c3.5 1.3 6 4.5 6.5 8zM12 16c3-.8 6-4 6.500-8c-3.5 1.3-6 4.5-6.500 8zM12 16c-2.500 1.3-6.500.8-9-1.500c3-1.3 7-.8 9 1.5zM12 16c2.5 1.3 6.500.8 9-1.500c-3-1.3-7-.8-9 1.500zM12 16v5" />
    </svg>
  );
}

// Seta do "Ou navegue diretamente por aqui". No Figma é o expand_less girado 90 graus; quem gira é o CSS.
export function GlifoExpandLess({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 15l6-6l6 6" />
    </svg>
  );
}

// Telas de pagamento confirmado do /plano (Experiência do produto, 1543:40495 e 1543:40505). Padrão 20.
export function GlifoCheckCircle({ className, color = "currentColor", opacity = 1, size = 20 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12.2l2.8 2.8L16 9.5" />
    </svg>
  );
}

// Marca de feito do programa do Prumo (ItemPrumo): sem círculo, pra caber dentro da bolinha. Padrão 16.
export function GlifoCheck({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

// Lápis do "Planos selecionados" do /plano (Experiência do produto, 1537:30190): leva de volta à escolha. Padrão 12.
export function GlifoMode({ className, color = "currentColor", opacity = 1, size = 12 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1-4.500L15.800 4.700a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19zM14 6.500l3.500 3.500" />
    </svg>
  );
}

// Simulador do programa para familiares (10/11/2026): mic_none, da segunda coleção (outline) do
// arquivo Ícones, seção AV (nó 1:6161).
export function GlifoMicNone({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21" />
    </svg>
  );
}

// Mochila do Rolê (29/10/2026): volume_up, volume_off e visibility_off, do arquivo Ícones.
export function GlifoVolumeUp({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" />
    </svg>
  );
}

export function GlifoVolumeOff({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM16 9.500l5 5M21 9.500l-5 5" />
    </svg>
  );
}

export function GlifoVisibilityOff({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4l16 16M9.5 5.800a10 10 0 0 1 2.5-.3c5 0 8.200 4 9.500 6.500a15 15 0 0 1-2.800 3.600M6.500 7.300A14 14 0 0 0 2.500 12c1.300 2.500 4.500 6.500 9.500 6.500a9.500 9.500 0 0 0 4-.9M9.9 9.900a3 3 0 0 0 4.2 4.200" />
    </svg>
  );
}

// Mochila do Rolê: save_alt (Figma Ícones 1:1725) e content_copy (1:1588).
export function GlifoSaveAlt({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.500V15M7.500 10.500L12 15l4.5-4.500M4 16v1.500A3 3 0 0 0 7 20.500h10a3 3 0 0 0 3-3V16" />
    </svg>
  );
}

export function GlifoContentCopy({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11.500 8h6a2.500 2.500 0 0 1 2.500 2.500v8a2.500 2.500 0 0 1-2.500 2.500h-6A2.500 2.500 0 0 1 9 18.500v-8A2.500 2.500 0 0 1 11.500 8zM15 5A2.500 2.500 0 0 0 12.500 3h-6A2.500 2.500 0 0 0 4 5.500v8A2.500 2.500 0 0 0 6 16" />
    </svg>
  );
}

export function GlifoFacebook({ className, color = "currentColor", opacity = 1, size = 20 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 20.800A9 9 0 1 1 13.500 20.900V15h2.200l.4-3h-2.6v-1.700c0-.9.5-1.500 1.600-1.500h1.2V6.100c-.4-.1-1.200-.2-2.1-.2c-2.300 0-3.8 1.400-3.8 3.900V12H7.500v3H10z" />
    </svg>
  );
}

export function GlifoSearch({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.5 15.5L20 20" />
    </svg>
  );
}

export function GlifoPlayArrow({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.500 5l11.5 7l-11.500 7z" />
    </svg>
  );
}

export function GlifoPause({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.500 5.500v13M15.500 5.500v13" />
    </svg>
  );
}

export function GlifoStop({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção, nó 1:6287). Parar a gravação de voz do treino de conversa.
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.500 6h7A2.500 2.500 0 0 1 18 8.500v7a2.500 2.500 0 0 1-2.500 2.500h-7A2.500 2.500 0 0 1 6 15.500v-7A2.500 2.500 0 0 1 8.500 6z" />
    </svg>
  );
}

export function GlifoSend({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.89 7.16Q4.00 4.50 6.56 5.63L18.26 10.79Q21.00 12.00 18.26 13.21L6.56 18.37Q4.00 19.50 4.89 16.84L6.12 13.14Q6.50 12.00 6.12 10.86ZM6.5 12H12" />
    </svg>
  );
}

export function GlifoLocalBar({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4.500h16L12 13zM12 13v7M8 20h8M7 7.500h10" />
    </svg>
  );
}

export function GlifoOfflineBolt({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção). O flash_on não tem versão outline no Material: o raio outline é este.
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M13 6.500L8.500 13H12l-1 4.500l4.500-6.500H12z" />
    </svg>
  );
}

export function GlifoCasino({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3.500h10a3.500 3.500 0 0 1 3.500 3.500v10a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 17V7A3.500 3.500 0 0 1 7 3.500z" />
      <circle cx="8" cy="8.05" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="16" cy="8.05" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="12" cy="12.05" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="8" cy="16.05" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="16" cy="16.05" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

export function GlifoFactCheck({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4.500h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3zM6.500 9.500H11M6.500 14.500H11M13.500 12l1.800 1.800l3.2-3.500" />
    </svg>
  );
}

export function GlifoCalendarToday({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 5h10a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zM3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

export function GlifoLanguage({ className, color = "currentColor", opacity = 1, size = 16 }: GlifoProps) {
  // Globo do "Agendar pelo site".
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z" />
    </svg>
  );
}

export function GlifoForum({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4c5 0 9 3.3 9 7.500S17 19 12 19c-1 0-2-.1-2.900-.4L5.41 19.98Q4 20.5 4.53 19.1L5.5 16.5C4 15.200 3 13.400 3 11.500C3 7.300 7 4 12 4z" />
      <circle cx="8" cy="11.55" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="12" cy="11.55" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
      <circle cx="16" cy="11.55" r={traco(size) * 0.75} fill={color} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

export function GlifoPsychology({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  // Outline (Ícones, segunda coleção: todos os ícones da Margem são outline).
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 21v-4c-2-1.6-3-3.8-3-6.5a7.5 7.5 0 0 1 15 0l1.55 2.7q.45.8-.45.8H19v2.5a2 2 0 0 1-2 2h-2v2.5M11.5 7.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M11.5 6v1.5M11.5 13.5V15M7 10.5h1.5M14.5 10.5H16" />
    </svg>
  );
}

// psychiatry (psiquiatras) e stethoscope (profissionais da saúde): ainda sem tela, só na /ui.
export function GlifoPsychiatry({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 21v-4c-2-1.6-3-3.8-3-6.5a7.5 7.5 0 0 1 15 0l1.55 2.7q.45.8-.45.8H19v2.5a2 2 0 0 1-2 2h-2v2.5M11.5 7.5v6M8.5 10.5h6" />
    </svg>
  );
}

export function GlifoStethoscope({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3.5H5a1 1 0 0 0-1 1V9a5 5 0 0 0 10 0V4.5a1 1 0 0 0-1-1h-1M9 14v1.5a5 5 0 0 0 10 0V13M17 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0" />
    </svg>
  );
}

// Ícones de traço da barra de baixo do Prumo (BarraAbasPrumo): wb_sunny (Hoje), route (Programa), waves (Vontade)
// e, mais acima, auto_awesome (Ferramentas). Desenho do artefato "Ícones da barra do Prumo".
export function GlifoWbSunny({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.5 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M12 2.5V4M12 20v1.5M2.5 12H4M20 12h1.5M5.3 5.3l1 1M17.7 17.7l1 1M18.7 5.3l-1 1M6.3 17.7l-1 1" />
    </svg>
  );
}

export function GlifoRoute({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5M6 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M18 3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5" />
    </svg>
  );
}

export function GlifoWaves({ className, color = "currentColor", opacity = 1, size = 24 }: GlifoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={traco(size)} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 18.5C8 18.5 7.5 5.5 14.5 5.5c3.5 0 6 2 7 5c-2.5-1.8-7.5-1.5-7.5 2.7c0 3.3 3 5.3 7.5 5.3" />
    </svg>
  );
}
