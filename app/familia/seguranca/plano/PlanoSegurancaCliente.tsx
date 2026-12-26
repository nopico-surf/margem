"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { marcarFeito } from "@/lib/familia/exercicio-cliente";
import { guardarDestinoDepoisDoLogin, temSessao } from "@/lib/familia/fluxo-cliente";
import {
  CHAVE_RASCUNHO_PLANO,
  hrefTelefone,
  ITENS_PRONTOS,
  MAXIMO_CONTATOS,
  NUMEROS_DE_EMERGENCIA,
  OPCOES_CRIANCAS,
  PASSOS_DO_PLANO,
  planoVazio,
  sanitizarPlano,
  SINAIS,
  TEXTOS_PLANO,
  type DadosPlano,
} from "@/lib/familia/plano-seguranca";
import { track } from "@/lib/mixpanel";
import { voltarTela } from "@/lib/voltar";
import { useEtapaNaUrl } from "@/lib/familia/useEtapaNaUrl";

// Plano de segurança (fila N13, T09). Abre sem compra e sem conta, e só guarda com conta. Sem conta, o
// que a pessoa preenche fica em sessionStorage (some ao salvar ou ao fechar a aba). Nada vai para
// localStorage nem para o Mixpanel. O "Sair rápido" está no cabeçalho de todas as telas do programa.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: não está na especificação. Por ora o botão só volta
// a ficar disponível.

type Tela = "carregando" | "abertura" | 1 | 2 | 3 | 4 | 5 | "ver";

function lerRascunho(): DadosPlano | null {
  try {
    const guardado = window.sessionStorage.getItem(CHAVE_RASCUNHO_PLANO);
    return guardado ? sanitizarPlano(JSON.parse(guardado)) : null;
  } catch {
    return null;
  }
}

function guardarRascunho(dados: DadosPlano) {
  try {
    window.sessionStorage.setItem(CHAVE_RASCUNHO_PLANO, JSON.stringify(dados));
  } catch {}
}

function apagarRascunho() {
  try {
    window.sessionStorage.removeItem(CHAVE_RASCUNHO_PLANO);
  } catch {}
}

export function PlanoSegurancaCliente() {
  const router = useRouter();
  const { etapa: tela, irPara, trocar, concluir, voltar: voltarEtapa, podeVoltar } = useEtapaNaUrl<Tela>("carregando", () => null);
  const [dados, setDados] = useState<DadosPlano>(planoVazio());
  const [logado, setLogado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [recemSalvo, setRecemSalvo] = useState(false);

  useEffect(() => {
    (async () => {
      const comConta = await temSessao();
      setLogado(comConta);
      const rascunho = lerRascunho();
      if (comConta) {
        const resposta = await chamarApi("/api/familia/plano-seguranca");
        const lido = resposta?.ok ? ((await resposta.json()) as { plano: DadosPlano | null }).plano : null;
        // Voltou do login com o plano em andamento: segue do último passo, pronto para guardar.
        if (rascunho) {
          setDados(rascunho);
          return trocar(5);
        }
        if (lido) {
          setDados(lido);
          setGuardado(true);
          return trocar("ver");
        }
        return trocar("abertura");
      }
      if (rascunho) setDados(rascunho);
      trocar(rascunho ? 5 : "abertura");
    })();
  }, [trocar]);

  function mudar(proximo: Partial<DadosPlano>) {
    const novo = { ...dados, ...proximo };
    setDados(novo);
    if (!logado) guardarRascunho(novo);
  }

  function alternar(lista: string[], id: string) {
    return lista.includes(id) ? lista.filter((item) => item !== id) : [...lista, id];
  }

  function voltar() {
    if (podeVoltar) return voltarEtapa();
    if (typeof tela !== "number") return voltarTela(router, "/familia/seguranca");
    if (tela === 1) return trocar("abertura");
    trocar((tela - 1) as Tela);
  }

  async function salvar() {
    setSalvando(true);
    const resposta = await chamarApi("/api/familia/plano-seguranca", { method: "PUT", body: JSON.stringify({ dados }) });
    setSalvando(false);
    if (!resposta?.ok) return;
    apagarRascunho();
    // Só o evento, sem nenhum dado do plano.
    track("plano_seguranca_salvo");
    // O item do módulo 1 conclui quando o plano é salvo, e não no toque.
    void marcarFeito(1, "conversa");
    setGuardado(true);
    setRecemSalvo(true);
    concluir("ver");
  }

  function entrarParaGuardar() {
    guardarRascunho(dados);
    guardarDestinoDepoisDoLogin("/familia/seguranca/plano");
    router.push("/familia/entrar");
  }

  if (tela === "carregando") return <EsqueletoFamilia />;

  const topo = (
    <div className="familia-pergunta-topo">
      <button className="familia-voltar" type="button" aria-label="Voltar" onClick={voltar}>
        <GlifoArrowBack size={24} />
      </button>
    </div>
  );

  const progresso = (n: number) => (
    <div className="familia-titulo">
      <ProgressBar atual={n} total={PASSOS_DO_PLANO} rotulo={TEXTOS_PLANO.passo(n)} />
      <p className="label-small-medium familia-texto-suave">{TEXTOS_PLANO.passo(n)}</p>
    </div>
  );

  // ===== Abertura =====
  if (tela === "abertura") {
    return (
      <section className="familia-pergunta">
        {topo}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PLANO.tituloAbertura}</h1>
          <p className="text-large">{TEXTOS_PLANO.abertura}</p>
        </header>
        <div className="familia-cartao">
          <p className="text-large">{TEXTOS_PLANO.avisoPrivacidade}</p>
        </div>
        <Button tamanho="medium" larguraTotal onClick={() => irPara(1)}>
          {TEXTOS_PLANO.comecar}
        </Button>
      </section>
    );
  }

  // ===== Passo 1: sinais =====
  if (tela === 1) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(1)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PLANO.p1Titulo}</h1>
          <p className="text-large">{TEXTOS_PLANO.p1Pergunta}</p>
        </header>
        <div className="familia-chips escala-chips" role="group" aria-label={TEXTOS_PLANO.p1Pergunta}>
          {SINAIS.map((sinal) => (
            <Button
              key={sinal.id}
              tamanho="small"
              redondo
              variante={dados.sinais.includes(sinal.id) ? "primary" : "secondary"}
              aria-pressed={dados.sinais.includes(sinal.id)}
              onClick={() => mudar({ sinais: alternar(dados.sinais, sinal.id) })}
            >
              {sinal.rotulo}
            </Button>
          ))}
        </div>
        {dados.sinais.includes("outro") && (
          <InputText id="plano-sinal-outro" rotulo={TEXTOS_PLANO.p1OutroRotulo} value={dados.sinal_outro} maxLength={80} autoComplete="off" onChange={(valor) => mudar({ sinal_outro: valor })} />
        )}
        <p className="text-medium-regular familia-texto-suave">{TEXTOS_PLANO.p1Apoio}</p>
        <Button tamanho="medium" larguraTotal onClick={() => irPara(2)}>
          {TEXTOS_PLANO.continuar}
        </Button>
      </section>
    );
  }

  // ===== Passo 2: para onde ir =====
  if (tela === 2) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(2)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PLANO.p2Titulo}</h1>
        </header>
        <InputText id="plano-fora" rotulo={TEXTOS_PLANO.p2ForaRotulo} placeholder={TEXTOS_PLANO.p2ForaExemplo} value={dados.lugar_fora} maxLength={200} autoComplete="off" onChange={(valor) => mudar({ lugar_fora: valor })} />
        <InputText id="plano-dentro" rotulo={TEXTOS_PLANO.p2DentroRotulo} descricao={TEXTOS_PLANO.p2DentroApoio} value={dados.lugar_dentro} maxLength={200} autoComplete="off" onChange={(valor) => mudar({ lugar_dentro: valor })} />
        <Button tamanho="medium" larguraTotal onClick={() => irPara(3)}>
          {TEXTOS_PLANO.continuar}
        </Button>
      </section>
    );
  }

  // ===== Passo 3: quem chamar =====
  if (tela === 3) {
    const contatos = dados.contatos.length ? dados.contatos : [{ nome: "", telefone: "" }];
    const trocarContato = (indice: number, campo: "nome" | "telefone", valor: string) =>
      mudar({ contatos: contatos.map((contato, i) => (i === indice ? { ...contato, [campo]: valor } : contato)) });
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(3)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PLANO.p3Titulo}</h1>
          <p className="text-large">{TEXTOS_PLANO.p3Texto}</p>
        </header>
        {contatos.map((contato, indice) => (
          <div key={indice} className="escala-meta-grupo">
            <InputText id={`plano-nome-${indice}`} rotulo={TEXTOS_PLANO.p3Nome} value={contato.nome} maxLength={60} autoComplete="off" onChange={(valor) => trocarContato(indice, "nome", valor)} />
            <InputText id={`plano-tel-${indice}`} rotulo={TEXTOS_PLANO.p3Telefone} value={contato.telefone} maxLength={20} inputMode="tel" autoComplete="off" onChange={(valor) => trocarContato(indice, "telefone", valor)} />
          </div>
        ))}
        {contatos.length < MAXIMO_CONTATOS && (
          <Button variante="transparent" tamanho="small" onClick={() => mudar({ contatos: [...contatos, { nome: "", telefone: "" }] })}>
            {TEXTOS_PLANO.p3Mais}
          </Button>
        )}
        <InputText id="plano-palavra" rotulo={TEXTOS_PLANO.p3PalavraRotulo} descricao={TEXTOS_PLANO.p3PalavraApoio} value={dados.palavra} maxLength={100} autoComplete="off" onChange={(valor) => mudar({ palavra: valor })} />
        <Button tamanho="medium" larguraTotal onClick={() => irPara(4)}>
          {TEXTOS_PLANO.continuar}
        </Button>
      </section>
    );
  }

  // ===== Passo 4: o que deixar pronto =====
  if (tela === 4) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(4)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PLANO.p4Titulo}</h1>
          <p className="text-large">{TEXTOS_PLANO.p4Texto}</p>
        </header>
        <div className="familia-chips escala-chips" role="group" aria-label={TEXTOS_PLANO.p4Titulo}>
          {ITENS_PRONTOS.map((item) => (
            <Button
              key={item.id}
              tamanho="small"
              redondo
              variante={dados.prontos.includes(item.id) ? "primary" : "secondary"}
              aria-pressed={dados.prontos.includes(item.id)}
              onClick={() => mudar({ prontos: alternar(dados.prontos, item.id) })}
            >
              {item.rotulo}
            </Button>
          ))}
        </div>
        <Button tamanho="medium" larguraTotal onClick={() => irPara(5)}>
          {TEXTOS_PLANO.continuar}
        </Button>
      </section>
    );
  }

  // ===== Passo 5: crianças e números =====
  if (tela === 5) {
    return (
      <section className="familia-pergunta">
        {topo}
        {progresso(5)}
        <header className="familia-titulo">
          <h1 className="header-large">{TEXTOS_PLANO.p5Titulo}</h1>
        </header>
        <div className="familia-cartao">
          <h2 className="header-small">{TEXTOS_PLANO.p5CriancasTitulo}</h2>
          <p className="text-large">{TEXTOS_PLANO.p5CriancasTexto}</p>
          <div className="familia-chips escala-chips" role="radiogroup" aria-label={TEXTOS_PLANO.p5CriancasTitulo}>
            {OPCOES_CRIANCAS.map((opcao) => (
              <Button key={opcao.id} tamanho="small" redondo variante={dados.criancas === opcao.id ? "primary" : "secondary"} onClick={() => mudar({ criancas: dados.criancas === opcao.id ? null : opcao.id })}>
                {opcao.rotulo}
              </Button>
            ))}
          </div>
        </div>
        <h2 className="header-small">{TEXTOS_PLANO.p5NumerosTitulo}</h2>
        {NUMEROS_DE_EMERGENCIA.map((item) => (
          <div key={item.numero} className="familia-cartao">
            <h3 className="header-small">
              {item.numero}, {item.nome}
            </h3>
            <p className="text-large">{item.texto}</p>
            <Button variante="secondary" tamanho="small" href={`tel:${item.numero}`}>
              {TEXTOS_PLANO.ligar} {item.numero}
            </Button>
          </div>
        ))}
        {logado ? (
          <Button tamanho="medium" larguraTotal carregando={salvando} onClick={salvar}>
            {TEXTOS_PLANO.salvar}
          </Button>
        ) : (
          <>
            <p className="text-large">{TEXTOS_PLANO.semContaTexto}</p>
            <Button tamanho="medium" larguraTotal onClick={entrarParaGuardar}>
              {TEXTOS_PLANO.semContaBotao}
            </Button>
            <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => irPara("ver")}>
              {TEXTOS_PLANO.semContaVer}
            </Button>
          </>
        )}
      </section>
    );
  }

  // ===== Plano salvo (ou visto sem guardar) =====
  const sinais = SINAIS.filter((sinal) => dados.sinais.includes(sinal.id)).map((sinal) => (sinal.id === "outro" && dados.sinal_outro ? dados.sinal_outro : sinal.rotulo));
  const prontos = ITENS_PRONTOS.filter((item) => dados.prontos.includes(item.id));
  const faltam = ITENS_PRONTOS.filter((item) => !dados.prontos.includes(item.id));
  const contatos = dados.contatos.filter((contato) => contato.nome || contato.telefone);

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar à página de segurança" onClick={() => voltarTela(router, "/familia/seguranca")}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <div className="familia-cartao familia-cartao-alerta">
        <p className="header-small">{TEXTOS_PLANO.perigoAgora}</p>
        <Button tamanho="medium" larguraTotal href="tel:190">
          {TEXTOS_PLANO.ligar} 190
        </Button>
      </div>
      {recemSalvo && (
        <p className="text-large" role="status">
          {TEXTOS_PLANO.salvoConfirmacao}
        </p>
      )}
      {!guardado && <p className="text-large">{TEXTOS_PLANO.semContaAviso}</p>}
      <header className="familia-titulo">
        <h1 className="header-large">{TEXTOS_PLANO.salvoTitulo}</h1>
      </header>

      {sinais.length > 0 && (
        <div className="familia-cartao">
          <h2 className="header-small">{TEXTOS_PLANO.secSinais}</h2>
          <ul className="familia-lista text-large">
            {sinais.map((sinal) => (
              <li key={sinal}>{sinal}</li>
            ))}
          </ul>
        </div>
      )}

      {(dados.lugar_fora || dados.lugar_dentro) && (
        <div className="familia-cartao">
          <h2 className="header-small">{TEXTOS_PLANO.secParaOndeIr}</h2>
          {dados.lugar_fora && (
            <p className="text-large">
              <strong>{TEXTOS_PLANO.secForaDeCasa}:</strong> {dados.lugar_fora}
            </p>
          )}
          {dados.lugar_dentro && (
            <p className="text-large">
              <strong>{TEXTOS_PLANO.secDentroDeCasa}:</strong> {dados.lugar_dentro}
            </p>
          )}
        </div>
      )}

      {contatos.length > 0 && (
        <div className="familia-cartao">
          <h2 className="header-small">{TEXTOS_PLANO.secQuemChamar}</h2>
          {contatos.map((contato, indice) => (
            <div key={indice} className="escala-meta-grupo">
              <p className="text-large">{contato.nome}</p>
              {contato.telefone && (
                <Button tamanho="medium" larguraTotal href={hrefTelefone(contato.telefone)}>
                  {TEXTOS_PLANO.ligarPara(contato.nome || contato.telefone)}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {dados.palavra && (
        <div className="familia-cartao">
          <h2 className="header-small">{TEXTOS_PLANO.secPalavra}</h2>
          <p className="text-large">{dados.palavra}</p>
        </div>
      )}

      <div className="familia-cartao">
        {prontos.length > 0 && (
          <>
            <h2 className="header-small">{TEXTOS_PLANO.secPronto}</h2>
            <ul className="familia-lista text-large">
              {prontos.map((item) => (
                <li key={item.id}>{item.rotulo}</li>
              ))}
            </ul>
          </>
        )}
        {faltam.length > 0 && (
          <>
            <h2 className="header-small">{TEXTOS_PLANO.secFalta}</h2>
            <ul className="familia-lista text-large">
              {faltam.map((item) => (
                <li key={item.id}>{item.rotulo}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="familia-cartao">
        <h2 className="header-small">{TEXTOS_PLANO.secNumeros}</h2>
        {NUMEROS_DE_EMERGENCIA.map((item) => (
          <div key={item.numero} className="escala-meta-grupo">
            <p className="text-large">
              {item.numero}, {item.nome}
            </p>
            <Button tamanho="medium" larguraTotal href={`tel:${item.numero}`}>
              {TEXTOS_PLANO.ligar} {item.numero}
            </Button>
          </div>
        ))}
      </div>

      <div className="familia-acoes">
        <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => irPara(1)}>
          {TEXTOS_PLANO.editar}
        </Button>
        <Button variante="transparent" tamanho="medium" larguraTotal href="/familia/seguranca">
          {TEXTOS_PLANO.verContatos}
        </Button>
      </div>
    </section>
  );
}
