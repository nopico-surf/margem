# Briefing N14 para o Claude Design: "Vagas encerradas" no Fôlego

Pedido do fundador em 04/12/2026. Durante a validação, o Fôlego fica com a compra fechada para todo mundo (a LP de hoje sai do ar e a `/familia` leva para a `/familia/vagas`): no lugar de "Escolher meu valor e continuar", a pessoa entra num grupo do WhatsApp para saber quando abrem novas vagas. O código sai pela `docs/familia-briefings/N14-fila.md`; este briefing é para desenhar as três peças antes, ou junto. O que você entregar vale sobre a orientação de tela da fila. **Os textos não mudam**: estão prontos aqui e são os mesmos da fila.

## Onde olhar

A referência é o site em produção, não o Figma: o código é a fonte da verdade, e o Figma pode estar atrás dele.

- **Peça de partida, o bloco "Quanto custa" da LP:** https://somosmargem.com.br/familia#oferta-lp-titulo. É o cartão de oferta que as três peças reaproveitam: faixa verde-escura em cima, corpo branco embaixo, botões, lista com check e Badge. O fim do resultado do diagnóstico usa esse mesmo cartão, só com outro título e a lista numerada dos 8 módulos.
- **Padrão de tela interna do Fôlego (para a peça 3):** https://somosmargem.com.br/familia/seguranca. É aberta, sem login, e tem o cabeçalho com "Sair rápido" e o miolo das telas do programa.
- **Ícone do WhatsApp:** o mesmo que o site já usa no menu e nos cards de profissional (https://somosmargem.com.br/profissionais), diferente do ícone de telefone.

O que não dá para abrir em produção: o resultado e o checkout pedem login, e a galeria de componentes (`/ui`) só existe no servidor local. Para essas telas, o desenho segue o cartão da LP e a página de segurança acima. Se precisar de um componente que não aparece em nenhuma página aberta, o Margem System (https://www.figma.com/design/9YYcL4yrp6oB65cJFbLPRf/Margem-System) serve só de consulta.

## O que desenhar

Três peças, cada uma no celular (375px) e no desktop. Nada em modal, nada fixo no rodapé.

### 1. Bloco de preço da LP (`/familia/vagas`)

Fica no mesmo lugar do "Quanto custa" da LP de hoje, antes da FAQ. Hero, módulos e FAQ não mudam.

Faixa verde-escura (igual à de hoje, com o link "Ver como funciona o valor" e o mesmo lightbox, desde 07/12/2026):
- Rótulo: "Quanto custa"
- Preço: "R$ 37 a R$ 147" (desde 07/12/2026: a faixa do Fôlego inteiro começa no menor valor oferecido, o primeiro degrau com acompanhamento; vale também para a LP normal e para a pergunta "Quanto custa?" do FAQ)
- Apoio: "Você escolhe quanto pagar, e o valor sugerido é R$ 97. Uma vez só, no Pix."
- Link: "Ver como funciona o valor"

Corpo branco, nesta ordem:
- Título: "Vagas encerradas"
- Texto: "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas."
- Botão primário, com ícone do WhatsApp: "Entrar no grupo do WhatsApp"
- Botão secundário: "Começar pelo diagnóstico grátis"
- "O que está incluído", com a mesma lista de hoje: "8 módulos, um por semana, de 5 a 7 minutos de leitura" · "Diário e metas pequenas para cuidar de você" · "Treino de conversa, para ensaiar antes de falar" · "Ferramentas para as suas frases, o convite e a sua rede de apoio"
- Rodapé: "Enquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça."

Sai, em relação ao bloco de hoje: os "dois jeitos de fazer o Fôlego", o selo dos 14 dias e o "Escolher meu valor e continuar".

### 2. Fim do resultado do diagnóstico

Substitui a oferta que fecha a página de resultado, para quem ainda não comprou.

Faixa verde-escura, igual à da LP (peça 1) desde 07/12/2026: "Quanto custa", "R$ 37 a R$ 147", o apoio e o link "Ver como funciona o valor". O título "Os próximos passos com {apelido}" saiu.

Corpo branco, nesta ordem:
- Texto: "Você já tem o mapa da situação e o roteiro da primeira conversa com {apelido}. Nas 8 semanas do Fôlego, você aprende e treina o que dizer e o que fazer, um módulo por semana."
- "O que vem nas 8 semanas do Fôlego", com a lista numerada de 1 a 8 que já existe
- Título: "Vagas encerradas"
- Texto: "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas."
- Só em modo de segurança: "Na sua situação, ter um profissional junto faz ainda mais diferença. Os psicólogos e psiquiatras parceiros da Margem estão mais acima, junto dos contatos de emergência."
- Botão primário, com ícone do WhatsApp: "Entrar no grupo do WhatsApp"
- Botão secundário: "Treinar o meu roteiro"

Sem rodapé desde 07/12/2026: o preço já está na faixa.

Desenhe as duas versões: com conversa e em modo de segurança.

### 3. Checkout fechado

Tela inteira, quando alguém chega ao checkout por outro caminho (fim do treino grátis, módulo bloqueado). Sem faixa verde, no padrão das telas internas do Fôlego (a página de segurança, em "Onde olhar").

- Título: "Vagas encerradas"
- Texto: "Entre no grupo do WhatsApp para saber quando vamos liberar novas vagas."
- Texto: "Enquanto isso, o diagnóstico e um treino de conversa continuam abertos, de graça."
- Botão primário, com ícone do WhatsApp: "Entrar no grupo do WhatsApp"
- Botão secundário: "Ver o meu resultado" (ou "Fazer o diagnóstico grátis", para quem ainda não fez)

## O que precisa chamar atenção, e o que não pode

- Chama atenção: "Vagas encerradas" e o botão do grupo. A pessoa tem que entender em um segundo que não dá para comprar agora e o que fazer.
- O preço aparece, mas sem cara de compra: nada de destaque de desconto, selo ou botão de pagar.
- Nada de contador, "últimas vagas", cor de alerta ou qualquer pressão. O tom da Margem é acolhedor e direto.
- O botão do WhatsApp segue o Button primário do design system, com o ícone antes do texto. Não usar o verde do WhatsApp como cor de fundo.
- Conteúdo de segurança nunca fica abaixo da oferta em importância: no resultado em modo de segurança, o bloco vem depois do cartão de segurança, como hoje.

## Entrega

As três peças, celular e desktop, no canvas do Claude Design, com handoff para o Claude Code. O handoff entra junto com a linha da fila N14.
