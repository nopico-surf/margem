"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionRow } from "@/components/conversa/ActionRow";
import { CardHeader } from "@/components/conversa/CardHeader";
import { IconeDeAcao } from "@/components/icons";
import { GlifoCheckCircle, GlifoWhatsapp } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { diaMes } from "@/lib/familia/escala";
import { MAXIMO_NOME, MAXIMO_NOMES, MENSAGENS_DA_REDE } from "@/lib/familia/rede";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import type { Familia } from "@/lib/prumo/diagnostico";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { gruposDaRede, nomeDoGrupo, TEXTOS_REDE_PRUMO as T, type GrupoPrumoId, type RedePrumo } from "@/lib/prumo/rede";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// "Quem me apoia" (fila docs/prumo/P2-P4-fila.md, P3-T13, item 4), cópia de RedeCliente do Fôlego com os
// grupos de quem usa (lib/prumo/rede.ts). "Copiar mensagem" só copia: a Margem não envia nada. Os nomes não vão
// para a IA nem para o Mixpanel.
//
// [PENDÊNCIA DO FUNDADOR] Texto ao copiar e texto de erro ao salvar: a fila não traz.

const ROTA = "/api/prumo/programa/rede";
const VOLTA = HREFS_PAINEL_PRUMO.modulo(7);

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
  const [nomes, setNomes] = useState<string[]>(["", ""]);
  const [base, setBase] = useState(0);
  const [texto, setTexto] = useState(MENSAGENS_DA_REDE[0]);
  const [copiada, setCopiada] = useState(false);
  // "Mandar outra mensagem": mostra de novo o "Marcar que mandei" depois de já ter contado uma.
  const [mandarOutra, setMandarOutra] = useState(false);
  const [ver, setVer] = useState(false);
  const [salvando, setSalvando] = useState<string | null>(null);
  const [naoSalvou, setNaoSalvou] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/rede`, ROTA);
      if (!resposta || !ativo) return;
      const lido = (await resposta.json()) as { rede: RedePrumo | null; familias: Familia[] };
      if (!ativo) return;
      if (lido.rede) {
        setRede(lido.rede);
        setNomes([lido.rede.nomes[0] ?? "", lido.rede.nomes[1] ?? ""]);
      }
      setFamilias(lido.familias);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura.
  }, []);

  if (!familias) return <EsqueletoFamilia />;

  const topo = <VoltarPrumo href={VOLTA} rotulo={T.voltar} />;

  const rodape = (
    <Button variante="transparent" tamanho="medium" larguraTotal href={VOLTA}>
      {T.voltar}
    </Button>
  );

  async function contar(passo: { tipo: "mensagem"; mensagem: number | null } | { tipo: "grupo"; grupo: GrupoPrumoId }) {
    setSalvando(passo.tipo === "grupo" ? passo.grupo : "mensagem");
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ ...passo, nomes: nomes.slice(0, MAXIMO_NOMES) }) }).catch(() => null);
    setSalvando(null);
    if (!resposta?.ok) return setNaoSalvou(true);
    setRede(((await resposta.json()) as { rede: RedePrumo }).rede);
    if (passo.tipo === "mensagem") {
      setMandarOutra(false);
      setCopiada(false);
    }
  }

  async function guardarNomes() {
    const digitados = nomes.map((nome) => nome.trim()).filter(Boolean);
    if (digitados.join("\n") === (rede?.nomes ?? []).filter(Boolean).join("\n")) return;
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ tipo: "nomes", nomes: nomes.slice(0, MAXIMO_NOMES) }) }).catch(() => null);
    if (!resposta?.ok) return setNaoSalvou(true);
    setRede(((await resposta.json()) as { rede: RedePrumo }).rede);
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
    const nomesSalvos = rede.nomes.filter(Boolean);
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
      {nomes.map((nome, indice) => (
        <InputText
          key={indice}
          id={`rede-nome-${indice}`}
          rotulo={T.nomeRotulo(indice + 1)}
          descricao={indice === 0 ? T.nomeDica : undefined}
          value={nome}
          maxLength={MAXIMO_NOME}
          autoComplete="off"
          onBlur={() => void guardarNomes()}
          onChange={(valor) => setNomes((atuais) => atuais.map((atual, posicao) => (posicao === indice ? valor : atual)))}
        />
      ))}

      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}

      <h3 className="header-small">{T.mensagensTitulo}</h3>
      <div className="familia-cartao">
        <textarea className="apoio-mensagem text-large" aria-label={T.mensagensTitulo} value={texto} maxLength={280} onChange={(evento) => { setTexto(evento.target.value); setCopiada(false); }} />
        <div className="apoio-linha">
          <Button variante="secondary" tamanho="medium" larguraTotal onClick={copiar}>
            {copiada ? T.copiado : T.copiar}
          </Button>
          <Button variante="secondary" tamanho="medium" larguraTotal redondo href={`https://wa.me/?text=${encodeURIComponent(texto)}`} alvoExterno>
            <GlifoWhatsapp size={20} />
            {T.mandarWhatsapp}
          </Button>
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={outraMensagem}>
            {T.outraMensagem}
          </Button>
        </div>
      </div>
      {ultimaMensagem && !mandarOutra ? (
        <div className="familia-cartao">
          <Concluido quando={ultimaMensagem.quando} />
          <div className="familia-exercicio-acoes">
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
    </section>
  );
}
