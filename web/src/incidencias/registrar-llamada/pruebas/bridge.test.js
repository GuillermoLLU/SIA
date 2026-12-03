import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { ANOTADA, CON_CUERPO } from './constantes.js';

test('la nota va a la ruta de su issue, con su id escapado y lo que lleva, y devuelve lo que responde el bridge', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await anotarEnElBridge(api, 'INC 1/x', { body: '12345', tag: 'CALLKO', visibility: 'internal' }), ANOTADA);
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/INC%201%2Fx/notes', cabeceras: CON_CUERPO, cuerpo: { body: '12345', tag: 'CALLKO', visibility: 'internal' }, conPlazo: false }]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(anotarEnElBridge(api, 'INC2', { body: '12345', tag: 'CALLKO', visibility: 'internal' }), { message: 'Solo puedes anotar tus incidencias.' });
});
