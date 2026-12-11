"use client";

import { useState } from "react";
import { FiltroEspecialidade } from "@/components/conversa/FiltroEspecialidade";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import {
  ABAS,
  ROTULO_MOTIVO,
  ROTULO_PROCURA,
  formatarWhatsapp,
  profissionaisParaEncaminhar,
  type AcoesPacientes,
  type NovoContato,
  type PacienteAdmin,
  type ProfissionalAdmin,
  type Resultado,
} from "@/lib/pacientes/admin";
import {
  MOTIVOS_NAO_FECHOU,
  OBSERVACAO_MAX,
  PAUSA_MAX_DIAS,
  PROCURAS,
  type MotivoNaoFechou,
  type Procura,
  type StatusPaciente,
} from "@/lib/pacientes/regras";
import { normalizarWhatsapp } from "@/lib/pacientes/whatsapp";

// Formulários da tela /admin/pacientes (fila docs/pacientes/P1-fila.md, T07): cadastrar e editar contato,
// encaminhar, marcar como não fechou e mudar status. As escolhas são o `button-select` do Figma.

const PLACEHOLDER_OBSERVACAO = "Só o prático, como horário ou forma de contato. Nada do que a pessoa contou sobre a saúde.";
// O mesmo texto da /pagar/<slug> (T03).
const ERRO_WHATSAPP = "Confere o número: precisa ter DDD e 8 ou 9 dígitos.";

const OPCOES_MOTIVO = MOTIVOS_NAO_FECHOU.map((valor) => ({ valor, rotulo: ROTULO_MOTIVO[valor] }));
const OPCOES_PROCURA = PROCURAS.map((valor) => ({ valor, rotulo: ROTULO_PROCURA[valor] }));
const OPCOES_STATUS = [...ABAS];

function Observacao({ id, value, onChange }: { id: string; value: string; onChange: (valor: string) => void }) {
  return (
    <InputText
      id={id}
      rotulo="Observação"
      value={value}
      onChange={onChange}
      placeholder={PLACEHOLDER_OBSERVACAO}
      maxLength={OBSERVACAO_MAX}
      autoComplete="off"
    />
  );
}

// Com `paciente`, o mesmo formulário edita o cadastro dele.
export function FormularioContato({
  paciente,
  enviando,
  onSalvar,
  onVoltar,
}: {
  paciente?: PacienteAdmin;
  enviando: boolean;
  onSalvar: (dados: NovoContato) => void;
  onVoltar: () => void;
}) {
  const [nome, setNome] = useState(paciente?.nome ?? "");
  const [whatsapp, setWhatsapp] = useState(paciente ? formatarWhatsapp(paciente.whatsapp) : "");
  const [saiuDoWhatsapp, setSaiuDoWhatsapp] = useState(false);
  const [procura, setProcura] = useState<Procura | "">(paciente?.procura ?? "");
  const [observacao, setObservacao] = useState(paciente?.observacao ?? "");
  // O cadastro novo e a edição podem estar abertos juntos: ids diferentes.
  const id = paciente ? `admin-editar-${paciente.id}` : "admin-contato";
  const valido = normalizarWhatsapp(whatsapp) !== null;

  return (
    <div className="admin-painel">
      <InputText id={`${id}-nome`} rotulo="Nome" value={nome} onChange={setNome} maxLength={120} autoComplete="off" />
      <InputText
        id={`${id}-whatsapp`}
        rotulo="WhatsApp com DDD"
        inputMode="tel"
        value={whatsapp}
        onChange={setWhatsapp}
        onBlur={() => setSaiuDoWhatsapp(true)}
        erro={saiuDoWhatsapp && !valido ? ERRO_WHATSAPP : undefined}
        maxLength={25}
        autoComplete="off"
      />
      <div className="admin-grupo">
        <p className="label-small-medium">O que procura</p>
        <FiltroEspecialidade
          opcoes={OPCOES_PROCURA}
          selecionada={procura as Procura}
          onChange={(valor) => setProcura(valor === procura ? "" : valor)}
        />
      </div>
      <Observacao id={`${id}-observacao`} value={observacao} onChange={setObservacao} />
      <div className="admin-botoes">
        <Button
          tamanho="small"
          carregando={enviando}
          disabled={nome.trim() === "" || !valido}
          onClick={() => onSalvar({ nome, whatsapp, procura: procura || null, observacao })}
        >
          {paciente ? "Salvar alterações" : "Cadastrar contato"}
        </Button>
        <Button tamanho="small" variante="transparent" onClick={onVoltar}>
          Voltar
        </Button>
      </div>
    </div>
  );
}

export type TipoPainel = "encaminhar" | "nao_fechou" | "status";

const TITULO_PAINEL: Record<TipoPainel, string> = {
  encaminhar: "Encaminhar",
  nao_fechou: "Marcar como não fechou",
  status: "Mudar status",
};

// "AAAA-MM-DD" somado de dias, sem fuso.
function somarDias(dia: string, dias: number): string {
  return new Date(Date.parse(dia) + dias * 86_400_000).toISOString().slice(0, 10);
}

export function PainelAcao({
  tipo,
  paciente,
  profissionais,
  hoje,
  enviando,
  acoes,
  onEnviar,
  onVoltar,
}: {
  tipo: TipoPainel;
  paciente: PacienteAdmin;
  profissionais: ProfissionalAdmin[];
  hoje: string;
  enviando: boolean;
  acoes: AcoesPacientes;
  onEnviar: (acao: () => Promise<Resultado>) => void;
  onVoltar: () => void;
}) {
  const [profissionalId, setProfissionalId] = useState("");
  const [status, setStatus] = useState<StatusPaciente | "">("");
  const [motivo, setMotivo] = useState<MotivoNaoFechou | "">("");
  const [motivoLivre, setMotivoLivre] = useState("");
  const [pausaAte, setPausaAte] = useState("");
  const [observacao, setObservacao] = useState(paciente.observacao ?? "");

  const amanha = somarDias(hoje, 1);
  const ultimoDiaDePausa = somarDias(hoje, PAUSA_MAX_DIAS);
  const pausaValida = pausaAte >= amanha && pausaAte <= ultimoDiaDePausa;

  const pronto =
    tipo === "encaminhar"
      ? profissionalId !== ""
      : tipo === "nao_fechou"
        ? motivo !== ""
        : status !== "" && (status !== "nao_fechou" || motivo !== "") && (status !== "pausa" || pausaValida);

  function enviar() {
    if (tipo === "encaminhar") return onEnviar(() => acoes.encaminhar(paciente.id, profissionalId));
    if (tipo === "nao_fechou") {
      if (motivo === "") return;
      return onEnviar(() => acoes.marcarNaoFechou(paciente.id, motivo, observacao));
    }
    if (status === "") return;
    return onEnviar(() =>
      acoes.mudarStatus(paciente.id, status, status === "nao_fechou" ? motivo : motivoLivre, status === "pausa" ? pausaAte : ""),
    );
  }

  const escolhaDeMotivo = (
    <div className="admin-grupo">
      <p className="label-small-medium">Motivo</p>
      <FiltroEspecialidade opcoes={OPCOES_MOTIVO} selecionada={motivo as MotivoNaoFechou} onChange={setMotivo} />
    </div>
  );

  return (
    <div className="admin-painel">
      {tipo === "encaminhar" && (
        <div className="admin-grupo">
          <p className="label-small-medium">Profissional</p>
          <FiltroEspecialidade
            opcoes={profissionaisParaEncaminhar(profissionais, paciente.procura).map((profissional) => ({
              valor: profissional.id,
              rotulo: profissional.nome,
            }))}
            selecionada={profissionalId}
            onChange={setProfissionalId}
          />
        </div>
      )}

      {tipo === "nao_fechou" && (
        <>
          {escolhaDeMotivo}
          <Observacao id={`admin-observacao-${paciente.id}`} value={observacao} onChange={setObservacao} />
        </>
      )}

      {tipo === "status" && (
        <>
          <FiltroEspecialidade opcoes={OPCOES_STATUS} selecionada={status as StatusPaciente} onChange={setStatus} />
          {status === "nao_fechou" && escolhaDeMotivo}
          {status === "pausa" && (
            <InputText
              id={`admin-pausa-${paciente.id}`}
              rotulo="Até quando vai a pausa?"
              tipo="date"
              min={amanha}
              max={ultimoDiaDePausa}
              value={pausaAte}
              onChange={setPausaAte}
            />
          )}
          {status !== "" && status !== "nao_fechou" && (
            <InputText
              id={`admin-motivo-${paciente.id}`}
              rotulo="Motivo"
              value={motivoLivre}
              onChange={setMotivoLivre}
              maxLength={OBSERVACAO_MAX}
              autoComplete="off"
            />
          )}
        </>
      )}

      <div className="admin-botoes">
        <Button tamanho="small" carregando={enviando} disabled={!pronto} onClick={enviar}>
          {TITULO_PAINEL[tipo]}
        </Button>
        <Button tamanho="small" variante="transparent" onClick={onVoltar}>
          Voltar
        </Button>
      </div>
    </div>
  );
}
