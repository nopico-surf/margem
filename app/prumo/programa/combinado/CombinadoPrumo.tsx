"use client";

import { contagemDaPosicao } from "@/lib/prumo/contagem";
import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { textoDeAbstinencia } from "@/lib/prumo/resultado";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import type { Especialidade } from "@/components/conversa/FiltroEspecialidade";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoInfo } from "@/components/icons/glifos";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { InputText } from "@/components/ui/InputText";
import { dataLocal, DIAS, IDS_DIAS, segundaDaSemana, type Dia } from "@/lib/familia/escala";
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
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Combinado de dias (fila docs/prumo/P2-P4-fila.md, P3-T09, módulo 4), em três etapas sempre visíveis: Escolher,
// Detalhar, Conferir. Os tipos e o aviso de abstinência saem de opcoesDoCombinado (lib/prumo/combinado.ts), pela rota.
// Aberta pelo módulo 4 e pelo "Rever meu combinado" do painel: vem preenchida com o combinado da semana ou, sem ele,
// com o anterior. Com o combinado da semana salvo, os dias se marcam aqui (tela inicial saiu, 23/12/2026), com o mesmo
// DiasDaMeta e o mesmo PATCH de antes. Nenhum evento: a lista fechada da P3-T01 não tem um para o combinado.
// Com o aviso de abstinência, uma pergunta por vez: os tipos só entram depois da resposta, e só os que ela libera.
// O "Ainda não, vou falar antes" deixou de gravar na hora: grava junto com o resto, no "Salvar", depois da conferência.
// Erro ao salvar ou ao marcar um dia: usa o texto falhaAoSalvar do painel (lib/prumo/painel.ts).

const ROTA = "/api/prumo/programa/combinado";

// TEXTOS NOVOS (do protótipo prototipo-perguntas.html, famílias (b)), a aprovar.
const TN = {
  etapas: ["Escolher", "Detalhar", "Conferir"],
  avisoCurto: "Com álcool, calmantes ou remédios para dor, parar de uma vez pode ser perigoso.",
  perguntaAviso: "Você já falou com um médico sobre parar ou diminuir?",
  entender: "Entender o perigo",
  continuar: "Continuar",
  detalharTitulo: {
    sem_usar: "Em quais dias você não vai usar?",
    limite: "Escolha o seu máximo",
    medico: "Com quem falar para diminuir",
  } as Record<TipoCombinado, string>,
  diasRotulo: { sem_usar: "Dias sem usar", limite: "Em quais dias ele vale?" },
  limiteExemplos: ["até 2 latas", "só até meia-noite", "até R$ 50"],
  erroDias: "Escolha pelo menos um dia.",
  erroLimite: "Escreva o seu máximo. Por exemplo: até 2 latas.",
  conferirTitulo: "Confira o seu combinado",
  editar: "Editar",
  mudar: "Dá para mudar quando precisar.",
  conferirTipo: "O que vou tentar",
  conferirDias: "Em quais dias",
  conferirLimite: "Meu máximo",
  ondeAchar: "Ele fica em Ferramentas, em Meu combinado. Dá para mudar quando precisar.",
  voltarInicio: "Voltar ao início",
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

type Salvo = { semana_inicio: string; tipo: TipoCombinado; dias: Dia[]; limite: string | null; medico: MedicoCombinado | null; dias_feitos: string[] };
type Lido = { opcoes: OpcoesDoCombinado; familias: Familia[]; atual: Salvo | null; anterior: Salvo | null; ajuda?: { rotulo: string; texto: string }[] };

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
  const [falhou, setFalhou] = useState(false);
  // Quantas marcações de dia falharam: remonta os dias, para o "Concluído em" do toque que não gravou sumir.
  const [marcacoesPerdidas, setMarcacoesPerdidas] = useState(0);
  const [falhouAoMarcar, setFalhouAoMarcar] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);
  const aba = useAbaConcluida();
  // A aba de concluído abre ao salvar o combinado e, de novo, a cada dia marcado como feito.
  const [marcouDia, setMarcouDia] = useState(false);
  const volta = useVoltaExercicio(salvo || marcouDia);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, "/prumo/programa/combinado", `${ROTA}?hoje=${dataLocal()}`);
      if (!resposta) return;
      const dados = (await resposta.json()) as Lido;
      const guardado = await rascunho.ler();
      if (!ativo) return;
      // Combinado já salvo não é rascunho: reabrindo, a tela começa preenchida, como da primeira vez (01/01/2027).
      if (guardado && !guardado.dados.salvo) {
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
      setSalvo(false);
      setMarcouDia(false);
      setLido(null);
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
    setFalhou(false);
    const hoje = dataLocal();
    const combinado = {
      tipo,
      dias: tipo === "medico" ? [] : dias,
      limite: tipo === "limite" ? limite : undefined,
      medico: tipo === "medico" ? (medico ?? "vou_falar") : medico,
    };
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ combinado, hoje }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setFalhou(true);
    // O servidor grava por cima do combinado da semana e mantém os dias já marcados.
    setLido((anterior) =>
      anterior
        ? {
            ...anterior,
            atual: { semana_inicio: segundaDaSemana(hoje), tipo, dias: combinado.dias, limite: combinado.limite ?? null, medico: combinado.medico, dias_feitos: anterior.atual?.dias_feitos ?? [] },
          }
        : anterior,
    );
    setSalvo(true);
    setMarcouDia(false);
    aba.abrir();
    window.scrollTo({ top: 0 });
  }

  async function marcarDia(data: string) {
    setFalhouAoMarcar(false);
    const resposta = await chamarApi(ROTA, { method: "PATCH", body: JSON.stringify({ data, hoje: dataLocal() }) }).catch(() => null);
    const novo = resposta?.ok ? ((await resposta.json().catch(() => null)) as { combinado: { dias_feitos: string[] } } | null) : null;
    if (!novo) {
      setMarcacoesPerdidas((total) => total + 1);
      return setFalhouAoMarcar(true);
    }
    setLido((anterior) => (anterior?.atual ? { ...anterior, atual: { ...anterior.atual, dias_feitos: novo.combinado.dias_feitos } } : anterior));
    if (novo.combinado.dias_feitos.includes(data)) {
      setMarcouDia(true);
      aba.abrir();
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
    <>
    <ol className="prumo-form-passos" aria-label={T.titulo}>
      {TN.etapas.map((nome, posicao) => (
        <li key={nome} className="prumo-form-passo" data-estado={salvo || posicao < indice ? "feito" : posicao === indice ? "atual" : "adiante"} aria-current={!salvo && posicao === indice ? "step" : undefined}>
          {salvo || posicao < indice ? "✓ " : `${posicao + 1}. `}
          {nome}
        </li>
      ))}
    </ol>
      {!salvo && indice > 0 && <p className="label-small-medium familia-texto-suave">{contagemDaPosicao("passo", indice + 1, TN.etapas.length)}</p>}
    </>
  );

  // O que ela escreveu em "Arrumar o ambiente" para ajudar a cumprir.
  const ajuda = lido.ajuda?.length ? (
    <div className="familia-cartao">
      <h2 className="header-small">O que ajuda a cumprir</h2>
      {lido.ajuda.map((item) => (
        <p key={item.rotulo} className="text-large">
          <strong>{item.rotulo}:</strong> {item.texto}
        </p>
      ))}
    </div>
  ) : null;

  // Os dias do combinado já salvo desta semana, para marcar. O `medico` não tem dias.
  const atual = lido.atual;
  const marcacao =
    atual && atual.tipo !== "medico" ? (
      <div className="familia-cartao">
        <h2 className="header-small">{TEXTOS_PAINEL_PRUMO.combinadoTitulo}</h2>
        {atual.tipo === "limite" && atual.limite && <p className="text-large">{atual.limite}</p>}
        <DiasDaMeta contarFaltantes
          key={marcacoesPerdidas}
          dias={atual.dias}
          diasFeitos={atual.dias_feitos}
          semanaInicio={atual.semana_inicio}
          hoje={dataLocal()}
          onAlternar={(data) => void marcarDia(data)}
        />
        {falhouAoMarcar && (
          <p className="familia-erro" role="alert">
            {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
          </p>
        )}
      </div>
    ) : null;

  if (salvo) {
    return (
      <section className="familia-secao">
        {passos}
        <div role="status">
          <h1 className="header-large">{tipo === "medico" ? T.salvoMedico : T.salvo}</h1>
        </div>
        {marcacao}
        {ajuda}
        <p className="text-large">{TN.ondeAchar}</p>
        {volta?.() ?? (
          <Button tamanho="medium" larguraTotal href={HREF_PAINEL_PRUMO}>
            {TN.voltarInicio}
          </Button>
        )}
        <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...(marcouDia ? TEXTOS_CONCLUIDO_PRUMO.diaFeito : tipo === "medico" ? TEXTOS_CONCLUIDO_PRUMO.combinadoMedico : TEXTOS_CONCLUIDO_PRUMO.combinado)} rotuloIr={TN.voltarInicio} hrefIr={HREF_PAINEL_PRUMO} onFechar={aba.fechar} />
      </section>
    );
  }

  return (
    <>
      {etapa === "tipo" && <VoltarPrumo href="/prumo/programa/ferramentas" rotulo="Voltar às ferramentas" />}
      <section className="familia-secao">
        {etapa === "tipo" && marcacao}
        {etapa === "tipo" && ajuda}
        {etapa === "tipo" && <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...(marcouDia ? TEXTOS_CONCLUIDO_PRUMO.diaFeito : tipo === "medico" ? TEXTOS_CONCLUIDO_PRUMO.combinadoMedico : TEXTOS_CONCLUIDO_PRUMO.combinado)} rotuloIr={TN.voltarInicio} hrefIr={HREF_PAINEL_PRUMO} onFechar={aba.fechar} />}
        {passos}
        {etapa === "tipo" && (
          <>
            <h1 className="header-large">{T.titulo}</h1>
            <p className="text-large">{avisoAntes && !liberados.length ? T.descricaoAntesDoAviso : T.descricao}</p>

            {avisoAntes && (
              <div className="familia-cartao familia-cartao-alerta">
                <p className="text-large">{textoDeAbstinencia(TN.avisoCurto, lido.familias)}</p>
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
                    <TextoComLinks texto={textoDeAbstinencia(avisoAbstinencia, lido.familias)} aoAbrir={abrirProfissionais} />
                  </p>
                </Accordion>
              </div>
            )}

            {liberados.length > 0 && (
              <div className="familia-acoes" role="group" aria-label={T.titulo}>
                {liberados.map((opcao) => (
                  <div key={opcao} className="prumo-form-campo">
                    <Button tamanho="medium" larguraTotal variante={tipo === opcao ? "primary" : "secondary"} aria-pressed={tipo === opcao} onClick={() => setTipo(opcao)}>
                      {T.tipos[opcao]}
                    </Button>
                    <p className="text-medium-regular familia-texto-suave">{T.tiposApoio[opcao]}</p>
                  </div>
                ))}
              </div>
            )}
            {carrossel}
          </>
        )}

        {etapa === "dias" && tipo && (
          <>
            <h1 className="header-large">{TN.detalharTitulo[tipo]}</h1>
            <p className="text-large">
              <TextoComLinks texto={T.apoios[tipo]} aoAbrir={abrirProfissionais} />
            </p>

            {tipo === "medico" ? (
              <div className="familia-cartao">
                <div className="familia-acoes">
                  <Button variante="secondary" tamanho="medium" larguraTotal redondo onClick={() => abrirProfissionais("psiquiatra")}>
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
                <p className="label-medium-medium">{TN.diasRotulo[tipo]}</p>
                <div className="familia-chips escala-chips" role="group" aria-label={TN.diasRotulo[tipo]}>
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
                <p className="text-medium-regular familia-texto-suave">Toque num exemplo ou escreva o seu.</p>
                <ExemplosTocaveis
                  exemplos={TN.limiteExemplos}
                  valor={limite}
                  idCampo="combinado-limite"
                  rotulo={T.limiteRotulo}
                  onEscolher={(exemplo) => {
                    setLimite(exemplo);
                    setLimiteTocado(true);
                  }}
                />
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
                  <p className="label-medium-medium">{TN.conferirTipo}</p>
                  <p className="text-large">{T.tipos[tipo]}</p>
                </div>
                <Button variante="transparent" tamanho="medium" semPadding onClick={() => irPara("tipo")}>
                  {TN.editar}
                </Button>
              </div>
              {tipo !== "medico" && (
                <div className="prumo-form-linha">
                  <div>
                    <p className="label-medium-medium">{TN.conferirDias}</p>
                    <p className="text-large">{DIAS.filter((dia) => dias.includes(dia.id)).map((dia) => dia.rotulo).join(", ")}</p>
                    {tipo === "limite" && (
                      <>
                        <p className="label-medium-medium">{TN.conferirLimite}</p>
                        <p className="text-large">{limite}</p>
                      </>
                    )}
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
          {etapa === "conferir" && falhou && (
            <p className="familia-erro" role="alert">
              {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
            </p>
          )}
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
