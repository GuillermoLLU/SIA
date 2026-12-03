import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mirarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO, MIRADO, SIN_PERMISO } from './constantes.js';

test('mirar los Jira se pide al bridge y devuelve cuándo los ha mirado', async () => {
  const { api, llamadas } = conElBridge(MIRADO);
  assert.deepEqual(await mirarEnElBridge(api), { checkedAt: '2026-12-03T10:00:00.000Z' });
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/escalations/check', cabeceras: CON_CUERPO, cuerpo: {}, conPlazo: false }]);
});

test('si el bridge no deja mirarlos, el error lleva su motivo', async () => {
  const { api } = conElBridge(SIN_PERMISO);
  await assert.rejects(mirarEnElBridge(api), { message: 'No tienes acceso a Issues.', status: 403 });
});
