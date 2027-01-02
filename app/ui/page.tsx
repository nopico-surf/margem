import { GraficoPorDia } from "@/components/admin/GraficoPorDia";
import { MarcaTendencia } from "@/components/admin/MarcaTendencia";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Avatar } from "@/components/ui/Avatar";
import { Loader } from "@/components/ui/Loader";
import { CardsLp } from "@/components/bem-vindo/CardsLp";
import { CardPublico } from "@/components/bem-vindo/CardPublico";
import { Stepper } from "@/components/bem-vindo/Stepper";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { CardHeader } from "@/components/conversa/CardHeader";
import { CardFormacoes } from "@/components/conversa/CardFormacoes";
import { BannerSugestaoRede } from "@/components/conversa/BannerSugestaoRede";
import {
  GlifoAutoAwesome,
  GlifoForum,
  GlifoMessageFlye,
  GlifoMotionPhotosPaused,
  GlifoPsychiatry,
  GlifoPsychology,
  GlifoQuestionAnswer,
  GlifoRoute,
  GlifoSend,
  GlifoStethoscope,
  GlifoVerifiedUser,
  GlifoWaves,
  GlifoWbSunny,
  GlifoWhatsapp,
} from "@/components/icons/glifos";
import { IconeAgendarWhatsapp, IconeSetaResultado } from "@/components/icons";
import { FaixaComoFunciona } from "@/components/app/FaixaComoFunciona";
import { BlocoCannabis, SeloGiratorio } from "@/components/app/BlocoCannabis";
import { BlocoMochila } from "@/components/app/BlocoMochila";
import { CardHomeGroupGaleria } from "./CardHomeGaleria";
import { CardPlanoFamiliaGaleria, CardPlanoGaleria, ContadorPixGaleria, InputTextGaleria, TelaPixGaleria } from "./ApoioGaleria";
import { OfertaProgramaGaleria } from "./OfertaGaleria";
import { titulosDosModulosPagos } from "@/lib/familia/conteudo";
import { BuscaBlog } from "@/app/blog/BuscaBlog";
import { GUIAS } from "@/lib/guias";
import { montarIndiceBlog } from "@/lib/busca-blog";
import { escalaDeEspaco, lerEstilosDeTexto, lerTokens, rampasDeCor } from "@/lib/tokens-css";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AudioPlayer } from "@/components/ui/AudioPlayer";
import { AvisoIA } from "@/components/familia/AvisoIA";
import { SairRapido } from "@/components/familia/SairRapido";
import { LoginSocial } from "@/components/familia/LoginSocial";
import { ContatosEmergencia } from "@/components/familia/ContatosEmergencia";
import { BlocoComImagem } from "@/components/familia/BlocoComImagem";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { MapaEmDegraus } from "@/components/prumo/MapaEmDegraus";
import { CarrosselAvisos } from "@/components/prumo/CarrosselAvisos";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { LinkProfissional } from "@/components/prumo/LinkProfissional";
import { Badge } from "@/components/ui/Badge";
import { ProgressoPasso } from "@/components/ui/ProgressoPasso";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { DiasDaMetaGaleria, EscalaNotaGaleria, TopoComProgressoGaleria } from "./EscalaGaleria";
import { MenuSairGaleria } from "./MenuSairGaleria";
import { ExemplosTocaveisGaleria } from "./ExemplosTocaveisGaleria";
import { Accordion } from "@/components/ui/Accordion";
import { Marquee } from "@/components/ui/Marquee";
import { SecaoComoFunciona } from "@/components/profissionais/SecaoComoFunciona";
import { FaqProfissionais } from "@/components/profissionais/FaqProfissionais";
import { faqPara } from "@/lib/profissionais/como-funciona";
import { ComoFuncionaComProfissional } from "@/components/profissionais/ComoFuncionaComProfissional";
import "./galeria.css";

// Mock só pra galeria: nomes e tags iguais ao placeholder do Figma (node 654:4134), repetidos com
// sufixo pra dar pra distinguir no dev tools. Sem chamada ao Supabase.
function profissionalMock(indice: number): ProfissionalCadastrado {
  return {
    id: `mock-${indice}`,
    nome: `Amanda Fernande de Bezerra ${indice}`,
    especialidade: "psicologo",
    especialidade_rotulo: null,
    registro_profissional: "00/00000",
    ano_inicio_experiencia: 2015,
    foto_url: "/assets/professional-avatar.png",
    bio: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat",
    tags: ["Recaídas", "Redução de danos", "Abstinência"],
    whatsapp_link: "5511999999999",
    ativo: true,
    categoria_resposta_relevante: null,
  };
}

// Galeria de componentes. Só dev: o instrucoes-design.md manda que todo componente apareça aqui,
// com todos os estados, antes de entrar numa tela.
//
// Ela mostra o que existe. Não é lugar de criar componente novo, e não tem cópia própria de token:
// a cor, o espaço e os estilos de texto são lidos dos arquivos gerados, a cada carregamento.

// Só dev e sem uso em produção: rota bloqueante, sem shell instantâneo (o force-dynamic não é aceito com cacheComponents).
export const instant = false;

type PropsDeBotao = {
  variante?: "primary" | "secondary" | "transparent";
  tamanho?: "xx-small" | "x-small" | "small" | "medium";
  redondo?: boolean;
  larguraTotal?: boolean;
  semPadding?: boolean;
};

type Combinacao = { titulo: string; usadaEm: string; props: PropsDeBotao; conteudo: ReactNode };

// As 8 combinações que aparecem em tela hoje, com o texto e o ícone que cada uma usa de verdade.
// O Figma tem 246 variantes; o resto não está em uso, então não está aqui.
const COMBINACOES: Combinacao[] = [
  {
    titulo: "transparent / x-small / sem padding",
    usadaEm: "Header, links Psicólogos e Psiquiatras",
    props: { variante: "transparent", tamanho: "x-small", semPadding: true },
    conteudo: "Psicólogos",
  },
  {
    titulo: "primary / x-small / redondo",
    usadaEm: "FiltroEspecialidade, opção selecionada",
    props: { variante: "primary", tamanho: "x-small", redondo: true },
    conteudo: "Psicologos",
  },
  {
    titulo: "secondary / x-small / redondo",
    usadaEm: "FiltroEspecialidade, opção não selecionada",
    props: { variante: "secondary", tamanho: "x-small", redondo: true },
    conteudo: "Psiquiatras",
  },
  {
    titulo: "secondary / small / redondo",
    usadaEm: "ActionButton, que vira link quando tem href, e SectionJump",
    props: { variante: "secondary", tamanho: "small", redondo: true },
    conteudo: "Saiba mais",
  },
  {
    titulo: "transparent / small / redondo / largura total",
    usadaEm: "BotaoServicosPublicos",
    props: { variante: "transparent", tamanho: "small", redondo: true, larguraTotal: true },
    conteudo: (
      <>
        Se preferir, veja os serviços públicos <IconeSetaResultado />
      </>
    ),
  },
  {
    titulo: "primary / small / canto 12 / largura total",
    usadaEm: "BotaoAgendar, que já nasce desabilitado",
    props: { variante: "primary", tamanho: "small", larguraTotal: true },
    conteudo: (
      <>
        <IconeAgendarWhatsapp />
        Agendar por WhatsApp
      </>
    ),
  },
  {
    titulo: "primary / medium / canto 12 / largura total",
    usadaEm: "BotaoContinuar (hoje só no ResponseError, o onboarding não o usa mais)",
    props: { variante: "primary", tamanho: "medium", larguraTotal: true },
    conteudo: "Continuar",
  },
  {
    titulo: "primary / medium / canto 12",
    usadaEm: "BotaoContinuar dentro do ResponseError",
    props: { variante: "primary", tamanho: "medium" },
    conteudo: "Tentar novamente",
  },
];

// Os 6 estados do Figma. Três dependem do ponteiro, e a galeria força pelo atributo que o
// botao.css conhece. Os outros três são prop do componente ou o próprio repouso.
const ESTADOS = ["default", "hover", "pressed", "focus", "disabled", "loading"] as const;
type Estado = (typeof ESTADOS)[number];

function forcado(estado: Estado) {
  return estado === "hover" || estado === "pressed" || estado === "focus" ? estado : undefined;
}

const ESTADOS_DE_CHECKBOX = ["default", "checked", "focus"] as const;

// As duas variantes do `avatar` no Figma, e só elas.
//
// Não há um terceiro palco para "foto que não carrega". O componente tem um onError que troca para
// o fallback, mas ele só pega enquanto a página está viva: se a imagem falha antes do React
// hidratar, o handler ainda não está no elemento e o navegador fica com o ícone de imagem quebrada.
// Um palco que mostrasse isso como estado do componente estaria mentindo.
const ESTADOS_DE_AVATAR: Array<{ nome: string; src?: string; nota: string }> = [
  { nome: "photo", src: "/assets/professional-avatar.png", nota: "foto do cadastro" },
  { nome: "fallback", nota: "sem foto cadastrada, e para onde o onError leva" },
];

export default async function GaleriaDeComponentes() {
  if (process.env.NODE_ENV === "production") notFound();

  const { tokens, porNome } = await lerTokens();
  const estilosDeTexto = await lerEstilosDeTexto(porNome);
  const rampas = rampasDeCor(tokens);
  const espacos = escalaDeEspaco(tokens);

  return (
    <main className="galeria">
      <header className="galeria-topo">
        <h1 className="header-large">Galeria de componentes</h1>
        <p className="text-medium-regular">
          Página de desenvolvimento. Mostra o que já existe em código, com os estados que o CSS
          define. Cor, espaço e estilo de texto vêm de app/tokens.css e app/estilos-de-texto.css,
          lidos a cada carregamento.
        </p>
      </header>

      <section className="galeria-secao">
        <h2 className="header-medium">MarcaTendencia e GraficoPorDia (admin)</h2>
        <MarcaTendencia atual={9} anterior={4} />
        <MarcaTendencia atual={2} anterior={6} />
        <MarcaTendencia atual={3} anterior={3} />
        <GraficoPorDia rotulo="Exemplo" series={["cadastros"]} dias={[1, 0, 3, 2, 5, 0, 4].map((cadastros, i) => ({ dia: `2026-12-2${i}`, cadastros }))} />
        <GraficoPorDia rotulo="Três séries" series={["cadastros", "entraram", "consultas"]} dias={[3, 0, 5, 2, 8, 0, 4].map((cadastros, i) => ({ dia: `2026-12-2${i}`, cadastros, entraram: Math.floor(cadastros / 2), consultas: Math.floor(cadastros / 4) }))} />
        <GraficoPorDia rotulo="Sem nenhum" series={["consultas"]} dias={[0, 0, 0].map((consultas, i) => ({ dia: `2026-12-2${i}`, consultas }))} />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Button</h2>
        <p className="text-small-regular galeria-nota">
          {COMBINACOES.length} combinações em uso, {ESTADOS.length} estados cada.
        </p>

        {COMBINACOES.map((combinacao) => (
          <article className="galeria-combinacao" key={combinacao.titulo}>
            <h3 className="label-small-medium">{combinacao.titulo}</h3>
            <p className="label-xx-small galeria-nota">{combinacao.usadaEm}</p>
            <div className="galeria-estados">
              {ESTADOS.map((estado) => (
                <div className="galeria-estado" key={estado} data-estado-forcado={forcado(estado)}>
                  <div className="galeria-palco">
                    <Button
                      {...combinacao.props}
                      disabled={estado === "disabled"}
                      carregando={estado === "loading"}
                    >
                      {combinacao.conteudo}
                    </Button>
                  </div>
                  <span className="label-xx-small galeria-nome">{estado}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Checkbox</h2>
        <p className="text-small-regular galeria-nota">
          Os estados que o CSS define hoje. Hover e desabilitado não existem no componente.
        </p>
        <div className="galeria-estados">
          {ESTADOS_DE_CHECKBOX.map((estado) => (
            <div
              className="galeria-estado"
              key={estado}
              data-estado-forcado={estado === "focus" ? "focus" : undefined}
            >
              <label className="galeria-palco galeria-palco-checkbox">
                <Checkbox selected={estado === "checked"} />
              </label>
              <span className="label-xx-small galeria-nome">{estado}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Avatar</h2>
        <p className="text-small-regular galeria-nota">
          As duas variantes do Figma. Quem escolhe entre elas é o dado, não quem chama o componente.
        </p>
        <div className="galeria-estados">
          {ESTADOS_DE_AVATAR.map((estado) => (
            <div className="galeria-estado" key={estado.nome}>
              <div className="galeria-palco">
                <Avatar className="galeria-avatar" src={estado.src} />
              </div>
              <span className="label-xx-small galeria-nome">{estado.nome}</span>
              <span className="label-xx-small galeria-nota">{estado.nota}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Card header</h2>
        <p className="text-small-regular galeria-nota">
          Figma: card-header. Sem clique, então sem hover, foco ou desabilitado. A variante cartao tem
          fundo branco e mostra o texto inteiro, com o mesmo tamanho no mobile e no desktop.
        </p>
        <div className="galeria-estados">
          <div className="galeria-estado">
            <div className="galeria-palco">
              <CardHeader title="Profissionais que podem ajudar" description="Psicólogos e psiquiatras parceiros da Margem" />
            </div>
            <span className="label-xx-small galeria-nome">padrao</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco">
              <CardHeader
                variante="cartao"
                title="Sobre"
                description="Psicóloga, com atuação clínica voltada ao cuidado em saúde mental de adolescentes, adultos e idosos. Busco oferecer um espaço seguro e ético, que favoreça o autoconhecimento."
              />
            </div>
            <span className="label-xx-small galeria-nome">cartao</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco">
              <CardFormacoes
                formacoes={[
                  { curso: "Psicologia", instituicao: "Universidade Paulista", nivel: "Graduação", conclusao: 2025 },
                  { curso: "Neuropsicologia", instituicao: "Anhembi Morumbi", nivel: "Pós-graduação", conclusao: 2026 },
                ]}
              />
            </div>
            <span className="label-xx-small galeria-nome">formacoes</span>
          </div>
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Cards LP</h2>
        <p className="text-small-regular galeria-nota">
          Sem clique, então sem hover, foco ou desabilitado. Um único estado.
        </p>
        <div className="galeria-palco galeria-palco-cards">
          <CardsLp
            icone={<GlifoVerifiedUser color="var(--colors-brand-primary-600)" />}
            titulo="Sem julgamento"
            texto="Conte do seu jeito"
          />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Faixa Como funciona</h2>
        <p className="text-small-regular galeria-nota">
          Anda sozinha da direita para a esquerda e para enquanto o mouse, o dedo ou o foco do teclado está
          nela; volta a andar 2,5s depois. Arrastável. Com prefers-reduced-motion não anda. Os atalhos verdes
          são links e só têm o estado default no Figma (hover, foco e pressionado pendentes de definição).
        </p>
        <div className="galeria-palco galeria-palco-largo">
          <FaixaComoFunciona />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Cards de caminho</h2>
        <p className="text-small-regular galeria-nota">
          Os seis caminhos da home. O Figma só define o default; hover e pressionado pendentes de definição.
        </p>
        <div className="galeria-palco galeria-palco-largo">
          <CardHomeGroupGaleria />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Bloco Cannabis medicinal e selo giratório</h2>
        <p className="text-small-regular galeria-nota">
          O selo gira sem parar (parado com prefers-reduced-motion). No mobile ele fica sobre a foto; a partir
          de 768 pixels sobe para o lado do texto e, a partir de 1440, fica ao lado do título. Redimensione a janela.
        </p>
        <div className="galeria-palco">
          <SeloGiratorio />
        </div>
        <div className="galeria-palco galeria-palco-largo">
          <BlocoCannabis />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Bloco Mochila do role</h2>
        <p className="text-small-regular galeria-nota">
          Mesmo bloco da cannabis, com o quadriculado e a mochila no lugar da foto. A partir de 768 pixels a
          foto passa para a esquerda. O card inteiro leva para /mochila/cenarios.
        </p>
        <div className="galeria-palco galeria-palco-largo">
          <BlocoMochila />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Card público</h2>
        <p className="text-small-regular galeria-nota">
          Sem href, não tem clique nem hover. A foto se ancora pelo object-position. Com href (cards do
          /blog), o card inteiro vira link: o foco leva o stroke do button. Sem foto, o espaço dela fica
          com o fundo neutro.
        </p>
        <div className="galeria-palco galeria-palco-cards">
          <CardPublico
            foto="/assets/maos-sobre-mesa.webp"
            posicaoDaFoto="center 60%"
            titulo="Por perto"
            texto="Para quem apoia alguém em uso"
          />
        </div>
        <div className="galeria-estados">
          <div className="galeria-estado">
            <p className="text-small-regular galeria-nota">Link, default</p>
            <div className="galeria-palco galeria-palco-cards">
              <CardPublico href="/blog" foto="/assets/maos-sobre-mesa.webp" titulo="Por perto" texto="Para quem apoia alguém em uso" />
            </div>
          </div>
          <div className="galeria-estado" data-estado-forcado="focus">
            <p className="text-small-regular galeria-nota">Link, focus</p>
            <div className="galeria-palco galeria-palco-cards">
              <CardPublico href="/blog" foto="/assets/maos-sobre-mesa.webp" titulo="Por perto" texto="Para quem apoia alguém em uso" />
            </div>
          </div>
          <div className="galeria-estado">
            <p className="text-small-regular galeria-nota">Link, sem foto</p>
            <div className="galeria-palco galeria-palco-cards">
              <CardPublico href="/blog" titulo="Por perto" texto="Para quem apoia alguém em uso" />
            </div>
          </div>
          <div className="galeria-estado">
            <p className="text-small-regular galeria-nota">Link, com data</p>
            <div className="galeria-palco galeria-palco-cards">
              <CardPublico href="/blog" foto="/assets/maos-sobre-mesa.webp" titulo="Por perto" data="Atualizado em 01/11/2026" texto="Para quem apoia alguém em uso" />
            </div>
          </div>
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Stepper</h2>
        <p className="text-small-regular galeria-nota">
          Vertical no mobile e horizontal a partir de 768 pixels: redimensione a janela. O último passo
          não tem linha própria, ela segue para os cards em /bem-vindo.
        </p>
        <div className="galeria-palco galeria-palco-stepper">
          <Stepper numero={1} titulo="Você conta ou seleciona" texto="Do jeito que conseguir, sem precisar ter certeza" />
          <Stepper numero={2} titulo="A gente organiza" texto="Uma orientação clara pensada para o seu momento" />
          <Stepper numero={3} titulo="Você escolhe o caminho" texto="A gente conecta possibilidades. A decisão é sua" ultimo />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Painel inferior</h2>
        <p className="text-small-regular galeria-nota">
          Duas variantes, cookies e continuar. Na página ele é fixo embaixo, entra subindo e sai
          descendo; aqui está solto no fluxo para caber na galeria. A variante continuar some a partir
          de 768 pixels, porque no desktop o botão está dentro da página.
        </p>
        <div className="galeria-estados">
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="cookies" momento="abertura" visivel />
            </div>
            <span className="label-xx-small galeria-nome">cookies, abertura</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="cookies" visivel />
            </div>
            <span className="label-xx-small galeria-nome">cookies, uso</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="continuar" visivel />
            </div>
            <span className="label-xx-small galeria-nome">continuar</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="continuar" visivel texto="Salvar minha lista" desabilitado />
            </div>
            <span className="label-xx-small galeria-nome">continuar, desabilitado</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="continuar" visivel texto="Salvar minha lista" carregando />
            </div>
            <span className="label-xx-small galeria-nome">continuar, carregando</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="continuar" visivel texto="Salvar minha lista" erro="Não deu para salvar agora. Tente de novo." />
            </div>
            <span className="label-xx-small galeria-nome">continuar, erro</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="pix" visivel texto="Valor total: R$ 179,99 por mês" />
            </div>
            <span className="label-xx-small galeria-nome">pix</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior variante="pix" visivel texto="Valor total: R$ 179,99 por mês" carregando />
            </div>
            <span className="label-xx-small galeria-nome">pix, carregando</span>
          </div>
          <div className="galeria-estado">
            <div className="galeria-palco galeria-palco-painel">
              <PainelInferior
                variante="concluido"
                visivel
                titulo="Módulo 1 concluído com sucesso"
                apoio="Você deu mais um passo. Isso conta."
                aviso="O módulo 2 chega em 29/12."
                rotuloIr="Ir para o painel"
                hrefIr="/familia/programa"
              />
            </div>
            <span className="label-xx-small galeria-nome">concluido</span>
          </div>
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Input text</h2>
        <p className="text-small-regular galeria-nota">
          Figma: input-text (Margem System, 5:2372), size small. Sem foco e vazio, o rótulo ocupa o lugar do
          texto; com foco ou valor, sobe pequeno. O primeiro aceita digitação.
        </p>
        <InputTextGaleria />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Exemplos tocáveis</h2>
        <p className="text-small-regular galeria-nota">
          Sempre antes do campo. Sem nada marcado, com o exemplo que está no campo marcado e, em campo de lista, com os
          que já entraram.
        </p>
        <ExemplosTocaveisGaleria />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Busca do blog</h2>
        <p className="text-small-regular galeria-nota">
          BuscaBlog, com três textos de verdade. Digite &quot;psiquiatra&quot; pra ver resultado e &quot;xyz&quot; pra ver o
          estado sem resultado. Em localhost nada é gravado.
        </p>
        <BuscaBlog
          indice={montarIndiceBlog(GUIAS.slice(0, 3))}
          cards={GUIAS.slice(0, 3).map((guia) => ({
            slug: guia.slug,
            card: <CardPublico href={`/blog/${guia.slug}`} titulo={guia.h1} tituloComo="h3" texto={guia.descricao} />,
          }))}
        />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Card plano</h2>
        <p className="text-small-regular galeria-nota">
          Figma: conjunto Planos (Experiência do produto, 1537:29643). Arranjo base (Bronze, Prata, Ouro, Diamante; o Bronze mostra "Gratuito" no lugar do preço) e
          opcional (Destaque, Divulgação, Divulgação Plus). O card do meio de cada grupo (Ouro e Divulgação) tem
          o botão primary, como destaque fixo.
        </p>
        <CardPlanoGaleria />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Contador do Pix</h2>
        <p className="text-small-regular galeria-nota">Figma: faixa do topo da tela do Pix (1538:39329).</p>
        <ContadorPixGaleria />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Card plano, checkout da família</h2>
        <p className="text-small-regular galeria-nota">
          O mesmo CardPlano, no arranjo opcional, com o badge &quot;Recomendado&quot; (selo), a lista do que inclui e sem preço
          (o valor é escolhido na etapa seguinte). Briefing 01, etapa 1.
        </p>
        <CardPlanoFamiliaGaleria />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Tela do Pix</h2>
        <p className="text-small-regular galeria-nota">
          Figma: Pix (1537:36169) e código vencido (1542:40036). Compartilhada pelo /plano e pelo checkout da família, que troca
          só os textos. O /plano acrescenta o cartão do Pix Automático e usa o vencido também para o Pix recusado.
        </p>
        <TelaPixGaleria />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Banner de oferta (programa para familiares)</h2>
        <p className="text-small-regular galeria-nota">
          Canvas &quot;Banner de oferta&quot; (briefing 01) e &quot;Ofertas do Fôlego&quot; (25/11/2026). Quatro variações do
          mesmo cartão; nunca em modal, e some depois da compra. Na LP e no resultado, no celular, o botão &quot;Escolher meu
          valor e continuar&quot; fica fixo embaixo quando a pessoa chega ao bloco (aqui desligado, porque a página tem vários).
        </p>
        <OfertaProgramaGaleria modulos={await titulosDosModulosPagos()} />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Card profissionais</h2>
        <p className="text-small-regular galeria-nota">
          Figma: card-profissionais (node 654:4134). Com 1 profissional, empilhado como sempre foi.
          Com mais de 1, vira fileira horizontal com scroll, largura calculada a partir da tela
          (sempre sobra um pedaço do próximo visível, teto de 280 de largura).
        </p>
        <div className="galeria-estado">
          <span className="label-xx-small galeria-nome">1 profissional</span>
          <CardProfissionais profissionais={[profissionalMock(1)]} />
        </div>
        <div className="galeria-estado">
          <span className="label-xx-small galeria-nome">9 profissionais</span>
          <CardProfissionais profissionais={Array.from({ length: 9 }, (_, i) => profissionalMock(i + 1))} />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Banner sugestão de rede</h2>
        <p className="text-small-regular galeria-nota">
          Figma: Frame 222 (node 1478:43751), ainda sem nome como componente lá. Fecha as duas abas da
          /redes-de-apoio. O botão é o primary small, então hover, pressed e focus são os do Button.
        </p>
        <div className="galeria-palco galeria-palco-cards">
          <BannerSugestaoRede />
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Estilos de texto</h2>
        <p className="text-small-regular galeria-nota">
          {estilosDeTexto.length} estilos, lidos de app/estilos-de-texto.css. Cada linha está
          renderizada no próprio estilo, e ao lado estão os tokens que ele compõe.
        </p>
        {estilosDeTexto.map((estilo) => (
          <article className="galeria-estilo" key={estilo.classe}>
            <p className={estilo.classe}>{estilo.classe}</p>
            <ul className="label-xx-small galeria-nota galeria-declaracoes">
              {estilo.declaracoes.map((declaracao) => (
                <li key={declaracao.propriedade}>
                  {declaracao.propriedade}: {declaracao.token ?? declaracao.valor}
                  {declaracao.token ? ` (${declaracao.valor})` : ""}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Ícones</h2>
        <p className="text-small-regular galeria-nota">
          WhatsApp em três versões, a 16 e 24 px: traço, telefone pintado (a que o site usa em 16 px ou menos) e todo pintado (ainda não usada em tela nenhuma).
        </p>
        <div className="galeria-palco">
          {(["traco", "telefone", "cheio"] as const).map((versao) => (
            <p key={versao} className="text-small-regular">
              <GlifoWhatsapp size={16} versao={versao} /> <GlifoWhatsapp size={24} versao={versao} /> {{ traco: "Traço", telefone: "Telefone pintado", cheio: "Todo pintado" }[versao]}
            </p>
          ))}
        </div>
        <p className="text-small-regular galeria-nota">psychiatry e stethoscope a 24 e 28 px. Depois, os desenhos com pontas arredondadas e o motion_photos_paused.</p>
        <div className="galeria-palco">
          <p>
            <GlifoPsychiatry size={24} /> <GlifoPsychiatry size={28} /> <GlifoStethoscope size={24} /> <GlifoStethoscope size={28} />
          </p>
          <p>
            <GlifoMessageFlye size={24} /> <GlifoSend size={24} /> <GlifoQuestionAnswer size={24} /> <GlifoForum size={24} /> <GlifoPsychology size={24} />{" "}
            <GlifoMotionPhotosPaused size={24} />
          </p>
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Barra do Prumo</h2>
        <p className="text-small-regular galeria-nota">
          Glifos de traço da barra de baixo (GlifoWbSunny, GlifoRoute, GlifoWaves, GlifoAutoAwesome), com a aba ativa e as inativas. A barra de verdade fica fixa embaixo, só nas quatro
          telas de entrada do programa.
        </p>
        <div className="galeria-palco">
          <ul className="prumo-abas-lista">
            {[
              { rotulo: "Hoje", Icone: GlifoWbSunny, ativa: true },
              { rotulo: "Programa", Icone: GlifoRoute, ativa: false },
              { rotulo: "Vontade", Icone: GlifoWaves, ativa: false },
              { rotulo: "Ferramentas", Icone: GlifoAutoAwesome, ativa: false },
            ].map(({ rotulo, Icone, ativa }) => (
              <li key={rotulo}>
                <span className="prumo-aba" aria-current={ativa ? "page" : undefined}>
                  <span className="prumo-aba-icone">
                    <Icone size={24} />
                  </span>
                  <span className="text-small-regular">{rotulo}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Programa para familiares</h2>
        <p className="text-small-regular galeria-nota">
          Criados sem Figma em 09/11/2026, a partir do briefing (docs/familia-briefing.md). progress-bar e audio-player são primitivos novos; o resto é composição de
          button, checkbox e glifos que já existiam.
        </p>
        <div className="galeria-palco familia-galeria">
          <ProgressBar atual={0} total={12} rotulo="Pergunta 0 de 12" />
          <ProgressBar atual={5} total={12} rotulo="Pergunta 5 de 12" />
          <ProgressBar atual={12} total={12} rotulo="Pergunta 12 de 12" />
          <AudioPlayer src="/mochila/musica/arrasta.mp3" rotulo="Prefere ouvir? 6 min" chave="galeria-audio" />
          <AvisoIA>Isto é um treino com IA. A IA pode cometer erros, não é a pessoa que você ama e não substitui um profissional.</AvisoIA>
          <SairRapido atalho={false} />
          <MenuSairGaleria />
          <Accordion titulo="Accordion fechado">
            <p className="text-medium-regular">Conteúdo da resposta.</p>
          </Accordion>
          <Accordion titulo="Accordion aberto" abertoAoCarregar>
            <p className="text-medium-regular">Conteúdo da resposta.</p>
          </Accordion>
          <BlocoComImagem variante="bloco">
            <h2 className="header-medium">Bloco com imagem, sem foto</h2>
            <p className="text-medium-regular">O fundo fica cinza escuro até a imagem chegar.</p>
          </BlocoComImagem>
          <BlocoComImagem variante="bloco" imagem="/assets/og-margem.webp">
            <h2 className="header-medium">Bloco com imagem, com foto</h2>
            <p className="text-medium-regular">A parte de baixo escurece pra o texto ficar legível.</p>
          </BlocoComImagem>
          <Marquee frases={["Primeira frase.", "Segunda frase.", "Terceira frase."]} linhas={2} />
          <LoginSocial titulo="Seu resultado está pronto" />
          <ContatosEmergencia />
        </div>
        <p className="text-small-regular galeria-nota">
          Escala da vida e meta da semana (componentes-parte1, C1), sem Figma, autorizados em 10/11/2026: escala de nota (1 a 10 com legendas; 0 a 10 da confiança), barra neutra
          da nota e os dias da meta (seg feito, ter não feito, qua livre, qui e sáb marcados).
        </p>
        <div className="galeria-palco familia-galeria">
          <EscalaNotaGaleria />
          <ProgressBar atual={3} total={10} rotulo="Nota 3 de 10" neutra />
          <ProgressBar atual={8} total={10} rotulo="Nota 8 de 10" neutra />
          <DiasDaMeta dias={["seg", "ter", "qui", "sab"]} diasFeitos={["2026-11-09"]} semanaInicio="2026-11-09" hoje="2026-11-11" />
          <DiasDaMetaGaleria />
        </div>
        <p className="text-small-regular galeria-nota">
          Mapa do uso em degraus (resultado do Prumo), sem Figma, autorizado em 21/12/2026: três degraus ligados por seta, com um degrau sem chips (não aparece) e o mapa com um degrau só.
        </p>
        <div className="galeria-palco familia-galeria">
          <MapaEmDegraus
            rotulo="Exemplo do mapa do uso"
            degraus={[
              { titulo: "O que costuma vir antes", itens: ["Com estresse ou ansiedade", "No fim do dia ou quando sobra tempo"] },
              { titulo: "O que o uso resolve na hora", itens: ["Relaxar ou desligar a cabeça"] },
              { titulo: "Sem chips: não aparece", itens: [] },
              { titulo: "O que ele tem cobrado", itens: ["Saúde ou sono", "Dinheiro", "Relações com quem eu gosto"] },
            ]}
          />
          <MapaEmDegraus rotulo="Exemplo com um degrau" degraus={[{ titulo: "O que o uso resolve na hora", itens: ["Conseguir dormir"] }]} />
        </div>
        <p className="text-small-regular galeria-nota">
          Padronização do Prumo, autorizada em 21/12/2026. Badge ganha a cor warning (amarelo, "Não iniciado"). ProgressoPasso é o formato único do progresso por passos: barra e "n/N" na mesma linha, com o contexto em cima
          (padrão, com contexto e com barra em fração). CarrosselAvisos põe os avisos lado a lado num trilho que arrasta (com um aviso só, largura toda).
          TopoComProgresso põe a seta de voltar antes da barra, na mesma linha (sem opção de voltar, some só a seta) (volta um passo; no primeiro, sai para a tela pai). LinkProfissional é a menção a médico ou psicólogo que abre o carrossel de parceiros.
        </p>
        <div className="galeria-palco familia-galeria">
          <div className="familia-acoes">
            <Badge color="primary">Primary</Badge>
            <Badge color="secondary">Secondary</Badge>
            <Badge color="warning">Não iniciado</Badge>
          </div>
          <ProgressoPasso atual={2} total={5} />
          <ProgressoPasso atual={2} total={5} contexto="Semana 1" />
          <ProgressoPasso atual={3} total={8} valor={2.5} contexto="Semana 3" />
          <ProgressoPasso atual={0} total={5} />
          <TopoComProgressoGaleria />
          <ItemPrumo numero={1} titulo="Ler o módulo (8 min)" naoIniciado href="/ui" />
          <ItemPrumo numero={2} titulo="Fazer o exercício da semana" apoio="Feito. Dá para rever." feito href="/ui" />
          <ItemPrumo numero={3} titulo="Ler o módulo (8 min)" atual aside="›" href="/ui" />
          <ItemPrumo numero={3} titulo="Registrar como foi o dia (2 min)" feito selo="Feito ontem. Continue registrando" href="/ui" />
          <ItemPrumo numero={4} titulo="Passo que ainda não chegou" apoio="Libera depois do passo 3" bloqueado />
          <CarrosselAvisos>
            <div className="familia-cartao familia-cartao-alerta">
              <h2 className="header-medium">Se estiver difícil agora</h2>
              <p className="text-large">Ligue 188 para conversar, a qualquer hora e de graça.</p>
            </div>
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">Com álcool ou calmantes, parar de uma vez pode ser perigoso.</p>
            </div>
            <div className="familia-cartao">
              <h2 className="header-medium">Sua sessão está pendente</h2>
            </div>
          </CarrosselAvisos>
          <CarrosselAvisos>
            <div className="familia-cartao familia-cartao-alerta">
              <p className="text-large">Um aviso só ocupa a largura toda.</p>
            </div>
          </CarrosselAvisos>
          <p className="text-large">
            Fale antes com um <LinkProfissional especialidade="psiquiatra">médico</LinkProfissional> ou com um{" "}
            <LinkProfissional especialidade="psicologo">psicólogo parceiro</LinkProfissional>.
          </p>
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Como funciona dos profissionais</h2>
        <p className="text-small-regular galeria-nota">
          Composição de 03/12/2026, só com componentes que já estão aqui: a seção completa de /profissionais, o FAQ sozinho e a versão da página do profissional (psicologia e psiquiatria; para assistente
          social ela é só o FAQ).
        </p>
        <SecaoComoFunciona especialidade="psicologo" />
        <SecaoComoFunciona especialidade="psiquiatra" />
        <FaqProfissionais grupos={faqPara(null)} />
        <ComoFuncionaComProfissional nome={profissionalMock(0).nome} especialidade="psicologo" />
        <ComoFuncionaComProfissional nome={profissionalMock(1).nome} especialidade="psiquiatra" peloSite />
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Loader</h2>
        <p className="text-small-regular galeria-nota">
          O anel do loader. A tela de carregamento (screen-loading) é esse loader sobre branco, fixa na viewport inteira, e aparece na /bem-vindo. <a href="/ui/loader-tela">Ver a tela cheia</a>.
        </p>
        <div className="galeria-estados">
          {(["giant", "medium", "small"] as const).map((tamanho) => (
            <div className="galeria-estado" key={tamanho}>
              <div className="galeria-palco">
                <Loader tamanho={tamanho} />
              </div>
              <span className="label-xx-small galeria-nome">{tamanho}</span>
            </div>
          ))}
        </div>
        <p className="text-small-regular galeria-nota">medium e small são os do botão carregando (Button, estado loading).</p>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">EsqueletoFamilia</h2>
        <p className="text-small-regular galeria-nota">
          O carregando das telas do programa para familiares. Não existe no Figma: a própria tela com os ossos de figma-skeleton.
        </p>
        <div className="galeria-esqueletos-familia">
          {(["secao", "painel", "modulo", "resultado", "checkout"] as const).map((variante) => (
            <div className="galeria-estado" key={variante}>
              <div className="galeria-esqueleto-familia">
                <EsqueletoFamilia variante={variante} />
              </div>
              <span className="label-xx-small galeria-nome">{variante}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Cor</h2>
        <p className="text-small-regular galeria-nota">
          {rampas.length} rampas, lidas de app/tokens.css.
        </p>
        {rampas.map((rampa) => (
          <article className="galeria-rampa" key={rampa.grupo}>
            <h3 className="label-small-medium">{rampa.grupo}</h3>
            <div className="galeria-amostras">
              {rampa.tokens.map((token) => (
                <div className="galeria-amostra" key={token.nome}>
                  <span className="galeria-cor" style={{ background: `var(${token.nome})` }} />
                  <span className="label-xx-small galeria-nome">
                    {token.nome.replace("--colors-", "")}
                  </span>
                  <span className="label-xx-small galeria-nota">{token.valor}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="galeria-secao">
        <h2 className="header-medium">Espaço</h2>
        <p className="text-small-regular galeria-nota">
          {espacos.length} degraus, lidos de app/tokens.css. A barra tem a largura do próprio token.
        </p>
        <div className="galeria-espacos">
          {espacos.map((token) => (
            <div className="galeria-espaco" key={token.nome}>
              <span className="label-xx-small galeria-nome">
                {token.nome.replace("--spacing-", "")}
              </span>
              <span className="galeria-barra" style={{ width: `var(${token.nome})` }} />
              <span className="label-xx-small galeria-nota">{token.valor}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
