import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotarEnElBridge, buscarEnElBridge, verEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { API_BASE, CABECERAS, CON_CUERPO, ISSUE, RESULTADOS } from './constantes.js';

test('buscar pide al bridge lo escrito, escapado, y devuelve lo que encuentra', async () => {
  const { api, llamadas, direcciones } = conElBridge();
  assert.deepEqual(await buscarEnElBridge(api, 'INC 27&68'), RESULTADOS);
  assert.deepEqual([direcciones, llamadas.map(({ clave, cabeceras }) => [clave, cabeceras])], [[`${API_BASE}/issues/search?q=INC%2027%2668`], [['GET /api/issues/search', CABECERAS]]]);
});

test('ver una issue la pide por su id escapado y devuelve lo que responde el bridge', async () => {
  const { api, direcciones } = conElBridge();
  assert.deepEqual(await verEnElBridge(api, 'INC 1/x'), { issue: ISSUE, timeline: [] });
  assert.deepEqual(direcciones, [`${API_BASE}/issues/INC%201%2Fx`]);
});

test('si la issue ya no está, el error lleva el motivo del bridge', async () => {
  const { api } = conElBridge();
  await assert.rejects(verEnElBridge(api, 'INC2'), { message: 'Esa incidencia ya no está en la foto.' });
});

test('la nota va a la ruta de su issue, con el id escapado y lo que lleva', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await anotarEnElBridge(api, 'INC 1/x', { body: 'Hola', tag: 'CALLOK', visibility: 'internal' }), { id: 'n1' });
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/INC%201%2Fx/notes', cabeceras: CON_CUERPO, cuerpo: { body: 'Hola', tag: 'CALLOK', visibility: 'internal' }, conPlazo: false }]);
});
