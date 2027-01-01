"use client";

// Sem o pacote completo, que era o maior JS do site. O gravador de tela só é baixado quando o núcleo pede (gravação
// ou retomada depois de recarregar), e nunca nas telas de ROTA_SEM_GRAVACAO: sem isso, uma gravação começada em
// outra página continuaria nelas.
import tipos from "mixpanel-browser/src/loaders/loader-module-core";
// @ts-expect-error o núcleo não tem tipos; os do loader acima servem.
import { init_as_module } from "mixpanel-browser/src/mixpanel-core";
import { getOrCreateSessaoId } from "@/lib/sessao-client";
import { HOST_LOCAL } from "@/lib/host-local";
import { ROTA_COM_RESPOSTAS, ROTA_SEM_GRAVACAO, ROTA_SEM_MEDICAO } from "@/lib/sem-medicao";

const mixpanel = init_as_module((_endereco: string, pronto: () => void) => {
  if (ROTA_SEM_GRAVACAO.test(window.location.pathname)) return;
  // @ts-expect-error o arquivo pronto do gravador não tem tipos; ele se registra em window.
  void import("mixpanel-browser/dist/mixpanel-recorder.min.js").then(pronto);
}) as typeof tipos;

type Propriedades = Record<string, string | number | boolean | null | string[]>;

const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
const UTM_CHAVES = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

// Lido na carga do módulo, antes de qualquer redirect (/ -> /inicio) apagar a query da URL.
const chegada = typeof window === "undefined" ? null : { busca: window.location.search, referrer: document.referrer };

// Exclusão por navegador: abrir qualquer página com ?sem_medicao=1 liga, ?sem_medicao=0 desliga.
const CHAVE_SEM_MEDICAO = "margem-sem-medicao";

function sincronizarSemMedicao() {
  if (!chegada) return;
  try {
    const valor = new URLSearchParams(chegada.busca).get("sem_medicao");
    if (valor === "1") window.localStorage.setItem(CHAVE_SEM_MEDICAO, "1");
    if (valor === "0") window.localStorage.removeItem(CHAVE_SEM_MEDICAO);
  } catch {}
}

export function semMedicao() {
  try {
    return window.localStorage.getItem(CHAVE_SEM_MEDICAO) === "1";
  } catch {
    return false;
  }
}

sincronizarSemMedicao();

let iniciado = false;

function registrarOrigem() {
  if (!chegada) return;
  const params = new URLSearchParams(chegada.busca);
  const utms: Propriedades = {};
  for (const chave of UTM_CHAVES) {
    const valor = params.get(chave);
    if (valor) utms[chave] = valor;
  }

  let referrer: string | null = null;
  try {
    if (chegada.referrer && new URL(chegada.referrer).host !== window.location.host) referrer = chegada.referrer;
  } catch {}

  const primeiroContato: Propriedades = { primeiro_referrer: referrer ?? "direto" };
  for (const chave of UTM_CHAVES) primeiroContato[`primeira_${chave}`] = utms[chave] ?? null;
  mixpanel.register_once(primeiroContato);

  if (Object.keys(utms).length > 0) {
    const visitaAtual: Propriedades = {};
    for (const chave of UTM_CHAVES) visitaAtual[chave] = utms[chave] ?? null;
    mixpanel.register(visitaAtual);
  }
  if (referrer) mixpanel.register({ referrer });
}

function iniciar() {
  if (iniciado || !token || typeof window === "undefined") return iniciado;
  if (HOST_LOCAL.test(window.location.hostname)) return false;
  if (ROTA_SEM_MEDICAO.test(window.location.pathname)) return false;
  if (semMedicao()) return false;
  mixpanel.init(token, {
    ip: true,
    autocapture: false,
    track_pageview: false,
    persistence: "localStorage",
    // Gravação (ver gravarTela e components/Medicao.tsx). Todo texto e campo já saem escondidos pela biblioteca.
    record_sessions_percent: 0,
    record_console: false,
    record_network: false,
    record_block_selector: 'img, video, audio, select, input[type="range"]',
  });
  mixpanel.identify(getOrCreateSessaoId());
  registrarOrigem();
  iniciado = true;
  return iniciado;
}

export function track(evento: string, propriedades?: Propriedades) {
  // Nas telas com respostas do Prumo, só os eventos dele: um clique no psiquiatra diria qual aviso apareceu.
  // O pagina_visualizada passa em todas, com a rota e o tema.
  if (typeof window !== "undefined" && ROTA_COM_RESPOSTAS.test(window.location.pathname) && !evento.startsWith("prumo_")) {
    if (evento !== "pagina_visualizada") return;
  }
  // Tela do Prumo aberta ainda com o GTM vai recarregar (recarregarSemGtm): o evento sai na segunda carga, uma vez só.
  if (typeof window !== "undefined" && ROTA_COM_RESPOSTAS.test(window.location.pathname) && document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) return;
  if (!iniciar()) return;
  // Nas telas com respostas do Prumo, o endereço que a biblioteca anexa vai sem a query string: só a rota. A origem já vai nas utm_*.
  const { origin, pathname } = window.location;
  const semQuery = evento === "pagina_visualizada" && ROTA_COM_RESPOSTAS.test(pathname);
  mixpanel.track(evento, semQuery ? { ...propriedades, $current_url: origin + pathname } : propriedades);
}

export function registrar(propriedades: Propriedades) {
  if (!iniciar()) return;
  mixpanel.register(propriedades);
}

// Os tipos deste loader não listam a gravação, que o núcleo tem.
type Gravador = { start_session_recording(): void; stop_session_recording(): void };

export function gravarTela(ligar: boolean) {
  const gravador = mixpanel as unknown as Gravador;
  if (!ligar) {
    if (iniciado) gravador.stop_session_recording();
    return;
  }
  if (iniciar()) gravador.start_session_recording();
}
