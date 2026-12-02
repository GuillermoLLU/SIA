import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valida } from '../../compartido/pruebas/ayudantes.js';
import { PARAMETROS } from '../constantes.js';

for (const [id, vale] of [[1, true], [70, true], [0, false], ['70', false], [undefined, false]]) {
  test(`el contexto ${JSON.stringify(id)} ${vale ? 'vale' : 'no vale'}`, () => assert.equal(valida(PARAMETROS, { context_id: id }), vale));
}
