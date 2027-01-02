"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { Fragment, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoWhatsapp } from "@/components/icons/glifos";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { ExemplosTocaveis } from "@/components/ui/ExemplosTocaveis";
import { InputText } from "@/components/ui/InputText";
import { mascararTelefone } from "@/lib/mascaras";
import { telefoneValido } from "@/lib/familia/whatsapp";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { CAMPO_DE_PESSOA, ehFicha, FICHAS, MAXIMO_LINHAS, MAXIMO_TEXTO_FICHA, sanitizarFicha, textosDaFicha, type CampoDaFicha, type DadosDaFicha, type IdDaFicha } from "@/lib/prumo/fichas";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { MAXIMO_CONTATOS, semNumero, TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { hrefWhatsappContato, TEXTOS_PLANO, type ContatoDoPlano } from "@/lib/familia/plano-seguranca";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { voltarTela } from "@/lib/voltar";
import { temWhatsapp } from "@/lib/telefone";
import { guardarNoAparelho, lerDoAparelho, ROTA_VONTADE } from "../vontade/armazenamento";

// Uma tela para todas as fichas de lib/prumo/fichas.ts (?id=). O texto fica só na conta da pessoa.

const ROTA = "/api/prumo/programa/ficha";
const FERRAMENTAS = "/prumo/programa/ferramentas";

type Linha = Record<string, string>;

export function FichaPrumo() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  useEffect(() => {
    if (!ehFicha(id)) router.replace(FERRAMENTAS);
  }, [id, router]);
  return ehFicha(id) ? <Formulario key={id} id={id} /> : <EsqueletoFamilia />;
}

function Formulario({ id }: { id: IdDaFicha }) {
  const router = useRouter();
  const ficha = FICHAS[id];
  const campos = ficha.campos as CampoDaFicha[];
  const [dados, setDados] = useState<DadosDaFicha | null>(null);
  // Nas fichas que citam uma pessoa: as pessoas do plano para a vontade, sem pedir de novo.
  const [contatos, setContatos] = useState<ContatoDoPlano[] | null>(null);
  // O que a pessoa digitou no telefone; `null` mostra o número que já está na lista.
  const [digitado, setDigitado] = useState<string | null>(null);
  const [conferirTelefone, setConferirTelefone] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const aba = useAbaConcluida();
  const voltaExercicio = useVoltaExercicio(salvo);
  // Aberta pelo "Editar" do "Se eu escorregar": termina com "Continuar", de volta ao passo de onde saiu.
  const daCrise = useSearchParams().get("volta") === "escorregar";
  const volta = daCrise
    ? () => (
        <Button tamanho="medium" larguraTotal onClick={() => voltarTela(router, "/prumo/programa/escorregar?tela=3")}>
          Continuar
        </Button>
      )
    : voltaExercicio;
  const [falhou, setFalhou] = useState(false);
  const [risco, setRisco] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `/prumo/programa/ficha?id=${id}`, `${ROTA}?id=${id}`);
      if (!resposta || !ativo) return;
      const lido = (await resposta.json()) as { dados: DadosDaFicha | null; contatos?: ContatoDoPlano[] };
      if (!ativo) return;
      setContatos(lido.contatos ?? null);
      setDados(lido.dados ?? {});
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, [id]);

  if (!dados) return <EsqueletoFamilia />;

  function mudar(campo: string, valor: DadosDaFicha[string]) {
    setDados((atuais) => ({ ...atuais, [campo]: valor }));
    setSalvo(false);
  }

  const preenchida = sanitizarFicha(id, dados);

  // O nome fica na ficha; o telefone fica na lista única de pessoas do plano.
  const campoDePessoa = CAMPO_DE_PESSOA[id];
  const nomeDaPessoa = campoDePessoa ? ((dados[campoDePessoa] as string | undefined) ?? "").trim() : "";
  const pessoa = campoDePessoa ? contatos?.find((contato) => contato.nome === nomeDaPessoa) : undefined;
  const telefone = digitado ?? pessoa?.telefone ?? "";
  const numeroDaPessoa = temWhatsapp(telefone) && telefoneValido(telefone) ? telefone : "";

  async function guardarPessoa() {
    if (!campoDePessoa || !contatos) return true;
    const numero = digitado?.trim() ? digitado : "";
    if (pessoa) {
      if (!numero || numero === pessoa.telefone) return true;
    } else if ((!nomeDaPessoa && !numero) || contatos.length >= MAXIMO_CONTATOS) {
      // Lista cheia e nome novo: o número só vale para o botão desta tela.
      return true;
    }
    const nova = { nome: nomeDaPessoa, telefone: numero };
    const lista = pessoa ? contatos.map((contato) => (contato === pessoa ? nova : contato)) : [...contatos, nova];
    const resposta = await chamarApi(ROTA_VONTADE, { method: "POST", body: JSON.stringify({ acao: "contatos", contatos: lista }) }).catch(() => null);
    if (!resposta?.ok) return false;
    const { plano } = (await resposta.json()) as { plano: { contatos: ContatoDoPlano[] } };
    setContatos(plano.contatos);
    // A crise abre sem rede com a cópia do aparelho: ela precisa das mesmas pessoas.
    const guardado = lerDoAparelho();
    if (guardado) guardarNoAparelho({ ...guardado, plano: { ...guardado.plano, contatos: plano.contatos } });
    return true;
  }

  async function salvar() {
    if (!preenchida) return;
    if (digitado !== null && !telefoneValido(digitado)) return setConferirTelefone(true);
    setSalvando(true);
    setFalhou(false);
    const comRisco = textosDaFicha(preenchida).some(temTermoDeRisco);
    setRisco(comRisco);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ id, dados: preenchida }) }).catch(() => null);
    // A pessoa vai depois da ficha: sem conta, é a gravação da ficha que leva ao cadastro.
    const gravou = Boolean(resposta?.ok) && (await guardarPessoa());
    setSalvando(false);
    if (!gravou) return setFalhou(true);
    setSalvo(true);
    // Com os telefones de ajuda na tela, não comemora por cima.
    if (!comRisco) aba.abrir();
  }

  // O nome ou apelido, com as pessoas já escolhidas para tocar, e o telefone: os mesmos campos de "Quem me apoia".
  function desenharPessoa(campo: { id: string; rotulo: string }) {
    const nomes = (contatos ?? []).map((contato) => contato.nome).filter(Boolean);
    return (
      <div key={campo.id} className="prumo-form-campo">
        <InputText
          id={`ficha-${campo.id}`}
          rotulo={campo.rotulo}
          value={(dados?.[campo.id] as string | undefined) ?? ""}
          maxLength={60}
          autoComplete="off"
          onChange={(valor) => {
            if (pessoa?.nome) setDigitado(null);
            mudar(campo.id, valor);
          }}
        />
        {nomes.length > 0 && (
          <div className="familia-chips" role="group" aria-label={TEXTOS_VONTADE_PRUMO.quemDoPlano}>
            {nomes.map((nome, indice) => (
              <Button
                key={indice}
                tamanho="small"
                redondo
                variante={nome === nomeDaPessoa ? "primary" : "secondary"}
                onClick={() => {
                  setDigitado(null);
                  mudar(campo.id, nome);
                }}
              >
                {nome}
              </Button>
            ))}
          </div>
        )}
        {contatos && (
          <InputText
            id={`ficha-${campo.id}-telefone`}
            rotulo={TEXTOS_PLANO.p3Telefone}
            value={telefone}
            erro={conferirTelefone && !telefoneValido(telefone) ? TEXTOS_VONTADE_PRUMO.telefoneInvalido : undefined}
            maxLength={20}
            inputMode="tel"
            autoComplete="off"
            onBlur={() => setConferirTelefone(true)}
            onChange={(valor) => {
              setDigitado(mascararTelefone(valor));
              setConferirTelefone(false);
              setSalvo(false);
            }}
          />
        )}
        {/* Em "pedido" o botão vem no fim da ficha, já com a mensagem. */}
        {id !== "pedido" && numeroDaPessoa && (
          <Button variante="secondary" tamanho="medium" larguraTotal redondo href={hrefWhatsappContato(numeroDaPessoa)} alvoExterno>
            <GlifoWhatsapp size={20} />
            {TEXTOS_VONTADE_PRUMO.mandarWhatsapp}
          </Button>
        )}
      </div>
    );
  }

  function desenhar(campo: CampoDaFicha) {
    if (campo.id === campoDePessoa && campo.tipo === "texto") return desenharPessoa(campo);
    if (campo.tipo === "texto") {
      const valor = (dados?.[campo.id] as string | undefined) ?? "";
      const entrada = (
        <InputText
          key={campo.id}
          id={`ficha-${campo.id}`}
          rotulo={campo.rotulo}
          value={valor}
          maxLength={MAXIMO_TEXTO_FICHA}
          autoComplete="off"
          onChange={(novo) => mudar(campo.id, novo)}
        />
      );
      if (!campo.exemplos) return entrada;
      return (
        <div key={campo.id} className="prumo-form-campo">
          <p className="text-medium-regular familia-texto-suave">Toque num exemplo ou escreva o seu.</p>
          <ExemplosTocaveis
            exemplos={campo.exemplos}
            valor={valor}
            idCampo={`ficha-${campo.id}`}
            rotulo={campo.rotulo}
            onEscolher={(exemplo) => mudar(campo.id, exemplo)}
          />
          {entrada}
          {campo.explicacao && <p className="text-medium-regular familia-texto-suave">{campo.explicacao}</p>}
        </div>
      );
    }
    if (campo.tipo === "chips") {
      const marcadas = (dados?.[campo.id] as string[] | undefined) ?? [];
      return (
        <div key={campo.id} className="familia-secao">
          <p className="label-medium-medium">{campo.rotulo}</p>
          <div className="familia-chips" role="group" aria-label={campo.rotulo}>
            {campo.opcoes.map((opcao) => {
              const marcada = marcadas.includes(opcao.valor);
              return (
                <Button
                  key={opcao.valor}
                  tamanho="small"
                  redondo
                  variante={marcada ? "primary" : "secondary"}
                  onClick={() => mudar(campo.id, marcada ? marcadas.filter((atual) => atual !== opcao.valor) : [...marcadas, opcao.valor])}
                >
                  {opcao.rotulo}
                </Button>
              );
            })}
          </div>
        </div>
      );
    }
    const salvas = (dados?.[campo.id] as Linha[] | undefined) ?? [];
    const linhas: Linha[] = Array.from({ length: Math.max(campo.linhas, salvas.length) }, (_, indice) => salvas[indice] ?? {});
    // O exemplo entra na linha que já o tem, na primeira vazia ou numa linha nova (até MAXIMO_LINHAS).
    const coluna = campo.colunas[0].id;
    const escritos = linhas.map((linha) => (linha[coluna] ?? "").trim());
    const linhaDoExemplo = (exemplo: string) => {
      const igual = escritos.indexOf(exemplo);
      if (igual >= 0) return igual;
      const vazia = escritos.indexOf("");
      if (vazia >= 0) return vazia;
      return Math.min(linhas.length, MAXIMO_LINHAS - 1);
    };
    function escolher(exemplo: string) {
      if (escritos.includes(exemplo)) return;
      const alvo = linhaDoExemplo(exemplo);
      if (escritos[alvo]) return;
      const novas = [...linhas];
      novas[alvo] = { ...novas[alvo], [coluna]: exemplo };
      mudar(campo.id, novas);
    }
    return (
      <div key={campo.id} className="familia-secao">
        <p className="label-medium-medium">{campo.rotulo}</p>
        {campo.exemplos && (
          <div className="prumo-form-campo">
            <p className="text-medium-regular familia-texto-suave">Toque num exemplo ou escreva o seu.</p>
            <ExemplosTocaveis
              exemplos={campo.exemplos}
              valor={escritos}
              idCampo={`ficha-${campo.id}-${linhaDoExemplo(campo.exemplos[0])}-${coluna}`}
              rotulo={campo.rotulo}
              onEscolher={escolher}
            />
          </div>
        )}
        {linhas.map((linha, indice) =>
          campo.colunas.map((coluna) => (
            <InputText
              key={`${indice}-${coluna.id}`}
              id={`ficha-${campo.id}-${indice}-${coluna.id}`}
              rotulo={coluna.rotulo}
              value={linha[coluna.id] ?? ""}
              maxLength={MAXIMO_TEXTO_FICHA}
              autoComplete="off"
              onChange={(valor) => mudar(campo.id, linhas.map((atual, posicao) => (posicao === indice ? { ...atual, [coluna.id]: valor } : atual)))}
            />
          )),
        )}
        {linhas.length < MAXIMO_LINHAS && (
          <div>
            <Button variante="transparent" tamanho="medium" semPadding onClick={() => mudar(campo.id, [...linhas, {}])}>
              Adicionar linha
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Para quem vai a mensagem do pedido: a pessoa escrita na ficha; sem nome nem número, quem está no plano.
  const destinos =
    nomeDaPessoa || numeroDaPessoa
      ? numeroDaPessoa
        ? [{ nome: nomeDaPessoa, telefone: numeroDaPessoa }]
        : []
      : (contatos ?? []).filter((contato) => temWhatsapp(contato.telefone));

  return (
    <section className="familia-pergunta">
      <VoltarPrumo href={FERRAMENTAS} rotulo="Voltar" />
      <header className="familia-titulo">
        <h1 className="header-large">{ficha.titulo}</h1>
        <p className="text-large">{ficha.apoio}</p>
      </header>

      {campos.map(desenhar)}

      {(id === "continuidade" || id === "escorregar") && contatos && (
        <div className="familia-secao">
          <p className="label-medium-medium">{TEXTOS_VONTADE_PRUMO.quemDoPlano}</p>
          {contatos.map((contato, indice) => (
            <p key={indice} className="text-large">
              {[contato.nome, contato.telefone].filter(Boolean).join(", ")}
            </p>
          ))}
          {semNumero(contatos).map((contato) => (
            <p key={contato.nome} className="text-medium-regular familia-texto-suave">
              {TEXTOS_VONTADE_PRUMO.semNumero(contato.nome)}
            </p>
          ))}
          <p className="text-medium-regular familia-texto-suave">
            {contatos.length ? TEXTOS_VONTADE_PRUMO.mudarNoPlano : TEXTOS_VONTADE_PRUMO.escolherNoPlano}
          </p>
        </div>
      )}

      {id === "pedido" && preenchida?.mensagem && (
        <div className="familia-acoes">
          {destinos.length === 0 && (
            <Button variante="secondary" tamanho="medium" larguraTotal redondo href={`https://wa.me/?text=${encodeURIComponent(String(preenchida.mensagem))}`} alvoExterno>
              <GlifoWhatsapp size={20} />
              Mandar pelo WhatsApp
            </Button>
          )}
          {destinos.map((contato, indice) => (
            <Fragment key={indice}>
              <p className="header-small">{contato.nome || contato.telefone}</p>
              <Button
                variante="secondary"
                tamanho="medium"
                larguraTotal
                redondo
                href={`${hrefWhatsappContato(contato.telefone)}?text=${encodeURIComponent(String(preenchida.mensagem))}`}
                alvoExterno
              >
                <GlifoWhatsapp size={20} />
                {TEXTOS_VONTADE_PRUMO.mandarWhatsapp}
              </Button>
            </Fragment>
          ))}
        </div>
      )}

      {risco && (
        <div className="familia-cartao familia-cartao-alerta">
          <div className="familia-acoes">
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar188} icon="phone" href="tel:188" />
            <ActionButton tamanho="medium" larguraTotal label={TEXTOS_VONTADE_PRUMO.ligar192} icon="phone" href="tel:192" />
          </div>
        </div>
      )}
      {falhou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}
      {salvo ? (
        <>
          <p className="prumo-aviso-salvo label-medium-medium" role="status">
            Salvo. Fica em Ferramentas.
          </p>
          {volta?.() ?? (
            <Button tamanho="medium" larguraTotal onClick={() => voltarTela(router, FERRAMENTAS)}>
              Voltar
            </Button>
          )}
        </>
      ) : (
        <Button tamanho="medium" larguraTotal disabled={!preenchida} carregando={salvando} onClick={() => void salvar()}>
          Salvar
        </Button>
      )}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.ficha} rotuloIr="Voltar" hrefIr={FERRAMENTAS} onFechar={aba.fechar} />
    </section>
  );
}
