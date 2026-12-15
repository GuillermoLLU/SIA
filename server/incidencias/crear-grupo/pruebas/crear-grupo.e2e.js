import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('crear un grupo cuelga las demás de la de mayor criticidad y la familia se ve desde cualquiera', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS', priority: 'MEDIUM' }), issue('INC2', { module: 'EWMS', priority: 'HIGH' }), issue('INC3', { module: 'EWMS', priority: 'LOW' })];
  const { pedir, token } = await abrirConIncidencias(t, { issues });
  const creado = await pedir('/issues/INC1/recurrence/group', { token, metodo: 'POST', cuerpo: { children: ['INC2', 'INC3'], problem: 'PDA sin red' } });
  const desdeOtra = await pedir('/issues/INC3', { token });
  assert.deepEqual([creado.status, creado.body.parent, desdeOtra.body.family.parent.id, desdeOtra.body.family.children.map(({ id }) => id)], [200, 'INC2', 'INC2', ['INC1', 'INC3']]);
});
