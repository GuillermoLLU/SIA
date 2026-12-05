import { test } from 'node:test';
import assert from 'node:assert/strict';
import { editarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO } from './constantes.js';

test('el cambio va a la ruta de la nota de su issue, con los ids escapados', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await editarEnElBridge(api, 'INC 1/x', 7, { body: 'Hola' }), { ok: true });
  assert.deepEqual(llamadas, [{ clave: 'PUT /api/issues/INC%201%2Fx/notes/7', cabeceras: CON_CUERPO, cuerpo: { body: 'Hola' }, conPlazo: false }]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(editarEnElBridge(api, 'INC2', 9, { body: 'x' }), { message: 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.' });
});
