import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA } from '../../compartido/pruebas/constantes.js';
import { PROYECTO_1 } from './constantes.js';

test('GET /api/knowledge/base da la base con sus proyectos; sin base en la instancia, nula; sin la vista Personas, 403', E2E, async (t) => {
  const [conBase, sinBase, otro] = await Promise.all([abrirBridge(t, GESTORA, { base: BASE_E2E }), abrirBridge(t, GESTORA), abrirBridge(t, { ...GESTORA, views: ['issues'] }, { base: BASE_E2E })]);
  assert.deepEqual(await conBase.pedir('/knowledge/base', { token: conBase.token }), { status: 200, body: { base: { id: BASE_E2E.id, name: 'Base SIA', groups: [{ id: PROYECTO_1, name: 'Proyecto 1' }], groupsError: null } } });
  assert.deepEqual(await sinBase.pedir('/knowledge/base', { token: sinBase.token }), { status: 200, body: { base: null } });
  assert.deepEqual(await otro.pedir('/knowledge/base', { token: otro.token }), { status: 403, body: { error: 'No tienes acceso a esto.' } });
});
