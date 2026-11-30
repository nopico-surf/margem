"use client";

import { useState } from "react";
import { GlifoPlayArrow } from "@/components/icons/glifos";
import { AudioPlayer } from "@/components/ui/AudioPlayer";
import { Button } from "@/components/ui/Button";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { track } from "@/lib/mixpanel";

// Áudio do módulo (fila N13, T05). Só é pedido no primeiro toque, pra não gerar pra quem não vai ouvir.
// Antes do toque usa o mesmo desenho do AudioPlayer; depois, o próprio AudioPlayer.
type Props = { modulo: number; minutos: number | null; chavePosicao: string };

const TEXTOS = {
  preparando: "Preparando o áudio. Na primeira vez, pode levar alguns segundos.",
  erro: "Não deu para preparar o áudio agora. Tente de novo daqui a pouco.",
  tentar: "Tentar de novo",
};

export function AudioDoModulo({ modulo, minutos, chavePosicao }: Props) {
  const [estado, setEstado] = useState<"parado" | "preparando" | "pronto" | "erro">("parado");
  const [url, setUrl] = useState<string | null>(null);
  const rotulo = minutos ? `Ouvir este módulo (${minutos} min)` : "Prefere ouvir este módulo?";

  async function pedir() {
    setEstado("preparando");
    track("audio_modulo_tocado", { modulo });
    try {
      const resposta = await chamarApi("/api/familia/audio", { method: "POST", body: JSON.stringify({ modulo }) });
      const dados = resposta?.ok ? ((await resposta.json()) as { url?: string }) : null;
      if (!dados?.url) throw new Error("sem url");
      setUrl(dados.url);
      setEstado("pronto");
    } catch {
      setEstado("erro");
    }
  }

  if (estado === "pronto" && url) return <AudioPlayer src={url} rotulo={rotulo} chave={chavePosicao} iniciarTocando />;

  return (
    <div className="audio-player">
      <button className="audio-player-botao" type="button" onClick={() => void pedir()} disabled={estado === "preparando"} aria-label="Ouvir áudio">
        <GlifoPlayArrow />
      </button>
      <div className="audio-player-corpo">
        <span className="label-small-medium">{rotulo}</span>
        {estado === "preparando" && (
          <span className="label-xx-small" role="status">
            {TEXTOS.preparando}
          </span>
        )}
        {estado === "erro" && (
          <>
            <span className="label-xx-small" role="alert">
              {TEXTOS.erro}
            </span>
            <Button variante="secondary" tamanho="small" onClick={() => void pedir()}>
              {TEXTOS.tentar}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
