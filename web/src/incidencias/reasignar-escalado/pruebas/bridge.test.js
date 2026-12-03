import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotarEnElBridge, companerosDelBridge, quedarmelaEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CABECERAS, COMPANEROS, CON_CUERPO } from './constantes.js';

test('los compañeros, quedármela y la nota van a su ruta, con el id escapado y lo que llevan', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await companerosDelBridge(api), COMPANEROS);
  assert.deepEqual(await quedarmelaEnElBridge(api, 'INC 9/x'), { ok: true });
  assert.deepEqual(await anotarEnElBridge(api, 'INC 9/x', 'Lo llevo yo'), { id: 'n1' });
  assert.deepEqual(llamadas, [
    { clave: 'GET /api/issues/teammates', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false },
    { clave: 'POST /api/issues/INC%209%2Fx/take', cabeceras: CON_CUERPO, cuerpo: {}, conPlazo: false },
    { clave: 'POST /api/issues/INC%209%2Fx/notes', cabeceras: CON_CUERPO, cuerpo: { body: 'Lo llevo yo' }, conPlazo: false },
  ]);
});

test('si el bridge no la da, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(quedarmelaEnElBridge(api, 'INC2'), { message: 'Ya la tiene otra persona.' });
});
