import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_ENLACES, QUIEN_ENLAZA } from '../../compartido/pruebas/constantes.js';
import { NO_EXISTE, SIN_ACCESO_AL_ENLACE } from './constantes.js';

test('DELETE /api/links/:id borra el enlace y deja de salir; uno de un proyecto que no ve, 403; uno que ya no está, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_ENLAZA, { base: BASE_CON_ENLACES });
  assert.deepEqual(await pedir('/links/1', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.deepEqual(await pedir('/links', { token }), { status: 200, body: [] });
  assert.deepEqual(await pedir('/links/2', { token, metodo: 'DELETE' }), { status: 403, body: { error: SIN_ACCESO_AL_ENLACE } });
  assert.deepEqual(await pedir('/links/1', { token, metodo: 'DELETE' }), { status: 404, body: { error: NO_EXISTE } });
});
