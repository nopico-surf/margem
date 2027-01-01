"use client";

import { useVoltaExercicio } from "@/lib/prumo/volta-exercicio";
import { PainelInferior } from "@/components/ui/PainelInferior";
import { TEXTOS_CONCLUIDO_PRUMO } from "@/lib/prumo/concluido";
import { useAbaConcluida } from "@/lib/prumo/use-aba-concluida";
import { textoDeAbstinencia } from "@/lib/prumo/resultado";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { GlifoArrowBack } from "@/components/icons/glifos";
import { Button } from "@/components/ui/Button";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import { TEXTOS_PAINEL_PRUMO } from "@/lib/prumo/painel";
import { HREF_PAINEL_PRUMO } from "@/lib/prumo/config";
import { ROTULOS_META_PRUMO } from "@/lib/prumo/configuracoes";
import { OPCOES_META_PRUMO, TEXTOS_TELA_META_PRUMO as T } from "@/lib/prumo/escala";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { idProfissionaisPrumo, rolarAoCarrossel, TextoComLinks } from "@/components/prumo/LinkProfissional";
import type { ProfissionalCadastrado } from "@/lib/supabase";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import type { MetaPrumo as Meta } from "@/lib/prumo/painel";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import { voltarTela } from "@/lib/voltar";

// Meta do programa (fila docs/prumo/P2-P4-fila.md, P3-T07): a mesma rota do ":::escolha id=meta" do módulo 1.
// Pré-seleciona a meta atual ou a sugestão do diagnóstico. O aviso de abstinência não bloqueia o salvar.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/meta";

export function MetaPrumo({ avisoAbstinencia, profissionais }: { avisoAbstinencia: string; profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const [dados, setDados] = useState<{ abstinenciaAlerta: boolean; familias: string[] } | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [naoSalvou, setNaoSalvou] = useState(false);
  const [salva, setSalva] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);
  const aba = useAbaConcluida();
  const volta = useVoltaExercicio(aba.aberta);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, `${HREF_PAINEL_PRUMO}/meta`, ROTA);
      if (!resposta || !ativo) return;
      const lidos = (await resposta.json()) as { meta: Meta | null; abstinenciaAlerta: boolean; familias: string[] };
      if (!ativo) return;
      setMeta(lidos.meta);
      setDados(lidos);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!dados) return <EsqueletoFamilia />;

  async function salvar() {
    if (!meta) return;
    setSalvando(true);
    setNaoSalvou(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ meta }) }).catch(() => null);
    setSalvando(false);
    if (!resposta?.ok) return setNaoSalvou(true);
    setSalva(true);
    aba.abrir();
  }

  const avisar = dados.abstinenciaAlerta && (meta === "parar" || meta === "diminuir");

  return (
    <section className="familia-pergunta">
      <div className="familia-pergunta-topo">
        <button className="familia-voltar" type="button" aria-label="Voltar ao programa" onClick={() => voltarTela(router, HREF_PAINEL_PRUMO)}>
          <GlifoArrowBack size={24} />
        </button>
      </div>
      <header className="familia-titulo">
        <h1 className="header-large">{T.titulo}</h1>
        <p className="text-large">{T.descricao}</p>
      </header>

      <div className="familia-chips" role="group" aria-label={T.titulo}>
        {OPCOES_META_PRUMO.map((opcao) => (
          <Button
            key={opcao}
            tamanho="small"
            redondo
            variante={meta === opcao ? "primary" : "secondary"}
            onClick={() => {
              setMeta(opcao);
              setSalva(false);
            }}
          >
            {ROTULOS_META_PRUMO[opcao]}
          </Button>
        ))}
      </div>

      {avisar && (
        <div className="familia-cartao familia-cartao-alerta">
          <p className="text-large">
            <TextoComLinks
              texto={textoDeAbstinencia(avisoAbstinencia, dados.familias)}
              aoAbrir={(especialidade) => {
                setPsiquiatras(true);
                rolarAoCarrossel(idProfissionaisPrumo(especialidade));
              }}
            />
          </p>
        </div>
      )}
      {psiquiatras && (
        <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psiquiatra"]} id={idProfissionaisPrumo("psiquiatra")} origem="prumo-meta" />
      )}

      {naoSalvou && (
        <p className="text-small-regular familia-erro" role="alert">
          {TEXTOS_PAINEL_PRUMO.falhaAoSalvar}
        </p>
      )}
      <Button tamanho="medium" larguraTotal disabled={!meta} carregando={salvando} onClick={() => void salvar()}>
        {T.salvar}
      </Button>
      {salva && (
        <p className="text-large" role="status">
          {T.salva}
        </p>
      )}
      {volta?.(true)}
      <PainelInferior botoes={volta?.()} variante="concluido" visivel={aba.aberta} {...TEXTOS_CONCLUIDO_PRUMO.meta} rotuloIr="Voltar ao início" hrefIr={HREF_PAINEL_PRUMO} onFechar={aba.fechar} />
    </section>
  );
}
