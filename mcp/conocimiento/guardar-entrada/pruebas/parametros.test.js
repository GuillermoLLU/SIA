import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valida } from '../../compartido/pruebas/ayudantes.js';
import { PARAMETROS } from '../constantes.js';

for (const content of ['x'.repeat(50), `  ${'ñ😀'.repeat(25)}  `, 'x'.repeat(50_000)]) {
  test(`el texto ${content.slice(0, 10)}… (${content.length}) vale`, () => assert.equal(valida(PARAMETROS, { content }), true));
}

for (const content of ['', ' '.repeat(60), 'x'.repeat(49), ` ${'x'.repeat(49)} `, 'x'.repeat(50_001), undefined, null, 7]) {
  test(`el texto ${JSON.stringify(content)?.slice(0, 10)} (${content?.length}) no vale`, () => assert.equal(valida(PARAMETROS, { content }), false));
}

for (const origen of ['a', 'conversation', 'file', 'audit', 'AMZ_1-bz9', 'x'.repeat(40)]) {
  test(`el origen ${origen} vale`, () => assert.equal(PARAMETROS.source_type.parse(origen), origen));
}

test('sin origen es una conversación', () => assert.equal(PARAMETROS.source_type.parse(undefined), 'conversation'));

for (const origen of ['', 'con espacio', 'a;b', 'ñ', 'x'.repeat(41), 'a\n', null, 7]) {
  test(`el origen ${JSON.stringify(origen)} no vale`, () => assert.equal(valida(PARAMETROS, { source_type: origen }), false));
}

for (const [id, vale] of [[1, true], [70, true], [Number.MAX_SAFE_INTEGER, true], [Number.MAX_SAFE_INTEGER + 1, false], [0, false], [1.5, false], ['70', false], [null, false], [undefined, false]]) {
  test(`el contexto ${JSON.stringify(id)} ${vale ? 'vale' : 'no vale'}`, () => assert.equal(valida(PARAMETROS, { context_id: id }), vale));
}
