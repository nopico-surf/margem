// Recebe do Google Flow a imagem de um guia e grava o banner public/blog/<slug>.webp (2000x1000),
// sem a janela de salvar. Uso: node scripts/receber-imagem-blog.mjs <slug>
// Fica esperando um envio (ver .claude/skills/imagem-blog-margem) e encerra.
import { createServer } from "node:http";
import sharp from "sharp";

const slug = process.argv[2];
if (!/^[a-z0-9-]+$/.test(slug ?? "")) {
  console.error("Uso: node scripts/receber-imagem-blog.mjs <slug>");
  process.exit(1);
}

const servidor = createServer((req, res) => {
  if (req.method !== "POST" || req.headers.origin !== "https://flow.google.com") {
    res.writeHead(403).end();
    return;
  }
  const partes = [];
  req.on("data", (parte) => partes.push(parte));
  req.on("end", async () => {
    try {
      // formulário text/plain: "d=<base64>\r\n"
      const imagem = Buffer.from(Buffer.concat(partes).toString().slice(2).trim(), "base64");
      const { width, height } = await sharp(imagem).metadata();
      const altura = Math.round(width / 2);
      if (altura > height) throw new Error(`imagem ${width}x${height} é mais larga que 2:1`);
      // tira mais do teto que do chão
      const top = Math.round((height - altura) * 0.65);
      const destino = `public/blog/${slug}.webp`;
      await sharp(imagem).extract({ left: 0, top, width, height: altura }).resize(2000, 1000).webp({ quality: 80 }).toFile(destino);
      console.log(`${destino} gravado (original ${width}x${height})`);
      res.end("ok");
    } catch (erro) {
      console.error(erro.message);
      process.exitCode = 1;
      res.writeHead(500).end(erro.message);
    }
    clearTimeout(prazo);
    servidor.close();
  });
});

const prazo = setTimeout(() => {
  console.error("Nenhuma imagem chegou em 5 minutos.");
  process.exit(1);
}, 5 * 60 * 1000);

servidor.listen(8765, "127.0.0.1", () => console.log("esperando a imagem em 127.0.0.1:8765"));
