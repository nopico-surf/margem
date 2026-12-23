# Revisão do conteúdo do Prumo: leia primeiro

Nada foi alterado no repositório. Os cinco arquivos `revisao-*.md` têm o antes e depois de cada texto.
Quando um deles discordar deste, vale este.

## Nomes (valem para todas as telas)

| Coisa | Usar | Não usar |
|---|---|---|
| Objetivo do programa | meta | |
| O que se combina na semana | combinado | meta da semana, limite |
| Tipo de combinado 1 | Ficar dias sem usar | Dias sem usar |
| Tipo de combinado 2 | Usar menos por dia (com a linha "Você escolhe o seu máximo. Por exemplo: até 2 latas.") | Um limite por vez |
| Tipo de combinado 3 | Falar com um médico | |
| Cada etapa do programa | semana | módulo |
| Primeira tela do programa | início | painel |
| Botão de escorregão | Contar que usei | |
| Botão do plano | Abrir plano para vontade (escolha sua, mantida) | |
| Momento ou lugar que puxa o uso | situação | gatilho |
| Uso fora do combinado | escorregar | recaída |
| Gravar | Salvar | Guardar |

## O que eu conferi no código

| Falha | Situação |
|---|---|
| A tela inicial não mostra mais o cartão para marcar o combinado, e vários textos mandam a pessoa até ele | confirmada |
| O aviso de quem contou que pensou em se machucar fica dentro de "Avisos importantes", fechado | confirmada |
| No diagnóstico não há 188 na hora da resposta; o resultado só vem depois do formulário de contato | confirmada pela leitura, sem abrir a tela |
| No treino, "não vou usar hoje" e "já comprei um refri" disparam a tela de emergência | confirmada pela regra em `lib/prumo/risco.ts` |
| Nenhum link leva a `/prumo/cuidados` | confirmada por busca |
| A página de venda promete devolução "num toque", e não há botão nem rota para pedir | confirmada por busca |

As outras falhas citadas nos arquivos não foram conferidas por mim.

## O que vi navegando no site (Chrome, sem salvar nada)

- O resultado do diagnóstico também diz "um dia a menos ou um limite por vez". Trocar junto com o combinado.
- O resultado diz que o contato "serve só para avisar das vagas", logo abaixo da venda do programa.
- "Semana", "módulo" e "Programa" aparecem para a mesma coisa (tela inicial, página de venda, aba).
- Salvar aparece como "Guardar frases", "Salvar minha lista", "Salvar meta" e "Salvar o registro".
- O preço aparece de três formas: "R$ 37 a R$ 147", "R$ 47 a R$ 147" e "A partir de R$ 37 + sessão".
- "O que te faz bem" aparece duas vezes na mesma tela (título da tela e do campo).
- A aba Programa e a semana 7 diziam que a semana 8 libera em 08/02; depois a tela inicial e a semana 8 a mostraram aberta. Pode ser a conta de teste; não investiguei.

Não passei pelos passos que gravam ou pedem resposta (diagnóstico depois da pergunta 1, combinado 2 e 3, check-in, vontade, telas 2 em diante das semanas, contato).

## Preciso de você (os textos ligados a isto ficam como estão até a resposta)

1. O acesso vale 8 semanas, 10 semanas ou não tem prazo?
2. Como a pessoa pede o dinheiro de volta?
3. Onde a pessoa marca os dias do combinado: na tela inicial ou na tela "Meu combinado"?

## Ficam para sua leitura antes de entrar

Todos os textos marcados como nível 1 (segurança e saúde). Os revisores também separaram perguntas clínicas e jurídicas no fim de cada arquivo.
