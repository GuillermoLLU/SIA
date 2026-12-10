import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alDia } from '../ayudantes.js';
import { crearNecesitaEsquema } from '../esquema-de-la-base.js';

for (const [estado, esta] of [[{ version: 2 }, true], [{ version: 3 }, true], [{ version: '3' }, true], [{ version: 1 }, false], [{ version: 0 }, false], [{ version: null }, false], [{ version: 'x' }, false], [{}, false], [null, false]]) {
  test(`el esquema está al día desde la versión 2: ${JSON.stringify(estado)}, ${esta}`, () => {
    assert.equal(alDia(estado), esta);
  });

  test(`una base lo necesita si no lo está: ${JSON.stringify(estado)}, ${!esta}`, async () => {
    assert.equal(await crearNecesitaEsquema(async () => estado)({ id: 'p-1' }), !esta);
  });
}
