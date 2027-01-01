// Fichas do programa do Prumo: os exercícios que pediam para anotar fora (no celular ou num papel). Uma tela só
// (app/prumo/programa/ficha) desenha todas a partir deste catálogo. Sem import de runtime.
// Referências: plano de prevenção de recaída (SMART Recovery e TCC), plano de segurança de Stanley-Brown (quem
// chamar), balanço de custos e benefícios (SMART, NIAAA Rethinking Drinking), mudança no ambiente e atividades
// sem uso (abordagem de reforço comunitário) e levantamento de dívidas (autoajuda para apostas).

export type Opcao = { valor: string; rotulo: string };

export type CampoDaFicha =
  | { id: string; tipo: "texto"; rotulo: string; exemplos?: string[]; explicacao?: string }
  | { id: string; tipo: "chips"; rotulo: string; opcoes: Opcao[] }
  // Linhas que a pessoa preenche: começa com `linhas` e cresce até MAXIMO_LINHAS.
  | { id: string; tipo: "linhas"; rotulo: string; linhas: number; colunas: { id: string; rotulo: string }[]; exemplos?: string[] };

export type Ficha = { titulo: string; apoio: string; campos: CampoDaFicha[] };

export const MAXIMO_TEXTO_FICHA = 200;
export const MAXIMO_LINHAS = 12;

const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"].map((dia) => ({ valor: dia, rotulo: dia }));
const uma = (rotulo: string) => [{ id: "item", rotulo }];

export const FICHAS = {
  motivos: {
    titulo: "Meus motivos",
    apoio: "Escreva o que o uso te dá, o que ele tira de você e o que te ajuda. Preencha só o que fizer sentido.",
    campos: [
      { id: "da", tipo: "texto", rotulo: "O que o uso dá para você?", exemplos: ["Relaxar", "Dormir", "Esquecer um problema", "Me soltar com as pessoas", "Aguentar o ritmo", "Esperança de ganhar"] },
      { id: "tira", tipo: "texto", rotulo: "O que o uso tira de você?", exemplos: ["Saúde", "Dinheiro", "Trabalho", "Convivência com quem gosto"] },
      { id: "melhor", tipo: "texto", rotulo: "O que ficaria melhor se você usasse menos?" },
      { id: "proteger", tipo: "texto", rotulo: "O que você quer proteger?", exemplos: ["Uma pessoa", "A saúde", "O dinheiro", "O trabalho"] },
      { id: "um_ano", tipo: "texto", rotulo: "Se nada mudar, como você vai estar daqui a um ano?" },
      { id: "forca", tipo: "texto", rotulo: "O que te ajuda nos dias ruins?", exemplos: ["Uma pessoa", "A fé", "Uma música", "Um lugar"] },
    ],
  },
  escorregar: {
    titulo: "Se eu escorregar",
    apoio: "Decida agora o que fazer caso você use quando não queria. Com calma é mais fácil do que na hora.",
    campos: [
      { id: "lugar", tipo: "texto", rotulo: "Para onde você vai?", exemplos: ["Minha casa", "Casa de alguém", "Caminhar na rua", "Outro cômodo"] },
      { id: "mensagem", tipo: "texto", rotulo: "O que você vai escrever para alguém de confiança?", exemplos: ["Hoje foi difícil, me liga?", "Pode ficar comigo um pouco?"] },
    ],
  },
  decisao: {
    titulo: "Decisão que leva ao uso",
    apoio: "É uma escolha que parece pequena e acaba levando ao uso, como passar num lugar onde você costuma usar.",
    campos: [
      { id: "decisao", tipo: "texto", rotulo: "Que escolha pequena costuma ser a sua?", exemplos: ["Deixar bebida em casa", "Passar onde costumo usar", "Não contar a ninguém", "Ficar com a noite livre"] },
      { id: "fazer", tipo: "texto", rotulo: "O que você vai fazer quando notar essa escolha?", exemplos: ["Esperar antes de decidir", "Mudar de caminho", "Falar com alguém"] },
    ],
  },
  dia_bom: {
    titulo: "Num dia bom",
    apoio: "A vontade de usar também vem quando entra dinheiro, numa festa ou depois de uma boa notícia. Decida antes como você vai comemorar.",
    campos: [
      { id: "quem", tipo: "texto", rotulo: "Com quem você vai comemorar?" },
      { id: "onde", tipo: "texto", rotulo: "Onde?", exemplos: ["Em casa", "Na casa de alguém", "Num restaurante", "Num parque"] },
      { id: "fazer", tipo: "texto", rotulo: "O que você vai fazer em vez de usar?", exemplos: ["Comer algo bom", "Ver um filme", "Comprar uma coisa para mim"] },
    ],
  },
  pedido: {
    titulo: "Pedir ajuda a alguém",
    apoio: "Escreva uma mensagem curta: diga algo bom sobre a pessoa, conte o que você quer mudar e peça uma coisa, com dia ou lugar.",
    campos: [
      { id: "quem", tipo: "texto", rotulo: "Para quem você vai pedir?" },
      { id: "mensagem", tipo: "texto", rotulo: "A sua mensagem", exemplos: ["Gosto de sair com você. Estou tentando mudar uma coisa. Me chama para caminhar no sábado?"] },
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
      { id: "nesses_dias", tipo: "texto", rotulo: "O que fazer nos dias mais difíceis" },
      { id: "contar", tipo: "texto", rotulo: "Para quem você vai contar o seu combinado da semana" },
      { id: "premio", tipo: "texto", rotulo: "Algo bom para os dias que derem certo", exemplos: ["Uma comida", "Um passeio", "Um tempo seu"] },
    ],
  },
  saude: {
    titulo: "Levar ao serviço de saúde",
    apoio: "Para mostrar a um psicólogo ou psiquiatra parceiro, ou levar à UBS ou ao CAPS AD, preencha o que você souber sobre o que usa.",
    campos: [
      { id: "nome", tipo: "texto", rotulo: "Qual substância ou remédio você usa" },
      {
        id: "origem",
        tipo: "texto",
        rotulo: "Onde você consegue o que usa",
        exemplos: ["Farmácia", "Internet", "Outra pessoa"],
        explicacao: "Isso ajuda o profissional a te orientar. Não precisa dizer nomes ou endereços.",
      },
      { id: "quando", tipo: "texto", rotulo: "Que horas você costuma usar" },
      { id: "antes", tipo: "texto", rotulo: "O que você sente antes de usar" },
      { id: "mistura", tipo: "texto", rotulo: "O que você usa junto com isso" },
      { id: "depois", tipo: "texto", rotulo: "Como o corpo fica depois que você usa" },
      { id: "perguntar", tipo: "texto", rotulo: "O que você quer perguntar sobre isso" },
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
      { id: "sinais", tipo: "linhas", rotulo: "Sinais de que a vontade pode voltar", linhas: 3, colunas: uma("Sinal"), exemplos: ["Dormir mal"] },
      { id: "situacao", tipo: "texto", rotulo: "Uma situação de risco que vem aí", exemplos: ["Uma festa de fim de ano"] },
      { id: "fazer", tipo: "texto", rotulo: "O que você vai fazer nela" },
      { id: "pedir", tipo: "texto", rotulo: "O que pedir a cada pessoa que você vai chamar" },
      { id: "servico", tipo: "texto", rotulo: "Um serviço ou profissional" },
    ],
  },
} satisfies Record<string, Ficha>;

export type IdDaFicha = keyof typeof FICHAS;

// Campo em que a pessoa escreve o nome de alguém dela. Ali vão os mesmos campos de "Quem me apoia" (nome e
// telefone), ligados à mesma lista do plano para a vontade.
export const CAMPO_DE_PESSOA: Partial<Record<IdDaFicha, string>> = { pedido: "quem", ambiente: "contar", dia_bom: "quem", dividas: "cartao" };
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
