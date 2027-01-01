import { test } from "node:test";
import assert from "node:assert/strict";
import { mascararCpfCnpj, mascararReais, mascararTelefone } from "../lib/mascaras.ts";

// Digita um caractere por vez, como no campo.
const digitar = (mascara, texto) => [...texto].reduce((atual, letra) => mascara(atual + letra), "");

test("telefone", () => {
  assert.equal(digitar(mascararTelefone, "11912345678"), "(11) 91234-5678");
  assert.equal(digitar(mascararTelefone, "1134567890"), "(11) 3456-7890");
  assert.equal(mascararTelefone("+55 11 91234-5678"), "(11) 91234-5678");
  assert.equal(digitar(mascararTelefone, "188"), "188");
  assert.equal(digitar(mascararTelefone, "08001234567"), "08001234567");
  assert.equal(digitar(mascararTelefone, "+351912345678"), "+351912345678");
  assert.equal(mascararTelefone(""), "");
});

test("CPF e CNPJ", () => {
  assert.equal(digitar(mascararCpfCnpj, "12345678909"), "123.456.789-09");
  assert.equal(digitar(mascararCpfCnpj, "12345678000195"), "12.345.678/0001-95");
});

test("reais", () => {
  assert.equal(digitar(mascararReais, "150"), "R$ 150");
  assert.equal(digitar(mascararReais, "1500,50"), "R$ 1.500,50");
  assert.equal(mascararReais("150,00"), "R$ 150,00");
  assert.equal(mascararReais("R$ "), "");
});
