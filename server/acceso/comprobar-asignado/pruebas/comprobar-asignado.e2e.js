import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';
import { conFoto } from './ayudantes.js';
import { TOMADA } from './constantes.js';

test('GET /api/users/remedy dice a quien gestiona el equipo con quién de Remedy se vincula un nombre; sin la vista Personas, 403', E2E, async (t) => {
  const [gestor, otro] = await Promise.all([abrirBridge(t, GESTOR, { entorno: conFoto }), abrirBridge(t, { ...GESTOR, views: ['issues'] }, { entorno: conFoto })]);
  assert.deepEqual(await gestor.pedir('/users/remedy?name=JAVIER%20VARELA%20GONZALEZ', { token: gestor.token }), { status: 200, body: { taken: TOMADA, matches: 1, name: 'JAVIER VARELA GONZALEZ' } });
  assert.deepEqual(await otro.pedir('/users/remedy?name=JAVIER%20VARELA', { token: otro.token }), { status: 403, body: { error: 'No tienes acceso a esto.' } });
});
