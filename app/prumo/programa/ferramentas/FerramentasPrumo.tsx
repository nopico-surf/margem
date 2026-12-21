"use client";

import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { HREFS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { ERRO_DO_PROGRAMA, useDadosDoPrograma } from "../useDadosDoPrograma";

// Hub de ferramentas (redesenho do painel, etapa 2). Os grupos e os nomes são os do protótipo
// (docs/prumo/prototipo-painel.html), ainda provisórios. Todas as ferramentas ficam acessíveis desde o primeiro
// dia. O "Mapa dos pensamentos" do protótipo ainda não tem tela no código e fica de fora.
const PRO = "/prumo/programa";

const GRUPOS = [
  {
    titulo: "Quando a vontade aperta",
    itens: [
      { rotulo: "Meu plano para a vontade", apoio: "Passos curtos para a hora da vontade", href: `${HREFS_PAINEL_PRUMO.vontade}?forma=editar` },
      { rotulo: "Se eu escorregar", apoio: "O que fazer, passo a passo", href: HREFS_PAINEL_PRUMO.escorregar },
    ],
  },
  {
    titulo: "Meu plano",
    itens: [
      { rotulo: "Meu combinado", apoio: "Dias, limite e o que fazer se quebrar", href: HREFS_PAINEL_PRUMO.combinado },
      { rotulo: "Minha meta", apoio: "Onde você quer chegar", href: HREFS_PAINEL_PRUMO.meta },
      { rotulo: "Minhas frases", apoio: "As que ajudam na hora", href: `${PRO}/frases` },
    ],
  },
  {
    titulo: "Registrar",
    itens: [
      { rotulo: "Como foi hoje", apoio: "Leva menos de 1 minuto", href: HREFS_PAINEL_PRUMO.diario },
      { rotulo: "Check-in da semana", apoio: "Algumas perguntas curtas", href: HREFS_PAINEL_PRUMO.checkin },
    ],
  },
  {
    titulo: "Entender melhor",
    itens: [
      { rotulo: "Mapa do meu padrão", apoio: "O que vem antes e o que o uso dá", href: `${PRO}/mapa` },
      { rotulo: "Resolver um problema", apoio: "Um passo de cada vez", href: `${PRO}/problema` },
      { rotulo: "O que me faz bem", apoio: "A lista de coisas que ajudam", href: `${PRO}/gosta` },
    ],
  },
  {
    titulo: "Apoio",
    itens: [
      { rotulo: "Pessoas do meu apoio", apoio: "Quem sabe e como falar com essa pessoa", href: `${PRO}/rede` },
      { rotulo: "Ver psicólogo parceiro", apoio: "Sessão paga, com nota", href: "/profissionais" },
      { rotulo: "Configurações", apoio: "Contato, dados e consentimentos", href: HREFS_PAINEL_PRUMO.configuracoes },
    ],
  },
];

export function FerramentasPrumo() {
  const { dados, falhou } = useDadosDoPrograma({});
  if (falhou) return <p className="familia-secao text-medium-regular" role="alert">{ERRO_DO_PROGRAMA}</p>;
  if (!dados) return <EsqueletoFamilia variante="painel" />;

  return (
    <section className="familia-pergunta">
      <header className="familia-titulo">
        <h1 className="header-large">Ferramentas</h1>
        <p className="text-medium-regular familia-texto-suave">Tudo o que você montou, num lugar só.</p>
      </header>
      {GRUPOS.map((grupo) => (
        <div key={grupo.titulo} className="familia-pergunta">
          <h3 className="label-small-medium familia-texto-suave prumo-grupo-titulo">{grupo.titulo}</h3>
          <div className="prumo-itens">
            {grupo.itens.map((item) => (
              <ItemPrumo key={item.rotulo} href={item.href} titulo={item.rotulo} apoio={item.apoio} aside="›" />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
