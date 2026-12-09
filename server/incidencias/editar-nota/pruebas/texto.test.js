import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaDelTexto } from '../ayudantes.js';

for (const [texto, problema] of [['x', null], [` ${'😀'.repeat(4000)} `, null], ['😀'.repeat(4001), 'La nota necesita texto, hasta 4.000 caracteres.'], ['', 'Escribe la nota.'], [' \n ', 'Escribe la nota.'], [undefined, 'Escribe la nota.'], [5, 'Escribe la nota.']]) {
  test(`el texto ${JSON.stringify(texto)?.slice(0, 20)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDelTexto(texto), problema));
}
