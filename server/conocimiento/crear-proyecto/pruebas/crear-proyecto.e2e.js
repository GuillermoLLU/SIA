import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { ADMINISTRADORA, BASE_E2E, CLAVE_DEL_DUENO } from '../../compartido/pruebas/constantes.js';
import { SIN_NOMBRE } from './constantes.js';

test('POST /api/admin/projects crea el proyecto en la base en uso y aparece en la lista; sin nombre, 400', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, ADMINISTRADORA, { base: { ...BASE_E2E, clave: CLAVE_DEL_DUENO } });
  const { status, body: proyecto } = await pedir('/admin/projects', { token, metodo: 'POST', cuerpo: { name: '  SGA  ' } });
  assert.deepEqual([status, proyecto.name, proyecto.entries], [200, 'SGA', 0]);
  assert.deepEqual(await pedir('/admin/projects', { token }), { status: 200, body: [proyecto] });
  assert.deepEqual(await pedir('/admin/projects', { token, metodo: 'POST', cuerpo: { name: ' ' } }), { status: 400, body: { error: SIN_NOMBRE } });
});
