import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enUnaLinea } from '../en-una-linea.js';

for (const [caso, texto, dicho] of [
  ['vacío', '', ''],
  ['sin saltos', 'falla ñ 😀', 'falla ñ 😀'],
  ['con saltos', 'uno\r\ndos\ttres\u001b[31m', 'uno dos tres [31m'],
  ['de 300', 'x'.repeat(300), 'x'.repeat(300)],
  ['de 301', 'x'.repeat(301), 'x'.repeat(300)],
]) {
  test(`un texto ${caso}`, () => assert.equal(enUnaLinea(texto), dicho));
}
