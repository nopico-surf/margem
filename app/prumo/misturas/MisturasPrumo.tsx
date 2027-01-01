"use client";

import { useEffect, useState } from "react";
import { GlifoWarning } from "@/components/icons/glifos";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CampoBusca } from "@/components/ui/CampoBusca";
import { normalizarTexto } from "@/lib/normalizar";
import { avaliar, SUBSTANCIAS, type NivelMistura, type Substancia } from "@/lib/prumo/misturas";
import { AVISO_TELEFONES } from "@/lib/prumo/telefones";
import { recarregarSemGtm } from "@/lib/sem-medicao";

const NIVEIS: Record<NivelMistura, { rotulo: string; grave: boolean }> = {
  evitar: { rotulo: "Evitar", grave: true },
  arriscado: { rotulo: "Arriscado", grave: true },
  cuidado: { rotulo: "Cuidado", grave: false },
  sem_informacao: { rotulo: "Sem informação", grave: false },
};

const nomeDe = (id: string) => SUBSTANCIAS.find((substancia) => substancia.id === id)?.nome ?? id;

// Cada palavra digitada tem de começar alguma palavra do nome, dos exemplos ou dos apelidos: por trecho solto, "pó"
// também acharia "comprimido".
const palavrasDe = (texto: string) => normalizarTexto(texto.replace(/[-(),]/g, " ")).split(" ").filter(Boolean);
function combina({ nome, exemplos = "", apelidos = "" }: Substancia, busca: string) {
  const palavras = palavrasDe(`${nome} ${exemplos} ${apelidos}`);
  return palavrasDe(busca).every((termo) => palavras.some((palavra) => palavra.startsWith(termo)));
}

// Ferramenta de misturas (31/12/2026). Grátis e sem cadastro. O que a pessoa marca fica só nesta tela: não é
// salvo nem vai para o servidor ou para o Mixpanel. Os textos vêm de lib/prumo/misturas.ts, com as fontes em
// docs/prumo/misturas-fontes.md.
export function MisturasPrumo() {
  const [escolhidas, setEscolhidas] = useState<string[]>([]);

  const [busca, setBusca] = useState("");

  useEffect(() => {
    recarregarSemGtm();
  }, []);

  function alternar(id: string) {
    setEscolhidas((atuais) => (atuais.includes(id) ? atuais.filter((outro) => outro !== id) : [...atuais, id]));
    setBusca("");
  }

  // O que já foi marcado continua à vista, para a pessoa ver e desmarcar.
  const achadas = SUBSTANCIAS.filter((substancia) => combina(substancia, busca));
  const visiveis = SUBSTANCIAS.filter((substancia) => escolhidas.includes(substancia.id) || achadas.includes(substancia));

  const pares = avaliar(escolhidas);
  const comExemplos = SUBSTANCIAS.filter((substancia) => escolhidas.includes(substancia.id) && substancia.exemplos);

  return (
    <section className="familia-secao">
      <CardHeader as="h1" title="Misturar substâncias" description="Toque em duas ou mais para ver os riscos de juntar." />

      <div role="search">
        <CampoBusca id="busca-substancia" rotulo="Buscar substância" value={busca} onChange={setBusca} />
      </div>

      {achadas.length === 0 && (
        <>
          <p className="text-medium-regular" role="status">Nenhuma substância encontrada.</p>
          <div className="familia-acoes">
            <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setBusca("")}>
              Ver todas as substâncias
            </Button>
          </div>
        </>
      )}

      <div className="familia-chips" role="group" aria-label="Substâncias">
        {visiveis.map((substancia) => (
          <Button
            key={substancia.id}
            tamanho="small"
            redondo
            variante={escolhidas.includes(substancia.id) ? "primary" : "secondary"}
            aria-pressed={escolhidas.includes(substancia.id)}
            onClick={() => alternar(substancia.id)}
          >
            {substancia.nome}
          </Button>
        ))}
      </div>

      {comExemplos.map((substancia) => (
        <p key={substancia.id} className="text-medium-regular familia-texto-suave">
          {substancia.nome}: {substancia.exemplos}
        </p>
      ))}

      <div className="familia-secao" aria-live="polite">
        {pares.length > 1 && (
          <p className="text-medium-regular">
            Cada quadro compara duas substâncias, da mistura mais perigosa para a menos. Três ou mais substâncias juntas podem ser piores do que
            qualquer par mostra.
          </p>
        )}
        {pares.map((par) => (
          <article
            key={`${par.a}-${par.b}`}
            className={`familia-cartao${NIVEIS[par.nivel].grave ? " familia-cartao-alerta" : ""}`}
          >
            <Badge className="misturas-selo" color={NIVEIS[par.nivel].grave ? "warning" : "secondary"}>
              {NIVEIS[par.nivel].grave && <GlifoWarning />}
              {NIVEIS[par.nivel].rotulo}
            </Badge>
            <h2 className="header-small">
              {nomeDe(par.a)} com {nomeDe(par.b)}
            </h2>
            <p className="text-large">{par.acontece}</p>
            {par.sinais.length > 0 && (
              <>
                <h3 className="label-medium">Sinais de perigo</h3>
                <ul className="familia-lista text-large">
                  {par.sinais.map((sinal) => (
                    <li key={sinal}>{sinal}</li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="label-medium">O que fazer</h3>
            <p className="text-large">{par.fazer}</p>
          </article>
        ))}
      </div>

      <p className="text-medium-regular">{AVISO_TELEFONES}</p>
      <div className="familia-acoes">
        <ActionButton tamanho="medium" larguraTotal label="Ligar 192" icon="phone" href="tel:192" />
        <ActionButton tamanho="medium" larguraTotal label="Ligar 188" icon="phone" href="tel:188" />
        <Button variante="secondary" tamanho="medium" larguraTotal href="/profissionais?de=prumo">
          Ver psicólogos parceiros
        </Button>
        <Button variante="secondary" tamanho="medium" larguraTotal href="/profissionais/psiquiatras?de=prumo">
          Ver psiquiatras parceiros
        </Button>
      </div>
    </section>
  );
}
