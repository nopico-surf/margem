// Monta a página com os prints embutidos.
import fs from "node:fs";
const img = (a, legenda, classe = "") =>
  `<figure class="${classe}"><figcaption>${legenda}</figcaption><img src="data:image/png;base64,${fs.readFileSync(a).toString("base64")}" alt="${legenda}"></figure>`;
const p = (n) => `../prints/${n}.png`, t = (n) => `../telas/${n}.png`;

const oito = [
  ["No treino, quem recusa cai na tela de emergência", "A pessoa escreve \"já falei que não vou usar hoje\" e o treino para com 188 e 192. Recusar é justamente o que o exercício pede.", "Aceitar essa e outras formas de recusar, e a conversa continua. É regra de segurança: você aprova a lista de frases antes.",
    [["1-antes", "Como está: ela escreve"], ["1-antes2", "Como está: o que aparece"], ["1-depois", "Como ficaria", "depois"]]],
  ["Na aba Vontade, o 188 e o 192 não ligam", "Os números são só texto cinza. Tocar neles não faz nada.", "Dois botões de ligar.",
    [["2-antes", "Como está"], ["2-depois", "Como ficaria", "depois"]]],
  ["Quem passou mal não tem botão para ligar", "A frase sai com dois \"se\" (\"Se acontecer de novo, ligue 192 se houver...\") e não há como ligar dali.", "Botão de ligar e o médico citado já na primeira vez.",
    [["3-antes", "Como está"], ["3-depois", "Como ficaria", "depois"]]],
  ["O aviso para quem pensa em se machucar fica fechado", "A ajuda só aparece se a pessoa abrir \"Avisos importantes\".", "Deixar aberto só este aviso. Você pediu a barra fechada em 22/12, então a decisão é sua.",
    [["4-antes", "Como está"], ["4-depois", "Como ficaria", "depois"]]],
  ["O exercício aparece como feito sem ter sido feito", "Basta concluir a leitura para \"Fazer exercícios\" ganhar o visto.", "Só marcar quando o exercício for feito.",
    [["5-antes", "Como está, só com a leitura"], ["5-depois", "Como ficaria", "depois"]]],
  ["Ferramentas fechadas mandam a pessoa de volta sem explicar", "Ela toca em \"Frases para dizer não\" na semana 1 e cai em \"Hoje\". Acontece com seis itens.", "Escrever em que semana cada um abre.",
    [["6-antes", "Como está: ela toca aqui"], ["6-antes2", "Como está: onde ela cai"], ["6-depois", "Como ficaria", "depois"]]],
  ["O site ainda fala em \"avisar das vagas\"", "O programa já está à venda, e todo visitante novo lê isso.", "Dizer para que o contato serve hoje. Vale passar pela revisão jurídica.",
    [["7-antes", "Como está"], ["7-depois", "Como ficaria", "depois"]]],
  ["\"Precisa de ajuda agora?\" não tem botão de ligar no topo", "Para ligar, é preciso rolar a tela e achar um botão escrito só \"Telefone\".", "\"Ligar 192\" e \"Ligar 188\" logo abaixo do título.",
    [["8-antes", "Como está"], ["8-depois", "Como ficaria", "depois"]]],
];

// [grupo, título, sugestão, capturas]
const G = "Grave", A = "Atrapalha muito", I = "Incomoda";
const resto = [
  [G, "Antes do resultado, o site pede contato e não mostra telefone de ajuda", "Para quem marcou que pensa em se machucar, repetir o 188 e o 192 aqui.", ["noite-035"]],
  [G, "Na página do Prumo, a ajuda só aparece na última pergunta frequente", "Pôr \"Ajuda agora\" no menu.", ["noite-007"]],
  [A, "O Diário não mostra os dias já anotados", "Listar os dias abaixo do registro.", ["semanas-1098"]],
  [A, "Depois da semana 8, a tela Hoje fica vazia", "Manter o registro do dia, \"Se eu escorregar\" e o plano.", ["semanas-1060"]],
  [A, "A tela Hoje não tem \"Contar que usei\" nem o que a pessoa combinou", "Devolver um botão e um resumo curto.", ["noiteb-031"]],
  [A, "Ninguém pergunta se a pessoa cumpriu o combinado", "O check-in pergunta os dias de uso. Acrescentar a pergunta sobre o combinado.", ["semanas-668"]],
  [A, "Escolher quem chamar, no meio da vontade, tira a pessoa dos passos", "Depois de salvar, voltar ao mesmo passo em vez desta lista.", ["noiteb-049"]],
  [A, "O aviso sobre parar de beber junta três situações e cita remédio para dor", "Aplicar o texto proposto na revisão C, depois de você ler.", ["rafael-054"]],
  [A, "O segundo aviso do resultado aparece cortado", "Empilhar os avisos que têm botão de ligar.", ["noite-050"]],
  [A, "Uma meta só, e dicas só da substância principal", "Juntar as dicas de todas as substâncias marcadas.", ["rafael-039"]],
  [A, "A escolha de plano mostra R$ 37 e não o total de R$ 112", "Mostrar o total.", ["rafael-067"]],
  [A, "Depois de escolher o valor, pede o e-mail de novo e não mostra o valor", "Preencher o e-mail e dizer que o valor vem depois.", ["rafael-063"]],
  [A, "Voltando à página do Prumo, não dá para rever o resultado", "Mostrar \"Ver meu resultado\".", ["noite-051"]],
  [I, "A ficha do serviço de saúde abre em branco", "Preencher com o que a pessoa já contou.", ["semanas-1125"]],
  [I, "O Diário diz que o dia já foi registrado e não mostra o quê", "Trazer o registro preenchido.", ["noiteb-072"]],
  [I, "O treino falhou e ofereceu \"continuar\" a quem queria terminar", "Tentar de novo no servidor antes de mostrar o erro.", ["semanas-583"]],
  [I, "O limite de treinos do dia só aparece quando já acabou", "Avisar antes e não contar o treino interrompido.", ["semanas-656"]],
  [I, "No fim dos passos, não aparece a pessoa que ela cadastrou", "Repetir os botões do contato junto do 188.", ["noiteb-113"]],
  [I, "Alguns exercícios não dizem como concluir", "Dar um \"Marcar como feito\".", ["semanas-1025"]],
  [I, "\"Quem me apoia\" não mostra os psicólogos parceiros", "Mostrar os parceiros antes dos grupos.", ["semanas-924"]],
  [I, "Aparece \"Treinar de novo\" em exercício marcado à mão", "Usar esse nome só quando houve treino.", ["semanas-658"]],
  [I, "O último check-in promete outro na semana que vem", "Na semana 8, um texto de encerramento.", ["semanas-1053"]],
  [I, "Diz que chegou ao fim e também que falta terminar a semana", "Só dizer que terminou quando a semana 8 estiver completa.", ["semanas-996"]],
  [I, "Pergunta \"Testou? Como foi?\" assim que o plano é salvo", "Perguntar só depois da data marcada.", ["semanas-768"]],
  [I, "Oferece \"Foram menos dias\" quando o diário marca zero", "Esconder essa opção com zero.", ["semanas-668"]],
  [I, "No treino aparece \"Preparando informações\"", "Mostrar só a animação.", ["semanas-563"]],
  [I, "Manda anotar no celular quem tem medo de verem o celular", "Guardar no próprio plano.", ["noiteb-040"]],
  [I, "Na semana 1, fala em rever semanas anteriores", "Dizer só \"Ainda não abriu\".", ["rafaelb-041"]],
  [I, "Exemplos de exercício físico num cuidado de dinheiro", "Exemplos neutros, ou um por área.", ["semanas-104"]],
  [I, "O texto dá um nome aos jeitos e o exercício dá outro", "Usar os nomes do exercício.", ["semanas-199"]],
  [I, "\"Montar plano\" logo depois de já ter montado um plano", "Dar outro nome a este botão.", ["semanas-136"]],
  [I, "Configurações mostra uma meta que a pessoa não escolheu", "Escrever que é uma sugestão.", ["rafaelb-060"]],
  [I, "Duas perguntas parecidas no diagnóstico", "Avaliar se a primeira pode sair. É opinião.", ["rafael-022", "rafael-039"]],
  [I, "Pede o nome completo de novo no Pix", "Preencher com o nome já dado, deixando editar.", ["rafael-073"]],
];

const blocos = oito
  .map(([titulo, hoje, faria, fotos], i) => `<article id="i${i + 1}"><h2><b>${i + 1}</b>${titulo}</h2><p>${hoje}</p><p class="faria"><strong>O que eu faria:</strong> ${faria}</p><div class="fotos">${fotos.map(([n, l, c]) => img(p(n), l, c)).join("")}</div></article>`)
  .join("");

let grupo = "", n = 8, outros = "";
for (const [g, titulo, faria, fotos] of resto) {
  if (g !== grupo) outros += `${grupo ? "</div>" : ""}<h3>${(grupo = g)}</h3><div class="grade">`;
  outros += `<article><h4><b>${++n}</b>${titulo}</h4><p class="faria">${faria}</p><div class="fotos">${fotos.map((f) => img(t(f), "Como está")).join("")}</div></article>`;
}

fs.writeFileSync("../prumo-com-prints.html", `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prumo: o que consertar, com prints</title>
<style>
body{margin:0;background:#f4f5f3;color:#1c2421;font:16px/1.5 system-ui,sans-serif}
main{max-width:1080px;margin:0 auto;padding:24px 16px 80px}
h1{font-size:26px;margin:0 0 8px}h2,h4{display:flex;gap:10px;align-items:flex-start;margin:0 0 8px}h2{font-size:20px}h4{font-size:15px}
b{background:#075c43;color:#fff;border-radius:99px;min-width:28px;height:28px;display:inline-grid;place-items:center;font-size:14px;flex:none}
article{background:#fff;border-radius:14px;padding:18px;margin:16px 0}
p{margin:0 0 8px}.faria{color:#075c43}
.fotos{display:flex;gap:16px;flex-wrap:wrap;margin-top:12px}
figure{margin:0;flex:1 1 240px;max-width:320px}
figcaption{font-weight:600;font-size:13px;margin-bottom:6px;color:#b42318}
.depois figcaption{color:#137a43}
img{width:100%;border:1px solid #d5dad7;border-radius:12px;display:block}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}.grade article{margin:0}.grade figcaption{color:#667}
h3{margin:32px 0 12px}
nav a{display:inline-block;margin:0 6px 6px 0;padding:4px 10px;background:#fff;border-radius:99px;color:#075c43;text-decoration:none;font-size:14px}
</style><main>
<h1>Prumo: o que consertar, com prints</h1>
<p>Primeiro os 8 mais graves, com <span style="color:#b42318">como está</span> e <span style="color:#137a43">como ficaria</span>. O "como ficaria" é uma montagem feita na cópia de teste: nada mudou no site, e os textos novos ainda são rascunho.</p>
<nav>${oito.map(([tit], i) => `<a href="#i${i + 1}">${i + 1}. ${tit}</a>`).join("")}</nav>
${blocos}
<h1 style="margin-top:48px">Os outros ${resto.length}</h1><p>Só com o print de como está. Alguns são detalhe de funcionamento que uma foto não mostra por inteiro.</p>
${outros}</div>
</main></html>`);
console.log(n, "itens", (fs.statSync("../prumo-com-prints.html").size / 1e6).toFixed(1), "MB");
