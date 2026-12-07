import { Button } from "@/components/ui/Button";
import { HREF_LP_FOLEGO } from "@/lib/familia/config";

// Depois de apagar a conta (fila N13, T10). Sem login: a conta já não existe.
export default function ContaApagadaPage() {
  return (
    <section className="familia-pergunta">
      <header className="familia-titulo">
        <h1 className="header-large">Sua conta foi apagada</h1>
        <p className="text-large">Tudo o que você guardou no Fôlego foi apagado. Se um dia quiser voltar, o diagnóstico continua aberto.</p>
      </header>
      <Button tamanho="medium" larguraTotal href={HREF_LP_FOLEGO}>
        Ir para o início do Fôlego
      </Button>
    </section>
  );
}
