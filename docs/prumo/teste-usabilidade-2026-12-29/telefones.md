# Telefones de emergência: onde aparecem e o que mudaria (30/12/2026)

Publicado em 30/12/2026 em todo o Prumo (texto único em `lib/prumo/telefones.ts`). Antes e depois na tela: [telefones-antes-depois.png](prints/telefones-antes-depois.png).

## Regra do Vitor (30/12/2026)

Quem já se machucou liga 192; quem não se machucou liga 188. Passar mal ou ter um problema de saúde também é 192.

## Frase proposta, num lugar só

"Se machucou, está passando mal ou em perigo agora? Ligue 192 (SAMU). Está sofrendo, pensa em se machucar ou quer conversar? Ligue 188 (CVV, Centro de Valorização da Vida): apoio emocional de graça a qualquer hora."

Quem mostra um só número usa só a parte dele.

## Passariam a usar o texto único (Prumo)

| Onde a pessoa vê | Arquivo | Texto de hoje |
|---|---|---|
| Estou com vontade agora | `lib/prumo/plano-vontade.ts:217` | Se a vida estiver em risco, o SAMU atende no 192. O CVV atende no 188, a qualquer hora. |
| Vontade, quando não passou | `lib/prumo/plano-vontade.ts:198` | Se estiver difícil demais, ligue 188 para conversar... |
| Página de venda do Prumo | `components/prumo/LpPrumo.tsx:325` | ligue 192 para emergência médica ou 188 para conversar |
| Perguntas sobre o programa | `lib/prumo/duvidas.ts:92, 111, 121` | três jeitos diferentes de dizer |
| Fim dos módulos 2, 3, 4, 6, 8 e lista do módulo 1 | `content/prumo/modulos/` | Para conversar a qualquer hora, ligue 188 (CVV). Em emergência, ligue 192 (SAMU). |
| Módulo 5, fim | `content/prumo/modulos/modulo-05.md:311` | Se vier vontade de se machucar, o CVV atende... Em emergência, ligue 192. |

## Falam de se machucar

Hoje mandam ligar 192 "se estiver em perigo". Pela regra, passam a mandar 192 só para quem já se machucou, e quem está pensando em se machucar vai para o 188:

`lib/prumo/checkin.ts:80`, `lib/prumo/escorregar.ts:80`, `lib/prumo/painel.ts:322`, `lib/prumo/duvidas.ts:111`, `content/prumo/resultado-blocos.md:34-39`.

## Ficam como estão

- Orientações por sintoma ("Ligue 192 se sentir dor no peito") nos módulos, no resultado, no diário, no combinado e em "Se escorregar": já dizem quando ligar.
- Ajuda agora (`lib/prumo/ajuda.ts`): já tem cartão próprio, que explica o SAMU e o CVV com mais detalhe.

## Têm texto próprio: só apontando

- Profissionais, como funciona (`lib/profissionais/como-funciona.ts:437-438, 604`).
- Quem somos (`app/quem-somos/page.tsx:40`) e Termos (`app/termos/page.tsx:33`).
- Resposta do site: `lib/default-resources.ts:9`, `lib/risco.ts:8` e os textos do banco (não conferidos).
- Mochila (`lib/mochila/conteudo.ts:159`).
- Blog (`lib/guias.ts`, 135 linhas com os números).
- E-mails: não achei nenhum com os números.

## Ficaria para /familia (não mudar agora)

`components/familia/ContatosEmergencia.tsx:44-59`, `lib/familia/checkin.ts:114-123`, `lib/familia/devolver.ts:72`, `lib/familia/plano-seguranca.ts:51-52`, `lib/familia/resultado.ts:41`, `content/familia/resultado-blocos.md:33-35`, `content/familia/modulos/modulo-06.md:33`.

## Componente novo (precisa da sua autorização)

`AvisoEmergencia`: o texto único e os botões "Ligar 192" e "Ligar 188". Hoje cada tela monta o par de botões por conta própria; o `AlertaAutolesao` é só do caso de autolesão e o `ContatosEmergencia` é do Fôlego. O novo usaria o `ActionButton` que já existe.

## Ordem

Com o seu ok, aplico numa cópia, mostro o print de cada tela que mudar e só então publico.

## Prints dos outros lugares (30/12/2026, publicados)

[Telas](prints/telefones/1-telas.png), [autolesão](prints/telefones/2-autolesao.png) e [módulos](prints/telefones/3-modulos.png).
