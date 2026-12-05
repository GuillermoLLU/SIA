import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valida } from '../../compartido/pruebas/ayudantes.js';
import { PARAMETROS } from '../constantes.js';

for (const query of ['a', '¿Qué hay? ñ 😀', ' a ', 'x'.repeat(2000)]) {
  test(`la pregunta ${JSON.stringify(query.slice(0, 20))} (${query.length}) vale`, () => assert.equal(valida(PARAMETROS, { query }), true));
}

for (const query of ['', '  ', undefined, null, 7, 'x'.repeat(2001)]) {
  test(`la pregunta ${JSON.stringify(query)?.slice(0, 20)} (${query?.length}) no vale`, () => assert.equal(valida(PARAMETROS, { query }), false));
}

for (const cuantos of [1, 8, 20]) {
  test(`${cuantos} fragmentos valen`, () => assert.equal(PARAMETROS.top_k.parse(cuantos), cuantos));
}

test('sin decir cuántos son 5', () => assert.equal(PARAMETROS.top_k.parse(undefined), 5));

for (const cuantos of [0, 21, -1, 1.5, '5', null]) {
  test(`${JSON.stringify(cuantos)} fragmentos no valen`, () => assert.equal(valida(PARAMETROS, { top_k: cuantos }), false));
}
