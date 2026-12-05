import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';

test('a quién se puede traspasar: el equipo de Issues sin uno mismo', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { plataforma: { companeros: [{ id: ANA.id, name: ANA.name, groups: ['SGA'] }, { id: LUIS.id, name: LUIS.name, groups: ['SISU'] }] } });
  assert.deepEqual(await pedir('/issues/teammates', { token }), { status: 200, body: { teammates: [{ id: LUIS.id, name: LUIS.name, groups: ['SISU'] }] } });
});
