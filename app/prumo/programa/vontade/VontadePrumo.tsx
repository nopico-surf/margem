"use client";

import { Fragment, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { hrefTelefone, TEXTOS_PLANO } from "@/lib/familia/plano-seguranca";
import { chamarApi, clienteAuth } from "@/lib/prumo/auth-cliente";
import { HREF_LP_PRUMO } from "@/lib/prumo/config";
import { guardarVolta } from "@/lib/prumo/conta-cliente";
import { diagnosticoAbreResultado } from "@/lib/prumo/diagnostico";
import { trackPrumo } from "@/lib/prumo/eventos";
import {
  CHAVE_PLANO_VONTADE_PRUMO,
  DESFECHOS,
  lerGuardado,
  MAXIMO_CONTATOS,
  MAXIMO_NA_HORA,
  MAXIMO_TEXTO_PLANO,
  sanitizarPlano,
  TEXTOS_VONTADE_PRUMO as T,
  textosLivres,
  type Desfecho,
  type GuardadoNoAparelho,
  type PlanoVontade,
} from "@/lib/prumo/plano-vontade";
import { lerRespostasPrumo } from "@/lib/prumo/respostas-cliente";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Plano para a vontade forte (fila docs/prumo/P2-P4-fila.md, P3-T10). Sempre liberado, desde o primeiro dia.
// Duas formas na mesma tela: "agora" (padrão, aberta pelo painel em um toque), só leitura, em letra grande; e
// "editar" (?forma=editar, aberta pelos módulos 1, 3 e 8 e pelo link da forma "agora").
//
// Sem rede: depois da primeira leitura, o plano fica também no aparelho (CHAVE_PLANO_VONTADE_PRUMO), e a forma
// "agora" abre de lá. O "Passou?" sem rede fica guardado com a hora e vai na próxima abertura.
// ?origem=painel ou ?origem=modulo manda o prumo_plano_aberto (sem nada do plano).
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/vontade";
const HREF_ESCORREGAR_DO_PLANO = "/prumo/programa/escorregar?origem=plano";
const CONTATO_VAZIO = { nome: "", telefone: "" };

function lerDoAparelho() {
  try {
    return lerGuardado(window.localStorage.getItem(CHAVE_PLANO_VONTADE_PRUMO));
  } catch {
    return null;
  }
}

function guardarNoAparelho(dados: GuardadoNoAparelho) {
  try {
    window.localStorage.setItem(CHAVE_PLANO_VONTADE_PRUMO, JSON.stringify(dados));
  } catch {}
}

// fetch com o token; sem rede, "sem_rede" (o fetch lança), para a tela seguir com o que está no aparelho.
async function chamar(caminho: string, init?: RequestInit) {
  try {
    return await chamarApi(caminho, init);
  } catch {
    return "sem_rede" as const;
  }
}

async function mandarPendentes(dados: GuardadoNoAparelho) {
  if (!dados.pendentes.length) return dados;
  const resposta = await chamar(ROTA, { method: "POST", body: JSON.stringify({ acao: "desfecho", desfechos: dados.pendentes }) });
  // Só fica guardado o que não chegou por falta de rede ou falha do servidor; o que a rota recusou sai.
  if (resposta === "sem_rede" || !resposta || resposta.status >= 500) return dados;
  return { ...dados, pendentes: [] };
}

function digitos(telefone: string) {
  return telefone.replace(/[^\d+]/g, "");
}

export function VontadePrumo() {
  const router = useRouter();
  const parametros = useSearchParams();
  const editar = parametros.get("forma") === "editar";
  const [dados, setDados] = useState<GuardadoNoAparelho | null>(null);
  const [desfecho, setDesfecho] = useState<Desfecho | null>(null);
  // Forma "editar": o rascunho, o item escrito à mão, a conferência de risco e o salvar.
  const [rascunho, setRascunho] = useState<PlanoVontade | null>(null);
  const [itemProprio, setItemProprio] = useState("");
  const [risco, setRisco] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    const origem = parametros.get("origem");
    if (origem === "painel" || origem === "modulo") trackPrumo("prumo_plano_aberto", { origem });
    // Primeiro o que está no aparelho: abre rápido, e sem rede é o que vale.
    const local = lerDoAparelho();
    if (local) setDados(local);
    (async () => {
      // Com o plano no aparelho, a tela nunca sai daqui por causa da sessão ou do servidor: é o pior momento.
      const sair = (destino: string, volta?: string) => {
        if (local || !ativo) return;
        if (volta) guardarVolta(volta);
        router.replace(destino);
      };
      const { data } = (await clienteAuth()
        ?.auth.getSession()
        .catch(() => null)) ?? { data: { session: null } };
      if (!data.session || data.session.user.is_anonymous === true) return sair("/prumo/conta", "/prumo/programa/vontade");
      const resposta = await chamar(ROTA);
      if (!ativo || resposta === "sem_rede") return;
      if (!resposta || resposta.status === 401) return sair("/prumo/conta", "/prumo/programa/vontade");
      if (resposta.status === 403) {
        const { error } = ((await resposta.json().catch(() => null)) ?? {}) as { error?: string };
        if (error === "sem_perfil") return sair("/prumo/programa/comecar");
        return sair(diagnosticoAbreResultado(lerRespostasPrumo()) ? "/prumo/resultado" : HREF_LP_PRUMO);
      }
      if (!resposta.ok) return;
      const lidos = (await resposta.json()) as Omit<GuardadoNoAparelho, "pendentes">;
      const novo = await mandarPendentes({ ...lidos, pendentes: lerDoAparelho()?.pendentes ?? [] });
      guardarNoAparelho(novo);
      if (ativo) setDados(novo);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router e os parâmetros não mudam o que a leitura faz.
  }, []);

  if (!dados) return <EsqueletoFamilia />;

  const guardado = dados;
  const plano = guardado.plano;
  const contatos = plano.contatos.filter((contato) => contato.telefone);

  async function responder(escolhido: Desfecho) {
    setDesfecho(escolhido);
    const pendente = { desfecho: escolhido, quando: new Date().toISOString() };
    const resposta = await chamar(ROTA, { method: "POST", body: JSON.stringify({ acao: "desfecho", desfechos: [pendente] }) });
    if (resposta === "sem_rede" || (resposta && resposta.status >= 500)) {
      const atual = lerDoAparelho() ?? guardado;
      const novo = { ...atual, pendentes: [...atual.pendentes, pendente] };
      guardarNoAparelho(novo);
      setDados(novo);
    }
    if (escolhido === "usei") router.push(HREF_ESCORREGAR_DO_PLANO);
  }

  function verDeNovo() {
    setDesfecho(null);
    window.scrollTo({ top: 0 });
  }

  // ===== Forma "editar" =====
  if (editar) {
    const atual = rascunho ?? plano;
    const mudar = (parte: Partial<PlanoVontade>) => {
      setRascunho({ ...atual, ...parte });
      setSalvo(false);
    };
    // As opções do resultado e as do plano que a pessoa escreveu, para continuarem à vista e marcadas.
    const opcoes = [...dados.opcoes, ...atual.na_hora.filter((item) => !dados.opcoes.includes(item))];
    const alternarItem = (item: string) =>
      mudar({
        na_hora: atual.na_hora.includes(item)
          ? atual.na_hora.filter((marcado) => marcado !== item)
          : atual.na_hora.length < MAXIMO_NA_HORA
            ? [...atual.na_hora, item]
            : atual.na_hora,
      });
    const contatosNaTela = atual.contatos.length ? atual.contatos : [CONTATO_VAZIO];
    const trocarContato = (indice: number, campo: "nome" | "telefone", valor: string) =>
      mudar({ contatos: contatosNaTela.map((contato, i) => (i === indice ? { ...contato, [campo]: valor } : contato)) });

    async function salvar() {
      const proprio = itemProprio.trim();
      const plano = sanitizarPlano({ ...atual, na_hora: proprio ? [...atual.na_hora, proprio] : atual.na_hora });
      setRisco(textosLivres(plano, guardado.opcoes).some(temTermoDeRisco));
      setSalvando(true);
      const resposta = await chamar(ROTA, { method: "POST", body: JSON.stringify({ acao: "salvar", plano }) });
      setSalvando(false);
      if (resposta === "sem_rede" || !resposta?.ok) return;
      const novo = { ...(lerDoAparelho() ?? guardado), plano };
      guardarNoAparelho(novo);
      setDados(novo);
      setRascunho(plano);
      setItemProprio("");
      setSalvo(true);
    }

    return (
      <section className="familia-secao">
        <h1 className="header-large">{T.editar}</h1>

        <InputText
          id="vontade-quando"
          rotulo={T.quandoRotulo}
          descricao={T.quandoAjuda}
          value={atual.quando}
          maxLength={MAXIMO_TEXTO_PLANO}
          autoComplete="off"
          onChange={(valor) => mudar({ quando: valor })}
        />

        <p className="label-medium-medium">{T.naHoraRotulo}</p>
        <p className="text-medium-regular familia-texto-suave">{T.naHoraAjuda}</p>
        <div className="familia-chips" role="group" aria-label={T.naHoraRotulo}>
          {opcoes.map((opcao) => (
            <Button
              key={opcao}
              tamanho="small"
              redondo
              variante={atual.na_hora.includes(opcao) ? "primary" : "secondary"}
              aria-pressed={atual.na_hora.includes(opcao)}
              onClick={() => alternarItem(opcao)}
            >
              {opcao}
            </Button>
          ))}
        </div>
        {atual.na_hora.length < MAXIMO_NA_HORA && (
          <InputText id="vontade-item-proprio" rotulo={T.naHoraEscrever} value={itemProprio} maxLength={MAXIMO_TEXTO_PLANO} autoComplete="off" onChange={(valor) => { setItemProprio(valor); setSalvo(false); }} />
        )}

        <p className="label-medium-medium">{T.contatosRotulo}</p>
        <p className="text-medium-regular familia-texto-suave">{T.contatosAjuda}</p>
        {contatosNaTela.map((contato, indice) => (
          <div key={indice} className="escala-meta-grupo">
            <InputText id={`vontade-nome-${indice}`} rotulo={TEXTOS_PLANO.p3Nome} value={contato.nome} maxLength={60} autoComplete="off" onChange={(valor) => trocarContato(indice, "nome", valor)} />
            <InputText
              id={`vontade-tel-${indice}`}
              rotulo={TEXTOS_PLANO.p3Telefone}
              value={contato.telefone}
              maxLength={20}
              inputMode="tel"
              autoComplete="off"
              onChange={(valor) => trocarContato(indice, "telefone", valor)}
            />
          </div>
        ))}
        {contatosNaTela.length < MAXIMO_CONTATOS && (
          <Button variante="transparent" tamanho="small" onClick={() => mudar({ contatos: [...contatosNaTela, CONTATO_VAZIO] })}>
            {TEXTOS_PLANO.p3Mais}
          </Button>
        )}

        <InputText id="vontade-motivo" rotulo={T.motivoRotulo} descricao={T.motivoAjuda} value={atual.motivo} maxLength={MAXIMO_TEXTO_PLANO} autoComplete="off" onChange={(valor) => mudar({ motivo: valor })} />
        <InputText id="vontade-frase" rotulo={T.fraseRotulo} descricao={T.fraseAjuda} value={atual.frase} maxLength={MAXIMO_TEXTO_PLANO} autoComplete="off" onChange={(valor) => mudar({ frase: valor })} />

        {risco && (
          <div className="familia-cartao familia-cartao-alerta">
            <div className="familia-acoes">
              <ActionButton label={T.ligar188} icon="phone" href="tel:188" />
              <ActionButton label={T.ligar192} icon="phone" href="tel:192" />
            </div>
          </div>
        )}

        {salvo && (
          <p className="text-large" role="status">
            {T.salvo}
          </p>
        )}
        <Button tamanho="medium" larguraTotal carregando={salvando} onClick={() => void salvar()}>
          {T.salvar}
        </Button>
      </section>
    );
  }

  // ===== Forma "agora" =====
  return (
    <section className="familia-secao">
      <h1 className="header-large">{T.agoraTitulo}</h1>
      <p className="header-small">{T.agoraLinha1}</p>

      {plano.na_hora.length > 0 && (
        <ol className="familia-lista text-large">
          {plano.na_hora.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      )}

      {dados.gatilho && (
        <div className="familia-cartao">
          <h2 className="header-small">{dados.gatilho.titulo}</h2>
          <p className="text-large">{dados.gatilho.plano}</p>
        </div>
      )}

      {plano.motivo && (
        <p className="text-large">
          <strong>{T.motivo}</strong> {plano.motivo}
        </p>
      )}

      {plano.frase && <p className="familia-fala text-large">{plano.frase}</p>}

      {contatos.length > 0 && (
        <div className="familia-acoes">
          {contatos.map((contato, indice) => {
            const nome = contato.nome || contato.telefone;
            return (
              <Fragment key={indice}>
                <ActionButton label={T.ligarPara(nome)} icon="phone" href={hrefTelefone(contato.telefone)} />
                <ActionButton label={T.mensagemPara(nome)} icon="chat" href={`sms:${digitos(contato.telefone)}`} />
              </Fragment>
            );
          })}
        </div>
      )}

      <h2 className="header-medium">{T.passouPergunta}</h2>
      {desfecho === null && (
        <div className="familia-chips" role="group" aria-label={T.passouPergunta}>
          {DESFECHOS.map((opcao) => (
            <Button key={opcao} tamanho="small" redondo variante="secondary" onClick={() => void responder(opcao)}>
              {T.desfechos[opcao]}
            </Button>
          ))}
        </div>
      )}
      {desfecho === "passou" && (
        <p className="text-large" role="status">
          {T.depoisPassou}
        </p>
      )}
      {desfecho === "ainda_nao" && (
        <div className="familia-cartao" role="status">
          <p className="text-large">{T.depoisAindaNao}</p>
          <div className="familia-acoes">
            <ActionButton label={T.ligar188} icon="phone" href="tel:188" />
            <Button variante="secondary" tamanho="small" onClick={verDeNovo}>
              {T.verDeNovo}
            </Button>
          </div>
        </div>
      )}

      <Button variante="transparent" tamanho="small" href="/prumo/programa/vontade?forma=editar">
        {T.editar}
      </Button>
    </section>
  );
}
