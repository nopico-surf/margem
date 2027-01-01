# Expressões da Margem

Como o site já fala das coisas, por assunto. Antes de escrever texto de tela, mensagem pronta, e-mail, post ou roteiro, procure aqui e no código. Se a expressão já existe, copie igual. Se precisar de uma nova, ela entra neste arquivo junto com o texto.

**Só este arquivo basta para frases que se repetem.** O [`tom-de-voz.md`](tom-de-voz.md) é para texto longo novo. Parte destas regras é conferida por `npm run lint`.

Assuntos: [Álcool, drogas e apostas](#álcool-drogas-e-apostas) · [A Margem](#a-margem) · [Pessoas](#pessoas) · [Profissionais e atendimento](#profissionais-e-atendimento) · [Agendamento e mensagens](#agendamento-e-mensagens) · [Valor](#valor-e-pagamento) · [Emergência](#emergência) · [Prumo](#prumo) · [Grupo no WhatsApp](#grupo-no-whatsapp) · [Fôlego](#fôlego) · [Admin](#admin)

## Álcool, drogas e apostas

**Apostas entram sempre** (decidido em 01/01/2027).

| Use | Não use |
|---|---|
| álcool, outras drogas e apostas (ou "ou apostas") | álcool e outras drogas; álcool, drogas |
| quem bebe, usa outras drogas ou aposta | pessoas em uso de álcool e outras drogas |

Na primeira menção de uma página pública, pode ser "apostas (bets)".

## A Margem

- Descrição: "A Margem é uma plataforma online de saúde mental e redução de danos no uso de álcool, outras drogas e apostas, para quem usa e para quem está por perto."
- Atendimento: "atendimento psicológico e psiquiátrico online com valor social". Vale para todo mundo e qualquer situação; não dizer "Brasil todo".
- Não escrever que a Margem não substitui o SUS nem a rede que já existe.
- A Margem fala como "a gente" ("Na Margem, a gente acredita").
- Onde couber ajuda, os psicólogos e psiquiatras parceiros vêm antes de UBS e CAPS AD.

## Pessoas

| Use | Não use |
|---|---|
| quem usa, quem faz uso, pessoas que usam | usuário de drogas, viciado, dependente como rótulo |
| quem está por perto, familiares | |
| alguém de confiança | |
| escorregar, voltar a usar | recaída, fissura (no Prumo) |
| vontade | |

## Profissionais e atendimento

| Use | Não use |
|---|---|
| psicólogos e psiquiatras parceiros (da Margem) | Ver profissional |
| Ver psicólogos parceiros, Ver psiquiatras parceiros (botão que abre uma lista) | |
| atendem online, atendimento online | pela internet, pela web, remotamente, on-line |

- Psicologia: **sessão** ("Cada sessão dura 50 minutos"). Psiquiatria e medicina: **consulta** ("de 30 a 50 minutos, em média"). Assistente social fica em "sessão". Texto que depende do profissional usa `nomeDoAtendimento()` (`lib/consulta/agendamento.ts`).
- Títulos de aba fixos: "Pagar consulta" (`/pagar`) e "Agendar sessão" (`/agendar`).

## Agendamento e mensagens

| Use | Não use |
|---|---|
| Agendar por WhatsApp (botão, e ao citar o botão) | Agendar pelo WhatsApp |
| Agendar pelo site (botão, e ao citar o botão) | Agendar online, Marcar pelo site |
| dias e horários que funcionam melhor (para você / pra mim) | horários que ficam bons |
| combinar o horário | acertar o horário, definir o horário |

- "Pelo WhatsApp" é certo fora do nome do botão: "fale com a gente pelo WhatsApp".
- Mensagem que vai **direto ao profissional** (`/agendar`, primeira sessão) usa "você" e o primeiro nome: "Oi, Cecília! Escolhi você na Margem".
- A do botão "Agendar por WhatsApp" vai para a Margem e cita o nome completo: "Oi! Encontrei Cecília Magalhães na Margem e gostaria de agendar uma sessão."
- Mensagem na voz da pessoa usa "pra". Texto de tela segue o que a tela já usa.

## Valor e pagamento

| Use | Não use |
|---|---|
| valor, valor social | preço (de atendimento ou programa) |
| Você escolhe o valor dentro da faixa | pague quanto puder |
| de R$ 75 a R$ 250 (sessão), de R$ 130 a R$ 320 (consulta) | de R$ 75 a 250 |
| Valor do programa (título do bloco) | Quanto custa o programa |
| Continuar para o pagamento | Ir para o pagamento |
| Copiar código pix | Copiar Pix |
| Pagamento confirmado | Pagamento aprovado, Pagamento realizado |
| uma quantidade bem menor | vá com bem menos |

O valor fecha a frase ou o título.

## Emergência

Texto único em `lib/prumo/telefones.ts`; a tela importa, não reescreve. **Quem já se machucou liga 192; quem não se machucou liga 188.**

- "Se machucou, está passando mal ou em perigo agora? Ligue 192 (SAMU)."
- "Está sofrendo, pensa em se machucar ou quer conversar? Ligue 188 (CVV, Centro de Valorização da Vida): apoio emocional de graça a qualquer hora."

| Use | Não use |
|---|---|
| Ligar 192, Ligar 188 (botão secundário, com ícone) | Ligar para o 188 |
| | ligue 188 ou 192 |
| | Se sentir que pode se machucar, ligue 192 |

## Prumo

- Descrição: "O Prumo é um programa online e gratuito de 8 semanas para quem bebe, usa outras drogas ou aposta e quer mudar isso."
- "gratuito". Sem preço, Pix, devolução nem valor antigo.
- Botões da página /prumo: "Entrar no Prumo grátis" (principal) e "Mapear meu uso" (secundário). Para a pessoa, as perguntas do começo levam ao "mapa do seu uso"; a palavra "diagnóstico" não aparece em texto do Prumo (01/01/2027), só em "não dá diagnóstico nem orientação médica".
- Tela antes das perguntas de segurança da semana 1: "Antes de ler a semana 1" e "Responda umas perguntas rápidas. Com isso, o texto da semana mostra os riscos e os cuidados para o seu caso.", com o botão "Responder perguntas".

**Um nome por ferramenta** (o da tela Ferramentas): Se eu escorregar · Meu combinado · Minha meta · Cuidado da semana · Frases para dizer não · Arrumar o ambiente · Meu plano para os próximos meses · Diário · Check-in da semana · Mapa do meu uso · Resolver um problema · Meus pensamentos · Cuidados com o uso · Misturar substâncias · O que me faz bem · Meus motivos · Plano para o dinheiro · Levar ao serviço de saúde · Quem me apoia.

**Mapa do meu uso.** Sem o mapa: "Responda o que falta para ver o seu mapa. As perguntas que você já respondeu não aparecem de novo." + "Montar meu mapa". Antes da semana 2: "O seu mapa completo abre na semana 2." Botão da última vez: "Pensar no último uso". Ao terminar: "Mapa pronto", "Ele fica em Ferramentas para você consultar quando quiser.", "Ver meu mapa".

| Use | Não use |
|---|---|
| toque em "Se eu escorregar", em Ferramentas | Contar que usei (presume que a pessoa usou) |
| Contar minha semana abre em 8 de janeiro. | Contar a semana antes de 7 dias |
| escreva no exercício "Nome do exercício" | anote no celular, anote num papel |
| A próxima semana abre a cada 7 dias, contando do dia em que você começou. Para abrir, termine os 4 passos da atual. | A próxima semana abre 7 dias depois, quando você termina |
| Testou? Como foi? Ajudou, Ajudou em parte, Não ajudou | avalie o seu plano |
| 1 de 3 feitos (no item dos exercícios), 2 de 4 passos feitos (na lista das semanas) | Ainda não começou (quando já há algo feito) |
| "2 de 4 passos feitos, faltam 2", "Você respondeu 2 perguntas, faltam 6", "Faltam 8 perguntas" | "3/8", contagem sem dizer quanto falta |
| Editar cuidado | alterar, mudar o cuidado |
| Toque para começar (item aberto que a pessoa nunca usou) | Ainda não começou (parece ferramenta indisponível) |
| Meus pensamentos | histórico de pensamentos |
| Feito hoje, Feito ontem, Feito dia 28/12 (selo de ferramenta ou passo já feito) | Concluído, Usado em |

- "Salvo. Fica em Ferramentas."
- Avisos do plano para a vontade: item novo diz "Passo adicionado", "Pessoa adicionada" ou "Pessoas adicionadas"; edição diz "Passo salvo" ou "Salvo".
- Passo ou campo vazio do plano para a vontade: "Ainda em branco" e o botão com a ação ("Escrever motivo", "Escolher quem chamar", "Escolher atividade", "Escolher o que fazer", "Escolher o cuidado", "Escolher para onde", "Escolher resposta"). "Editar" só depois de preenchido.
- Aviso de concluído (textos em `lib/prumo/concluido.ts`). Lista do que faz bem: "Lista salva", "Quando bater a vontade de usar, veja a lista na aba Vontade." Frases: "Frases salvas", "Elas ficam em Ferramentas, em Frases para dizer não." Rede: "Anotado", "A data da sua mensagem (ou da sua ida ao grupo) fica em Quem me apoia, em Ferramentas."
- "Toque num exemplo ou escreva o seu."
- "Falta o número de {nome}. Sem ele, não dá para ligar nem mandar mensagem por aqui."
- Contato de pessoa: o nome em cima e os botões só "Mandar WhatsApp" e "Ligar".
- "Para mudar quem chamar, toque em Vontade, na barra de baixo, e depois em Editar plano."
- Fichas de texto ficam em `lib/prumo/fichas.ts`. Os 7 dias contam do começo da semana 1, no Prumo e no Fôlego.

## Grupo no WhatsApp

Rodapé: "Grupo de apoio no WhatsApp". Menu: "Grupo de apoio". Vale fora do Fôlego.

## Blog

O botão que abre mais textos na lista do /blog é "Ver mais textos".

## Busca

Campo: "Buscar no blog", "Buscar substância". Sem resultado: "Nenhuma substância encontrada." e o botão "Ver todas as substâncias". Botão do X (leitor de tela): "Limpar busca".

## Fôlego

Nada muda no `/familia` por enquanto. Quando voltar: trocar "on-line" por "online", conferir 190 x 192 em "perigo agora" e o botão "Ligar para o 188".

## Admin

- Tirar um cadastro de teste das listas e dos totais: "Arquivar cadastro", "Desarquivar cadastro", aba "Arquivados". Não excluir.
