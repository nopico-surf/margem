// Fichas do programa do Prumo: os exercícios que pediam para anotar fora (no celular ou num papel). Uma tela só
// (app/prumo/programa/ficha) desenha todas a partir deste catálogo. Sem import de runtime.
// Referências: plano de prevenção de recaída (SMART Recovery e TCC), plano de segurança de Stanley-Brown (quem
// chamar), balanço de custos e benefícios (SMART, NIAAA Rethinking Drinking), mudança no ambiente e atividades
// sem uso (abordagem de reforço comunitário) e levantamento de dívidas (autoajuda para apostas).

export type Opcao = { valor: string; rotulo: string };

export type CampoDaFicha =
  | { id: string; tipo: "texto"; rotulo: string; dica?: string }
  | { id: string; tipo: "chips"; rotulo: string; opcoes: Opcao[] }
  // Linhas que a pessoa preenche: começa com `linhas` e cresce até MAXIMO_LINHAS.
  | { id: string; tipo: "linhas"; rotulo: string; linhas: number; colunas: { id: string; rotulo: string }[] };

export type Ficha = { titulo: string; apoio: string; campos: CampoDaFicha[] };

export const MAXIMO_TEXTO_FICHA = 200;
export const MAXIMO_LINHAS = 12;

const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"].map((dia) => ({ valor: dia, rotulo: dia }));
const uma = (rotulo: string) => [{ id: "item", rotulo }];

export const FICHAS = {
  motivos: {
    titulo: "Meus motivos",
    apoio: "O que o uso tira de você e o que você quer proteger.",
    campos: [
      { id: "melhor", tipo: "texto", rotulo: "O que ficaria melhor se você usasse menos?" },
      { id: "proteger", tipo: "texto", rotulo: "O que você quer proteger?", dica: "Pode ser uma pessoa, a saúde, o dinheiro ou o trabalho." },
      { id: "um_ano", tipo: "texto", rotulo: "Se nada mudar, como você vai estar daqui a um ano?" },
    ],
  },
  ambiente: {
    titulo: "Arrumar o ambiente",
    apoio: "Mudanças pequenas para o uso ficar menos à mão. Preencha só o que fizer sentido.",
    campos: [
      { id: "tirar", tipo: "texto", rotulo: "O que tirar de casa" },
      { id: "contato", tipo: "texto", rotulo: "Contato, grupo ou aplicativo para silenciar" },
      { id: "dinheiro", tipo: "texto", rotulo: "Onde deixar o dinheiro ou o cartão" },
      { id: "dias", tipo: "chips", rotulo: "Dias mais difíceis", opcoes: DIAS },
      { id: "premio", tipo: "texto", rotulo: "Algo bom para os dias que derem certo", dica: "Uma comida, um passeio, um tempo seu." },
    ],
  },
  saude: {
    titulo: "Levar ao serviço de saúde",
    apoio: "Preencha e mostre na UBS ou no CAPS AD, junto com a receita, se tiver.",
    campos: [
      { id: "nome", tipo: "texto", rotulo: "Nome na caixa ou como chamam" },
      { id: "origem", tipo: "texto", rotulo: "De onde vem" },
      { id: "quando", tipo: "texto", rotulo: "Que horas você usa" },
      { id: "antes", tipo: "texto", rotulo: "O que você sente antes" },
      { id: "mistura", tipo: "texto", rotulo: "Com o que você mistura" },
      { id: "depois", tipo: "texto", rotulo: "O que o corpo sente depois" },
      { id: "perguntar", tipo: "texto", rotulo: "O que você quer perguntar" },
    ],
  },
  listas: {
    titulo: "O que me faz bem, em três listas",
    apoio: "De preferência coisas de graça e perto. Depois, escolha duas para esta semana.",
    campos: [
      { id: "faco", tipo: "linhas", rotulo: "O que você já faz e te faz bem", linhas: 2, colunas: uma("Coisa que você faz") },
      { id: "deixei", tipo: "linhas", rotulo: "O que você fazia e deixou de fazer", linhas: 2, colunas: uma("Coisa que você deixou") },
      { id: "quero", tipo: "linhas", rotulo: "O que você sempre quis experimentar", linhas: 2, colunas: uma("Coisa para experimentar") },
    ],
  },
  dividas: {
    titulo: "Plano para o dinheiro",
    apoio: "Ver tudo junto ajuda a decidir o próximo passo.",
    campos: [
      {
        id: "dividas",
        tipo: "linhas",
        rotulo: "Dívidas",
        linhas: 2,
        colunas: [
          { id: "quem", rotulo: "Com quem" },
          { id: "valor", rotulo: "Valor" },
        ],
      },
      { id: "cartao", tipo: "texto", rotulo: "Quem pode cuidar do cartão ou da conta por um tempo" },
    ],
  },
  continuidade: {
    titulo: "Meu plano para os próximos meses",
    apoio: "Para reconhecer cedo quando a vontade pode voltar e saber o que fazer.",
    campos: [
      { id: "sinais", tipo: "linhas", rotulo: "Sinais de que a vontade pode voltar", linhas: 3, colunas: uma("Sinal, como dormir mal") },
      { id: "situacao", tipo: "texto", rotulo: "Uma situação de risco que vem aí", dica: "Como uma festa de fim de ano." },
      { id: "fazer", tipo: "texto", rotulo: "O que você vai fazer nela" },
      { id: "quem", tipo: "linhas", rotulo: "Quem chamar", linhas: 2, colunas: uma("Nome") },
      { id: "servico", tipo: "texto", rotulo: "Um serviço ou profissional" },
    ],
  },
} satisfies Record<string, Ficha>;

export type IdDaFicha = keyof typeof FICHAS;
export const IDS_DAS_FICHAS = Object.keys(FICHAS) as IdDaFicha[];
export const ehFicha = (valor: unknown): valor is IdDaFicha => typeof valor === "string" && Object.hasOwn(FICHAS, valor);

export type DadosDaFicha = Record<string, string | string[] | Record<string, string>[]>;

const texto = (valor: unknown) => (typeof valor === "string" ? valor.trim().slice(0, MAXIMO_TEXTO_FICHA) : "");

// Só o que o catálogo conhece, sem campo vazio. `null` quando não sobra nada.
export function sanitizarFicha(id: IdDaFicha, dados: unknown): DadosDaFicha | null {
  const entrada = (dados && typeof dados === "object" ? dados : {}) as Record<string, unknown>;
  const saida: DadosDaFicha = {};
  for (const campo of FICHAS[id].campos as CampoDaFicha[]) {
    const valor = entrada[campo.id];
    if (campo.tipo === "texto") {
      if (texto(valor)) saida[campo.id] = texto(valor);
    } else if (campo.tipo === "chips") {
      const marcadas = campo.opcoes.map((opcao) => opcao.valor).filter((opcao) => Array.isArray(valor) && valor.includes(opcao));
      if (marcadas.length) saida[campo.id] = marcadas;
    } else {
      const linhas = (Array.isArray(valor) ? valor : [])
        .map((linha) => Object.fromEntries(campo.colunas.map((coluna) => [coluna.id, texto((linha as Record<string, unknown> | null)?.[coluna.id])])))
        .filter((linha) => Object.values(linha).some(Boolean))
        .slice(0, MAXIMO_LINHAS);
      if (linhas.length) saida[campo.id] = linhas;
    }
  }
  return Object.keys(saida).length ? saida : null;
}

export function textosDaFicha(dados: DadosDaFicha): string[] {
  return Object.values(dados).flatMap((valor) =>
    typeof valor === "string" ? [valor] : valor.flatMap((linha) => (typeof linha === "string" ? [] : Object.values(linha))),
  );
}
