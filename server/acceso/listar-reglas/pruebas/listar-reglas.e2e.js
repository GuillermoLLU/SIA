import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';

test('GET /api/users/rules da las reglas para elegir, con la básica primero si la base aún no la tiene', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR, { reglas: [{ id: 'r-u', name: 'Urgencias', criteria: ['severity'], builtin: false }] });
  assert.deepEqual(await pedir('/users/rules', { token }), { status: 200, body: { rules: [{ id: 'basic', label: 'Regla básica', builtin: true }, { id: 'r-u', label: 'Urgencias', builtin: false }] } });
});
