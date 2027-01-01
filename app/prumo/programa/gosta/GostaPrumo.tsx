"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { focarCampoSemTeclado } from "@/lib/familia/campo";
import { MAXIMO_ITEM_GOSTA } from "@/lib/familia/valorizar";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { voltarTela } from "@/lib/voltar";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { GRUPOS_DE_IDEIAS_PRUMO, TEXTOS_GOSTA_PRUMO as T } from "@/lib/prumo/gosta";
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { recarregarSemGtm } from "@/lib/sem-medicao";

// "O que te faz bem" (fila docs/prumo/P2-P4-fila.md, P3-T13, item 3), cópia de GostaCliente do Fôlego: até 2
// coisas (6 a partir da semana 7), com as ideias todas abertas. Usada nos módulos 2 e 7 e no painel, então o voltar e o salvar devolvem a
// pessoa para a tela de onde veio. A lista não vai para a IA nem para o Mixpanel.
//
// Erro ao salvar: usa o texto falhaAoSalvar do painel (lib/prumo/painel.ts).

const ROTA = "/api/prumo/programa/gosta";

export function GostaPrumo() {
  const router = useRouter();
  const [lido, setLido] = useState(false);
  const [itens, setItens] = useState(["", ""]);
  const [maximo, setMaximo] = useState(2);
  const [usoDa, setUsoDa] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [verTodos, setVerTodos] = useState(false);
  const [tocouComTudoCheio, setTocouComTudoCheio] = useState(false);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(aba.aberta);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/gosta`, ROTA);
      if (!resposta || !ativo) return;
      const { gosta, maximo, usoDa } = (await resposta.json()) as { gosta: { itens: string[] } | null; maximo: number; usoDa?: string };
      if (!ativo) return;
      setMaximo(maximo);
      setUsoDa(usoDa ?? "");
      if (gosta) setItens(gosta.itens.length > 1 ? gosta.itens : [gosta.itens[0] ?? "", ""]);
      setLido(true);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura.
  }, []);

  if (!lido) return <EsqueletoFamilia />;

  const preenchidos = itens.filter((item) => item.trim()).length;
  const voltar = () => voltarTela(router, HREF_PAINEL_PRUMO);

  // Tocar numa ideia entra no primeiro campo vazio, ou abre mais um até o máximo. Com tudo cheio, não apaga nada.
  function usarIdeia(ideia: string) {
    const jaEscolhida = itens.findIndex((item) => item === ideia.slice(0, MAXIMO_ITEM_GOSTA));
    if (jaEscolhida !== -1) {
      setItens(itens.map((item, indice) => (indice === jaEscolhida ? "" : item)));
      return;
    }
    const vazio = itens.findIndex((item) => !item.trim());
    if (vazio !== -1) {
      mudar(vazio, ideia.slice(0, MAXIMO_ITEM_GOSTA));
      focarCampoSemTeclado(`gosta-${vazio + 1}`);
    } else if (itens.length < maximo) setItens([...itens, ideia.slice(0, MAXIMO_ITEM_GOSTA)]);
    else setTocouComTudoCheio(true);
  }

  function mudar(posicao: number, valor: string) {
    setItens(itens.map((item, indice) => (indice === posicao ? valor : item)));
  }

  async function salvar() {
    if (salvando) return;
    setSalvando(true);
    setFalhou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ dados: { itens } }) }).catch(() => null);
    setSalvando(false);
    if (resposta?.ok) aba.abrir();
    else setFalhou(true);
  }

  const grupo = (g: (typeof GRUPOS_DE_IDEIAS_PRUMO)[number]) => (
    <div key={g.id} className="escala-meta-grupo">
      <p className="label-medium-medium">{g.rotulo}</p>
      <div className="familia-chips escala-chips">
        {g.ideias.map((ideia) => (
          <Button key={ideia} tamanho="small" redondo variante="secondary" onClick={() => usarIdeia(ideia)}>
            {itens.includes(ideia.slice(0, MAXIMO_ITEM_GOSTA)) ? `✓ ${ideia}` : ideia}
          </Button>
        ))}
      </div>
    </div>
  );

  return (
    <section className="familia-pergunta apoio-com-rodape">
      {/* Não usa VoltarPrumo: aqui o voltar é history.back (a tela abre dos módulos 2 e 7 e do painel). */}
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar" onClick={voltar}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{T.titulo}</h1>
        <p className="text-large">{T.intro(maximo)}</p>
        {usoDa && <p className="text-large">{T.usoDa(usoDa)}</p>}
      </header>

      <p className="text-medium-regular familia-texto-suave">{T.sugestoes}</p>
      <div className="apoio-contador" role="status">
        <p className="label-medium-medium">{T.contador(preenchidos, maximo)}</p>
        {tocouComTudoCheio && preenchidos === maximo && <p className="text-medium-regular familia-texto-suave">{T.jaEscolheuTudo(maximo)}</p>}
      </div>
      {GRUPOS_DE_IDEIAS_PRUMO.slice(0, verTodos ? undefined : 2).map(grupo)}
      {!verTodos && (
        <Button variante="secondary" tamanho="medium" larguraTotal onClick={() => setVerTodos(true)}>
          {T.verMais}
        </Button>
      )}

      <div className="escala-meta-grupo">
        {itens.map((item, indice) => (
          <InputText
            key={indice}
            id={`gosta-${indice + 1}`}
            rotulo={[T.campoRotulo, T.campoRotulo2][indice] ?? T.campoRotuloOutra}
            descricao={indice === 0 ? T.campoDica : undefined}
            value={item}
            maxLength={MAXIMO_ITEM_GOSTA}
            autoComplete="off"
            onChange={(valor) => mudar(indice, valor)}
          />
        ))}
        {itens.length < maximo && (
          <div>
            <Button variante="transparent" tamanho="medium" semPadding onClick={() => setItens([...itens, ""])}>
              {T.maisCampo}
            </Button>
          </div>
        )}
        {preenchidos === 1 && <p className="text-medium-regular familia-texto-suave">{T.maisUma}</p>}
      </div>

      {volta?.(true)}

      {/* No celular o botão fica no painel fixo; do tablet para cima, aqui dentro da página. */}
      <div className="bv-continuar">
        <div className="painel-inferior-acoes apoio-salvar">
          {falhou && (
            <p className="text-small-regular familia-erro" role="alert">
              {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
            </p>
          )}
          <Button tamanho="medium" larguraTotal disabled={preenchidos === 0} carregando={salvando} onClick={salvar}>
            {T.salvar}
          </Button>
        </div>
      </div>

      <PainelInferior
        variante="continuar"
        visivel
        texto={T.salvar}
        desabilitado={preenchidos === 0}
        carregando={salvando}
        erro={falhou ? TEXTOS_PAINEL_PRUMO.falhaAoSalvar : undefined}
        onContinuar={salvar}
      />
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.gosta} rotuloIr="Voltar ao início" hrefIr={HREF_PAINEL_PRUMO} onFechar={aba.fechar} />
    </section>
  );
}
