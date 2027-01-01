Condições: `familia=`, `meta=` e `alerta=`, com vírgula para 'ou' e `!` para negar a lista (P3-T05, item 2), mais as escolhas `:::escolha`. O `:::escolha id=meta` grava a meta do programa. Ações: só as da tabela do item 7. Links internos: `/prumo/programa/escorregar`, `/prumo/programa/escorregar?versao=curta` e `/prumo/ajuda-agora`. Link externo: `https://www.gov.br/autoexclusaoapostas`. Cenários do treino: os arquivos de `content/prumo/cenarios`. Toda mudança passa por `npm test` (`scripts/prumo-modulos.test.mjs`).

Regras de texto:
- No máximo 3 frases por parágrafo, sem travessão e sem as palavras da lista PROIBIDAS (conferidas por `scripts/prumo-modulos.test.mjs`).
- Cada `##` vira uma tela. Bloco `:::se` que começa com `##` vira uma tela própria.
- Bloco `:::se` sem `##`, depois de um bloco com `##`, vira uma tela com o título do módulo: evite.
- "Combinado" é o da semana. "Meta" é a do programa.

Tudo interligado (01/01/2027):
- Toda pergunta, "pense" ou "escolha" do texto tem exercício na própria semana que salva a resposta. O texto aponta o exercício pelo nome.
- A resposta reaparece onde ajuda: plano para a vontade e "Se eu escorregar". O que já foi escrito não se pede de novo.
- Orientação que pede para a pessoa fazer algo (marcar médico, mostrar a receita, fazer um teste) também vira exercício. Todo exercício vira ferramenta, editável em Ferramentas. Alerta de emergência é só informação. Na semana, a leitura é só leitura: os exercícios vêm todos no fim, sem botão no meio (vale no lugar do "Convite para fazer leva à ferramenta" do CLAUDE.md).
- Exercício opcional (não trava a semana e só conta quando a pessoa marca): id começando com "profissional".
- Toda resposta salva tem onde voltar. "Meus motivos": o que o uso dá volta na lista do que faz bem; o que tira e o que melhora, na "Vontade"; daqui a um ano, ao refazer as notas; o que ajuda, no "Se eu escorregar".
- O texto não diz que o programa ou o celular "ajudou pouco". Diz que pode funcionar melhor junto com acompanhamento.

## Semanas 2 a 8 (01/01/2027)

Mesma regra da semana 1. Fichas "decisao" (semana 2), "dia_bom" (3) e "pedido" (5); "dia_bom" e "decisao" e o último pensamento respondido aparecem na tela da vontade; o que está em "Arrumar o ambiente" aparece no combinado. Exercício com id começando por "opcional" ou "profissional" não trava a semana.
