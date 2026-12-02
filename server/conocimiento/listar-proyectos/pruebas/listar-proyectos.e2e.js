import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { ADMINISTRADORA, BASE_E2E, CLAVE_DEL_DUENO, NO_ABRE } from '../../compartido/pruebas/constantes.js';
import { PROYECTOS, TABLAS } from './constantes.js';

test('GET /api/admin/projects lista los proyectos de la base en uso con sus entradas; si la clave no abre la Administración, 403', E2E, async (t) => {
  const [conClave, sinClave] = await Promise.all([
    abrirBridge(t, ADMINISTRADORA, { base: { ...BASE_E2E, clave: CLAVE_DEL_DUENO, tablas: TABLAS } }),
    abrirBridge(t, ADMINISTRADORA, { base: { ...BASE_E2E, tablas: TABLAS } }),
  ]);
  assert.deepEqual(await conClave.pedir('/admin/projects', { token: conClave.token }), { status: 200, body: PROYECTOS });
  assert.deepEqual(await sinClave.pedir('/admin/projects', { token: sinClave.token }), { status: 403, body: { error: NO_ABRE } });
});
