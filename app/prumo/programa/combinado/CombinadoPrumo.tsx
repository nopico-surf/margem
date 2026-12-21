"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { dataLocal, DIAS, IDS_DIAS, type Dia } from "@/lib/familia/escala";
import { chamarApi } from "@/lib/prumo/auth-cliente";
import {
  avisosDoCombinado,
  ESCOLHAS_DO_AVISO,
  HREF_UBS_COMBINADO,
  MAXIMO_LIMITE,
  TEXTOS_COMBINADO_PRUMO as T,
  tiposDepoisDoAviso,
  type EscolhaDoAviso,
  type MedicoCombinado,
  type OpcoesDoCombinado,
  type TipoCombinado,
} from "@/lib/prumo/combinado";
import type { Familia } from "@/lib/prumo/diagnostico";
import { abrirFerramenta } from "@/lib/prumo/ferramentas-cliente";
import { recarregarSemGtm } from "@/lib/sem-medicao";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Combinado de dias (fila docs/prumo/P2-P4-fila.md, P3-T09, módulo 4). Os tipos e o aviso de abstinência saem de
// opcoesDoCombinado (lib/prumo/combinado.ts), pela rota. Aberta pelo módulo 4 e pelo "Rever meu combinado" do
// painel: vem preenchida com o combinado da semana ou, sem ele, com o anterior. O "Cumpri" de cada dia é no painel.
// Nenhum evento: a lista fechada da P3-T01 não tem um para o combinado.
//
// [PENDÊNCIA DO FUNDADOR] Texto de erro ao salvar: a fila não traz. Por ora o botão só volta a ficar disponível.

const ROTA = "/api/prumo/programa/combinado";

type Salvo = { semana_inicio: string; tipo: TipoCombinado; dias: Dia[]; limite: string | null; medico: MedicoCombinado | null };
type Lido = { opcoes: OpcoesDoCombinado; familias: Familia[]; atual: Salvo | null; anterior: Salvo | null };

export function CombinadoPrumo({ avisoAbstinencia, profissionais }: { avisoAbstinencia: string; profissionais: ProfissionalCadastrado[] }) {
  const router = useRouter();
  const [lido, setLido] = useState<Lido | null>(null);
  const [escolha, setEscolha] = useState<EscolhaDoAviso | null>(null);
  const [tipo, setTipo] = useState<TipoCombinado | null>(null);
  const [dias, setDias] = useState<Dia[]>([]);
  const [limite, setLimite] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [psiquiatras, setPsiquiatras] = useState(false);

  useEffect(() => {
    if (recarregarSemGtm()) return;
    let ativo = true;
    (async () => {
      const resposta = await abrirFerramenta(router, "/prumo/programa/combinado", `${ROTA}?hoje=${dataLocal()}`);
      if (!resposta) return;
      const dados = (await resposta.json()) as Lido;
      if (!ativo) return;
      // Preenchido com o da semana ou, a partir da segunda semana, com o anterior.
      const base = dados.atual ?? dados.anterior;
      const jaFalou = base?.medico === "ja_falei" ? ("ja_falei" as const) : null;
      if (dados.opcoes.avisoAntes && jaFalou) setEscolha(jaFalou);
      const visiveis = dados.opcoes.avisoAntes && !jaFalou ? [] : dados.opcoes.tipos;
      if (base && visiveis.includes(base.tipo)) {
        setTipo(base.tipo);
        setDias(base.dias);
        setLimite(base.limite ?? "");
      } else if (visiveis.length === 1) setTipo(visiveis[0]);
      setLido(dados);
    })();
    return () => {
      ativo = false;
    };
    // Só na abertura: o router não muda o que a leitura faz.
  }, []);

  if (!lido) return <EsqueletoFamilia />;

  const tipos = lido.opcoes.avisoAntes ? (escolha ? tiposDepoisDoAviso(escolha) : []) : lido.opcoes.tipos;
  const avisos = avisosDoCombinado(lido.familias, tipo);
  const medico: MedicoCombinado | null = escolha === "ja_falei" || escolha === "vou_falar" ? escolha : null;
  const podeSalvar = tipo === "medico" || (dias.length > 0 && (tipo === "sem_usar" || (tipo === "limite" && limite.trim().length > 0)));

  async function salvar(combinado: { tipo: TipoCombinado; dias: Dia[]; limite?: string; medico: MedicoCombinado | null }) {
    setSalvando(true);
    setSalvo(false);
    const resposta = await chamarApi(ROTA, { method: "POST", body: JSON.stringify({ combinado, hoje: dataLocal() }) }).catch(() => null);
    setSalvando(false);
    if (resposta?.ok) setSalvo(true);
  }

  function escolherDoAviso(opcao: EscolhaDoAviso) {
    setEscolha(opcao);
    setSalvo(false);
    const novos = tiposDepoisDoAviso(opcao);
    setTipo(novos.length === 1 ? novos[0] : tipo && novos.includes(tipo) ? tipo : null);
    // "Vou falar com um médico antes" grava o combinado `medico` desta semana na hora.
    if (opcao === "vou_falar") void salvar({ tipo: "medico", dias: [], medico: "vou_falar" });
  }

  function alternarDia(dia: Dia) {
    setSalvo(false);
    setDias((atuais) => (atuais.includes(dia) ? atuais.filter((item) => item !== dia) : IDS_DIAS.filter((id) => id === dia || atuais.includes(id))));
  }

  return (
    <section className="familia-secao">
      <h1 className="header-large">{T.titulo}</h1>
      <p className="text-large">{T.descricao}</p>

      {lido.opcoes.avisoAntes && (
        <div className="familia-cartao familia-cartao-alerta">
          <p className="text-large">{avisoAbstinencia}</p>
          <div className="familia-chips" role="group" aria-label={avisoAbstinencia}>
            {ESCOLHAS_DO_AVISO.map((opcao) => (
              <Button
                key={opcao}
                tamanho="small"
                redondo
                variante={escolha === opcao ? "primary" : "secondary"}
                aria-pressed={escolha === opcao}
                onClick={() => escolherDoAviso(opcao)}
              >
                {T.escolhasDoAviso[opcao]}
              </Button>
            ))}
          </div>
        </div>
      )}

      {tipos.length > 1 && (
        <div className="familia-chips" role="group" aria-label={T.titulo}>
          {tipos.map((opcao) => (
            <Button
              key={opcao}
              tamanho="small"
              redondo
              variante={tipo === opcao ? "primary" : "secondary"}
              aria-pressed={tipo === opcao}
              onClick={() => {
                setTipo(opcao);
                setSalvo(false);
              }}
            >
              {T.tipos[opcao]}
            </Button>
          ))}
        </div>
      )}

      {tipo && tipos.includes(tipo) && (
        <div className="familia-cartao">
          <h2 className="header-small">{T.tipos[tipo]}</h2>
          <p className="text-large">{T.apoios[tipo]}</p>

          {tipo === "medico" ? (
            <div className="familia-acoes">
              <Button variante="secondary" tamanho="small" onClick={() => setPsiquiatras(true)}>
                {T.verPsiquiatra}
              </Button>
              <Button variante="secondary" tamanho="small" href={HREF_UBS_COMBINADO} alvoExterno>
                {T.verUbs}
              </Button>
            </div>
          ) : (
            <div className="familia-chips escala-chips" role="group" aria-label={T.tipos[tipo]}>
              {DIAS.map((dia) => (
                <Button
                  key={dia.id}
                  tamanho="small"
                  redondo
                  variante={dias.includes(dia.id) ? "primary" : "secondary"}
                  aria-pressed={dias.includes(dia.id)}
                  onClick={() => alternarDia(dia.id)}
                >
                  {dia.rotulo}
                </Button>
              ))}
            </div>
          )}

          {tipo === "limite" && (
            <InputText
              id="combinado-limite"
              rotulo={T.limiteRotulo}
              value={limite}
              maxLength={MAXIMO_LIMITE}
              autoComplete="off"
              onChange={(valor) => {
                setLimite(valor);
                setSalvo(false);
              }}
            />
          )}
        </div>
      )}

      {psiquiatras && tipo === "medico" && (
        <CardProfissionais profissionais={profissionais} variante="home" especialidades={["psiquiatra"]} id="prumo-profissionais-combinado" origem="prumo-combinado" />
      )}

      {avisos.length > 0 && (
        <div className="familia-cartao">
          {avisos.map((aviso) => (
            <p key={aviso} className="text-large">
              {aviso}
            </p>
          ))}
        </div>
      )}

      {salvo && (
        <p className="text-large" role="status">
          {T.salvo}
        </p>
      )}
      {tipo && tipos.includes(tipo) && !(tipo === "medico" && escolha === "vou_falar" && salvo) && (
        <Button
          tamanho="medium"
          larguraTotal
          carregando={salvando}
          disabled={!podeSalvar}
          onClick={() => void salvar({ tipo, dias: tipo === "medico" ? [] : dias, limite: tipo === "limite" ? limite : undefined, medico: tipo === "medico" ? (medico ?? "vou_falar") : medico })}
        >
          {T.salvar}
        </Button>
      )}
    </section>
  );
}
