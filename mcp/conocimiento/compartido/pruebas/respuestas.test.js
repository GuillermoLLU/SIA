import { test } from 'node:test';
import assert from 'node:assert/strict';
import { datos, fallo, texto } from '../respuestas.js';

for (const contenido of ['', 'Hola ñ 😀']) {
  test(`texto: ${JSON.stringify(contenido)} va tal cual`, () => {
    assert.deepEqual(texto(contenido), { content: [{ type: 'text', text: contenido }] });
  });

  test(`fallo: ${JSON.stringify(contenido)} va como error`, () => {
    assert.deepEqual(fallo(contenido), { content: [{ type: 'text', text: contenido }], isError: true });
  });
}

for (const [valor, contenido] of [[[], '[]'], [[{ a: 1 }], '[\n  {\n    "a": 1\n  }\n]']]) {
  test(`datos: ${JSON.stringify(valor)} va en JSON con sangría`, () => {
    assert.deepEqual(datos(valor), { content: [{ type: 'text', text: contenido }] });
  });
}
