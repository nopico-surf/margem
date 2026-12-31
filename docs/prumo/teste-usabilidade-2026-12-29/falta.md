# Prumo: o que falta do teste de usabilidade (30/12/2026)

Para uma sessão nova. Os números são os de [lista.md](lista.md), que descreve cada item (arquivo, linha e correção sugerida).

## Regras que o Vitor deu neste trabalho

- Gastar poucos tokens. Subagente só o `leitor-sem-contexto`.
- Proposta só sobre tela real, com print "como está / como ficaria". Desenho simplificado não vale.
- Texto novo de tela: Gemini escreve, leitor confere, Vitor aprova antes de aplicar.
- Botão não presume uso. Nada vai para o `/familia`.
- `docs/reels-teste.md` não entra em commit.

## Já no ar

| Commit | O que é |
|---|---|
| `1e6f2c3` | Itens 2, 3 (só o botão), 4, 5, 6 e 7 |
| `74fd21e` | Diagnóstico sem o texto de abertura |
| `3a27b36` | Item 16: aviso só cita álcool para quem marcou álcool |
| `f017136` | Checkout, entrega 1: plano em tela própria, valores antes do login, sem resumo, nome e e-mail preenchidos (itens 20 e 42) |

## Falta, por decisão dele

**Aprovados sobre tela real, é só implementar:** 12, 18, 21, 25, 28, 36.

**Aprovados sobre desenho simplificado: chegar à tela real, mostrar de novo e só então implementar:** 14, 15, 22 (o lado direito do print; o campo real preenchido), 23, 26, 27, 29, 30, 31, 32, 33, 34, 35, 37, 39.

**Com pedido próprio:**
- 11 (Diário): a proposta ainda está ruim. Deve ser um calendário (pesquisar a melhor forma), com os dias anotados listados embaixo.
- 12: botões no mesmo estilo.
- 14: o check-in inteiro deve vir preenchido com o que a pessoa já respondeu; ela só altera o que não anotou.
- 40: "Minha meta" é a meta que a pessoa escolheu no diagnóstico (`metaDoPrograma`, `lib/prumo/painel.ts`), não uma sugestão. Ver por que Ferramentas mostra "Ainda não começou" e propor o alinhamento.
- 35: vale também o "anote no celular" de "Um passo para esta semana", no resultado (regra: exercício sempre com ferramenta).

**Recusados ou não mexer:** 1 (fica fechado), 9, 10, 13 ("Contar que usei" é texto ruim), 17, 19 (não reapresentar sozinho).

**Só ideia, não implementar:** 30, a ideia de manter as ferramentas por R$ 5 por mês. A correção do item 30 segue na lista de aprovados.

**Sem comentário dele:** 24, 38. O 8 está em Pendências e o 41 é opinião, sem decisão registrada.

## Checkout: entregas que faltam

1. **Treino grátis junto com o resultado.** Precisa de conta, aceite de uso de IA, custo e limite contra abuso. Proposta em [checkout.html](checkout.html) (limite de 2 por e-mail ou WhatsApp e 100 por dia no site; custo estimado, não medido). Não aprovada.
2. **Login depois do Pix:** feito em 30/12. Compra real confirmada pelo Vitor no mesmo dia: Pix, link e acesso funcionaram.

Ainda não testado na entrega 1: e-mail de login real, geração do Pix e gravação do nome e e-mail na tela de contato.

## Pendências

- **Frase dos telefones de emergência** ("Se a vida estiver em risco, o SAMU atende no 192. O CVV atende no 188, a qualquer hora.", `lib/prumo/plano-vontade.ts:217`): não diz que o 192 é para risco físico, de saúde, nem explica o que é o CVV. Pedido do Vitor em 30/12; falta escrever o texto novo.
- **Texto do item 3** (check-in "passou mal", `lib/prumo/checkin.ts` ~82 e ~211), esperando o ok: "Se alguém estiver com dificuldade para respirar, dor no peito, confusão forte, desmaiar ou tiver convulsão, ligue 192 (ou peça para quem estiver perto ligar). Mesmo que já esteja bem, conte a um médico o que aconteceu."
- **Texto do item 8** (o "7" da lista dos primeiros): "Usamos o seu contato só para avisar das vagas do Prumo" (`app/prumo/entrar/EntrarPrumo.tsx:32` e outros). Falta decidir a finalidade escrita.
- **Envio de e-mail:** a Vercel não tem `RESEND_API_KEY`, `AVISOS_EMAIL_ATIVO` nem `AVISOS_EMAIL_REMETENTE`; o SMTP do Supabase não foi conferido. `AVISOS_EMAIL_ATIVO` também liga os avisos do Fôlego: confirmar com o Vitor.
- **Associar os dados das pessoas no banco:** o Vitor pediu; o alcance está sendo perguntado. Até a resposta, não juntar respostas do diagnóstico com nome, e-mail ou conta.

## Página e roteiros de print

- [demais.html](demais.html): itens restantes, como está e como ficaria. [checkout.html](checkout.html): o checkout. Os dois estão fora do git.
- [prints.html](prints.html) e `prints/`: os itens já aplicados.
- `roteiros/`: banco de mentira (`fake.mjs`), como ligar a cópia (`app.sh`), capturas (`shots.mjs`, `cenas.mjs`) e montagem da página (`folha.mjs`, `pagina.mjs`). Os caminhos apontam para uma pasta temporária (`Temp\claude\s\813142661706\scratchpad`), que pode ter sido apagada: recriar a cópia do site lá ou ajustar os caminhos.
