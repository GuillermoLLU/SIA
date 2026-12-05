import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { AGENTE, GESTOR } from '../../compartido/pruebas/constantes.js';

test('GET /api/users/roles da los roles de la base a quien tiene Personas; sin la vista, 403', E2E, async (t) => {
  const [gestor, otro] = await Promise.all([abrirBridge(t, GESTOR, { roles: [AGENTE] }), abrirBridge(t, { ...GESTOR, views: ['issues'] }, { roles: [AGENTE] })]);
  assert.deepEqual(await gestor.pedir('/users/roles', { token: gestor.token }), { status: 200, body: { roles: [AGENTE] } });
  assert.equal((await otro.pedir('/users/roles', { token: otro.token })).status, 403);
});
