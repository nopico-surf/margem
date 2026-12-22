"use client";

import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { SideMenu } from "@/components/layout/SideMenu";
import { Footer } from "@/components/layout/Footer";
import { CardHeader } from "@/components/conversa/CardHeader";
import { ContainerConteudo } from "@/components/conversa/ContainerConteudo";
import { IconeAgendarWhatsapp, IconeConfirmado } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { InputText } from "@/components/ui/InputText";
import { LoaderTela } from "@/components/ui/LoaderTela";
import { normalizarCpfCnpj } from "@/lib/apoio/documento";
import { CONTATOS } from "@/lib/contatos";

// Cadastro do profissional pra receber o pagamento das consultas pela Margem (app/api/consulta/subconta).
// O token vem depois do "#", como no /plano. Os campos são os que o Asaas exige pra criar a conta do
// profissional (POST /accounts), mais a chave Pix do repasse. Quem já tem conta vê o link inválido e pede
// qualquer alteração pelo WhatsApp.
// Nada daqui fica no navegador depois de enviado. Página sem medição.

const ROTA = "/receber";
const LINK_WHATSAPP = CONTATOS.find((contato) => contato.tipo === "whatsapp")!.href;

type Etapa = "carregando" | "formulario" | "enviado" | "link_invalido";
type Campo =
  | "cpfCnpj"
  | "email"
  | "nascimento"
  | "tipoEmpresa"
  | "celular"
  | "rendaMensal"
  | "cep"
  | "endereco"
  | "numero"
  | "complemento"
  | "bairro"
  | "chavePix";

const TIPOS_EMPRESA = [
  { valor: "MEI", rotulo: "MEI" },
  { valor: "LIMITED", rotulo: "LTDA" },
  { valor: "INDIVIDUAL", rotulo: "Empresa individual" },
  { valor: "ASSOCIATION", rotulo: "Associação" },
] as const;

const TIPOS_CHAVE = [
  { valor: "CPF", rotulo: "CPF" },
  { valor: "CNPJ", rotulo: "CNPJ" },
  { valor: "EMAIL", rotulo: "E-mail" },
  { valor: "PHONE", rotulo: "Celular" },
  { valor: "EVP", rotulo: "Chave aleatória" },
] as const;

const ERROS: Record<Campo, string> = {
  cpfCnpj: "Não conseguimos conferir esse CPF ou CNPJ. Confira os números e tente de novo.",
  email: "Não conseguimos reconhecer esse e-mail. Confira se ele está completo, com @.",
  nascimento: "Escreva a data no formato dia/mês/ano, como 15/03/1985.",
  tipoEmpresa: "Escolha o tipo da empresa.",
  celular: "Escreva o celular com DDD, só números.",
  rendaMensal: "Escreva um valor aproximado, só números.",
  cep: "O CEP tem 8 números.",
  endereco: "Escreva a rua.",
  numero: "Escreva o número.",
  complemento: "",
  bairro: "Escreva o bairro.",
  chavePix: "Não conseguimos conferir essa chave Pix. Confira o tipo e a chave.",
};

const ERRO_INDISPONIVEL = "Não foi possível enviar agora. Tente de novo daqui a alguns minutos.";
const ERRO_RECUSADO = "O sistema de pagamento não aceitou esses dados. Confira e tente de novo, ou fale com a gente pelo WhatsApp.";

const ERRO_SEM_CONFIRMACAO = "Não recebemos a confirmação do Asaas. Não envie de novo e fale com a gente pelo WhatsApp.";
const ERRO_EMAIL_EM_USO = "Esse e-mail já tem conta no Asaas. Use outro e-mail ou fale com a gente pelo WhatsApp.";
const ERRO_DOCUMENTO_EM_USO = "Esse CPF ou CNPJ já tem conta no Asaas. Fale com a gente pelo WhatsApp para usar a conta que você já tem.";

const ERRO_CEP_NAO_ENCONTRADO ="Não encontramos esse CEP. Confira os números e tente de novo.";

// O Asaas recusa CEP que não existe, e só no envio. Aqui o campo confere antes, no ViaCEP (vai só o CEP).
// Serviço fora do ar ou lento não trava o cadastro: nesses casos vale como existente.
async function cepExiste(cep: string) {
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(5000) });
    if (!resposta.ok) return true;
    const corpo = (await resposta.json()) as { erro?: unknown };
    return !corpo.erro;
  } catch {
    return true;
  }
}

// dd/mm/aaaa pra aaaa-mm-dd.
function dataIso(texto: string) {
  const partes = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return partes ? `${partes[3]}-${partes[2]}-${partes[1]}` : "";
}

function mascaraData(texto: string) {
  const d = texto.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export function ReceberCliente() {
  const [etapa, setEtapa] = useState<Etapa>("carregando");
  const [menuAberto, setMenuAberto] = useState(false);
  const [token, setToken] = useState("");
  const [nome, setNome] = useState("");
  const [valores, setValores] = useState<Record<Campo, string>>({
    cpfCnpj: "",
    email: "",
    nascimento: "",
    tipoEmpresa: "",
    celular: "",
    rendaMensal: "",
    cep: "",
    endereco: "",
    numero: "",
    complemento: "",
    bairro: "",
    chavePix: "",
  });
  const [tipoChave, setTipoChave] = useState<string>("");
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Sem resposta do envio, a conta pode ter sido criada: o aviso fica e o botão trava.
  const [semConfirmacao, setSemConfirmacao] = useState(false);
  const enviandoRef = useRef(false);
  // O CEP que está no campo agora: a resposta do ViaCEP sobre um CEP já trocado é ignorada.
  const cepRef = useRef("");

  // O token vem depois do "#". Lido uma vez, na abertura.
  useEffect(() => {
    const doEndereco = decodeURIComponent(window.location.hash.slice(1)).trim();
    if (!doEndereco) {
      setEtapa("link_invalido");
      return;
    }
    setToken(doEndereco);
    (async () => {
      try {
        const resposta = await fetch("/api/consulta/subconta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: doEndereco, consultar: true }),
        });
        const corpo = (await resposta.json().catch(() => null)) as { nome?: string; email?: string | null } | null;
        if (!resposta.ok || !corpo?.nome) {
          setEtapa("link_invalido");
          return;
        }
        setNome(corpo.nome);
        if (corpo.email) setValores((atuais) => ({ ...atuais, email: corpo.email ?? "" }));
        setEtapa("formulario");
      } catch {
        setEtapa("link_invalido");
      }
    })();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [etapa]);

  const documento = normalizarCpfCnpj(valores.cpfCnpj);
  const pessoaJuridica = valores.cpfCnpj.replace(/\D/g, "").length === 14;

  function mudar(campo: Campo, texto: string) {
    let valor = texto;
    if (campo === "cpfCnpj" || campo === "celular" || campo === "cep" || campo === "rendaMensal") valor = texto.replace(/\D/g, "");
    if (campo === "nascimento") valor = mascaraData(texto);
    if (campo === "cep") cepRef.current = valor;
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    if (erroGeral && !semConfirmacao) setErroGeral("");
  }

  function conferir(campo: Campo, texto = valores[campo]): boolean {
    const t = texto.trim();
    switch (campo) {
      case "cpfCnpj":
        return normalizarCpfCnpj(t) !== null;
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
      case "nascimento":
        return pessoaJuridica || dataIso(t) !== "";
      case "tipoEmpresa":
        return !pessoaJuridica || t !== "";
      case "celular":
        return /^\d{11}$/.test(t);
      case "rendaMensal":
        return /^\d+$/.test(t) && Number(t) > 0;
      case "cep":
        return /^\d{8}$/.test(t);
      case "complemento":
        return true;
      case "chavePix":
        return t !== "" && tipoChave !== "";
      default:
        return t !== "";
    }
  }

  function aoSair(campo: Campo) {
    if (valores[campo].trim() === "") return;
    if (!conferir(campo)) {
      setErros((atuais) => ({ ...atuais, [campo]: ERROS[campo] }));
      return;
    }
    if (campo !== "cep") return;
    const cep = valores.cep;
    cepExiste(cep).then((existe) => {
      if (!existe && cepRef.current === cep) setErros((atuais) => ({ ...atuais, cep: ERRO_CEP_NAO_ENCONTRADO }));
    });
  }

  function travarSemConfirmacao() {
    setSemConfirmacao(true);
    setErroGeral(ERRO_SEM_CONFIRMACAO);
  }

  async function enviar() {
    if (enviandoRef.current || semConfirmacao) return;
    const campos: Campo[] = ["cpfCnpj", "email", "nascimento", "tipoEmpresa", "celular", "rendaMensal", "cep", "endereco", "numero", "bairro", "chavePix"];
    const invalidos = campos.filter((campo) => !conferir(campo));
    if (invalidos.length > 0) {
      setErros(Object.fromEntries(invalidos.map((campo) => [campo, ERROS[campo]])));
      return;
    }
    enviandoRef.current = true;
    setEnviando(true);
    setErros({});
    setErroGeral("");
    // Já sem internet antes de enviar: nada saiu daqui, pode tentar de novo.
    if (!navigator.onLine) {
      setErroGeral(ERRO_INDISPONIVEL);
      enviandoRef.current = false;
      setEnviando(false);
      return;
    }
    try {
      // Quem toca em enviar direto do campo não espera a conferência da saída.
      if (!(await cepExiste(valores.cep))) {
        setErros({ cep: ERRO_CEP_NAO_ENCONTRADO });
        return;
      }
      const resposta = await fetch("/api/consulta/subconta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          cpfCnpj: documento,
          email: valores.email.trim(),
          nascimento: pessoaJuridica ? undefined : dataIso(valores.nascimento),
          tipoEmpresa: pessoaJuridica ? valores.tipoEmpresa : undefined,
          celular: valores.celular,
          rendaMensal: Number(valores.rendaMensal),
          cep: valores.cep,
          endereco: valores.endereco,
          numero: valores.numero,
          complemento: valores.complemento,
          bairro: valores.bairro,
          chavePix: valores.chavePix,
          tipoChavePix: tipoChave,
        }),
      });
      const corpo = (await resposta.json().catch(() => null)) as { ok?: boolean; error?: string; campo?: Campo; recusa?: string } | null;
      if (resposta.ok && corpo?.ok) {
        setEtapa("enviado");
        return;
      }
      // Corpo ilegível é queda no caminho (ex.: tempo da Vercel esgotado) com o Asaas talvez ainda criando.
      if (!corpo || corpo.error === "sem_confirmacao") travarSemConfirmacao();
      else if (corpo.error === "link_invalido") setEtapa("link_invalido");
      else if (corpo.campo && corpo.campo in ERROS) setErros({ [corpo.campo]: ERROS[corpo.campo] });
      else if (corpo?.recusa === "email_em_uso") setErroGeral(ERRO_EMAIL_EM_USO);
      else if (corpo?.recusa === "documento_em_uso") setErroGeral(ERRO_DOCUMENTO_EM_USO);
      else if (corpo?.recusa === "cep") setErros({ cep: ERRO_CEP_NAO_ENCONTRADO });
      else setErroGeral(corpo?.error === "dados_recusados" ? ERRO_RECUSADO : ERRO_INDISPONIVEL);
    } catch {
      // O pedido saiu e a resposta não voltou.
      travarSemConfirmacao();
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  }

  if (etapa === "carregando") return <LoaderTela />;
  if (enviando) return <LoaderTela texto="Fazendo a validação dos dados" />;

  const campo = (id: Campo, rotulo: string, extra: Partial<Parameters<typeof InputText>[0]> = {}) => (
    <InputText
      id={`receber-${id}`}
      rotulo={rotulo}
      value={valores[id]}
      onChange={(valor) => mudar(id, valor)}
      onBlur={() => aoSair(id)}
      erro={erros[id]}
      {...extra}
    />
  );

  return (
    <main className="figma-result-page plano-pagina" data-etapa={etapa}>
      <Header onOpenMenu={() => setMenuAberto(true)} mostrarProfissionais={false} />
      <SideMenu open={menuAberto} onClose={() => setMenuAberto(false)} rota={ROTA} soContatos />

      {etapa === "link_invalido" && (
        <ContainerConteudo id="receber-aviso">
          <CardHeader as="h1" title="Seus dados já estão com a gente e esse link não é mais válido. Caso precise alterar algo, faça a solicitação por WhatsApp" />
          <Button tamanho="medium" larguraTotal href={LINK_WHATSAPP} alvoExterno>
            <IconeAgendarWhatsapp size={20} />
            Pedir alteração
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "formulario" && (
        <ContainerConteudo id="receber-formulario">
          <CardHeader
            as="h1"
            title="Seus dados para receber pela Margem"
            description={`${nome}, o pagamento das consultas cai direto no seu Pix. Para isso, criamos uma conta no seu nome no Asaas, o sistema de pagamento da Margem. Depois, o Asaas manda um e-mail para você criar uma senha e enviar um documento com foto.`}
          />

              {campo("cpfCnpj", "CPF ou CNPJ", { descricao: "Digite apenas números", inputMode: "numeric", autoComplete: "off", maxLength: 14 })}
              {pessoaJuridica ? (
                <div className="receber-grupo">
                  <p className="text-medium-regular">Tipo da empresa</p>
                  <div className="familia-chips" role="group" aria-label="Tipo da empresa">
                    {TIPOS_EMPRESA.map((tipo) => (
                      <Button key={tipo.valor} tamanho="medium" redondo variante={valores.tipoEmpresa === tipo.valor ? "primary" : "secondary"} onClick={() => mudar("tipoEmpresa", tipo.valor)}>
                        {tipo.rotulo}
                      </Button>
                    ))}
                  </div>
                  {erros.tipoEmpresa && <p className="plano-erro" role="alert">{erros.tipoEmpresa}</p>}
                </div>
              ) : (
                campo("nascimento", "Data de nascimento", { descricao: "dia/mês/ano", inputMode: "numeric", autoComplete: "bday", maxLength: 10 })
              )}
              {campo("email", "E-mail", { tipo: "email", inputMode: "email", autoComplete: "email", maxLength: 254, descricao: "O Asaas manda o convite para este e-mail" })}
              {campo("celular", "Celular", { descricao: "Com DDD, só números", inputMode: "tel", autoComplete: "tel-national", maxLength: 11 })}
              {campo("rendaMensal", "Renda mensal aproximada", { descricao: "Em reais, só números. O Asaas exige essa informação", inputMode: "numeric", autoComplete: "off", maxLength: 8 })}
              {campo("cep", "CEP", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 8 })}
              {campo("endereco", "Rua", { autoComplete: "address-line1", maxLength: 100 })}
              {campo("numero", "Número", { autoComplete: "off", maxLength: 20 })}
              {campo("complemento", "Complemento (opcional)", { autoComplete: "address-line2", maxLength: 100 })}
              {campo("bairro", "Bairro", { autoComplete: "off", maxLength: 100 })}

          <div className="receber-grupo">
            <p className="text-medium-regular">Tipo da chave Pix</p>
            <div className="familia-chips" role="group" aria-label="Tipo da chave Pix">
              {TIPOS_CHAVE.map((tipo) => (
                <Button
                  key={tipo.valor}
                  tamanho="medium"
                  redondo
                  variante={tipoChave === tipo.valor ? "primary" : "secondary"}
                  onClick={() => {
                    setTipoChave(tipo.valor);
                    if (erros.chavePix) setErros((atuais) => ({ ...atuais, chavePix: undefined }));
                  }}
                >
                  {tipo.rotulo}
                </Button>
              ))}
            </div>
          </div>
          {campo("chavePix", "Chave Pix para receber o repasse", { autoComplete: "off", maxLength: 77 })}

          {erroGeral && (
            <p className="plano-erro" role="alert">
              {erroGeral}
            </p>
          )}
          <Button tamanho="medium" larguraTotal disabled={semConfirmacao} onClick={() => void enviar()}>
            Enviar meus dados
          </Button>
        </ContainerConteudo>
      )}

      {etapa === "enviado" && (
        <ContainerConteudo id="receber-enviado">
          <div className="plano-confirmacao">
            <IconeConfirmado />
            <h1>Dados recebidos</h1>
          </div>
          <p className="plano-nota">
            Abra o e-mail do Asaas para criar sua senha e enviar o documento. Depois da aprovação, o repasse de cada consulta cai direto na sua chave Pix.
          </p>
        </ContainerConteudo>
      )}

      <Footer compacto />
    </main>
  );
}
