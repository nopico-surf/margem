# Expressões da Margem

Como o site já fala das coisas. Antes de escrever texto de tela, mensagem pronta ou e-mail, procure aqui e no código. Se a expressão já existe, copie igual. Se precisar de uma nova, ela entra neste arquivo junto com o texto.

O tom e as palavras a evitar estão em [`tom-de-voz.md`](tom-de-voz.md). Aqui ficam só as frases que se repetem.

## Agendamento

| Use | Não use |
|---|---|
| dias e horários que funcionam melhor (para você / pra mim) | horários que ficam bons, quando costuma ser bom |
| Agendar por WhatsApp (botão, e ao citar o botão) | Agendar pelo WhatsApp |
| Agendar pelo site (botão, e ao citar o botão) | Agendar online, Marcar pelo site |
| atendem online, atendimento online | atendem pela internet, pela web, remotamente |
| use uma quantidade bem menor | vá com bem menos |
| combinar o horário (com o profissional) | acertar o horário, definir o horário |

"Pelo WhatsApp" continua certo fora do nome do botão: "fale com a gente pelo WhatsApp", "o agendamento pode ser feito pelo WhatsApp".

## Profissionais

| Use | Não use |
|---|---|
| Ver psicólogos parceiros, Ver psiquiatras parceiros (botão que abre uma lista) | Ver profissional |

## Valor e pagamento

| Use | Não use |
|---|---|
| valor, valor social | preço |
| Valor do programa (título do bloco de preço) | Quanto custa o programa |
| Você escolhe o valor dentro da faixa | pague quanto puder |
| Pagamento confirmado | Pagamento aprovado, Pagamento realizado |
| Continuar para o pagamento | Ir para o pagamento |
| Copiar código pix | Copiar Pix |

O valor fecha a frase ou o título (`tom-de-voz.md`, seção 10).

## Sessão e consulta

- Psicologia: **sessão**. "Cada sessão dura 50 minutos."
- Psiquiatria e medicina: **consulta**. "A consulta dura de 30 a 50 minutos, em média."

Decidido em 23/12/2026. Texto que depende do profissional usa `nomeDoAtendimento()` (`lib/consulta/agendamento.ts`), nunca a palavra fixa. Assistente social fica em "sessão".

Os títulos de aba de `/pagar` ("Pagar consulta") e `/agendar` ("Agendar sessão") são fixos.

## "pra" e "para"

As duas aparecem. Mensagem escrita na voz da pessoa usa "pra" ("funcionam melhor pra mim"). Texto da tela segue o que a própria tela já usa.

## Mensagem pronta fala com quem recebe

Mensagem que a pessoa envia trata quem recebe por "você" e pelo primeiro nome. Nunca pelo nome completo em terceira pessoa, como quem conta a um terceiro.

| Use | Não use |
|---|---|
| Oi, Cecília! Escolhi você na Margem | Encontrei Cecília Magalhães na Margem |

Pedido em 28/12/2026. A mensagem do `/agendar` (já paga) e a da primeira sessão paga vão direto para o profissional.

A do botão "Agendar por WhatsApp" (card e perfil) vai para o número da Margem, que combina o horário. Nela o profissional aparece pelo nome completo, em terceira pessoa: "Oi! Encontrei Cecília Magalhães na Margem e gostaria de agendar uma sessão." A tabela acima não vale para ela.

## Semanas do programa (Prumo)

| Use | Não use |
|---|---|
| A próxima semana abre a cada 7 dias, contando do dia em que você começou. Para abrir, termine os 4 passos da atual. | A próxima semana abre 7 dias depois, quando você termina |

Decidido em 24/12/2026. Os 7 dias contam do começo da semana 1, no Prumo e no Fôlego, nunca do dia em que a pessoa termina uma semana.

## Exercícios do Prumo

| Use | Não use |
|---|---|
| escreva no exercício "Nome do exercício" | anote no celular, anote num papel, onde preferir |
| Salvo. Fica em Ferramentas. | |
| toque em "Se eu escorregar", em Ferramentas | toque em "Contar que usei" na tela de início |
| Meus pensamentos (lista do que a pessoa escreveu) | histórico de pensamentos |
| Testou? Como foi? Ajudou, Ajudou em parte, Não ajudou | avalie o seu plano |
| Editar cuidado | alterar, mudar o cuidado |

Decidido em 26/12/2026. Todo exercício tem ferramenta dentro do Prumo. As fichas de texto ficam em `lib/prumo/fichas.ts`.

## Exemplos de preenchimento

- "Toque num exemplo ou escreva o seu."

## Pessoas do Prumo (uma lista só)

- "Falta o número de {nome}. Sem ele, não dá para ligar nem mandar mensagem por aqui."
- "Mandar WhatsApp para {nome}"
- "Para mudar, abra Meu plano para a vontade, em Ferramentas."

## Lista do blog

O botão que abre mais textos na lista do /blog é "Ver mais textos".

## Telefones de emergência

Texto único em `lib/prumo/telefones.ts`; a tela importa, não reescreve. Quem já se machucou liga 192; quem não se machucou liga 188.

- "Se machucou, está passando mal ou em perigo agora? Ligue 192 (SAMU)."
- "Está sofrendo, pensa em se machucar ou quer conversar? Ligue 188 (CVV, Centro de Valorização da Vida): apoio emocional de graça a qualquer hora."

## Quem a Margem atende (30/12/2026)

- O atendimento é para todo mundo e para qualquer situação. Não dizer "Brasil todo".
- Não escrever que a Margem não substitui o SUS nem a rede que já existe (tirado de todo o site).

## Grupo do WhatsApp (31/12/2026)

- Rodapé: "Grupo de apoio no WhatsApp". Menu: "Grupo de apoio". Vale fora do Fôlego.
