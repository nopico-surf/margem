// Gera o recorte do card da lista do blog (public/blog/<slug>-card.webp, 1300x605) a partir da imagem
// do topo (public/blog/<slug>.webp, 2:1). O card mostra a imagem mais de perto que o banner.
//
// Regra: os elementos centrais (as pessoas) ficam centralizados, com a mesma distância nas duas
// laterais. Por isso cada guia declara `sujeito`, o x onde o conjunto central começa e termina na
// imagem original (cadeira, pessoa, objeto: o que tem que aparecer inteiro). O script centraliza o
// recorte nesse intervalo, nunca num x escolhido no olho.
//
// Guia novo: adicionar uma linha em RECORTES, rodar e olhar o card antes de subir. `topo` é onde o
// recorte começa na vertical (px da original); `largura` é a largura do recorte (maior = mais aberto).
//
// Uso: node scripts/cards-blog.mjs
// O nome do arquivo tem que bater com `caminhoDaImagemDoCard` em lib/guias.ts (campo `imagemCard`).

import path from "node:path";
import sharp from "sharp";

const PASTA = path.join(process.cwd(), "public", "blog");
const SAIDA = { largura: 1300, altura: 605 };

const RECORTES = {
  "terapia-barata": { sujeito: [575, 1755], topo: 60, largura: 1700 },
  "psiquiatra-barato": { sujeito: [245, 1430], topo: 100, largura: 1500 },
  "psicologo-alcool-e-drogas": { sujeito: [180, 1900], topo: 80, largura: 1800 },
  "reducao-de-danos": { sujeito: [620, 1580], topo: 0, largura: 1700 },
  "como-saber-se-o-psicologo-e-registrado": { sujeito: [880, 1640], topo: 60, largura: 1500 },
  "como-parar-de-fumar": { sujeito: [520, 1330], topo: 0, largura: 1800 },
  "como-parar-de-beber": { sujeito: [690, 1260], topo: 200, largura: 1700 },
  "como-parar-de-fumar-maconha": { sujeito: [470, 1480], topo: 100, largura: 1800 },
  "como-parar-de-usar-cocaina": { sujeito: [880, 1360], topo: 160, largura: 1800 },
  "lei-de-drogas": { sujeito: [600, 1570], topo: 50, largura: 1900 },
  "como-parar-de-usar-drogas": { sujeito: [700, 1370], topo: 100, largura: 1800 },
  "o-que-e-terapia": { sujeito: [210, 1555], topo: 60, largura: 1760 },
  "sintomas-de-abstinencia": { sujeito: [735, 1365], topo: 116, largura: 1900 },
  "opioides": { sujeito: [940, 1440], topo: 170, largura: 1500 },
  "mdma": { sujeito: [820, 1250], topo: 130, largura: 1500 },
  "ketamina": { sujeito: [615, 1315], topo: 215, largura: 1500 },
  "caps-ad": { sujeito: [190, 1900], topo: 150, largura: 1800 },
  "clonazepam": { sujeito: [935, 1730], topo: 250, largura: 1300 },
  "lsd": { sujeito: [705, 1790], topo: 220, largura: 1500 },
  "cannabis-medicinal": { sujeito: [450, 1865], topo: 185, largura: 1680 },
  "comunidade-terapeutica": { sujeito: [780, 1500], topo: 150, largura: 1500 },
  "alcoolicos-anonimos": { sujeito: [225, 1945], topo: 150, largura: 1800 },
  "filho-usando-drogas": { sujeito: [230, 1840], topo: 100, largura: 1800 },
  "internacao-involuntaria": { sujeito: [165, 1935], topo: 0, largura: 1800 },
  "pode-beber-tomando-remedio": { sujeito: [360, 1650], topo: 40, largura: 1500 },
  "ansiedade-e-alcool": { sujeito: [680, 1775], topo: 130, largura: 1540 },
  "cocaina-e-alcool": { sujeito: [470, 1630], topo: 80, largura: 1400 },
  overdose: { sujeito: [340, 1750], topo: 15, largura: 1600 },
  "marido-alcoolatra": { sujeito: [250, 1790], topo: 120, largura: 1700 },
  recaida: { sujeito: [410, 1395], topo: 60, largura: 1500 },
  "clinica-alcoolismo": { sujeito: [180, 1910], topo: 10, largura: 1800 },
  "como-saber-se-sou-alcoolatra": { sujeito: [400, 1790], topo: 0, largura: 1700 },
  "como-ajudar-alcoolatra": { sujeito: [735, 1550], topo: 120, largura: 1300 },
  "alcoolatra-funcional": { sujeito: [250, 1640], topo: 20, largura: 1700 },
  "alcoolico-ou-alcoolatra": { sujeito: [340, 1650], topo: 160, largura: 1600 },
  "remedio-para-alcoolatra": { sujeito: [270, 1855], topo: 90, largura: 1800 },
  naltrexona: { sujeito: [400, 1590], topo: 200, largura: 1600 },
  buprenorfina: { sujeito: [310, 1720], topo: 0, largura: 1700 },
  fentanil: { sujeito: [620, 1360], topo: 300, largura: 1500 },
  "beber-todo-final-de-semana": { sujeito: [330, 1880], topo: 60, largura: 1800 },
  "sindrome-alcoolica-fetal": { sujeito: [90, 1790], topo: 40, largura: 1860 },
  burnout: { sujeito: [178, 1818], topo: 50, largura: 1840 },
  "alcoolismo-e-doenca": { sujeito: [528, 1458], topo: 110, largura: 1700 },
  "alcoolismo-e-tabagismo": { sujeito: [105, 1775], topo: 180, largura: 1760 },
  "tratamento-para-alcoolismo": { sujeito: [94, 1890], topo: 100, largura: 1880 },
  "crise-de-ansiedade": { sujeito: [595, 1425], topo: 0, largura: 1500 },
  "sintomas-de-depressao": { sujeito: [700, 1370], topo: 60, largura: 1800 },
  "crise-de-panico": { sujeito: [395, 1665], topo: 40, largura: 1800 },
  "alcoolismo-no-brasil": { sujeito: [490, 1525], topo: 160, largura: 1800 },
  "sertralina": { sujeito: [460, 1620], topo: 20, largura: 1800 },
  "escitalopram": { sujeito: [260, 1780], topo: 80, largura: 1800 },
};

for (const [slug, { sujeito, topo, largura }] of Object.entries(RECORTES)) {
  const origem = path.join(PASTA, `${slug}.webp`);
  const { width } = await sharp(origem).metadata();
  const altura = Math.round((largura * SAIDA.altura) / SAIDA.largura);
  const centro = (sujeito[0] + sujeito[1]) / 2;
  const esquerda = Math.min(Math.max(Math.round(centro - largura / 2), 0), width - largura);
  const margemEsq = sujeito[0] - esquerda;
  const margemDir = esquerda + largura - sujeito[1];
  const destino = path.join(PASTA, `${slug}-card.webp`);
  await sharp(origem)
    .extract({ left: esquerda, top: topo, width: largura, height: altura })
    .resize(SAIDA.largura, SAIDA.altura)
    .webp({ quality: 82 })
    .toFile(destino);
  console.log(`${slug}-card.webp  margem esq ${margemEsq}px, dir ${margemDir}px`);
}
