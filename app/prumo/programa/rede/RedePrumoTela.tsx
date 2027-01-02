"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionRow } from "@/components/conversa/ActionRow";
import { CardHeader } from "@/components/conversa/CardHeader";
import { IconeDeAcao } from "@/components/icons";
import { GlifoCheckCircle, GlifoWhatsapp } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { mascararTelefone } from "@/lib/mascaras";
import { telefoneValido } from "@/lib/familia/whatsapp";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { diaMes } from "@/lib/familia/escala";
import { MENSAGENS_DA_REDE } from "@/lib/familia/rede";
import { hrefWhatsappContato, TEXTOS_PLANO, type ContatoDoPlano } from "@/lib/familia/plano-seguranca";
import { MAXIMO_CONTATOS, semNumero, TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { guardarNoAparelho, lerDoAparelho, ROTA_VONTADE } from "../vontade/armazenamento";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import type { Familia } from "@/lib/prumo/diagnostico";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { gruposDaRede, nomeDoGrupo, TEXTOS_REDE_PRUMO as T, type GrupoPrumoId, type RedePrumo } from "@/lib/prumo/rede";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { temWhatsapp } from "@/lib/telefone";

// "Quem me apoia" (fila docs/prumo/P2-P4-fila.md, P3-T13, item 4), cópia de RedeCliente do Fôlego com os
// grupos de quem usa (lib/prumo/rede.ts). As pessoas são as do plano para a vontade: editar aqui muda lá.
// "Copiar mensagem" só copia: a Margem não envia nada. Nomes e telefones não vão para a IA nem para o Mixpanel.
//
// [PENDÊNCIA DO FUNDADOR] Texto ao copiar e texto de erro ao salvar: a fila não traz.

const ROTA = "/api/prumo/programa/rede";
const VOLTA = HREFS_PAINEL_PRUMO.semana(7);

function Concluido({ quando }: { quando: string }) {
  return (
    <span className="familia-status label-small-medium" data-estado="feito" role="status">
      <GlifoCheckCircle size={20} color="var(--colors-status-success-500)" />
      Concluído em {diaMes(quando)}
    </span>
  );
}

export function RedePrumoTela() {
  const router = useRouter();
  const [familias, setFamilias] = useState<Familia[] | null>(null);
  const [rede, setRede] = useState<RedePrumo | null>(null);
  const [contatos, setContatos] = useState<ContatoDoPlano[]>([]);
  const [salvos, setSalvos] = useState<ContatoDoPlano[]>([]);
  const [base, setBase] = useState(0);
  const [texto, setTexto] = useState(MENSAGENS_DA_REDE[0]);
  const [copiada, setCopiada] = useState(false);
  // "Mandar outra mensagem": mostra de novo o "Marcar que mandei" depois de já ter contado uma.
  const [mandarOutra, setMandarOutra] = useState(false);
  const [ver, setVer] = useState(false);
  const [salvando, setSalvando] = useState<string | null>(null);
  const [naoSalvou, setNaoSalvou] = useState(false);
  // Telefones que a pessoa já deixou de editar: só esses mostram o erro.
  const [conferidos, setConferidos] = useState<number[]>([]);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(aba.aberta);
  const [textoDaAba, setTextoDaAba] = useState(TEXTOS_CONCLUIDO_PRUMO.redeMensagem);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/rede`, ROTA);
      if (!resposta || !ativo) return;
      const lido = (await resposta.json()) as { rede: RedePrumo | null; contatos: ContatoDoPlano[]; familias: Familia[] };
      if (!ativo) return;
      if (lido.rede) setRede(lido.rede);
      setContatos(Array.from({ length: MAXIMO_CONTATOS }, (_, indice) => lido.contatos[indice] ?? { nome: "", telefone: "" }));
      setSalvos(lido.contatos);
      setFamilias(lido.familias);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura.
  }, []);

  if (!familias) return <EsqueletoFamilia />;

  const topo = <VoltarPrumo href={VOLTA} rotulo={T.voltar} />;

  const rodape = volta?.(true) ?? (
    <Button variante="secondary" tamanho="medium" larguraTotal href={VOLTA}>
      {T.voltar}
    </Button>
  );

  async function contar(passo: { tipo: "mensagem"; mensagem: number | null } | { tipo: "grupo"; grupo: GrupoPrumoId }) {
    setSalvando(passo.tipo === "grupo" ? passo.grupo : "mensagem");
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify(passo) }).catch(() => null);
    setSalvando(null);
    if (!resposta?.ok) return setNaoSalvou(true);
    setRede(((await resposta.json()) as { rede: RedePrumo }).rede);
    setTextoDaAba(passo.tipo === "grupo" ? TEXTOS_CONCLUIDO_PRUMO.redeGrupo : TEXTOS_CONCLUIDO_PRUMO.redeMensagem);
    aba.abrir();
    if (passo.tipo === "mensagem") {
      setMandarOutra(false);
      setCopiada(false);
    }
  }

  async function guardarContatos() {
    const digitados = contatos.filter((contato) => contato.nome.trim() || contato.telefone.trim());
    if (JSON.stringify(digitados) === JSON.stringify(salvos)) return;
    if (!digitados.every((contato) => telefoneValido(contato.telefone))) return;
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA_VONTADE, { method: "POST", body: JSON.stringify({ acao: "contatos", contatos: digitados }) }).catch(() => null);
    if (!resposta?.ok) return setNaoSalvou(true);
    const { plano } = (await resposta.json()) as { plano: { contatos: ContatoDoPlano[] } };
    setSalvos(plano.contatos);
    // A crise abre sem rede com a cópia do aparelho: ela precisa das mesmas pessoas.
    const guardado = lerDoAparelho();
    if (guardado) guardarNoAparelho({ ...guardado, plano: { ...guardado.plano, contatos: plano.contatos } });
  }

  function mudarContato(indice: number, campo: keyof ContatoDoPlano, valor: string) {
    setContatos((atuais) => atuais.map((atual, posicao) => (posicao === indice ? { ...atual, [campo]: valor } : atual)));
  }

  function copiar() {
    void navigator.clipboard?.writeText(texto).catch(() => {});
    setCopiada(true);
  }

  function outraMensagem() {
    const proxima = (base + 1) % MENSAGENS_DA_REDE.length;
    setBase(proxima);
    setTexto(MENSAGENS_DA_REDE[proxima]);
    setCopiada(false);
  }

  const ultimaMensagem = rede?.mensagens.at(-1);
  const quandoFoi = (grupo: GrupoPrumoId) => rede?.grupos.find((registro) => registro.grupo === grupo)?.quando;

  // ===== Ver meu apoio =====
  if (ver && rede) {
    const nomesSalvos = salvos.map((contato) => contato.nome).filter(Boolean);
    return (
      <section className="familia-pergunta">
        {topo}
        <h1 className="header-large">{T.titulo}</h1>
        {nomesSalvos.length > 0 && (
          <div className="familia-titulo">
            <h2 className="header-medium">{T.quemTitulo}</h2>
            <p className="text-large">{nomesSalvos.join(", ")}</p>
          </div>
        )}
        {rede.mensagens.length > 0 && (
          <>
            <h2 className="header-medium">{T.mensagensTitulo}</h2>
            {[...rede.mensagens].reverse().map((registro) => (
              <div key={registro.quando} className="familia-cartao">
                {registro.mensagem !== null && <p className="text-large">{MENSAGENS_DA_REDE[registro.mensagem]}</p>}
                <Concluido quando={registro.quando} />
              </div>
            ))}
          </>
        )}
        {rede.grupos.length > 0 && (
          <>
            <CardHeader title={T.gruposTitulo} />
            <div className="figma-resource-list">
              {[...rede.grupos].reverse().map((registro) => (
                <article key={registro.quando} className="figma-resource-card">
                  <div className="figma-resource-heading">
                    <div>
                      <h3>{nomeDoGrupo(registro.grupo)}</h3>
                    </div>
                  </div>
                  <Concluido quando={registro.quando} />
                </article>
              ))}
            </div>
          </>
        )}
        <div className="familia-acoes">
          <Button
            tamanho="medium"
            larguraTotal
            onClick={() => {
              setVer(false);
              window.scrollTo({ top: 0 });
            }}
          >
            {T.outroPasso}
          </Button>
          {rodape}
        </div>
      </section>
    );
  }

  // ===== A ferramenta =====
  return (
    <section className="familia-pergunta">
      {topo}
      <h1 className="header-large">{T.titulo}</h1>

      <div className="familia-titulo">
        <h2 className="header-medium">{T.quemTitulo}</h2>
        <p className="text-large">{T.intro}</p>
      </div>
      {contatos.map((contato, indice) => (
        <div key={indice} className="escala-meta-grupo">
          <InputText
            id={`rede-nome-${indice}`}
            rotulo={TEXTOS_PLANO.p3Nome}
            value={contato.nome}
            maxLength={60}
            autoComplete="off"
            onBlur={() => void guardarContatos()}
            onChange={(valor) => mudarContato(indice, "nome", valor)}
          />
          <InputText
            id={`rede-tel-${indice}`}
            rotulo={TEXTOS_PLANO.p3Telefone}
            value={contato.telefone}
            maxLength={20}
            inputMode="tel"
            autoComplete="off"
            erro={conferidos.includes(indice) && !telefoneValido(contato.telefone) ? TEXTOS_VONTADE_PRUMO.telefoneInvalido : undefined}
            onBlur={() => {
              setConferidos((atuais) => [...atuais, indice]);
              void guardarContatos();
            }}
            onChange={(valor) => mudarContato(indice, "telefone", mascararTelefone(valor))}
          />
        </div>
      ))}
      {semNumero(salvos).map((contato) => (
        <p key={contato.nome} className="text-medium-regular familia-texto-suave">
          {TEXTOS_VONTADE_PRUMO.semNumero(contato.nome)}
        </p>
      ))}

      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}

      <h3 className="header-small">{T.mensagensTitulo}</h3>
      <div className="familia-cartao">
        <textarea className="apoio-mensagem text-large" aria-label={T.mensagensTitulo} value={texto} maxLength={280} onChange={(evento) => { setTexto(evento.target.value); setCopiada(false); }} />
        <div className="familia-acoes">
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={copiar}>
            {copiada ? T.copiado : T.copiar}
          </Button>
          {salvos
            .filter((contato) => temWhatsapp(contato.telefone))
            .map((contato, indice) => (
              <Fragment key={indice}>
                <p className="header-small">{contato.nome || contato.telefone}</p>
                <Button
                  variante="secondary"
                  tamanho="medium"
                  larguraTotal
                  redondo
                  href={`${hrefWhatsappContato(contato.telefone)}?text=${encodeURIComponent(texto)}`}
                  alvoExterno
                >
                  <GlifoWhatsapp size={20} />
                  {TEXTOS_VONTADE_PRUMO.mandarWhatsapp}
                </Button>
              </Fragment>
            ))}
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={outraMensagem}>
            {T.outraMensagem}
          </Button>
        </div>
      </div>
      {ultimaMensagem && !mandarOutra ? (
        <div className="familia-cartao">
          <Concluido quando={ultimaMensagem.quando} />
          <div className="familia-acoes">
            <Button
              variante="secondary"
              tamanho="medium" larguraTotal
              onClick={() => {
                setVer(true);
                window.scrollTo({ top: 0 });
              }}
            >
              {T.verMensagens}
            </Button>
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setMandarOutra(true)}>
              {T.mandarOutra}
            </Button>
          </div>
        </div>
      ) : (
        <Button variante="secondary" tamanho="medium" larguraTotal carregando={salvando === "mensagem"} onClick={() => void contar({ tipo: "mensagem", mensagem: copiada ? base : null })}>
          {T.contarMandei}
        </Button>
      )}

      {/* Mesmo card dos serviços e espaços de apoio da /conversa, como no Fôlego. */}
      <CardHeader title={T.gruposTitulo} description={T.gruposIntro} />
      <div className="figma-resource-list">
        {gruposDaRede(familias).map((grupo) => {
          const foi = quandoFoi(grupo.id);
          return (
            <article key={grupo.id} className="figma-resource-card">
              <div className="figma-resource-heading">
                <div>
                  <h3>{grupo.nome}</h3>
                  <p>{grupo.texto}</p>
                </div>
              </div>
              {foi && <Concluido quando={foi} />}
              <ActionRow origem="rede_grupos">
                <Button variante="secondary" redondo href={grupo.href} alvoExterno>
                  <IconeDeAcao nome={grupo.mapa ? "place" : "link"} />
                  {grupo.mapa ? T.verServicos : T.verReunioes}
                </Button>
                {!foi && (
                  <Button variante="secondary" carregando={salvando === grupo.id} onClick={() => void contar({ tipo: "grupo", grupo: grupo.id })}>
                    {T.contarFui}
                  </Button>
                )}
              </ActionRow>
            </article>
          );
        })}
      </div>

      <div className="familia-acoes">{rodape}</div>
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...textoDaAba} rotuloIr={T.voltar} hrefIr={VOLTA} onFechar={aba.fechar} />
    </section>
  );
}
