"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { FRASES_PRONTAS_PRUMO, MAXIMO_FRASE_PRUMO, TEXTOS_FRASES_PRUMO as T, type FraseSalvaPrumo } from "@/lib/prumo/frases";
import { HREFS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// Frases para dizer não (fila docs/prumo/P2-P4-fila.md, P3-T12, item 4), no modelo de FrasesCliente do Fôlego,
// sem a reescrita: as frases prontas, cada uma com "Salvar esta frase", e o campo para escrever a própria.
// ?modulo=5: de onde a pessoa veio (o voltar leva ao módulo). Nada vai para a IA nem para o Mixpanel.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar e confirmação de frase salva: a fila não traz. Por ora o botão
// só volta a ficar disponível, e a frase salva aparece em "Minhas frases".

const ROTA = "/api/prumo/programa/frases";

export function FrasesPrumo() {
  const router = useRouter();
  const [salvas, setSalvas] = useState<FraseSalvaPrumo[] | null>(null);
  const [propria, setPropria] = useState("");
  const [salvando, setSalvando] = useState<string | null>(null);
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

  async function salvar(chave: string, frase: { id: string } | { texto: string }) {
    setSalvando(chave);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ frase }) }).catch(() => null);
    if (resposta?.ok) {
      const lidas = await chamarApi(ROTA).catch(() => null);
      if (lidas?.ok) setSalvas(((await lidas.json()) as { frases: FraseSalvaPrumo[] }).frases);
      if ("texto" in frase) setPropria("");
    }
    setSalvando(null);
  }

  const jaSalvas = new Set(salvas.map((frase) => frase.frase_antes_id).filter(Boolean));

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={() => router.push(voltarPara)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <h1 className="header-large">{T.titulo}</h1>

      {FRASES_PRONTAS_PRUMO.map((frase) => (
        <div key={frase.id} className="familia-cartao">
          {frase.pedido && <p className="text-medium-regular familia-texto-suave">{T.pedido}</p>}
          <p className="familia-fala text-large">{frase.texto}</p>
          <div className="familia-exercicio-acoes">
            <Button
              variante="secondary"
              tamanho="small"
              disabled={jaSalvas.has(frase.id)}
              carregando={salvando === frase.id}
              onClick={() => void salvar(frase.id, { id: frase.id })}
            >
              {T.salvar}
            </Button>
          </div>
        </div>
      ))}

      <div className="familia-cartao">
        <InputText id="frase-propria" rotulo={T.campo} value={propria} maxLength={MAXIMO_FRASE_PRUMO} autoComplete="off" onChange={setPropria} />
        <div className="familia-exercicio-acoes">
          <Button
            variante="secondary"
            tamanho="small"
            disabled={!propria.trim()}
            carregando={salvando === "propria"}
            onClick={() => void salvar("propria", { texto: propria })}
          >
            {T.salvar}
          </Button>
        </div>
      </div>

      {salvas.length > 0 && (
        <>
          <h2 className="header-medium">{T.minhas}</h2>
          {salvas.map((frase) => (
            <div key={frase.id} className="familia-cartao">
              <p className="text-large">{frase.frase_nova}</p>
              <div className="familia-exercicio-acoes">
                <Button variante="secondary" tamanho="small" onClick={() => void navigator.clipboard?.writeText(frase.frase_nova).catch(() => {})}>
                  {T.copiar}
                </Button>
              </div>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
