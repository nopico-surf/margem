"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { InputText } from "@/components/ui/InputText";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { FRASES_PRONTAS_PRUMO, MAXIMO_FRASE_PRUMO, TEXTOS_FRASES_PRUMO as T, type FraseSalvaPrumo } from "@/lib/prumo/frases";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Frases para dizer não (fila docs/prumo/P2-P4-fila.md, P3-T12, item 4), no modelo de FrasesCliente do Fôlego,
// sem a reescrita: as frases prontas, para marcar e salvar juntas, e o campo para escrever a própria.
// ?modulo=5: de onde a pessoa veio (o voltar leva ao módulo). Nada vai para a IA nem para o Mixpanel.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar e confirmação de frase salva: a fila não traz. Por ora o botão
// só volta a ficar disponível, e a frase salva aparece em "Minhas frases".

const ROTA = "/api/prumo/programa/frases";

export function FrasesPrumo() {
  const router = useRouter();
  const [salvas, setSalvas] = useState<FraseSalvaPrumo[] | null>(null);
  const [propria, setPropria] = useState("");
  const [salvando, setSalvando] = useState(false);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(aba.aberta);
  const [naoSalvou, setNaoSalvou] = useState(false);
  const [escolhidas, setEscolhidas] = useState<string[]>([]);
  const [copiada, setCopiada] = useState<string | null>(null);
  const [voltarPara, setVoltarPara] = useState(HREF_PAINEL_PRUMO);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    if (new URLSearchParams(window.location.search).get("modulo") === "5") setVoltarPara(HREFS_PAINEL_PRUMO.modulo(5));
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/frases`, ROTA);
      if (!resposta || !ativo) return;
      const lidas = ((await resposta.json()) as { frases: FraseSalvaPrumo[] }).frases;
      if (ativo) setSalvas(lidas);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!salvas) return <EsqueletoFamilia />;

  async function guardar() {
    setSalvando(true);
    setNaoSalvou(false);
    const itens: Array<{ id: string } | { texto: string }> = [...escolhidas.map((id) => ({ id })), ...(propria.trim() ? [{ texto: propria }] : [])];
    let falhou = false;
    for (const frase of itens) {
      const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ frase }) }).catch(() => null);
      if (!resposta?.ok) falhou = true;
    }
    const lidas = await chamarApi(ROTA).catch(() => null);
    if (lidas?.ok) setSalvas(((await lidas.json()) as { frases: FraseSalvaPrumo[] }).frases);
    if (!falhou) {
      setEscolhidas([]);
      setPropria("");
      aba.abrir();
    }
    setNaoSalvou(falhou);
    setSalvando(false);
  }

  function alternar(id: string) {
    setEscolhidas((atuais) => (atuais.includes(id) ? atuais.filter((atual) => atual !== id) : [...atuais, id]));
  }

  function copiar(chave: string, texto: string) {
    void navigator.clipboard?.writeText(texto).catch(() => {});
    setCopiada(chave);
  }

  const jaSalvas = new Set(salvas.map((frase) => frase.frase_antes_id).filter(Boolean));

  return (
    <section className="familia-pergunta">
      <VoltarPrumo href={voltarPara} rotulo="Voltar" />
      <h1 className="header-large">{T.titulo}</h1>

      <p className="text-medium-regular familia-texto-suave">{T.dica}</p>
      <div className="figma-checklist">
        {FRASES_PRONTAS_PRUMO.map((frase) => {
          const texto = (
            <span className="apoio-sel-texto">
              {frase.pedido && <span className="text-medium-regular familia-texto-suave">{T.pedido}</span>}
              <span className="text-large">{frase.texto}</span>
            </span>
          );
          // A já salva não se marca de novo: fica sem caixa, com "Salva".
          return jaSalvas.has(frase.id) ? (
            <div key={frase.id} className="apoio-sel">
              {texto}
              <span className="apoio-sel-marca label-small-medium">{T.guardada}</span>
            </div>
          ) : (
            <label key={frase.id}>
              <Checkbox selected={escolhidas.includes(frase.id)} onChange={() => alternar(frase.id)} />
              {texto}
            </label>
          );
        })}
      </div>

      <div className="familia-cartao">
        <InputText id="frase-propria" rotulo={T.campo} value={propria} maxLength={MAXIMO_FRASE_PRUMO} autoComplete="off" onChange={setPropria} />
      </div>

      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}
      <Button tamanho="medium" larguraTotal disabled={escolhidas.length === 0 && !propria.trim()} carregando={salvando} onClick={() => void guardar()}>
        {T.guardar}
        {escolhidas.length + (propria.trim() ? 1 : 0) > 0 ? ` (${escolhidas.length + (propria.trim() ? 1 : 0)})` : ""}
      </Button>

      {salvas.length > 0 && (
        <>
          <h2 className="header-medium">{T.minhas}</h2>
          {salvas.map((frase) => (
            <div key={frase.id} className="familia-cartao">
              <p className="text-large">{frase.frase_nova}</p>
              <div className="familia-exercicio-acoes">
                <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => copiar(frase.id, frase.frase_nova)}>
                  {copiada === frase.id ? T.copiado : T.copiar}
                </Button>
              </div>
            </div>
          ))}
        </>
      )}
      {volta?.(true)}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.frases} rotuloIr="Voltar" hrefIr={voltarPara} onFechar={aba.fechar} />
    </section>
  );
}
