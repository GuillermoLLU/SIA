import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { ABRE_TODO, ADMINISTRADORA, BASE_E2E, CLAVE_DEL_DUENO } from '../../compartido/pruebas/constantes.js';

test('GET /api/admin/check da lo que abre la clave de poder de quien entra, tenga o no la vista Administración; sin clave, nada', E2E, async (t) => {
  const [conClave, sinVista, sinClave] = await Promise.all([
    abrirBridge(t, ADMINISTRADORA, { base: { ...BASE_E2E, clave: CLAVE_DEL_DUENO } }),
    abrirBridge(t, { ...ADMINISTRADORA, views: [] }, { base: { ...BASE_E2E, clave: CLAVE_DEL_DUENO } }),
    abrirBridge(t, ADMINISTRADORA, { base: BASE_E2E }),
  ]);
  assert.deepEqual(await conClave.pedir('/admin/check', { token: conClave.token }), { status: 200, body: { base: { perms: ABRE_TODO } } });
  assert.deepEqual(await sinVista.pedir('/admin/check', { token: sinVista.token }), { status: 200, body: { base: { perms: ABRE_TODO } } });
  assert.deepEqual(await sinClave.pedir('/admin/check', { token: sinClave.token }), { status: 200, body: { base: { perms: null } } });
});
