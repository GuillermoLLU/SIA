import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valida } from '../../compartido/pruebas/ayudantes.js';
import { PARAMETROS } from '../constantes.js';

for (const [id, vale] of [[1, true], [70, true], [Number.MAX_SAFE_INTEGER, true], [Number.MAX_SAFE_INTEGER + 1, false], [0, false], [1.5, false], ['70', false], [null, false], [undefined, false]]) {
  test(`el contexto ${JSON.stringify(id)} ${vale ? 'vale' : 'no vale'}`, () => assert.equal(valida(PARAMETROS, { context_id: id }), vale));
}
