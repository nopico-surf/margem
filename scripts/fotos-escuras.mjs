// Gera a versão do tema escuro (<nome>-escuro.webp) das fotos de fundo claro em /public/assets.
// Não recorta ninguém: um contorno folgado em volta das pessoas, muito desfocado, escurece o fundo
// aos poucos. Foto nova: olhar a imagem numa largura de 700px, anotar os pontos do contorno em FOTOS,
// rodar `node scripts/fotos-escuras.mjs` e conferir o resultado no escuro.
import sharp from "sharp";

const FUNDO = 0.62; // quanto sobra de luz longe das pessoas
const PESSOA = 0.82; // e em cima delas
const FOTOS = {
  "dois-amigos-abracando":
    "258,400 262,340 300,292 370,290 440,330 455,368 535,365 605,420 628,520 575,580 565,625 605,650 635,768 58,768 62,620 100,560 88,490 110,462 160,458 215,484 262,470",
  "mulher-cannabis-medicinal":
    "282,110 295,45 345,14 385,18 420,55 430,110 402,160 402,198 455,225 485,285 497,392 165,392 185,305 232,250 236,192 268,182 302,195 312,160 290,140",
};

for (const [nome, pontos] of Object.entries(FOTOS)) {
  const { data, info } = await sharp(`public/assets/${nome}.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 700 ${(height * 700) / width}"><rect width="100%" height="100%" fill="black"/><polygon fill="white" stroke="white" stroke-width="10" stroke-linejoin="round" points="${pontos}"/></svg>`;
  const mascara = await sharp(Buffer.from(svg)).extractChannel(0).blur(width * 0.085).raw().toBuffer();
  const saida = Buffer.alloc(data.length);
  for (let i = 0; i < width * height; i++) {
    const luz = FUNDO + (PESSOA - FUNDO) * (mascara[i] / 255);
    for (let c = 0; c < 3; c++) saida[i * 3 + c] = Math.round(data[i * 3 + c] * luz);
  }
  await sharp(saida, { raw: { width, height, channels: 3 } }).webp({ quality: 85 }).toFile(`public/assets/${nome}-escuro.webp`);
  console.log(`public/assets/${nome}-escuro.webp`);
}
