import { Button } from "@/components/ui/Button";
import { HREF_LP_PRUMO } from "@/lib/prumo/config";
import { TEXTOS_APAGAR_PRUMO as T } from "@/lib/prumo/configuracoes";

// Depois de apagar a conta do Prumo (fila docs/prumo/P2-P4-fila.md, P3-T16). Sem login: a conta já não existe.
export default function ContaApagadaPrumoPage() {
  return (
    <section className="familia-pergunta">
      <header className="familia-titulo">
        <h1 className="header-large">{T.depoisTitulo}</h1>
        <p className="text-large">{T.depoisTexto}</p>
      </header>
      <Button tamanho="medium" larguraTotal href={HREF_LP_PRUMO}>
        {T.inicio}
      </Button>
    </section>
  );
}
