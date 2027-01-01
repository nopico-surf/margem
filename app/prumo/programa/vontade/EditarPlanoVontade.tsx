"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ItemPrumo } from "@/components/prumo/ItemPrumo";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { PERGUNTAS } from "@/lib/prumo/diagnostico";
import { InputText } from "@/components/ui/InputText";
import { mascararTelefone } from "@/lib/mascaras";
import { telefoneValido } from "@/lib/familia/whatsapp";
import { TopoComProgresso } from "@/components/prumo/TopoComProgresso";
import { TEXTOS_PLANO } from "@/lib/familia/plano-seguranca";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import {
  MAXIMO_CONTATOS,
  MAXIMO_NA_HORA,
  MAXIMO_TEXTO_PLANO,
  PASSOS_POR_VEZ,
  passosDaHora,
  PASSO_DE_ESPERA,
  PASSOS_COM_OPCOES,
  blocoDoPasso,
  ehSugestao,
  juntarEscolhas,
  separarEscolhas,
  tituloDoPasso,
  type Rascunho,
  sanitizarPlano,
  semNumero,
  TEXTOS_VONTADE_PRUMO as T,
  textosLivres,
  type GuardadoNoAparelho,
  type PlanoVontade,
} from "@/lib/prumo/plano-vontade";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { CamposDoPasso } from "./CamposDoPasso";
import { chamar, guardarNoAparelho, lerDoAparelho, ROTA_VONTADE } from "./armazenamento";
import { voltarTela } from "@/lib/voltar";

// Edição do plano para a vontade (redesenho do painel, etapa 3): uma lista, e cada passo abre uma tela só dele
// (um campo, salvar, cancelar, tirar do plano). Cada salvamento grava o plano inteiro, como antes, e mostra o
// aviso "Passo salvo". "Sugestão da Margem" é o passo que está nas opções do resultado; o resto é "Escrito por
// você". Sugestão nunca é obrigação: nada some por causa do que a pessoa escolhe.

type Campo = "quando" | "motivo" | "frase" | "contatos";
type Tela = { tipo: "lista" } | { tipo: "adicionar" } | { tipo: "passo"; indice: number | null } | { tipo: "campo"; campo: Campo; indice?: number };

type CampoDoPlano = Exclude<Campo, "quando">;

const CONTATO_VAZIO = { nome: "", telefone: "" };
const ROTULO_DO_CAMPO: Record<Campo, string> = {
  quando: T.quandoRotulo,
  motivo: T.motivoRotulo,
  frase: T.fraseRotulo,
  contatos: T.contatosRotulo,
};

const SITUACOES_DA_VONTADE = (PERGUNTAS.find((pergunta) => pergunta.chave === "gatilhos")?.opcoes ?? [])
  .filter((opcao) => opcao.valor !== "nao_sei")
  .map((opcao) => opcao.rotulo);

export function EditarPlanoVontade({
  dados,
  aoSalvar,
  aoVerComoFica,
  campoInicial,
  aoVoltarAosPassos,
}: {
  campoInicial?: string | null;
  // Veio de um passo da crise: salvar, cancelar e a setinha devolvem para lá (salvou abre o passo seguinte).
  aoVoltarAosPassos?: (salvou: boolean) => void;
  dados: GuardadoNoAparelho;
  aoSalvar: (novo: GuardadoNoAparelho) => void;
  aoVerComoFica: () => void;
}) {
  const router = useRouter();
  const [tela, setTela] = useState<Tela>({ tipo: "lista" });
  const [texto, setTexto] = useState("");
  const [contatos, setContatos] = useState<PlanoVontade["contatos"]>([CONTATO_VAZIO]);
  const [sugestoesVistas, setSugestoesVistas] = useState(PASSOS_POR_VEZ);
  const [aviso, setAviso] = useState<string | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [risco, setRisco] = useState(false);
  const [salvando, setSalvando] = useState(false);
  // Depois de tentar salvar, o telefone incompleto mostra o erro.
  const [conferir, setConferir] = useState(false);
  const [rascunho, setRascunho] = useState<Rascunho>({ marcadas: [], outra: "" });
  const volta = useVoltaExercicio(aviso !== null);
  const concluido = useAbaConcluida();

  const plano = dados.plano;

  // ?campo=motivo (ou contatos, frase, quando): vem de um botão "Escrever motivo" de um passo do plano.
  useEffect(() => {
    if (campoInicial === "motivo" || campoInicial === "frase" || campoInicial === "quando" || campoInicial === "contatos") {
      abrirCampo(campoInicial);
    }
    // Só na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // O que está salvo em cada parte, para a lista mostrar o valor e não só o nome.
  const valorDoCampo = {
    motivo: plano.motivo,
    frase: plano.frase,
    contatos: plano.contatos.map((contato) => [contato.nome, contato.telefone].filter(Boolean).join(", ")).join(" e "),
  };
  const sugestoes = dados.opcoes.filter((opcao) => !plano.na_hora.includes(opcao));
  const cheio = plano.na_hora.length >= MAXIMO_NA_HORA;

  // As frases que ela salvou vêm antes das prontas.
  const opcoesDoPasso = (bloco: string) => [...new Set([...(bloco === "NA_HORA_PESSOAS" ? (dados.frases ?? []) : []), ...(PASSOS_COM_OPCOES[bloco]?.opcoes ?? [])])];

  // Grava o plano inteiro. Devolve se gravou; sem rede ou com erro a tela fica onde está, com o aviso de falha.
  async function gravar(novo: PlanoVontade, mensagem: string | null) {
    const limpo = sanitizarPlano(novo);
    setSalvando(true);
    setFalhou(false);
    const resposta = await chamar(ROTA_VONTADE, { method: "POST", body: JSON.stringify({ acao: "salvar", plano: limpo }) });
    setSalvando(false);
    // null é quem está sem conta: não há o que gravar, então a mudança fica na tela, sem erro e sem "salvo".
    if (resposta === "sem_rede" || (resposta && !resposta.ok)) {
      setFalhou(true);
      return false;
    }
    const guardado = { ...(lerDoAparelho() ?? dados), plano: limpo };
    guardarNoAparelho(guardado);
    aoSalvar(guardado);
    const temRisco = textosLivres(limpo, dados.opcoes).some(temTermoDeRisco);
    // Com termo de risco fica na lista, que é onde aparecem os telefones.
    if (aoVoltarAosPassos && tela.tipo === "campo" && !temRisco) {
      aoVoltarAosPassos(true);
      return true;
    }
    setRisco(temRisco);
    setAviso(resposta ? mensagem : null);
    setTela({ tipo: "lista" });
    // "Salvar plano" (sem mensagem) é o fim: abre o concluído, mesmo sem nada ter mudado.
    if (mensagem === null && !temRisco) concluido.abrir();
    return true;
  }

  function abrirPasso(indice: number | null) {
    setTexto(indice === null ? "" : plano.na_hora[indice]);
    const bloco = indice === null ? "" : blocoDoPasso(plano.na_hora[indice], dados.opcoes);
    setRascunho(separarEscolhas(plano.escolhas[bloco], opcoesDoPasso(bloco)));
    setFalhou(false);
    setTela({ tipo: "passo", indice });
  }

  // `indice`: o passo do plano de onde o campo foi aberto. É o que permite tirar o passo dali.
  function abrirCampo(campo: Campo, indice?: number) {
    setConferir(false);
    if (campo === "contatos") setContatos(plano.contatos.length ? plano.contatos : [CONTATO_VAZIO]);
    else setTexto(plano[campo]);
    setFalhou(false);
    setTela({ tipo: "campo", campo, indice });
  }

  const voltar = (aoClicar: () => void, rotulo: string, progresso?: { atual: number; total: number }) => (
    <TopoComProgresso onVoltar={aoClicar} rotuloVoltar={rotulo} {...progresso} />
  );

  const botaoTirar = (indice: number) =>
    plano.na_hora.length > 1 && (
      <Button
        variante="transparent"
        tamanho="medium"
        larguraTotal
        onClick={() => void gravar({ ...plano, na_hora: plano.na_hora.filter((_, i) => i !== indice) }, T.passoTirado)}
      >
        {T.tirarDoPlano}
      </Button>
    );

  // ===== Um passo, sozinho na tela =====
  if (tela.tipo === "passo") {
    const { indice } = tela;
    const total = indice === null ? plano.na_hora.length + 1 : plano.na_hora.length;
    const numero = indice === null ? total : indice + 1;
    const salvarPasso = () => {
      const limpo = texto.trim();
      if (!limpo) return;
      const lista = indice === null ? [...plano.na_hora, limpo] : plano.na_hora.map((item, i) => (i === indice ? limpo : item));
      void gravar({ ...plano, na_hora: lista }, indice === null ? T.passoAdicionado : T.passoSalvo);
    };
    const tirar = indice !== null && botaoTirar(indice);
    // Passo da Margem: o título é fixo, e a pessoa muda só o que vai dentro dele (ou tira o passo).
    const bloco = indice === null ? "" : blocoDoPasso(plano.na_hora[indice], dados.opcoes);
    const comOpcoes = PASSOS_COM_OPCOES[bloco];
    if (comOpcoes || bloco === "NA_HORA_ESPERAR") {
      const escolhidas = juntarEscolhas(rascunho);
      return (
        <section className="familia-pergunta prumo-fluxo">
          {voltar(() => setTela({ tipo: "lista" }), T.voltarAoPlano, { atual: numero, total })}
          <header className="familia-titulo">
            <h1 className="header-large">{comOpcoes?.titulo ?? PASSO_DE_ESPERA.titulo}</h1>
            <p className="text-medium-regular familia-texto-suave">{comOpcoes?.pergunta ?? PASSO_DE_ESPERA.apoio}</p>
          </header>
          {comOpcoes && <CamposDoPasso passo={comOpcoes} opcoes={opcoesDoPasso(bloco)} rascunho={rascunho} onChange={setRascunho} />}
          {comOpcoes?.apoio && <p className="text-medium-regular familia-texto-suave">{comOpcoes.apoio}</p>}
          {falhou && (
            <p className="familia-erro" role="alert">
              {T.falhaAoSalvar}
            </p>
          )}
          <div className="familia-acoes">
            {comOpcoes ? (
              <>
                <Button
                  tamanho="medium"
                  larguraTotal
                  carregando={salvando}
                  disabled={!escolhidas.length}
                  onClick={() => void gravar({ ...plano, escolhas: { ...plano.escolhas, [bloco]: escolhidas } }, T.passoSalvo)}
                >
                  {T.salvarPasso}
                </Button>
                <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setTela({ tipo: "lista" })}>
                  {T.cancelar}
                </Button>
              </>
            ) : (
              <Button tamanho="medium" larguraTotal onClick={() => setTela({ tipo: "lista" })}>
                {T.voltarAoPlano}
              </Button>
            )}
            {tirar}
          </div>
        </section>
      );
    }
    return (
      <section className="familia-pergunta prumo-fluxo">
        {voltar(() => setTela({ tipo: "lista" }), T.voltarAoPlano, { atual: numero, total })}
        <header className="familia-titulo">
          <h1 className="header-large">{T.passoPergunta}</h1>
          <p className="text-medium-regular familia-texto-suave">{T.passoDica}</p>
        </header>
        <ExemplosTocaveis exemplos={T.passoExemplos} valor={texto} idCampo="vontade-passo" rotulo={T.passoPergunta} onEscolher={setTexto} />
        <InputText id="vontade-passo" rotulo={T.passoPergunta} value={texto} maxLength={MAXIMO_TEXTO_PLANO} autoComplete="off" onChange={setTexto} />
        {falhou && (
          <p className="familia-erro" role="alert">
            {T.falhaAoSalvar}
          </p>
        )}
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal carregando={salvando} disabled={!texto.trim()} onClick={salvarPasso}>
            {T.salvarPasso}
          </Button>
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setTela({ tipo: "lista" })}>
            {T.cancelar}
          </Button>
          {tirar}
        </div>
      </section>
    );
  }

  // ===== Outra parte do plano (quando, motivo, frase, contatos), também um campo por tela =====
  if (tela.tipo === "campo") {
    const { campo } = tela;
    const salvarCampo = () => {
      if (campo === "contatos" && !contatos.every((contato) => telefoneValido(contato.telefone))) return setConferir(true);
      const entraram = campo === "contatos" ? sanitizarPlano({ contatos }).contatos.length - sanitizarPlano({ contatos: plano.contatos }).contatos.length : 0;
      void gravar(campo === "contatos" ? { ...plano, contatos } : { ...plano, [campo]: texto.trim() }, entraram > 0 ? T.pessoasAdicionadas(entraram) : T.planoSalvoCurto);
    };
    const sairDoCampo = () => (aoVoltarAosPassos ? aoVoltarAosPassos(false) : setTela({ tipo: "lista" }));
    return (
      <section className="familia-pergunta prumo-fluxo">
        {voltar(sairDoCampo, aoVoltarAosPassos ? T.voltar : T.voltarAoPlano)}
        <header className="familia-titulo">
          <h1 className="header-large">{ROTULO_DO_CAMPO[campo]}</h1>
          {campo === "contatos" && <p className="text-medium-regular familia-texto-suave">{T.contatosAjuda}</p>}
          {campo === "quando" && dados.respondeuQuando && <p className="text-medium-regular familia-texto-suave">{T.quandoAjuda}</p>}
          {campo === "motivo" && <p className="text-medium-regular familia-texto-suave">{T.motivoAjuda}</p>}
          {campo === "frase" && <p className="text-medium-regular familia-texto-suave">{T.fraseAjuda}</p>}
        </header>
        {campo === "contatos" ? (
          <>
            {contatos.map((contato, indice) => (
              <div key={indice} className="escala-meta-grupo">
                <InputText
                  id={`vontade-nome-${indice}`}
                  rotulo={TEXTOS_PLANO.p3Nome}
                  value={contato.nome}
                  maxLength={60}
                  autoComplete="off"
                  onChange={(valor) => setContatos(contatos.map((item, i) => (i === indice ? { ...item, nome: valor } : item)))}
                />
                <InputText
                  id={`vontade-tel-${indice}`}
                  rotulo={TEXTOS_PLANO.p3Telefone}
                  value={contato.telefone}
                  erro={conferir && !telefoneValido(contato.telefone) ? T.telefoneInvalido : undefined}
                  maxLength={20}
                  inputMode="tel"
                  autoComplete="off"
                  onChange={(valor) => setContatos(contatos.map((item, i) => (i === indice ? { ...item, telefone: mascararTelefone(valor) } : item)))}
                />
              </div>
            ))}
            {semNumero(sanitizarPlano({ contatos: plano.contatos }).contatos).map((contato) => (
              <p key={contato.nome} className="text-medium-regular familia-texto-suave">
                {T.semNumero(contato.nome)}
              </p>
            ))}
            {contatos.length < MAXIMO_CONTATOS && (
              <div>
                <Button variante="transparent" tamanho="medium" semPadding onClick={() => setContatos([...contatos, CONTATO_VAZIO])}>
                  {T.incluirPessoa}
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
            {/* As mesmas opções da pergunta do questionário, e como lá dá para marcar mais de uma. */}
            {campo === "quando" && (
              <ExemplosTocaveis
                exemplos={SITUACOES_DA_VONTADE}
                valor={texto.split(", ")}
                idCampo="vontade-campo"
                rotulo={ROTULO_DO_CAMPO[campo]}
                onEscolher={(opcao) => {
                  const partes = texto.split(", ").filter(Boolean);
                  setTexto((partes.includes(opcao) ? partes.filter((parte) => parte !== opcao) : [...partes, opcao]).join(", "));
                }}
              />
            )}
            {campo === "motivo" && (
              <ExemplosTocaveis exemplos={T.motivoExemplos} valor={texto} idCampo="vontade-campo" rotulo={ROTULO_DO_CAMPO[campo]} onEscolher={setTexto} />
            )}
            <InputText id="vontade-campo" rotulo={ROTULO_DO_CAMPO[campo]} value={texto} maxLength={MAXIMO_TEXTO_PLANO} autoComplete="off" onChange={setTexto} />
          </>
        )}
        {falhou && (
          <p className="familia-erro" role="alert">
            {T.falhaAoSalvar}
          </p>
        )}
        <div className="familia-acoes">
          <Button tamanho="medium" larguraTotal carregando={salvando} onClick={salvarCampo}>
            {T.salvarCampo[campo]}
          </Button>
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={sairDoCampo}>
            {T.cancelar}
          </Button>
          {tela.indice !== undefined && botaoTirar(tela.indice)}
        </div>
      </section>
    );
  }

  // ===== Sugestões e o passo escrito pela pessoa =====
  if (tela.tipo === "adicionar") {
    return (
      <section className="familia-pergunta prumo-fluxo">
        {voltar(() => setTela({ tipo: "lista" }), T.voltarAoPlano)}
        <header className="familia-titulo">
          <h1 className="header-large">{T.adicionarPasso}</h1>
          <p className="text-medium-regular familia-texto-suave">{T.sugestoesTitulo(plano.na_hora.length)}</p>
        </header>
        {falhou && (
          <p className="familia-erro" role="alert">
            {T.falhaAoSalvar}
          </p>
        )}
        <div className="prumo-itens">
          {sugestoes.slice(0, sugestoesVistas).map((sugestao) => (
            <ItemPrumo
              key={sugestao}
              numero="+"
              titulo={tituloDoPasso(sugestao, dados.opcoes)}
              acao={T.adicionar}
              onClick={() => void gravar({ ...plano, na_hora: [...plano.na_hora, sugestao] }, T.passoAdicionado)}
            />
          ))}
        </div>
        <div className="familia-acoes">
          {sugestoes.length > sugestoesVistas && (
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setSugestoesVistas(sugestoesVistas + PASSOS_POR_VEZ)}>
              {T.verMaisSugestoes}
            </Button>
          )}
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => abrirPasso(null)}>
            {T.escreverOMeu}
          </Button>
        </div>
      </section>
    );
  }

  // ===== A lista: a mesma ordem da hora da vontade =====
  const rotuloDoBotao = (campo: CampoDoPlano) => {
    if (valorDoCampo[campo]) return "Editar";
    return campo === "contatos" ? T.cadastrarContatos : campo === "motivo" ? T.cadastrarMotivo : T.cadastrarFrase;
  };
  const TITULO_DO_FIXO: Record<CampoDoPlano, string> = { motivo: T.seuMotivo, frase: T.suaFrase, contatos: T.quemChamar };

  return (
    <section className="familia-pergunta prumo-fluxo">
      {voltar(() => voltarTela(router, "/prumo/programa/ferramentas"), "Voltar às ferramentas")}
      <header className="familia-titulo">
        <h1 className="header-large">{T.planoTitulo}</h1>
        <p className="text-large">{T.planoApoio}</p>
      </header>

      {aviso && (
        <p className="prumo-aviso-salvo label-medium-medium" role="status">
          {aviso}
        </p>
      )}
      {risco && (
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={T.ligar188} icon="phone" href="tel:188" />
            <ActionButton tamanho="medium" larguraTotal label={T.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
      )}

      <h3 className="label-small-medium familia-texto-suave prumo-grupo-titulo">{T.passosDoPlano}</h3>
      <div className="prumo-itens">
        {passosDaHora(plano, dados.opcoes).map((passo, posicao) => {
          const campo = passo.tipo === "motivo" || passo.tipo === "frase" || passo.tipo === "contatos" ? passo.tipo : null;
          if (passo.indice === null) {
            const fixo = campo as CampoDoPlano;
            return (
              <ItemPrumo
                key={fixo}
                numero={posicao + 1}
                titulo={TITULO_DO_FIXO[fixo]}
                apoio={valorDoCampo[fixo]}
                aviso={valorDoCampo[fixo] ? null : T.ainda_nao_escrito}
                acao={rotuloDoBotao(fixo)}
                onClick={() => abrirCampo(fixo)}
              />
            );
          }
          const indice = passo.indice;
          const item = plano.na_hora[indice];
          const bloco = blocoDoPasso(item, dados.opcoes);
          const comOpcoes = PASSOS_COM_OPCOES[bloco];
          // O que o passo pede: um campo do plano (motivo, quem chamar) ou uma escolha. Vazio, o botão diz o que fazer.
          const valor = campo ? valorDoCampo[campo] : plano.escolhas[bloco]?.join(", ");
          const vazio = Boolean(campo || comOpcoes) && !valor;
          return (
            <ItemPrumo
              key={item}
              numero={posicao + 1}
              titulo={tituloDoPasso(item, dados.opcoes)}
              apoio={vazio ? undefined : valor || (ehSugestao(item, dados.opcoes) ? T.sugestaoDaMargem : T.escritoPorVoce)}
              aviso={vazio ? T.ainda_nao_escrito : null}
              acao={campo ? rotuloDoBotao(campo) : vazio ? comOpcoes.acao : "Editar"}
              onClick={() => (campo ? abrirCampo(campo, indice) : abrirPasso(indice))}
            />
          );
        })}
      </div>

      {cheio && <p className="text-medium-regular familia-texto-suave">{T.planoCheio}</p>}
      {falhou && (
        <p className="familia-erro" role="alert">
          {T.falhaAoSalvar}
        </p>
      )}

      <div className="familia-acoes">
        {!cheio && (
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setTela({ tipo: "adicionar" })}>
            {T.adicionarPasso}
          </Button>
        )}
        <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => void gravar(plano, null)}>
          {T.salvarPlano}
        </Button>
        <Button variante="secondary" tamanho="medium" larguraTotal onClick={aoVerComoFica}>
          {T.verComoFica}
        </Button>
      </div>
      {volta?.(true)}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={concluido.aberta} {...TEXTOS_CONCLUIDO_PRUMO.plano} rotuloIr="Voltar ao início" hrefIr={HREF_PAINEL_PRUMO} onFechar={concluido.fechar} />
    </section>
  );
}
