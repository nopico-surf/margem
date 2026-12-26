"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { VoltarPrumo } from "@/components/prumo/VoltarPrumo";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { ehFicha, FICHAS, MAXIMO_LINHAS, MAXIMO_TEXTO_FICHA, sanitizarFicha, textosDaFicha, type CampoDaFicha, type DadosDaFicha, type IdDaFicha } from "@/lib/prumo/fichas";
import { HREFS_PAINEL_PRUMO, TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { TEXTOS_VONTADE_PRUMO } from "@/lib/prumo/plano-vontade";
import { temTermoDeRisco } from "@/lib/prumo/risco";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { voltarTela } from "@/lib/voltar";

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
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [risco, setRisco] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `/prumo/programa/ficha?id=${id}`, `${ROTA}?id=${id}`);
      if (!resposta || !ativo) return;
      const lidos = ((await resposta.json()) as { dados: DadosDaFicha | null }).dados;
      if (ativo) setDados(lidos ?? {});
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

  async function salvar() {
    if (!preenchida) return;
    setSalvando(true);
    setFalhou(false);
    setRisco(textosDaFicha(preenchida).some(temTermoDeRisco));
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ id, dados: preenchida }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setFalhou(true);
    setSalvo(true);
  }

  function desenhar(campo: CampoDaFicha) {
    if (campo.tipo === "texto") {
      return (
        <InputText
          key={campo.id}
          id={`ficha-${campo.id}`}
          rotulo={campo.rotulo}
          descricao={campo.dica}
          value={(dados?.[campo.id] as string | undefined) ?? ""}
          maxLength={MAXIMO_TEXTO_FICHA}
          autoComplete="off"
          onChange={(valor) => mudar(campo.id, valor)}
        />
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
    return (
      <div key={campo.id} className="familia-secao">
        <p className="label-medium-medium">{campo.rotulo}</p>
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
          <Button variante="transparent" tamanho="medium" larguraTotal onClick={() => mudar(campo.id, [...linhas, {}])}>
            Adicionar linha
          </Button>
        )}
      </div>
    );
  }

  return (
    <section className="familia-pergunta">
      <VoltarPrumo href={FERRAMENTAS} rotulo="Voltar" />
      <header className="familia-titulo">
        <h1 className="header-large">{ficha.titulo}</h1>
        <p className="text-large">{ficha.apoio}</p>
      </header>

      {campos.map(desenhar)}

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
          <Button tamanho="medium" larguraTotal onClick={() => voltarTela(router, FERRAMENTAS)}>
            Voltar
          </Button>
        </>
      ) : (
        <Button tamanho="medium" larguraTotal disabled={!preenchida} carregando={salvando} onClick={() => void salvar()}>
          Salvar
        </Button>
      )}
    </section>
  );
}
