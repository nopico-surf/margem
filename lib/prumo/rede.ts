import { REDE_VAZIA, sanitizarNomes, TEXTOS_REDE } from "../familia/rede";
import { CONTATOS_PRUMO } from "./ajuda";
import type { Familia } from "./diagnostico";

// "A sua rede de apoio" do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T13, item 4). Nomes, mensagens prontas e a
// limpeza dos nomes são os do Fôlego (lib/familia/rede.ts); os grupos são de quem usa. Os nomes escritos pela
// pessoa nunca vão para a IA nem para o Mixpanel.

export type GrupoPrumoId = "aa" | "na" | "ja" | "meu_sus" | "tabagismo" | "caps_ad" | "ubs";

export type RedePrumo = {
  nomes: string[];
  mensagens: Array<{ mensagem: number | null; quando: string }>;
  grupos: Array<{ grupo: GrupoPrumoId; quando: string }>;
};

export const REDE_VAZIA_PRUMO: RedePrumo = { ...REDE_VAZIA, grupos: [] };

export type GrupoPrumo = { id: GrupoPrumoId; nome: string; texto: string; href: string; mapa: boolean };

const SEM_NA: Familia[] = ["alcool", "nicotina", "apostas"];
const mapa = (busca: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(busca)}`;
const servico = (nome: string) => CONTATOS_PRUMO.find((contato) => contato.nome === nome)!.descricao[0];

// [PENDÊNCIA DO FUNDADOR: conferir os endereços oficiais do AA, do NA e do JA] Até lá, só o nome e a busca no mapa.
// O endereço do Meu SUS Digital é o aprovado no Fôlego em 11/11/2026.
const GRUPOS: Array<GrupoPrumo & { vale: (familias: Familia[]) => boolean }> = [
  { id: "aa", nome: "Alcoólicos Anônimos", texto: "Grupos de ajuda mútua para quem quer parar de beber, presenciais e online, sem custo.", href: mapa("Alcoólicos Anônimos"), mapa: true, vale: (f) => f.includes("alcool") },
  { id: "na", nome: "Narcóticos Anônimos", texto: "Grupos de ajuda mútua para quem quer parar de usar drogas, presenciais e online, sem custo.", href: mapa("Narcóticos Anônimos"), mapa: true, vale: (f) => f.some((familia) => !SEM_NA.includes(familia)) },
  { id: "ja", nome: "Jogadores Anônimos", texto: "Grupos para quem quer parar de apostar, com reuniões online para todo o país.", href: mapa("Jogadores Anônimos"), mapa: true, vale: (f) => f.includes("apostas") },
  { id: "meu_sus", nome: "Meu SUS Digital", texto: "Atendimento on-line gratuito e sigiloso do SUS para quem tem problema com apostas, depois de um teste curto no aplicativo.", href: "https://meususdigital.saude.gov.br/", mapa: false, vale: (f) => f.includes("apostas") },
  { id: "tabagismo", nome: "Grupo de tabagismo da UBS", texto: "Encontros gratuitos para quem quer parar de fumar, com remédio quando indicado.", href: mapa("UBS"), mapa: true, vale: (f) => f.includes("nicotina") },
  { id: "caps_ad", nome: "CAPS AD", texto: servico("CAPS AD"), href: mapa("CAPS AD"), mapa: true, vale: () => true },
  { id: "ubs", nome: "UBS", texto: servico("UBS"), href: mapa("UBS"), mapa: true, vale: () => true },
];

export function gruposDaRede(familias: Familia[]): GrupoPrumo[] {
  return GRUPOS.filter((grupo) => grupo.vale(familias));
}

export const nomeDoGrupo = (id: GrupoPrumoId) => GRUPOS.find((grupo) => grupo.id === id)?.nome;

// [PENDÊNCIA DO FUNDADOR: confirmar] O título e o texto dos grupos falavam de familiares.
export const TEXTOS_REDE_PRUMO = {
  ...TEXTOS_REDE,
  copiar: "Copiar",
  copiado: "Copiado",
  mandarWhatsapp: "Mandar pelo WhatsApp",
  outraMensagem: "Ver outra mensagem",
  verServicos: "Ver serviços próximos",
  gruposTitulo: "Um grupo de apoio",
  gruposIntro: "Existem grupos de pessoas que passam pelo mesmo. Na primeira vez, você pode só ouvir e ver como é.",
};

// Como aplicarRede do Fôlego, com os grupos do Prumo.
export function aplicarRedePrumo(atual: RedePrumo, entrada: unknown, agora: string): RedePrumo | null {
  if (!entrada || typeof entrada !== "object") return null;
  const bruto = entrada as Record<string, unknown>;
  const nomes = sanitizarNomes(bruto.nomes);
  if (bruto.tipo === "mensagem") {
    const mensagem = typeof bruto.mensagem === "number" && Number.isInteger(bruto.mensagem) && bruto.mensagem >= 0 && bruto.mensagem < 4 ? bruto.mensagem : null;
    return { ...atual, nomes, mensagens: [...atual.mensagens, { mensagem, quando: agora }] };
  }
  if (bruto.tipo === "grupo") {
    const grupo = GRUPOS.find((item) => item.id === bruto.grupo)?.id;
    return grupo ? { ...atual, nomes, grupos: [...atual.grupos, { grupo, quando: agora }] } : null;
  }
  return null;
}
