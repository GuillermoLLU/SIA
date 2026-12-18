import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('crear un grupo elige de padre la de mayor criticidad, deja la nota en todas y da las relaciones que faltan en Remedy', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS', priority: 'MEDIUM' }), issue('INC2', { module: 'EWMS', priority: 'HIGH' }), issue('INC3', { module: 'EWMS', priority: 'LOW' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues, plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id, user_name: ANA.name }] } });
  const creado = await pedir('/issues/INC1/recurrence/group', { token, metodo: 'POST', cuerpo: { children: ['INC2', 'INC3'], problem: 'PDA sin red' } });
  assert.deepEqual([creado.status, creado.body.parent, creado.body.remedy], [200, 'INC2', [{ parent: 'INC2', child: 'INC1' }, { parent: 'INC2', child: 'INC3' }]]);
  assert.deepEqual(llamadas().filter(({ funcion }) => funcion === 'platform_add_issue_note').map(({ argumentos }) => argumentos.p_issue), ['INC2', 'INC1', 'INC3']);
});
