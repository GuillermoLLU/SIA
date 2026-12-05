import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { ADMINISTRADORA, BASE_E2E, CLAVE_DEL_DUENO } from '../../compartido/pruebas/constantes.js';
import { NO_EXISTE, TABLAS } from './constantes.js';

test('DELETE /api/admin/projects/:id borra el proyecto de la base en uso y deja de salir en la lista; un id que no es de proyecto, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, ADMINISTRADORA, { base: { ...BASE_E2E, clave: CLAVE_DEL_DUENO, tablas: TABLAS } });
  assert.deepEqual(await pedir('/admin/projects/1', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.deepEqual(await pedir('/admin/projects', { token }), { status: 200, body: [{ id: 2, name: 'SISU', entries: 0 }] });
  assert.deepEqual(await pedir('/admin/projects/uno', { token, metodo: 'DELETE' }), { status: 404, body: { error: NO_EXISTE } });
});
