import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_DEL_LABORATORIO, BORRADOR, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('DELETE /api/drafts/:id borra el borrador y deja de salir; borrarlo otra vez no falla', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_DEL_LABORATORIO });
  await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: BORRADOR } });
  assert.deepEqual(await pedir('/drafts/faq', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.deepEqual(await pedir('/drafts', { token }), { status: 200, body: [] });
  assert.deepEqual(await pedir('/drafts/faq', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
});
