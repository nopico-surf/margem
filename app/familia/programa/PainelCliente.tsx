"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlifoCheckCircle, GlifoLock } from "@/components/icons/glifos";
import { DiasDaMeta } from "@/components/familia/DiasDaMeta";
import { CardProfissionais } from "@/components/conversa/CardProfissionais";
import { ActionButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { EsqueletoFamilia } from "@/components/familia/EsqueletoFamilia";
import { chamarApi } from "@/lib/familia/auth-cliente";
import { aplicarApelido } from "@/lib/familia/diagnostico";
import { dataLocal, diaMes, nomeDaArea, segundaDaSemana, TEXTOS_META, type Escala, type Meta } from "@/lib/familia/escala";
import { alternarDiaDaMeta } from "@/lib/familia/meta-cliente";
import { TEXTOS_FRASES, type FraseSalva } from "@/lib/familia/frases";
import { TEXTOS_VALORIZAR, type PlanoValorizar } from "@/lib/familia/valorizar";
import { nomeDoSalvo, PLANOS_B, TEXTOS_CONVITE, type Convite, type ProfissionalDoConvite } from "@/lib/familia/convite";
import { MODO_DEV_DISPONIVEL, vendaSimulada } from "@/lib/familia/dev";
import { primeiroPasso, TEXTOS_REDE, type Rede } from "@/lib/familia/rede";
import { hrefCentral } from "@/components/familia/EscolherPsicologo";
import { rotuloDoItemDevolvido, TEXTOS_DEVOLVER, type Devolver } from "@/lib/familia/devolver";
import { TEXTOS_DINHEIRO, type MedidaDoDinheiro } from "@/lib/familia/dinheiro";
import { TEXTOS_PROBLEMA } from "@/lib/familia/problema";
import { TEXTOS_CHECKIN } from "@/lib/familia/checkin";
import { TEXTOS_PLANO } from "@/lib/familia/plano-seguranca";
import { TEXTOS_AUTOLESAO_PESSOA } from "@/lib/familia/resultado";
import { dataDoModulo, fimDoPrazo, moduloChegou, podeDesistir } from "@/lib/familia/oferta";
import type { ProfissionalCadastrado } from "@/lib/supabase";

// Painel do programa (componentes-parte2, "Painel do programa"). Ordem dos blocos, só os que têm
// conteúdo: alertas fixos, "Esta semana" (módulo atual + sua meta), ferramentas, os 8 módulos e
// profissionais. Briefings M3 e M4: "Minhas frases" entra nas ferramentas e "Valorizar o que é bom" em
// "Esta semana". Briefing M5: "Meu convite" (profissional salvo, frase, plano B) também em "Esta semana".
// Briefing M7: "A sua rede de apoio" entra nas ferramentas. Briefing M6 (fila N13, T08): "Você vai devolver" e a
// medida do dinheiro entram em "Esta semana", e "Resolver um problema" nas ferramentas. Fila N13: o card da
// primeira sessão paga (T07), o plano de segurança (T09) e o link para as configurações e privacidade (T10).
// O card do check-in (T12) vem logo abaixo do título. Ficam de fora até a ferramenta existir: "Anotar". Também fora, até haver decisão:
// "Semana X de 8" e "Precisa de ajuda agora?".
//
// Compra e liberação semanal (briefing 01): sem compra, o módulo com cadeado (o 1 também, briefing
// 01b) leva à página de módulo bloqueado (com o banner de oferta); com compra, o módulo cuja semana não
// chegou mostra "Chega em DD/MM". Nos 14 dias depois da compra, o rodapé diz até quando dá pra pedir o
// dinheiro de volta e leva à tela do pedido (a devolução é feita à mão no Asaas). No localhost, como
// antes, todos os módulos abrem pra revisão, a menos que a venda simulada esteja ligada
// (lib/familia/dev.ts). Em produção, as contas de teste (FAMILIA_TESTADORES) também abrem todos.
// A seção "Ferramentas" só aparece com a mesma condição dos módulos (compra ou conta de teste).

// liberado: o servidor pode mandar o conteúdo (módulo 1 sempre; 2 a 8 com a liberação semanal).
export type ModuloDoPainel = {
  numero: number;
  titulo: string;
  descricao: string | null;
  liberado: boolean;
  bloqueadoEmModoSeguranca: boolean;
};

type Progresso = Record<string, { iniciado_em: string; concluido_em: string | null }>;
type Perfil = { acessoLiberado: boolean; compra: { plano: string; pagoEm: string } | null; testador?: boolean };
// ultimaEscala: criado_em da escala mais recente (o "Concluído em" da ferramenta), ou null.
type Dados = {
  apelido: string;
  safetyMode: boolean;
  // caution_mode do check-in ou caution_diagnostico (fila N15, T01), somados no servidor.
  cautela: boolean;
  // Risco da pessoa (fila N15, T02): os parágrafos do alerta (o mesmo bloco do resultado), nulo sem o
  // pessoa_autolesao_alerta, e o pessoa_autolesao_historico.
  alertaAutolesao: string[] | null;
  autolesaoHistorico: boolean;
  progresso: Progresso;
  meta: Meta | null;
  ultimaEscala: string | null;
  perfil: Perfil;
  travar: boolean;
  // Plano de valorizar (módulo 4) e quantas frases a pessoa reescreveu (módulo 3).
  plano: PlanoValorizar | null;
  frases: number;
  // Convite do módulo 5 (briefing M5).
  convite: Convite | null;
  // Rede de apoio do módulo 7 (briefing M7).
  rede: Rede | null;
  // Primeira sessão paga do plano com acompanhamento (fila N13, T07).
  sessao: { temDireito: boolean; escolha: { profissional_id: string; nome: string; realizada: boolean } | null };
  // Já existe plano de segurança guardado (fila N13, T09).
  temPlanoSeguranca: boolean;
  // Módulo 6 (fila N13, T08): o item escolhido para devolver e a medida do dinheiro da semana.
  devolver: (Devolver & { id: string }) | null;
  dinheiro: (MedidaDoDinheiro & { titulo: string | null }) | null;
  // Check-in semanal (fila N13, T12): se há um pendente e se o alerta do CVV está ligado.
  checkin: { pendente: boolean; selfHarmAlert: boolean };
};


async function lerJson<T>(caminho: string, padrao: T): Promise<T> {
  const resposta = await chamarApi(caminho);
  return resposta?.ok ? ((await resposta.json()) as T) : padrao;
}

export function PainelCliente({
  modulos,
  profissionais,
  todosProfissionais,
}: {
  modulos: ModuloDoPainel[];
  profissionais: ProfissionalDoConvite[];
  todosProfissionais: ProfissionalCadastrado[];
}) {
  const router = useRouter();
  const [dados, setDados] = useState<Dados | null>(null);
  const [retornoMeta, setRetornoMeta] = useState(false);

  useEffect(() => {
    (async () => {
      // Tudo ao mesmo tempo: cada rota confere o login sozinha, e esperar o diagnóstico antes das
      // outras somava uma ida e volta inteira. Sem sessão ou sem diagnóstico, o resto é descartado.
      const [diagnostico, progresso, meta, escalas, perfil, valorizar, frases, convite, rede, sessao, planoSeguranca, devolver, dinheiro, checkin] = await Promise.all([
        chamarApi("/api/familia/diagnostico"),
        lerJson<{ modulos: Progresso }>("/api/familia/progresso", { modulos: {} }),
        lerJson<{ meta: Meta | null }>("/api/familia/meta", { meta: null }),
        lerJson<{ escalas: Escala[] }>("/api/familia/escala", { escalas: [] }),
        lerJson<Perfil>("/api/familia/perfil", { acessoLiberado: false, compra: null }),
        lerJson<{ plano: PlanoValorizar | null }>("/api/familia/valorizar", { plano: null }),
        lerJson<{ frases: FraseSalva[] }>("/api/familia/frases", { frases: [] }),
        lerJson<{ convite: Convite | null }>("/api/familia/convite", { convite: null }),
        lerJson<{ rede: Rede | null }>("/api/familia/rede", { rede: null }),
        lerJson<Dados["sessao"]>("/api/familia/sessao", { temDireito: false, escolha: null }),
        lerJson<{ plano: unknown | null }>("/api/familia/plano-seguranca", { plano: null }),
        lerJson<{ devolver: Dados["devolver"] }>("/api/familia/devolver", { devolver: null }),
        lerJson<{ dinheiro: Dados["dinheiro"] }>("/api/familia/dinheiro", { dinheiro: null }),
        lerJson<Dados["checkin"]>("/api/familia/checkin", { pendente: false, selfHarmAlert: false }),
      ]);
      if (!diagnostico || diagnostico.status === 401) return router.replace("/familia/entrar");
      if (diagnostico.status === 404) return router.replace("/familia/diagnostico");
      if (!diagnostico.ok) return;
      // Tudo depois do resultado é pago (briefing 01b): sem compra e sem ser conta de teste, o painel não abre.
      if ((MODO_DEV_DISPONIVEL ? vendaSimulada() : !perfil.testador) && !perfil.acessoLiberado) return router.replace("/familia/resultado");
      const { resultado, apelido, cautela, pessoaAutolesaoHistorico } = (await diagnostico.json()) as {
        resultado: { safetyMode: boolean; alertaAutolesao?: string[] | null };
        apelido: string;
        cautela?: boolean;
        pessoaAutolesaoHistorico?: boolean;
      };
      setDados({
        apelido,
        safetyMode: resultado.safetyMode,
        cautela: Boolean(cautela),
        alertaAutolesao: resultado.alertaAutolesao ?? null,
        autolesaoHistorico: Boolean(pessoaAutolesaoHistorico),
        progresso: progresso.modulos,
        meta: meta.meta,
        ultimaEscala: escalas.escalas[0]?.criado_em ?? null,
        perfil,
        travar: MODO_DEV_DISPONIVEL ? vendaSimulada() : !perfil.testador,
        plano: valorizar.plano,
        frases: frases.frases.length,
        convite: convite.convite,
        rede: rede.rede,
        sessao,
        temPlanoSeguranca: Boolean(planoSeguranca.plano),
        devolver: devolver.devolver,
        dinheiro: dinheiro.dinheiro,
        checkin,
      });
    })();
  }, [router]);

  if (!dados) {
    return (
      <EsqueletoFamilia variante="painel" />
    );
  }

  const { apelido, safetyMode, cautela, alertaAutolesao, autolesaoHistorico, progresso, meta, ultimaEscala, perfil, travar, plano, frases, convite, rede, sessao, temPlanoSeguranca, devolver, dinheiro, checkin } = dados;
  const medidaAberta = dinheiro && !dinheiro.feita_em ? dinheiro : null;
  const mostrarSessao = sessao.temDireito && !sessao.escolha?.realizada;
  const redeConcluidaEm = primeiroPasso(rede);
  const temConvite = Boolean(convite && convite.passo > 0);
  const hoje = dataLocal();
  const modulo1ConcluidoEm = progresso[1]?.concluido_em ?? null;
  // Fila N15, T02: o cartão discreto só sem o alerta.
  const mostrarHistoricoAutolesao = !alertaAutolesao && autolesaoHistorico;

  // Em modo de segurança, os módulos marcados como bloqueados ficam guardados.
  const guardado = (modulo: ModuloDoPainel) => safetyMode && modulo.bloqueadoEmModoSeguranca;
  // Desde o briefing 01b o módulo 1 também pede compra (moduloChegou(1) é sempre verdadeiro).
  const chegou = (modulo: ModuloDoPainel) => !travar || (perfil.acessoLiberado && moduloChegou(modulo.numero, modulo1ConcluidoEm));
  const aberto = (modulo: ModuloDoPainel) => modulo.liberado && chegou(modulo) && !guardado(modulo);
  // Sem compra, o cadeado leva à página de módulo bloqueado, com a oferta.
  const levaAOferta = (modulo: ModuloDoPainel) => !aberto(modulo) && !guardado(modulo) && !perfil.acessoLiberado;
  // Com compra, a data em que o módulo chega (só quando o conteúdo já pode sair).
  const chegaEm = (modulo: ModuloDoPainel) => {
    if (!perfil.acessoLiberado || aberto(modulo) || guardado(modulo) || !modulo.liberado) return null;
    const data = dataDoModulo(modulo.numero, modulo1ConcluidoEm);
    return data ? diaMes(data.toISOString()) : null;
  };
  // As ferramentas são parte paga do programa (briefings 01b e 01c): sem compra, só os módulos com cadeado.
  const mostrarFerramentas = !travar || perfil.acessoLiberado;
  const mostrarReembolso = perfil.compra !== null && podeDesistir(perfil.compra.pagoEm);
  const concluido = (modulo: ModuloDoPainel) => Boolean(progresso[modulo.numero]?.concluido_em);
  const atual = modulos.find((modulo) => aberto(modulo) && !concluido(modulo));
  const algumGuardado = modulos.some(guardado);

  // Toque num dia da meta (briefing 00, item 6): marca ou desmarca. O retorno aparece quando marca.
  async function alternarDia(data: string) {
    const marcou = !meta?.dias_feitos.includes(data);
    const nova = await alternarDiaDaMeta(data, hoje);
    if (!nova) return;
    setDados((anterior) => (anterior ? { ...anterior, meta: nova } : anterior));
    setRetornoMeta(marcou);
  }

  // Toque num dia do plano de valorizar: mesma regra dos dias da meta.
  async function alternarDiaDoPlano(data: string) {
    const resposta = await chamarApi("/api/familia/valorizar", { method: "PATCH", body: JSON.stringify({ data, hoje }) });
    if (!resposta?.ok) return;
    const { plano: novo } = (await resposta.json()) as { plano: PlanoValorizar };
    setDados((anterior) => (anterior ? { ...anterior, plano: novo } : anterior));
  }

  async function concluirMedida(id: string) {
    const resposta = await chamarApi("/api/familia/dinheiro", { method: "PATCH", body: JSON.stringify({ id }) });
    if (!resposta?.ok) return;
    setDados((anterior) => (anterior && anterior.dinheiro ? { ...anterior, dinheiro: { ...anterior.dinheiro, feita_em: new Date().toISOString() } } : anterior));
  }

  return (
    <>
      <section className="familia-secao">
        <h1 className="header-large">Fôlego</h1>
      </section>

      {/* Alerta de risco da pessoa (fila N15, T02): fixo no topo, acima do check-in, com o mesmo texto e os
          mesmos botões do resultado. Desliga só pelo check-in (T03). */}
      {alertaAutolesao && (
        <section className="familia-secao">
          <div className="familia-cartao familia-cartao-alerta">
            <h2 className="header-medium">{TEXTOS_AUTOLESAO_PESSOA.painelTitulo}</h2>
            {alertaAutolesao.map((paragrafo) => (
              <p key={paragrafo} className="text-large">
                {aplicarApelido(paragrafo, apelido)}
              </p>
            ))}
            <div className="familia-acoes">
              <ActionButton label={TEXTOS_AUTOLESAO_PESSOA.ligar192} icon="phone" href="tel:192" />
              <ActionButton label={TEXTOS_AUTOLESAO_PESSOA.ligar188} icon="phone" href="tel:188" />
              <Button variante="secondary" tamanho="small" href="/profissionais">
                {TEXTOS_AUTOLESAO_PESSOA.verPsicologo}
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Check-in da semana e alerta do CVV (fila N13, T12). Nunca em vermelho e nunca "atrasado". */}
      {checkin.selfHarmAlert && (
        <section className="familia-secao">
          <div className="familia-cartao familia-cartao-alerta">
            <h2 className="header-medium">{TEXTOS_CHECKIN.painelAlertaTitulo}</h2>
            <p className="text-large">{TEXTOS_CHECKIN.painelAlertaTexto}</p>
            <Button tamanho="small" href="tel:188">
              {TEXTOS_CHECKIN.painelAlertaBotao}
            </Button>
          </div>
        </section>
      )}
      {checkin.pendente && (
        <section className="familia-secao">
          <div className="familia-cartao">
            <h2 className="header-medium">{TEXTOS_CHECKIN.painelTitulo}</h2>
            <p className="text-medium-regular familia-texto-suave">{TEXTOS_CHECKIN.painelApoio}</p>
            <Button tamanho="medium" larguraTotal href="/familia/programa/checkin">
              {TEXTOS_CHECKIN.painelBotao}
            </Button>
          </div>
        </section>
      )}

      {/* "Sua segurança vem primeiro" só em safety_mode; com cautela (do check-in ou do diagnóstico) e sem
          safety_mode, o mesmo cartão com o título "Um cuidado a mais" (fila N15, T01, item 7). No fim da seção,
          só com o histórico de risco da pessoa (sem o alerta), um cartão discreto, sem botão (fila N15, T02). */}
      {(safetyMode || cautela || mostrarHistoricoAutolesao) && (
        <section className="familia-secao">
          {(safetyMode || cautela) && (
            <div className="familia-cartao familia-cartao-alerta">
              <h2 className="header-medium">{safetyMode ? "Sua segurança vem primeiro" : "Um cuidado a mais"}</h2>
              <Button variante="secondary" tamanho="small" href="/familia/seguranca">
                Ver o que fazer em caso de risco
              </Button>
              <Button variante="secondary" tamanho="small" href="/familia/seguranca/plano">
                {temPlanoSeguranca ? TEXTOS_PLANO.cardComPlanoBotao : TEXTOS_PLANO.cardSemPlanoBotao}
              </Button>
            </div>
          )}
          {mostrarHistoricoAutolesao && (
            <div className="familia-cartao">
              <p className="text-large">{aplicarApelido(TEXTOS_AUTOLESAO_PESSOA.painelHistorico, apelido)}</p>
            </div>
          )}
        </section>
      )}

      {(atual || meta || plano || temConvite || mostrarSessao || devolver || medidaAberta) && (
        <section className="familia-secao">
          <h2 className="header-medium">Esta semana</h2>
          {atual && (
            <div className="familia-cartao">
              <span className="label-small-medium familia-texto-suave">Módulo {atual.numero}</span>
              <h3 className="header-small">{atual.titulo}</h3>
              <Button tamanho="medium" larguraTotal href={`/familia/programa/modulo/${atual.numero}`}>
                Continuar o módulo
              </Button>
            </div>
          )}
          {mostrarSessao && (
            <div className="familia-cartao">
              {sessao.escolha ? (
                <>
                  <h3 className="header-small">Sua primeira sessão: {sessao.escolha.nome}</h3>
                  <p className="text-large">A central de agendamento da Margem chama você no WhatsApp para combinar o horário.</p>
                  <Button variante="secondary" tamanho="small" href={hrefCentral(sessao.escolha.nome)} alvoExterno>
                    Chamar a central no WhatsApp
                  </Button>
                  <Button variante="transparent" tamanho="small" href="/familia/programa/sessao">
                    Trocar de psicólogo
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="header-small">Sua primeira sessão já está paga</h3>
                  <p className="text-large">Escolha o psicólogo parceiro que vai atender você.</p>
                  <Button variante="secondary" tamanho="small" href="/familia/programa/sessao">
                    Escolher o psicólogo
                  </Button>
                </>
              )}
            </div>
          )}
          {devolver && (
            <div className="familia-cartao">
              <span className="label-small-medium familia-texto-suave">{TEXTOS_DEVOLVER.painelRotulo}</span>
              <h3 className="header-small">{aplicarApelido(rotuloDoItemDevolvido(devolver.item, devolver.item_outro), apelido)}</h3>
              <Button variante="secondary" tamanho="small" href="/familia/programa/devolver">
                {TEXTOS_DEVOLVER.verEditar}
              </Button>
            </div>
          )}
          {medidaAberta && (
            <div className="familia-cartao">
              <span className="label-small-medium familia-texto-suave">{TEXTOS_DINHEIRO.painelRotulo}</span>
              <h3 className="header-small">{medidaAberta.titulo}</h3>
              <Button variante="secondary" tamanho="small" onClick={() => void concluirMedida(medidaAberta.id)}>
                {TEXTOS_DINHEIRO.concluir}
              </Button>
            </div>
          )}
          {meta && (
            <div className="familia-cartao">
              <h3 className="header-small">Sua meta</h3>
              <span className="label-small-medium familia-texto-suave">{nomeDaArea(meta.area)}</span>
              <p className="text-large">{meta.texto}</p>
              <DiasDaMeta
                dias={meta.dias}
                diasFeitos={meta.dias_feitos}
                semanaInicio={meta.semana_inicio ?? segundaDaSemana(hoje)}
                hoje={hoje}
                onAlternar={(data) => void alternarDia(data)}
              />
              <p className="text-medium-regular familia-texto-suave">Toque no dia para marcar que você cumpriu a meta.</p>
              {retornoMeta && (
                <p className="text-large" role="status">
                  {TEXTOS_META.feitoRetorno}
                </p>
              )}
              <Button variante="secondary" tamanho="small" href="/familia/programa/escala?etapa=editar">
                Ver e editar minha meta
              </Button>
            </div>
          )}
          {plano && (
            <div className="familia-cartao">
              <h3 className="header-small">{TEXTOS_VALORIZAR.painelTitulo}</h3>
              <ul className="familia-lista text-large">
                {plano.formas.map((forma) => (
                  <li key={forma}>{aplicarApelido(forma, apelido)}</li>
                ))}
              </ul>
              {plano.semana_inicio === segundaDaSemana(hoje) && (
                <>
                  <DiasDaMeta dias={plano.dias} diasFeitos={plano.feitos} semanaInicio={plano.semana_inicio} hoje={hoje} onAlternar={(data) => void alternarDiaDoPlano(data)} />
                  <p className="text-medium-regular familia-texto-suave">Quando você valorizar um momento bom, toque no dia.</p>
                </>
              )}
              <Button variante="secondary" tamanho="small" href="/familia/programa/valorizar">
                {TEXTOS_VALORIZAR.verEditar}
              </Button>
            </div>
          )}
          {convite && temConvite && (
            <div className="familia-cartao">
              <h3 className="header-small">{TEXTOS_CONVITE.painelTitulo}</h3>
              {convite.profissionais_salvos.length > 0 && (
                <ul className="familia-lista text-large">
                  {convite.profissionais_salvos.map((id) => {
                    const nome = nomeDoSalvo(id, profissionais);
                    return nome ? <li key={id}>{nome}</li> : null;
                  })}
                </ul>
              )}
              {convite.frase && <p className="text-large">{`"${convite.frase}"`}</p>}
              {convite.plano_b && <p className="text-medium-regular familia-texto-suave">{PLANOS_B.find((plano) => plano.id === convite.plano_b)?.titulo}</p>}
              <Button variante="secondary" tamanho="small" href="/familia/programa/convite/contar?origem=painel">
                {TEXTOS_CONVITE.painelContar}
              </Button>
            </div>
          )}
        </section>
      )}

      {mostrarFerramentas && (
      <section className="familia-secao">
        <h2 className="header-medium">Ferramentas</h2>
        <div className="familia-cartao">
          <h3 className="header-small">{TEXTOS_PROBLEMA.painelTitulo}</h3>
          <Button tamanho="small" href="/familia/programa/problema?novo=1">
            {TEXTOS_PROBLEMA.painelAbrir}
          </Button>
        </div>
        {frases > 0 && (
          <div className="familia-cartao">
            <h3 className="header-small">{TEXTOS_FRASES.tituloLista}</h3>
            <Button variante="secondary" tamanho="small" href="/familia/programa/frases?modulo=3&ver=1">
              {TEXTOS_FRASES.verMinhas}
            </Button>
          </div>
        )}
        <div className="familia-cartao">
          <h3 className="header-small">{TEXTOS_REDE.titulo}</h3>
          {redeConcluidaEm ? (
            <>
              <span className="familia-status label-small-medium" data-estado="feito">
                <GlifoCheckCircle size={20} color="var(--colors-status-success-500)" />
                Concluído em {diaMes(redeConcluidaEm)}
              </span>
              <div className="familia-exercicio-acoes">
                <Button variante="secondary" tamanho="small" href="/familia/programa/rede?ver=1&origem=painel">
                  {TEXTOS_REDE.verApoio}
                </Button>
                <Button variante="secondary" tamanho="small" href="/familia/programa/rede?origem=painel">
                  {TEXTOS_REDE.outroPasso}
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="familia-status label-small-medium">Não iniciado</span>
              <Button tamanho="small" href="/familia/programa/rede?origem=painel">
                {TEXTOS_REDE.escolher}
              </Button>
            </>
          )}
        </div>
        <div className="familia-cartao">
          <h3 className="header-small">Como está a sua vida</h3>
          {ultimaEscala ? (
            <>
              <span className="familia-status label-small-medium" data-estado="feito">
                <GlifoCheckCircle size={20} color="var(--colors-status-success-500)" />
                Concluído em {diaMes(ultimaEscala)}
              </span>
              <div className="familia-exercicio-acoes">
                <Button variante="secondary" tamanho="small" href="/familia/programa/escala?origem=painel&etapa=meta">
                  Ver e editar
                </Button>
                <Button variante="secondary" tamanho="small" href="/familia/programa/escala?origem=painel">
                  Fazer de novo
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="familia-status label-small-medium">Não iniciado</span>
              <Button tamanho="small" href="/familia/programa/escala?origem=painel">
                Dar notas para a minha vida
              </Button>
            </>
          )}
        </div>
      </section>
      )}

      <section className="familia-secao">
        <h2 className="header-medium">Os 8 módulos</h2>
        <ul className="painel-modulos">
          {modulos.map((modulo) => {
            const feitoEm = progresso[modulo.numero]?.concluido_em;
            const iniciado = Boolean(progresso[modulo.numero]);
            const conteudo = (
              <>
                <span className="label-small-medium familia-texto-suave" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {!aberto(modulo) && !chegaEm(modulo) && (
                    <span role="img" aria-label="Bloqueado" style={{ display: "inline-flex" }}>
                      <GlifoLock size={16} />
                    </span>
                  )}
                  Módulo {modulo.numero}
                </span>
                <span className="header-small painel-modulo-titulo">{modulo.titulo}</span>
                {modulo.descricao && <span className="text-medium-regular familia-texto-suave">{aplicarApelido(modulo.descricao, apelido)}</span>}
                {feitoEm && (
                  <span className="familia-status label-small-medium" data-estado="feito">
                    <GlifoCheckCircle size={20} color="var(--colors-status-success-500)" />
                    Concluído em {diaMes(feitoEm)}
                  </span>
                )}
                {!feitoEm && iniciado && aberto(modulo) && <span className="familia-status label-small-medium">Em andamento</span>}
                {!aberto(modulo) && chegaEm(modulo) && <span className="familia-status label-small-medium">Chega em {chegaEm(modulo)}</span>}
              </>
            );
            return (
              <li key={modulo.numero}>
                {aberto(modulo) ? (
                  <Link className="painel-modulo" data-atual={atual?.numero === modulo.numero} href={`/familia/programa/modulo/${modulo.numero}`}>
                    {conteudo}
                  </Link>
                ) : levaAOferta(modulo) ? (
                  <Link className="painel-modulo" data-bloqueado="true" href={`/familia/programa/modulo/${modulo.numero}`}>
                    {conteudo}
                  </Link>
                ) : (
                  <div className="painel-modulo" data-bloqueado="true">
                    {conteudo}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {algumGuardado && (
          <p className="text-medium-regular familia-texto-suave">Algumas partes ficam guardadas até você conversar com um profissional, para tudo acontecer com segurança.</p>
        )}
      </section>

      {/* Briefing M56: o carrossel no lugar do botão, com título que diz que a sessão é pro familiar. */}
      <CardProfissionais
        profissionais={todosProfissionais}
        variante="home"
        id="familia-profissionais"
        origem="programa-painel"
        titulo="Profissionais que podem atender você"
      />

      {/* Briefing 01b: enquanto o prazo corre, a linha de apoio e a tela de pedir o dinheiro de volta. */}
      {mostrarReembolso && perfil.compra && (
        <section className="familia-secao painel-reembolso">
          <p className="text-medium-regular familia-texto-suave">
            Você tem até {fimDoPrazo(perfil.compra.pagoEm)} para <Link className="painel-reembolso-link" href="/familia/programa/devolucao">pedir o dinheiro de volta</Link>.
          </p>
        </section>
      )}

      {/* Fila N13, T10: modo discreto, avisos e apagar a conta. */}
      <section className="familia-secao painel-reembolso">
        <p className="text-medium-regular familia-texto-suave">
          <Link className="painel-reembolso-link" href="/familia/programa/configuracoes">
            Abrir configurações e privacidade
          </Link>
        </p>
      </section>
    </>
  );
}
