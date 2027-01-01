"use client";

import { esquecerExercicio } from "@/lib/prumo/volta-exercicio";
import { useEffect } from "react";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { HREF_DUVIDAS_PRUMO, PRUMO_DUVIDAS_LIGADO } from "@/lib/prumo/config";
import { HREFS_PAINEL_PRUMO, liberacaoDaSemana, seloDeFeito, seloDoRegistro, type FerramentaComSelo } from "@/lib/prumo/painel";
import { hojeEmBrasilia } from "@/lib/prumo/diario";
import { Button } from "@/components/ui/Button";
import { ERRO_DO_PROGRAMA, TENTAR_DE_NOVO, useDadosDoPrograma } from "../useDadosDoPrograma";

// Hub de ferramentas (redesenho do painel, etapa 2). Os grupos e os nomes são os do protótipo
// (docs/prumo/prototipo-painel.html), ainda provisórios. Todas as ferramentas ficam acessíveis desde o primeiro
// dia; o item que só abre numa semana diz qual (29/12/2026). O "Mapa dos pensamentos" do protótipo ainda não tem tela no código e fica de fora.
const PRO = "/prumo/programa";

// `semana`: a mesma da trava no servidor (conferirFerramentaDoModulo nas rotas de cada ferramenta).
const GRUPOS: { titulo: string; itens: { rotulo: string; apoio: string; href: string; chave?: FerramentaComSelo; semana?: number }[] }[] = [
  {
    titulo: "Quando a vontade aperta",
    itens: [
      { rotulo: "Se eu escorregar", apoio: "Usou quando não queria? Veja o que fazer agora", href: HREFS_PAINEL_PRUMO.escorregar, chave: "escorregar" },
    ],
  },
  {
    titulo: "O que eu escolhi",
    itens: [
      { rotulo: "Meu combinado", apoio: "O que você vai tentar nesta semana", href: HREFS_PAINEL_PRUMO.combinado, chave: "combinado", semana: 4 },
      { rotulo: "Minha meta", apoio: "Onde você quer chegar", href: HREFS_PAINEL_PRUMO.meta, chave: "meta" },
      { rotulo: "Cuidado da semana", apoio: "Uma coisa pequena para fazer nesta semana", href: HREFS_PAINEL_PRUMO.cuidado, chave: "cuidado" },
      { rotulo: "Frases para dizer não", apoio: "Respostas prontas para quando oferecerem", href: `${PRO}/frases`, chave: "frases", semana: 5 },
      { rotulo: "Decisão que leva ao uso", apoio: "A escolha pequena para ficar de olho", href: `${PRO}/ficha?id=decisao`, chave: "decisao" },
      { rotulo: "Num dia bom", apoio: "Como comemorar sem usar", href: `${PRO}/ficha?id=dia_bom`, chave: "dia_bom" },
      { rotulo: "Pedir ajuda a alguém", apoio: "A mensagem pronta para mandar", href: `${PRO}/ficha?id=pedido`, chave: "pedido" },
      { rotulo: "Arrumar o ambiente", apoio: "Deixe o uso menos à mão", href: `${PRO}/ficha?id=ambiente`, chave: "ambiente" },
      { rotulo: "Meu plano para os próximos meses", apoio: "Sinais, situações de risco e quem chamar", href: `${PRO}/ficha?id=continuidade`, chave: "continuidade" },
    ],
  },
  {
    titulo: "Contar como foi",
    itens: [
      { rotulo: "Diário", apoio: "Conte se usou hoje, ontem ou anteontem", href: HREFS_PAINEL_PRUMO.diario, chave: "diario" },
      { rotulo: "Check-in da semana", apoio: "Como foi a sua semana, em 2 minutos", href: HREFS_PAINEL_PRUMO.checkin, chave: "checkin" },
    ],
  },
  {
    titulo: "Entender e resolver",
    itens: [
      { rotulo: "Mapa do meu uso", apoio: "O que vem antes, o que o uso resolve e o que ele custa", href: `${PRO}/mapa`, chave: "mapa" },
      { rotulo: "Resolver um problema", apoio: "Escolha um problema e saia com um plano", href: `${PRO}/problema`, chave: "problema", semana: 6 },
      { rotulo: "Meus pensamentos", apoio: "Responda ao que passa na cabeça antes de usar", href: `${PRO}/problema?etapa=pensamento`, semana: 6, chave: "pensamento" },
      { rotulo: "Cuidados com o uso", apoio: "Como diminuir os riscos", href: "/prumo/cuidados" },
      { rotulo: "Misturar substâncias", apoio: "Veja os riscos antes de juntar", href: "/prumo/misturas" },
      { rotulo: "O que me faz bem", apoio: "Coisas para lembrar na hora da vontade", href: `${PRO}/gosta`, chave: "gosta", semana: 2 },
      { rotulo: "Meus motivos", apoio: "O que você quer proteger", href: `${PRO}/ficha?id=motivos`, chave: "motivos" },
      { rotulo: "Plano para o dinheiro", apoio: "Dívidas e quem pode cuidar do cartão", href: `${PRO}/ficha?id=dividas`, chave: "dividas" },
      { rotulo: "Levar ao serviço de saúde", apoio: "O que você usa, para mostrar na UBS ou no CAPS AD", href: `${PRO}/ficha?id=saude`, chave: "saude" },
      ...(PRUMO_DUVIDAS_LIGADO ? [{ rotulo: "Dúvidas", apoio: "Respostas curtas sobre a vontade e o programa", href: HREF_DUVIDAS_PRUMO }] : []),
    ],
  },
  {
    titulo: "Apoio",
    itens: [
      { rotulo: "Quem me apoia", apoio: "Nomes, mensagens prontas e grupos", href: `${PRO}/rede`, chave: "rede", semana: 7 },
      { rotulo: "Ver psicólogos parceiros", apoio: "Atendimento online, com valor social", href: "/profissionais?de=prumo" },
      { rotulo: "Ver psiquiatras parceiros", apoio: "Para falar de remédio ou de como o corpo reage", href: "/profissionais/psiquiatras?de=prumo" },
      { rotulo: "Configurações", apoio: "Seu contato, seus dados e sua conta", href: HREFS_PAINEL_PRUMO.configuracoes },
    ],
  },
];

export function FerramentasPrumo() {
  const { dados, falhou } = useDadosDoPrograma({});

  useEffect(() => esquecerExercicio(), []);
  if (falhou) return (
    <div className="familia-secao">
      <p className="text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>
      <Button tamanho="medium" larguraTotal onClick={() => window.location.reload()}>{TENTAR_DE_NOVO}</Button>
    </div>
  );
  if (!dados) return <EsqueletoFamilia variante="painel" />;

  return (
    <section className="familia-pergunta">
      <header className="familia-titulo">
        <h1 className="header-large">Ferramentas</h1>
        <p className="text-medium-regular familia-texto-suave">Aqui ficam os exercícios, os registros e quem pode ajudar.</p>
      </header>
      <div className="prumo-itens">
        <ItemPrumo href={HREFS_PAINEL_PRUMO.ajudaAgora} titulo="Precisa de ajuda agora?" aside="›" />
      </div>
      {GRUPOS.map((grupo) => (
        <div key={grupo.titulo} className="familia-pergunta">
          <h3 className="label-small-medium familia-texto-suave prumo-grupo-titulo">{grupo.titulo}</h3>
          <div className="prumo-itens">
            {grupo.itens.map((item) => {
              // Fechado como para o cliente (cinza e sem clique); a conta de teste vê igual e ainda abre.
              const abre = (testador: boolean) => !item.semana || liberacaoDaSemana(item.semana, undefined, dados.concluidos, dados.passos, dados.inicioSemana1, testador).abre;
              const fechado = !abre(false);
              return (
                <ItemPrumo
                  key={item.rotulo}
                  href={abre(dados.testador) ? item.href : undefined}
                  bloqueado={fechado}
                  aviso={fechado ? `Abre na semana ${item.semana}` : null}
                  titulo={item.rotulo}
                  apoio={item.apoio}
                  aside="›"
                  naoIniciado={!fechado && !!item.chave && !!dados.daSemana?.includes(item.chave) && dados.iniciadas[item.chave] === false}
                  selo={
                    item.chave === "diario"
                      ? seloDoRegistro(dados.ultimoRegistro, hojeEmBrasilia())
                      : !fechado && item.chave
                        ? seloDeFeito(dados.feitasEm?.[item.chave], hojeEmBrasilia())
                        : null
                  }
                />
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
