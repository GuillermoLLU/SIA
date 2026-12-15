import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('los antecedentes marcados quedan en la base para todo el grupo y salen en su familia', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7', text: 'Sorter parado' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues, plataforma: { enlaces: [{ parent_id: 'INC2', child_id: 'INC1' }] } });
  const anotados = await pedir('/issues/INC1/recurrence/background', { token, metodo: 'POST', cuerpo: { parents: ['INC6'] } });
  const desdeLaPadre = await pedir('/issues/INC2', { token });
  assert.deepEqual([anotados.status, anotados.body.family.backgrounds.map(({ id }) => id), desdeLaPadre.body.family.backgrounds.map(({ id }) => id)], [200, ['INC6'], ['INC6']]);
  assert.deepEqual(llamadas().find(({ funcion }) => funcion === 'platform_record_background').argumentos, { p_issue: 'INC1', p_owner: 'INC2', p_members: ['INC2', 'INC1'], p_body: 'Antecedentes en Remedy: INC6 (Sorter parado).', p_backgrounds: ['INC6'] });
});
