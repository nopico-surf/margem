// Configurações do programa para familiares (briefing em docs/familia-briefing.md).

// Nome provisório. Trocar só aqui [PENDÊNCIA DO FUNDADOR].
export const PRODUCT_NAME = "Junto";

// Onde o login é exigido (briefing, seção 4.1):
// - "antes_do_resultado" (padrão): responde o diagnóstico sem conta e entra pra ver o resultado.
// - "inicio": entra antes da primeira pergunta.
export type LoginGate = "antes_do_resultado" | "inicio";
export const LOGIN_GATE: LoginGate = process.env.NEXT_PUBLIC_FAMILIA_LOGIN_GATE === "inicio" ? "inicio" : "antes_do_resultado";

export type Provedor = "google" | "apple" | "facebook";
// A Apple só aparece com NEXT_PUBLIC_FAMILIA_LOGIN_APPLE=1: falta a conta Apple Developer (paga) e ligar o
// provedor no Supabase (passo a passo em docs/familia-avisos-configuracao.md e scripts/apple-client-secret.mjs).
export const LOGIN_APPLE_ATIVO = process.env.NEXT_PUBLIC_FAMILIA_LOGIN_APPLE === "1";
export const PROVEDORES: Array<{ id: Provedor; rotulo: string }> = [
  { id: "google", rotulo: "Entrar com Google" },
  ...(LOGIN_APPLE_ATIVO ? [{ id: "apple" as const, rotulo: "Entrar com Apple" }] : []),
  { id: "facebook", rotulo: "Entrar com Facebook" },
];

// Textos aceitos ficam gravados junto com a data (familia_perfis). Mudar o texto aqui não muda o que
// já foi aceito. [PENDÊNCIA DO FUNDADOR: validar com assessoria jurídica]
export const TEXTO_CONSENTIMENTO_DADOS =
  "Concordo que a Margem armazene minhas respostas para personalizar o programa. Não informei dados que identifiquem a pessoa que eu amo.";
export const TEXTO_CONSENTIMENTO_COMUNICACOES = "Quero receber conteúdos e novidades da Margem por e-mail.";

// Liberava os módulos 2 a 8 só fora de produção, enquanto a revisão era de uma psicóloga parceira.
// A curadoria do conteúdo passou a ser feita pela equipe, então a trava saiu: os 8 módulos valem em
// produção igual ao servidor local. A revisão clínica é feita pelos psicólogos e psiquiatras da Margem num Google Docs
// (decisão de nov/2026): os arquivos de conteúdo trazem nivel-1, nivel-2 ou nivel-3 (docs/revisao-conteudo.md), e nada fica escondido por isso. A compra continua sendo o que libera módulo, no painel.
export const MOSTRAR_REVISAO_CLINICA = true;

// Prazo de acesso depois das 8 semanas. O N2 decidiu acesso sem prazo, então fica nulo. Nulo: a
// pergunta "O que acontece depois das 8 semanas?" não aparece.
export const PRAZO_ACESSO: string | null = null;
// [PENDÊNCIA DO FUNDADOR + revisão jurídica] Revisão de parte das conversas do treino pela equipe.
// Falso: a pergunta "Alguém lê o que eu escrevo no treino?" não aparece.
export const REVISAO_DO_TREINO_DECIDIDA = false;

// Simulador (briefing, seção 8).
export const SIMULADOR_MAX_MENSAGENS = 8;
export const SIMULADOR_LIMITE_POR_DIA = 5;
export const SIMULADOR_GRATIS = 1;
export const SIMULADOR_MAX_CARACTERES = 500;
// Modelo do simulador. O resto da Margem usa o flash-lite; o treino de conversa precisa de mais
// nuance pra reagir à forma como o familiar fala.
export const SIMULADOR_MODELO = process.env.FAMILIA_GEMINI_MODELO ?? "gemini-flash-latest";
// Reserva: quando o principal está sobrecarregado no Google (demora ou devolve 429/500/503), o treino
// segue com o mesmo modelo do resto da Margem em vez de dar erro.
export const SIMULADOR_MODELO_RESERVA = "gemini-flash-lite-latest";

// "Sair rápido": troca a página por um site comum e não deixa o "voltar" trazer o programa de volta.
export const URL_SAIR_RAPIDO = "https://www.climatempo.com.br";

// Chaves do localStorage. As respostas ficam aqui até o login e são apagadas depois de gravadas.
export const CHAVE_RESPOSTAS = "margem-familia-respostas";
export const CHAVE_CONSENTIMENTO_PENDENTE = "margem-familia-consentimento";
// Cópia das respostas de quem viu o resultado sem login, até entrar com Google ou Facebook.
export const CHAVE_RESPOSTAS_SEM_LOGIN = "margem-familia-respostas-sem-login";
export const CHAVE_POSICAO_AUDIO = "margem-familia-audio";

// Áudio e vídeo do programa escondidos por enquanto (30/11/2026): player do módulo, vídeo, rota
// /api/familia/audio e os botões de voz do treino de conversa. O código fica; true religa tudo.
export const AUDIO_E_VIDEO_LIGADOS = false;

// Fôlego com vagas encerradas (fila N14, 05/12/2026). Ligada, para todo mundo: a /familia leva para a
// /familia/vagas, e o resultado e o checkout mostram "Vagas encerradas" no lugar da compra. Quem já
// comprou segue no programa. ?vagas=0 tira um navegador do modo (teste do time); ?vagas=1 devolve.
// false desliga tudo e a /familia volta como era.
export const VAGAS_ENCERRADAS_LIGADO = true;
export const URL_GRUPO_WHATSAPP = "https://chat.whatsapp.com/DIm8X9xBCc2AalzTyxcqmq";
export const HREF_LP_FOLEGO = VAGAS_ENCERRADAS_LIGADO ? "/familia/vagas" : "/familia";
export const COOKIE_SAIR_DAS_VAGAS = "margem-folego-vagas-sair";
