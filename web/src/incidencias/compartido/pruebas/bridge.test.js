import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotarEnElBridge, companerosDelBridge, deLaIssue } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { ANOTADA, CABECERAS, COMPANEROS, CON_CUERPO } from './constantes.js';

test('la ruta de una issue lleva su id escapado; sin id, la de las issues', () => {
  assert.deepEqual([deLaIssue('INC000027680016'), deLaIssue('INC 1/x?#%'), deLaIssue('')], ['/issues/INC000027680016', '/issues/INC%201%2Fx%3F%23%25', '/issues/']);
});

test('anotar manda la nota tal cual a la ruta de notas de su issue y devuelve lo que responde el bridge', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await anotarEnElBridge(api, 'INC 1/x', { body: 'Hola', tag: 'CALLOK', visibility: 'internal' }), ANOTADA);
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/INC%201%2Fx/notes', cabeceras: CON_CUERPO, cuerpo: { body: 'Hola', tag: 'CALLOK', visibility: 'internal' }, conPlazo: false }]);
});

test('los compañeros de Issues se piden a su ruta y llegan tal cual', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await companerosDelBridge(api), COMPANEROS);
  assert.deepEqual(llamadas, [{ clave: 'GET /api/issues/teammates', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false }]);
});

test('si el bridge no deja anotar, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(anotarEnElBridge(api, 'INC2', { body: 'x' }), { message: 'Solo puedes anotar tus incidencias.' });
});
