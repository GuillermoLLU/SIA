import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('los antecedentes marcados quedan como nota en todas las incidencias del grupo de Remedy', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC1' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7', text: 'Sorter parado' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues, plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id, user_name: ANA.name }] } });
  const anotados = await pedir('/issues/INC1/recurrence/background', { token, metodo: 'POST', cuerpo: { parents: ['INC6'] } });
  assert.deepEqual([anotados.status, anotados.body.family.parent.id], [200, 'INC2']);
  assert.deepEqual(llamadas().filter(({ funcion }) => funcion === 'platform_add_issue_note').map(({ argumentos }) => [argumentos.p_issue, argumentos.p_tag, argumentos.p_body]), [
    ['INC2', 'ANTECEDENTES', 'Antecedentes en Remedy: INC6 (Sorter parado).'],
    ['INC1', 'ANTECEDENTES', 'Antecedentes en Remedy: INC6 (Sorter parado).'],
  ]);
});
