import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valida } from '../../compartido/pruebas/ayudantes.js';
import { PARAMETROS } from '../constantes.js';

for (const [id, vale] of [[1, true], [700, true], [0, false], ['700', false], [undefined, false]]) {
  test(`la entrada ${JSON.stringify(id)} ${vale ? 'vale' : 'no vale'}`, () => assert.equal(valida(PARAMETROS, { entry_id: id }), vale));
}
