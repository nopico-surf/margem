# Inconsistências entre componentes (31/12/2026)

Lidas no código por quatro subagentes; os itens 1 a 4 foram conferidos no site no ar. As contagens são aproximadas. Nada foi alterado.

## A. A pessoa percebe

1. **Aviso de 192 e 188 no Prumo tem várias formas**: aviso amarelo com texto (`PainelPrumo`, `EscorregarPrumo`, `DiarioPrumo`), aviso amarelo só com botões (`EditarPlanoVontade`, `MapaPrumo`, `FichaPrumo`, `ProblemaPrumo`, `TreinoPrumo`), botões soltos (`app/prumo/ajuda-agora`, `VontadePrumo`, `MisturasPrumo`), cartão branco (`VontadePrumo`), componente próprio (`resultado/AlertaAutolesao`). A ordem muda (188 ou 192 primeiro) e um lugar diz "Ligar para o 188". `/inicio`, páginas de profissionais e `/termos` usam outro texto, diferente de `lib/prumo/telefones.ts`; `/termos` não diz para que serve.
2. **Botões do card de profissional são menores** que os da página do profissional (`CardProfissionaisCompleto.tsx` sem `tamanho`). Também há `small` junto de `medium` no blog, `/prumo/programa/rede`, `/quem-somos`, rodapé e bloco de cannabis. Causa: o `Button` é `small` por padrão.
3. **WhatsApp pedido de dois jeitos**: "WhatsApp" com máscara e exemplo (Prumo, Fôlego) e "WhatsApp com DDD" sem eles (`FormularioDadosPix`, admin), com erro e validação diferentes. O telefone dos contatos de apoio não tem máscara nem conferência (`rede`, `vontade`, `ficha`).
4. **Título da tela com tamanhos diferentes**: `ajuda-agora` e `/prumo/entrar` menores; `escorregar` usa 16 e 20; o padrão do Prumo é 24.
5. **"Voltar"**: "Voltar ao programa", "Voltar ao início" e "Voltar" levam ao mesmo lugar no Prumo; às vezes é seta, botão de texto ou X; seis telas escrevem a seta à mão.
6. **Link dentro de texto com quatro aparências**; um deles sai no azul padrão do navegador (`EscolherPsicologo.tsx:143`, não conferido na tela).
7. **Erro de formulário em três estilos** (`familia-erro`, `plano-erro`, `prumo-form-erro`) e três jeitos de avisar e-mail errado.
8. **Rótulos diferentes para a mesma ação**: Pix vencido ("Gerar um novo", "Gerar outro Pix", "Gerar novo Pix"); "no WhatsApp" e "pelo WhatsApp"; grupo com três nomes; salvar com seis nomes; "Não deu para salvar" com e sem "Confira a conexão".
9. **Botão de WhatsApp sem ícone** em `/pagar` e `/plano`.
10. **Botões com mais de 4 palavras**: "Ver como a gente cuida dos seus dados", "Ver todos os textos do blog", "Falar com a Margem no WhatsApp", "Ver todos os psicólogos a valor social", "Se preferir, veja os serviços públicos".
11. **Privacidade e termos** sem link no rodapé; `/termos` sem nenhum link na interface.
12. **Telas de fechar**: "Como funciona o valor" difere de privacidade, termos e Pix (logo, X, botão Fechar, fundo).
13. **Escolhas em pílula** com duas alturas; barra de progresso diferente no combinado.

## B. Só no código

- Cerca de 89 botões com link interno recarregam a página inteira (`Button` vira `<a>`).
- Menu lateral usa `button` em vez de link.
- `/privacidade` e `/termos` com cores e medidas escritas à mão.
- Raios e paddings de cartão fora do padrão (`prumo-apoio.css`, oferta, pacientes).
- Código sem uso: `EmergencyPanel.tsx`, `LinkPoliticaDados.tsx`, `ConsentCard.tsx`, `.bv-importante`, `.app-shell`.
- Estados de escolha sem `aria-checked` em algumas telas.

## C. Fôlego (anotado, não alterar agora)

- "Ligar 188" e outros números em `primary`, botões de ligar sem ícone, emergência em `small`.
- `small` e `medium` juntos em quase todas as telas do programa.
- Exemplos de preenchimento sem `ExemplosTocaveis`; datas em campo nativo; diagnóstico sem `aria-checked`.
- "Ligar para o 192" contra "Ligar 192".

Cuidado ao padronizar: `familia.css` e alguns componentes também vestem o Prumo; mudar neles mexe no Fôlego.

## Segunda rodada (01/01/2027): medida na tela

Método: Chrome sem janela no site publicado, estilo calculado no claro e no escuro, 390 e 1280 px, cerca de 70 endereços. Quadro de links montado com o CSS do código (links-claro.png, links-escuro.png).
Não medido: telas atrás de login (programa do Fôlego), passos do diagnóstico e resultado, resposta da /conversa, menus e painéis abertos.
Critério do Vitor: tamanho diferente não é inconsistência.

### Links de texto
1. Verde + sublinhado, peso médio: texto do blog.
2. Verde (outro tom) + sublinhado, peso normal: acordeão, rodapé da oferta, painel de reembolso.
3. Mesma cor do texto + sublinhado: 188 e 192 no "Importante" da /inicio e "Ver política de privacidade" (cadastro e checkout do Prumo).
4. Sem nenhuma classe no código (azul do navegador se o bloco não estilizar): components/familia/EscolherPsicologo.tsx:143, components/profissionais/SecaoComoFunciona.tsx:209. Não conferido na tela.
- Mouse por cima: os links medidos não mudam nada; só o rodapé da oferta muda de cor.
- Não reproduzido: link com cor no claro e só sublinhado no escuro. Falta saber a tela.

### Campos sem máscara (todos devem ter)
- WhatsApp do Pix (components/apoio/FormularioDadosPix.tsx:66) e do admin (Paineis.tsx:181).
- CPF/CNPJ do Pix (FormularioDadosPix.tsx:52).
- Telefones de apoio: RedePrumoTela.tsx:212, EditarPlanoVontade.tsx:195, FichaPrumo.tsx:138; Fôlego: PlanoSegurancaCliente.tsx:238 (só anotar).
- Valores: "outro valor" dos checkouts só aceita número, sem R$; valor da sessão no admin (Paineis.tsx:118).
- Com máscara hoje: só WhatsApp de EntrarPrumo, ComecarPrumo, ConfiguracoesPrumo e familia/entrar.

### Botões
- Dois formatos de canto: 12px e totalmente arredondado (999px), fora do aviso amarelo também (ex.: /inicio).
