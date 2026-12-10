import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_DEL_LABORATORIO, BORRADOR, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';
import { NO_ENCONTRADO } from './constantes.js';

test('GET /api/drafts/:id da el borrador guardado con sus ficheros; uno que no está, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_DEL_LABORATORIO });
  await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: BORRADOR } });
  assert.deepEqual(await pedir('/drafts/faq', { token }), { status: 200, body: { id: 'faq', files: BORRADOR } });
  assert.deepEqual(await pedir('/drafts/otra', { token }), { status: 404, body: { error: NO_ENCONTRADO } });
});
