"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoInfo } from "@/components/icons/glifos";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { dataLocal, DIAS, IDS_DIAS, type Dia } from "@/lib/familia/escala";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";
import { useRascunho } from "@/lib/prumo/rascunho";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import {
  avisosDoCombinado,
  ESCOLHAS_DO_AVISO,
  HREF_UBS_COMBINADO,
  MAXIMO_LIMITE,
  TEXTOS_COMBINADO_PRUMO as T,
  tiposDepoisDoAviso,
  type EscolhaDoAviso,
  type MedicoCombinado,
  type OpcoesDoCombinado,
  type TipoCombinado,
} from "@/lib/prumo/combinado";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import type { Familia } from "@/lib/prumo/diagnostico";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Combinado de dias (fila docs/prumo/P2-P4-fila.md, P3-T09, módulo 4), em três etapas sempre visíveis: Tipo, Dias e
// limite, Conferir. Os tipos e o aviso de abstinência saem de opcoesDoCombinado (lib/prumo/combinado.ts), pela rota.
// Aberta pelo módulo 4 e pelo "Rever meu combinado" do painel: vem preenchida com o combinado da semana ou, sem ele,
// com o anterior. O "Cumpri" de cada dia é no painel. Nenhum evento: a lista fechada da P3-T01 não tem um para o combinado.
// Com o aviso de abstinência, uma pergunta por vez: os tipos só entram depois da resposta, e só os que ela libera.
// O "Vou falar com um médico antes" deixou de gravar na hora: grava junto com o resto, no "Salvar", depois da conferência.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/combinado";

// TEXTOS NOVOS (do protótipo prototipo-perguntas.html, famílias (b)), a aprovar.
const TN = {
  etapas: ["Tipo", "Dias e limite", "Conferir"],
  avisoCurto: "Com álcool, calmantes ou remédios para dor, parar de uma vez pode ser perigoso.",
  perguntaAviso: "Você já falou com um médico sobre isso?",
  entender: "Entender o porquê",
  continuar: "Continuar",
  diasTitulo: "Quando vale o combinado?",
  diasRotulo: "Dias",
  limiteExemplos: ["até 2 latas", "só até meia-noite", "até R$ 50"],
  erroDias: "Escolha pelo menos um dia. O resto do que você fez continua aqui.",
  erroLimite: "Escreva o seu limite com as suas palavras, do jeito que fizer sentido.",
  conferirTitulo: "Confira o combinado",
  editar: "Editar",
  mudar: "Dá para mudar quando precisar.",
  tipoRotulo: "Tipo",
  salvoSelo: "Salvo",
  ondeAchar: "Onde achar",
  ondeAcharTexto: "No painel, no cartão do combinado. Dá para abrir de novo e mudar quando precisar.",
  oQueVem: "O que vem agora",
  oQueVemTexto: "Seguir o passo da semana e, nos dias combinados, marcar como foi.",
  voltarPainel: "Voltar ao painel",
};

type Etapa = "tipo" | "dias" | "conferir";
const ETAPAS: Etapa[] = ["tipo", "dias", "conferir"];

type Rascunho = {
  etapa: Etapa;
  escolha: EscolhaDoAviso | null;
  tipo: TipoCombinado | null;
  dias: Dia[];
  limite: string;
  salvo: boolean;
};

type Salvo = { semana_inicio: string; tipo: TipoCombinado; dias: Dia[]; limite: string | null; medico: MedicoCombinado | null };
type Lido = { opcoes: OpcoesDoCombinado; familias: Familia[]; atual: Salvo | null; anterior: Salvo | null };

export function CombinadoPrumo({ avisoAbstinencia, profissionais }: { avisoAbstinencia: string; profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const { etapa, irPara, trocar, retomar } = useEtapaNaUrl<Etapa>("tipo", (e) => (e === "tipo" ? null : e), true);
  const rascunho = useRascunho<Rascunho>("combinado");
  const [lido, setLido] = useState<Lido | null>(null);
  const [escolha, setEscolha] = useState<EscolhaDoAviso | null>(null);
  const [tipo, setTipo] = useState<TipoCombinado | null>(null);
  const [dias, setDias] = useState<Dia[]>([]);
  const [limite, setLimite] = useState("");
  const [diasTocados, setDiasTocados] = useState(false);
  const [limiteTocado, setLimiteTocado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, "/prumo/programa/combinado", `${ROTA}?hoje=${dataLocal()}`);
      if (!resposta) return;
      const dados = (await resposta.json()) as Lido;
      const guardado = await rascunho.ler();
      if (!ativo) return;
      if (guardado) {
        const r = guardado.dados;
        setEscolha(r.escolha);
        setTipo(r.tipo);
        setDias(r.dias);
        setLimite(r.limite);
        setSalvo(r.salvo);
        retomar(ETAPAS.slice(0, Math.max(ETAPAS.indexOf(r.etapa), 0) + 1));
        return setLido(dados);
      }
      trocar("tipo");
      // Preenchido com o da semana ou, a partir da segunda semana, com o anterior.
      const base = dados.atual ?? dados.anterior;
      const jaFalou = base?.medico === "ja_falei" ? ("ja_falei" as const) : null;
      if (dados.opcoes.avisoAntes && jaFalou) setEscolha(jaFalou);
      const visiveis = dados.opcoes.avisoAntes && !jaFalou ? [] : dados.opcoes.tipos;
      if (base && visiveis.includes(base.tipo)) {
        setTipo(base.tipo);
        setDias(base.dias);
        setLimite(base.limite ?? "");
      } else if (dados.opcoes.tipos.length === 1) setTipo(dados.opcoes.tipos[0]);
      setLido(dados);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  useEffect(() => {
    if (!lido) return;
    const dados: Rascunho = { etapa, escolha, tipo, dias, limite, salvo };
    if (salvo) rascunho.encerrar(dados);
    else rascunho.guardar(dados);
  });

  if (!lido) return <EsqueletoFamilia />;

  const avisoAntes = lido.opcoes.avisoAntes;
  const liberados = avisoAntes ? (escolha ? tiposDepoisDoAviso(escolha) : []) : lido.opcoes.tipos;
  const avisos = avisosDoCombinado(lido.familias, tipo);
  // Os links "médico" do texto habilitam o carrossel de psiquiatras, nas duas etapas (tipo e dias).
  const abrirProfissionais = (especialidade: Especialidade) => {
    if (especialidade === "psiquiatra") setPsiquiatras(true);
    rolarAoCarrossel(idProfissionaisPrumo(especialidade));
  };
  const carrossel = psiquiatras ? (
    <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psiquiatra"]} id={idProfissionaisPrumo("psiquiatra")} origem="prumo-combinado" />
  ) : null;
  const medico: MedicoCombinado | null = escolha === "ja_falei" || escolha === "vou_falar" ? escolha : null;
  const tipoValido = tipo !== null && liberados.includes(tipo);
  const diasOk = tipo === "medico" || dias.length > 0;
  const limiteOk = tipo !== "limite" || limite.trim().length > 0;
  const podeSalvar = tipoValido && diasOk && limiteOk;
  const indice = ETAPAS.indexOf(etapa);
  const erroDias = diasTocados && tipo !== "medico" && dias.length === 0;
  const erroLimite = limiteTocado && tipo === "limite" && !limite.trim();

  async function salvar() {
    if (!tipo || !podeSalvar) return;
    setSalvando(true);
    const combinado = {
      tipo,
      dias: tipo === "medico" ? [] : dias,
      limite: tipo === "limite" ? limite : undefined,
      medico: tipo === "medico" ? (medico ?? "vou_falar") : medico,
    };
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ combinado, hoje: dataLocal() }) }).catch(() => null);
    setSalvando(false);
    if (resposta?.ok) {
      setSalvo(true);
      window.scrollTo({ top: 0 });
    }
  }

  function escolherDoAviso(opcao: EscolhaDoAviso) {
    setEscolha(opcao);
    const novos = tiposDepoisDoAviso(opcao);
    setTipo(novos.length === 1 ? novos[0] : tipo && novos.includes(tipo) ? tipo : null);
  }

  function alternarDia(dia: Dia) {
    setDias((atuais) => (atuais.includes(dia) ? atuais.filter((item) => item !== dia) : IDS_DIAS.filter((id) => id === dia || atuais.includes(id))));
  }

  const passos = (
    <ol className="prumo-form-passos" aria-label={T.titulo}>
      {TN.etapas.map((nome, posicao) => (
        <li key={nome} className="prumo-form-passo" data-estado={salvo || posicao < indice ? "feito" : posicao === indice ? "atual" : "adiante"} aria-current={!salvo && posicao === indice ? "step" : undefined}>
          {salvo || posicao < indice ? "✓ " : `${posicao + 1}. `}
          {nome}
        </li>
      ))}
    </ol>
  );

  if (salvo) {
    return (
      <section className="familia-secao">
        {passos}
        <p className="label-medium-medium" role="status">
          ✓ {TN.salvoSelo}
        </p>
        <h1 className="header-large">{T.salvo}</h1>
        <div className="familia-cartao">
          <p className="label-medium-medium">{TN.ondeAchar}</p>
          <p className="text-large">{TN.ondeAcharTexto}</p>
          <p className="label-medium-medium">{TN.oQueVem}</p>
          <p className="text-large">{TN.oQueVemTexto}</p>
        </div>
        <Button tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
          {TN.voltarPainel}
        </Button>
      </section>
    );
  }

  return (
    <>
      {etapa === "tipo" && <VoltarPrumo href="/prumo/programa/ferramentas" rotulo="Voltar às ferramentas" />}
      <section className="familia-secao">
        {passos}
        {etapa === "tipo" && (
          <>
            <h1 className="header-large">{T.titulo}</h1>
            <p className="text-large">{liberados.length === 1 && liberados[0] === "medico" && !avisoAntes ? T.descricaoSoMedico : T.descricao}</p>

            {avisoAntes && (
              <div className="familia-cartao familia-cartao-alerta">
                <p className="text-large">{TN.avisoCurto}</p>
                <p className="label-medium-medium">{TN.perguntaAviso}</p>
                <div className="familia-acoes" role="group" aria-label={TN.perguntaAviso}>
                  {ESCOLHAS_DO_AVISO.map((opcao) => (
                    <Button
                      key={opcao}
                      tamanho="medium"
                      larguraTotal
                      variante={escolha === opcao ? "primary" : "secondary"}
                      aria-pressed={escolha === opcao}
                      onClick={() => escolherDoAviso(opcao)}
                    >
                      {T.escolhasDoAviso[opcao]}
                    </Button>
                  ))}
                </div>
                <Accordion titulo={TN.entender}>
                  <p className="text-large">
                    <TextoComLinks texto={avisoAbstinencia} aoAbrir={abrirProfissionais} />
                  </p>
                </Accordion>
              </div>
            )}

            {liberados.length > 0 && (
              <div className="familia-acoes" role="group" aria-label={T.titulo}>
                {liberados.map((opcao) => (
                  <Button
                    key={opcao}
                    tamanho="medium"
                    larguraTotal
                    variante={tipo === opcao ? "primary" : "secondary"}
                    aria-pressed={tipo === opcao}
                    onClick={() => setTipo(opcao)}
                  >
                    {T.tipos[opcao]}
                  </Button>
                ))}
              </div>
            )}
            {carrossel}
          </>
        )}

        {etapa === "dias" && tipo && (
          <>
            <h1 className="header-large">{TN.diasTitulo}</h1>
            <p className="text-large">
              <TextoComLinks texto={T.apoios[tipo]} aoAbrir={abrirProfissionais} />
            </p>

            {tipo === "medico" ? (
              <div className="familia-cartao">
                <div className="familia-acoes">
                  <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => abrirProfissionais("psiquiatra")}>
                    {T.verPsiquiatra}
                  </Button>
                  <Button variante="secondary" tamanho="medium" larguraTotal href={HREF_UBS_COMBINADO} alvoExterno>
                    {T.verUbs}
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className="prumo-form-campo"
                onBlur={(evento) => {
                  if (!evento.currentTarget.contains(evento.relatedTarget)) setDiasTocados(true);
                }}
              >
                <p className="label-medium-medium">{TN.diasRotulo}</p>
                <div className="familia-chips escala-chips" role="group" aria-label={TN.diasRotulo}>
                  {DIAS.map((dia) => (
                    <Button
                      key={dia.id}
                      tamanho="small"
                      redondo
                      variante={dias.includes(dia.id) ? "primary" : "secondary"}
                      aria-pressed={dias.includes(dia.id)}
                      onClick={() => alternarDia(dia.id)}
                    >
                      {dia.rotulo}
                    </Button>
                  ))}
                </div>
                {erroDias && (
                  <p className="prumo-form-erro" role="alert">
                    <GlifoInfo size={16} />
                    <span>{TN.erroDias}</span>
                  </p>
                )}
              </div>
            )}

            {tipo === "limite" && (
              <div className="prumo-form-campo">
                <InputText
                  id="combinado-limite"
                  rotulo={T.limiteRotulo}
                  value={limite}
                  maxLength={MAXIMO_LIMITE}
                  autoComplete="off"
                  erro={erroLimite ? TN.erroLimite : undefined}
                  onChange={setLimite}
                  onBlur={() => setLimiteTocado(true)}
                />
                <div className="familia-chips">
                  {TN.limiteExemplos.map((exemplo) => (
                    <Button
                      key={exemplo}
                      tamanho="small"
                      redondo
                      variante="secondary"
                      onClick={() => {
                        setLimite(exemplo);
                        setLimiteTocado(true);
                      }}
                    >
                      {exemplo}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {carrossel}
          </>
        )}

        {etapa === "conferir" && tipo && (
          <>
            <h1 className="header-large">{TN.conferirTitulo}</h1>
            <div className="familia-cartao">
              <div className="prumo-form-linha">
                <div>
                  <p className="label-medium-medium">{TN.tipoRotulo}</p>
                  <p className="text-large">{T.tipos[tipo]}</p>
                </div>
                <Button variante="transparent" tamanho="medium" semPadding onClick={() => irPara("tipo")}>
                  {TN.editar}
                </Button>
              </div>
              {tipo !== "medico" && (
                <div className="prumo-form-linha">
                  <div>
                    <p className="label-medium-medium">{TN.diasRotulo}</p>
                    <p className="text-large">{DIAS.filter((dia) => dias.includes(dia.id)).map((dia) => dia.rotulo).join(", ")}</p>
                    {tipo === "limite" && <p className="text-large">{limite}</p>}
                  </div>
                  <Button variante="transparent" tamanho="medium" semPadding onClick={() => irPara("dias")}>
                    {TN.editar}
                  </Button>
                </div>
              )}
            </div>
            {avisos.length > 0 && (
              <div className="familia-cartao familia-cartao-alerta">
                {avisos.map((aviso) => (
                  <p key={aviso} className="text-large">
                    <TextoComLinks texto={aviso} aoAbrir={abrirProfissionais} />
                  </p>
                ))}
              </div>
            )}
            {carrossel}
            <p className="text-medium-regular familia-texto-suave">{TN.mudar}</p>
          </>
        )}

        <div className="prumo-form-rodape">
          {etapa === "conferir" ? (
            <Button tamanho="medium" larguraTotal carregando={salvando} disabled={!podeSalvar} onClick={() => void salvar()}>
              {T.salvar}
            </Button>
          ) : (
            <Button
              tamanho="medium"
              larguraTotal
              disabled={etapa === "tipo" ? !tipoValido : !(diasOk && limiteOk)}
              onClick={() => irPara(etapa === "tipo" ? "dias" : "conferir")}
            >
              {TN.continuar}
            </Button>
          )}
        </div>
      </section>
    </>
  );
}
