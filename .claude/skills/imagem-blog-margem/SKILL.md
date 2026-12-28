---
name: imagem-blog-margem
description: Gera a imagem de um guia do blog da Margem no Google Flow (projeto "blog", com as instruções do agente já salvas), baixa, converte pra /public/blog/<slug>.webp, gera o recorte do card e liga a imagem em lib/guias.ts. Use sempre que pedirem imagem, foto, banner ou capa de guia do blog, ou quando um guia novo for escrito e ainda estiver com `imagem: false`.
---

# Imagem de guia do blog no Google Flow

As imagens do blog saem de um projeto específico do Google Flow. As instruções de estilo já estão salvas no agente desse projeto: não reescrever estilo no pedido, só descrever a cena e mandar seguir as instruções do agente.

Projeto: https://flow.google.com/project/f61255c7-6c18-4dae-8400-5b2925f64f5f

## 1. Descrever a cena

Pensar uma cena que represente o tema do guia sem expor ninguém num momento de uso ou de sofrimento. O que já foi usado: mãos e objetos sobre a mesa (substâncias), roda de conversa (CAPS AD), mão em sinal de pare (como parar). Evitar seringa, sangue, pessoa caída, rosto em close de alguém que usa e qualquer texto escrito na imagem.

Em cena com grupo de pessoas, o prompt sempre diz que são pessoas brasileiras de raças variadas.

## 2. Gerar no Flow

Usar sempre o navegador do app (`mcp__Claude_Browser__*`), onde a conta Google do Vitor fica logada. Nunca o Claude in Chrome (decidido em 28/12/2026). Abrir o projeto numa aba do painel. O modo Agente só aparece em tela larga: `resize_window` 1440x900 antes, e voltar pra `preset: "desktop"` no fim.

1. Clicar no campo "O que você quer criar?" (barra de baixo, com o modo **Agente** selecionado).
2. Digitar, nesta forma:
   `Siga as instruções do agente. Imagem para o guia do blog sobre <tema>: <cena>. Formato 16:9.`
3. Clicar na seta de enviar. O agente gera duas imagens no topo da grade, com porcentagem de progresso (cerca de 1 minuto). Enquanto isso dá pra adiantar outra parte do trabalho.
4. Olhar as duas com um screenshot e escolher a que melhor representa o tema. Se nenhuma servir (texto na imagem, mãos deformadas, cena que fere o tom), pedir uma nova descrevendo o que mudar. Se a segunda tentativa também falhar, parar e mostrar as opções pro Vitor.

Cada geração gasta crédito do plano do Vitor: não gerar variações à toa.

## 3. Gravar o banner, sem a janela de salvar

Não usar o botão de download do Flow: ele abre uma janela que só o Vitor confirma. A própria página envia a imagem em tamanho cheio (2720x1530) pra um script local (decidido em 28/12/2026).

1. Rodar em segundo plano (`run_in_background`): `node scripts/receber-imagem-blog.mjs <slug>`. Ele espera 5 minutos.
2. Clicar na imagem escolhida pra abrir o editor.
3. Executar na aba do Flow, com `javascript_tool` (pega a maior imagem da tela, que é a escolhida):

```js
const area=i=>{const r=i.getBoundingClientRect();return r.width*r.height};
const img=[...document.images].filter(i=>i.naturalWidth>=1000).sort((a,b)=>area(b)-area(a))[0];
const blob=await (await fetch(img.src.split('=')[0]+'=s0')).blob();
const url=await new Promise(ok=>{const l=new FileReader();l.onload=()=>ok(l.result);l.readAsDataURL(blob)});
const f=Object.assign(document.createElement('form'),{method:'POST',action:'http://127.0.0.1:8765/',enctype:'text/plain'});
f.appendChild(Object.assign(document.createElement('input'),{type:'hidden',name:'d',value:url.split(',')[1]}));
document.body.appendChild(f); setTimeout(()=>f.submit(),100); blob.size
```

A aba sai do Flow e vai pra `127.0.0.1:8765`: é o esperado. Um `fetch` direto pra esse endereço é bloqueado, por isso o envio é por formulário.

## 4. Conferir o banner

O script já grava `public/blog/<slug>.webp` em 2000x1000, tirando mais do teto que do chão. Abrir com Read e olhar: se é a imagem escolhida e se nada importante foi cortado. Depois fechar a aba. Se o arquivo com esse nome já existia, limpar `.next/dev/cache/images` antes de conferir no dev server.

## 5. Recorte do card

Seguir a regra do CLAUDE.md (seção 7, "Imagem do blog tem duas versões"): adicionar a linha do guia em `RECORTES` de `scripts/cards-blog.mjs`, com `sujeito` sendo o x onde o grupo central começa e termina na imagem de 2000px. `topo + largura * 605 / 1300` não pode passar de 1000. Rodar `node scripts/cards-blog.mjs`, conferir que a margem esquerda e a direita impressas são iguais e olhar o `<slug>-card.webp`.

## 6. Ligar no guia

Em `lib/guias.ts`, no guia do slug: `imagem: true`, `imagemCard: true` e `imagemAlt` descrevendo o que aparece na imagem, de forma concreta, sem travessão e sem dizer que é uma imagem gerada. A imagem vira também a de Open Graph. Não mexer em `atualizadoEm` só por trocar imagem.

## 7. Conferir

Subir o `margem-dev` (preview_start), abrir `/blog/<slug>` e `/blog` e confirmar que o banner e o card carregam. Commit e push seguem a regra de sempre (plano aprovado, direto na main).
