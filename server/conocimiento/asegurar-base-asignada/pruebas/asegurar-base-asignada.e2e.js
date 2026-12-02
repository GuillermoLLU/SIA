import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA } from '../../compartido/pruebas/constantes.js';
import { SIN_BASE } from './constantes.js';

test('si al entrar no se pudo cargar la base asignada, la carga la primera petición que la necesita; sin base asignada, esa petición da 503', E2E, async (t) => {
  const [conFallo, sinBase] = await Promise.all([abrirBridge(t, GESTORA, { base: { ...BASE_E2E, falloAlEntrar: true } }), abrirBridge(t, GESTORA)]);
  assert.deepEqual(await conFallo.pedir('/access/projects', { token: conFallo.token }), { status: 200, body: [] });
  assert.deepEqual(await sinBase.pedir('/access/projects', { token: sinBase.token }), { status: 503, body: SIN_BASE });
});
