// Testes dos avisos do programa (fila docs/prumo/P2-P4-fila.md, P3-T15): canais, textos e contato humano.
// Roda com `npm test`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  canaisDoPerfil,
  canalDoContato,
  listaDoContato,
  mensagemAcessoLiberado,
  mensagemLeituraNova,
  montarEmail,
  parametrosWhatsappLeitura,
  semanaDoContato,
} from "../lib/prumo/avisos-regras.ts";

const LIGADO = { emailAtivo: true, whatsappAtivo: true };
const PERFIL = { email: "a@b.com", whatsapp: "11999999999", avisos_email: true, avisos_whatsapp: true, autolesao_alerta: false };
const estilo = JSON.parse(readFileSync(fileURLToPath(new URL("../lib/familia/avisos-estilo.json", import.meta.url)), "utf8"));
const DIA = 24 * 60 * 60 * 1000;

test("nada sai com as duas chaves desligadas", () => {
  assert.deepEqual(canaisDoPerfil(PERFIL, { emailAtivo: false, whatsappAtivo: false }), []);
});

test("WhatsApp nunca sai com avisos_whatsapp falso", () => {
  assert.deepEqual(canaisDoPerfil({ ...PERFIL, avisos_whatsapp: false }, LIGADO), ["email"]);
});

test("WhatsApp nunca sai com autolesao_alerta", () => {
  assert.deepEqual(canaisDoPerfil({ ...PERFIL, autolesao_alerta: true }, LIGADO), ["email"]);
  assert.deepEqual(canaisDoPerfil({ ...PERFIL, autolesao_alerta: true, avisos_email: false }, LIGADO), []);
});

test("WhatsApp precisa da chave, do número e do aceite da pessoa", () => {
  assert.deepEqual(canaisDoPerfil(PERFIL, LIGADO), ["email", "whatsapp"]);
  assert.deepEqual(canaisDoPerfil(PERFIL, { emailAtivo: true, whatsappAtivo: false }), ["email"]);
  assert.deepEqual(canaisDoPerfil({ ...PERFIL, whatsapp: null }, LIGADO), ["email"]);
});

test("e-mail parado pela pessoa não sai", () => {
  assert.deepEqual(canaisDoPerfil({ ...PERFIL, avisos_email: false, avisos_whatsapp: false }, LIGADO), []);
});

test("textos dos dois avisos", () => {
  const acesso = mensagemAcessoLiberado("Ana", "https://x/p");
  assert.equal(acesso.assunto, "Seu acesso está liberado");
  assert.deepEqual(acesso.paragrafos, ["Oi, Ana.", "O seu acesso está liberado. Para começar, tem um texto de uns 8 minutos."]);
  assert.equal(acesso.botao.rotulo, "Abrir programa");
  const leitura = mensagemLeituraNova("Ana", 3, "https://x/p");
  assert.equal(leitura.assunto, "A semana 3 já abriu");
  assert.deepEqual(leitura.paragrafos, ["Oi, Ana.", "Já dá para ler o texto da semana 3. Leva uns 8 minutos."]);
  assert.equal(leitura.botao.rotulo, "Abrir programa");
  assert.deepEqual(parametrosWhatsappLeitura(3, "https://x/p"), ["3", "https://x/p"]);
  assert.equal(mensagemLeituraNova(null, 2, "u").paragrafos[0], "Oi.");
});

test("e-mails sem as palavras proibidas, sem travessão e com o rodapé de parar", () => {
  const proibidas = /álcool|alcool|droga|aposta|\buso\b|prumo|—/i;
  for (const mensagem of [mensagemAcessoLiberado("Ana", "https://x/p"), mensagemLeituraNova("Ana", 4, "https://x/p")]) {
    const { html, texto } = montarEmail(mensagem, "https://x/parar", estilo);
    assert.doesNotMatch(mensagem.assunto + html + texto, proibidas);
    assert.match(html, /Para não receber mais estes avisos, <a [^>]*href="https:\/\/x\/parar"[^>]*>toque aqui<\/a>\./);
    assert.match(texto, /https:\/\/x\/parar/);
  }
  const semLink = montarEmail(mensagemAcessoLiberado(null, "https://x/p"), null, estilo);
  assert.doesNotMatch(semLink.html, /toque aqui/);
});

test("contato humano: semana 1 aos 7 dias e semana 3 aos 21, com janela de 3 dias", () => {
  const agora = Date.parse("2026-12-30T12:00:00Z");
  const inicio = (dias) => new Date(agora - dias * DIA).toISOString();
  assert.equal(semanaDoContato(inicio(6.9), agora), null);
  assert.equal(semanaDoContato(inicio(7), agora), 1);
  assert.equal(semanaDoContato(inicio(9.5), agora), 1);
  assert.equal(semanaDoContato(inicio(10), agora), null);
  assert.equal(semanaDoContato(inicio(21), agora), 3);
  assert.equal(semanaDoContato(inicio(24), agora), null);
  assert.equal(semanaDoContato(null, agora), null);
});

test("lista do contato: só primeiro nome, e-mail e canal; WhatsApp nunca com alerta", () => {
  const base = { nome: "Ana Souza", email: "ana@x.com", whatsapp: "11999999999", avisos_whatsapp: true, autolesao_alerta: false };
  assert.equal(canalDoContato(base), "e-mail e WhatsApp");
  assert.equal(canalDoContato({ ...base, avisos_whatsapp: false }), "e-mail");
  assert.equal(canalDoContato({ ...base, autolesao_alerta: true }), "e-mail");
  const lista = listaDoContato(1, [{ ...base, autolesao_alerta: true }]);
  assert.equal(lista.paragrafos[1], "Ana, ana@x.com, e-mail");
  assert.doesNotMatch(lista.assunto + lista.paragrafos.join(" "), /Souza|alerta|autoles|prumo|álcool|droga|aposta/i);
});
