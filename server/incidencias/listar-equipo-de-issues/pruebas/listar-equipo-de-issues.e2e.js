import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';

test('a quién se puede asignar desde el Backlog: todo el equipo de Issues', E2E, async (t) => {
  const companeros = [{ id: ANA.id, name: ANA.name, groups: ['SGA', 'SISU'] }, { id: LUIS.id, name: LUIS.name, groups: ['SGA'] }];
  const { pedir, token } = await abrirConIncidencias(t, { plataforma: { companeros } });
  assert.deepEqual(await pedir('/backlog/people', { token }), { status: 200, body: { people: companeros } });
});
