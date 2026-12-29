import fs from "node:fs";

export default ({ celular, gravar, perfil, ir, foto, marcar, botaoLigar, FAKE, agora }) => {
  const antes = (d) => new Date(Date.now() - d * 86400000).toISOString();
  const modulos = async (id, ate) => {
    for (let m = 1; m <= ate; m++) await gravar("prumo_progresso", { user_id: id, modulo: m, iniciado_em: antes(7 * (ate - m) + 1), concluido_em: antes(7 * (ate - m)) });
  };
  // Cópia de um botão de ligar já existente no site, para a montagem ficar igual ao resto.
  let ligar = null;
  const pegarBotao = async () => {
    if (ligar) return ligar;
    const { ctx, page, id } = await celular("botao@teste.local");
    await perfil(id, { autolesao_alerta: true });
    await ir(page, "/prumo/programa");
    await page.getByText("Avisos importantes").click();
    ligar = await page.locator('a[href="tel:188"]').first().evaluate((e) => e.outerHTML);
    await ctx.close();
    return ligar;
  };
  const botoes = async () => {
    const b = await pegarBotao();
    return `<div class="familia-acoes">${b.replaceAll("188", "192")}${b}</div>`;
  };

  return {
    // 1. Treino
    async 1() {
      const { ctx, page, id } = await celular("treino@teste.local");
      await perfil(id);
      await modulos(id, 5);
      for (let m = 1; m <= 5; m++) for (const passo of m < 5 ? [1, 2, 3, 4] : [1]) await gravar("prumo_passos", { user_id: id, modulo: m, passo });
      await gravar("prumo_perfis", { user_id: id, inicio_em: antes(40) });
      await ir(page, "/prumo/programa/treino/oferta-de-amigo?modulo=5");
      const comecar = page.getByRole("button", { name: /Começar/ });
      const abrir = async () => { if (await comecar.count()) await comecar.first().click(); await page.waitForTimeout(7000); };
      await abrir();
      console.log((await page.locator("main").innerText()).slice(0, 600));
      await page.locator("textarea").first().fill("não vou usar hoje");
      await page.getByRole("button", { name: "Enviar" }).click();
      await page.waitForTimeout(14000);
      await page.evaluate(() => {
        const bolha = [...document.querySelectorAll("main *")].filter((e) => !e.children.length && e.innerText?.trim() === "não vou usar hoje").pop();
        bolha.innerText = "já falei que não vou usar hoje";
        bolha.style.outline = "3px solid #1f9d57";
        bolha.style.outlineOffset = "8px";
        scrollTo(0, 0);
      });
      await foto(page, "1-depois");
      await ir(page, "/prumo/programa/treino/oferta-de-amigo?modulo=5");
      await abrir();
      await page.locator("textarea").first().fill("já falei que não vou usar hoje");
      await foto(page, "1-antes");
      await page.getByRole("button", { name: "Enviar" }).click();
      await page.waitForTimeout(8000);
      await foto(page, "1-antes2");
      await ctx.close();
    },

    // 2. Aba Vontade
    async 2() {
      const html = await botoes();
      const { ctx, page, id } = await celular("vontade@teste.local");
      await perfil(id);
      await ir(page, "/prumo/programa/vontade");
      await marcar(page, "Se a vida estiver em risco");
      await foto(page, "2-antes");
      await page.evaluate((h) => {
        const p = [...document.querySelectorAll("p")].find((e) => e.innerText.startsWith("Se a vida estiver"));
        p.outerHTML = `<div id="n" style="display:flex;flex-direction:column;gap:8px"><p class="${p.className}">Se estiver em perigo agora, ligue 192. Para conversar, a qualquer hora, ligue 188.</p>${h}</div>`;
        const n = document.getElementById("n");
        n.style.outline = "3px solid #1f9d57";
        n.style.outlineOffset = "4px";
      }, html);
      await foto(page, "2-depois");
      await ctx.close();
    },

    // 3. Check-in de quem passou mal
    async 3() {
      const html = await pegarBotao();
      const { ctx, page, id } = await celular("checkin@teste.local");
      await perfil(id, { respostas: { substancias: ["alcool", "cocaina"] } });
      await modulos(id, 2);
      await ir(page, "/prumo/programa/checkin");
      for (let i = 0; i < 20; i++) {
        const texto = await page.locator("body").innerText();
        if (texto.includes("Check-in feito")) break;
        const pular = page.getByRole("button", { name: "Pular estas perguntas" });
        if (await pular.count()) { await pular.first().click(); await page.waitForTimeout(800); continue; }
        const passouMal = /passou mal/i.test(texto);
        const opcoes = page.locator("main [aria-pressed], main input[type=radio], main input[type=checkbox], main .familia-opcao, main [role=radio]");
        const qtd = await opcoes.count();
        if (qtd) {
          const sim = page.getByText("Sim", { exact: true });
          const nao = page.getByText("Não", { exact: true });
          if (passouMal && (await sim.count())) await sim.first().click();
          else if (await nao.count()) await nao.first().click();
          else await opcoes.first().click();
        } else {
          for (const rotulo of ["Sim", "Não"]) {
            const alvo = page.getByRole("button", { name: rotulo === "Sim" && !passouMal ? "Não" : passouMal ? "Sim" : rotulo, exact: true });
            if (await alvo.count()) { await alvo.first().click(); break; }
          }
        }
        await page.waitForTimeout(500);
        const seguir = page.getByRole("button", { name: /^(Continuar|Seguir|Enviar check-in|Começar|Pular estas perguntas)$/ });
        if ((await seguir.count()) && (await seguir.first().isEnabled())) await seguir.first().click();
        await page.waitForTimeout(700);
      }
      await page.waitForTimeout(1000);
      console.log((await page.locator("main").innerText()).slice(0, 600));
      await marcar(page, "Se acontecer de novo");
      await foto(page, "3-antes");
      await page.evaluate((h) => {
        const p = [...document.querySelectorAll("p")].find((e) => e.innerText.includes("Se acontecer de novo"));
        const cartao = p.closest(".familia-cartao") ?? p.parentElement;
        cartao.style.outline = "3px solid #1f9d57";
        cartao.style.outlineOffset = "4px";
        p.style.outline = "none";
        p.innerHTML = 'Se agora você estiver com falta de ar, dor no peito, convulsão, desmaio ou muita confusão, ligue 192. Mesmo que já tenha passado, conte a um <a href="#" style="text-decoration:underline;color:inherit">médico</a> que você passou mal.';
        p.insertAdjacentHTML("afterend", `<div class="familia-acoes" style="margin-top:12px">${h.replaceAll("188", "192")}</div>`);
      }, html);
      await foto(page, "3-depois");
      await ctx.close();
    },

    // 4. Quem pensa em se machucar
    async 4() {
      const { ctx, page, id } = await celular("alerta@teste.local");
      await perfil(id, { autolesao_alerta: true });
      await ir(page, "/prumo/programa");
      await marcar(page, "Avisos importantes", 1);
      await foto(page, "4-antes");
      await ir(page, "/prumo/programa");
      await page.getByText("Avisos importantes").click();
      await page.waitForTimeout(600);
      await page.evaluate(() => {
        const cartao = document.querySelector('a[href="tel:188"]').closest(".familia-cartao");
        const secao = document.querySelector(".prumo-avisos-secao");
        secao.innerHTML = "";
        secao.appendChild(cartao);
        cartao.style.outline = "3px solid #1f9d57";
        cartao.style.outlineOffset = "4px";
        scrollTo(0, 0);
      });
      await foto(page, "4-depois");
      await ctx.close();
    },

    // 5. Exercício marcado como feito
    async 5() {
      for (const [nome, passos] of [["5-antes", [1, 2]], ["5-depois", [1]]]) {
        const { ctx, page, id } = await celular(nome + "@teste.local");
        await perfil(id);
        await modulos(id, 2);
        for (const passo of [1, 2, 3, 4]) await gravar("prumo_passos", { user_id: id, modulo: 1, passo });
        for (const passo of passos) await gravar("prumo_passos", { user_id: id, modulo: 2, passo });
        await gravar("prumo_perfis", { user_id: id, inicio_em: antes(8) });
        await ir(page, "/prumo/programa/semana/2");
        await marcar(page, "Fazer exercícios", 2);
        if (nome === "5-depois") await page.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.style?.outlineStyle === "solid") e.style.outlineColor = "#1f9d57"; });
        await foto(page, nome);
        await ctx.close();
      }
    },

    // 6. Ferramentas travadas
    async 6() {
      const { ctx, page, id } = await celular("ferramentas@teste.local");
      await perfil(id);
      await gravar("prumo_progresso", { user_id: id, modulo: 1, iniciado_em: agora() });
      await ir(page, "/prumo/programa/ferramentas");
      const item = page.getByRole("link", { name: /Frases para dizer não/ });
      const realce = (cor) => item.evaluate((e, c) => { e.scrollIntoView({ block: "center" }); e.style.outline = `3px solid ${c}`; e.style.outlineOffset = "3px"; }, cor);
      await realce("#d92d20");
      await foto(page, "6-antes");
      await item.click();
      await page.waitForTimeout(3000);
      console.log("foi para", page.url());
      await foto(page, "6-antes2");
      await ir(page, "/prumo/programa/ferramentas");
      await page.evaluate(() => {
        const semanas = { "Meu combinado": 4, "O que me faz bem": 2, "Frases para dizer não": 5, "Resolver um problema": 6, "Meus pensamentos": 6, "Quem me apoia": 7 };
        for (const a of document.querySelectorAll("main a")) {
          const nome = Object.keys(semanas).find((n) => a.innerText.startsWith(n));
          if (!nome) continue;
          [...a.querySelectorAll("*")].filter((e) => !e.children.length && e.innerText === "Ainda não começou").forEach((e) => e.remove());
          const apoio = [...a.querySelectorAll("*")].filter((e) => !e.children.length && e.innerText && e.innerText !== nome && e.innerText !== "›").pop();
          apoio.insertAdjacentHTML("afterend", `<span style="display:block;font-size:12px;font-weight:600;color:#7a5b00">Abre na semana ${semanas[nome]}</span>`);
          a.style.opacity = "0.75";
        }
      });
      await realce("#1f9d57");
      await foto(page, "6-depois");
      await ctx.close();
    },

    // 7. Texto do contato
    async 7() {
      const { ctx, page } = await celular();
      await ir(page, "/prumo/diagnostico");
      await page.evaluate(() => localStorage.clear());
      await ir(page, "/prumo/diagnostico");
      await marcar(page, "para avisar das vagas");
      await foto(page, "7-antes");
      await page.evaluate(() => {
        const p = [...document.querySelectorAll("p")].find((e) => e.innerText.includes("para avisar das vagas"));
        p.innerText = p.innerText.replace("e-mail e WhatsApp para avisar das vagas do Prumo.", "e-mail e WhatsApp. Usamos esse contato para falar com você sobre o programa.");
        p.style.outlineColor = "#1f9d57";
      });
      await foto(page, "7-depois");
      await ctx.close();
    },

    // 8. Ajuda agora
    async 8() {
      const html = await botoes();
      const { ctx, page } = await celular();
      await ir(page, "/prumo/ajuda-agora");
      await foto(page, "8-antes");
      await page.evaluate((h) => {
        const titulo = document.querySelector("h1");
        const bloco = titulo.closest("header") ?? titulo.parentElement;
        bloco.insertAdjacentHTML("afterend", `<div id="n">${h}</div>`);
        const n = document.getElementById("n");
        n.style.outline = "3px solid #1f9d57";
        n.style.outlineOffset = "4px";
      }, html);
      await foto(page, "8-depois");
      await ctx.close();
    },
  };
};
