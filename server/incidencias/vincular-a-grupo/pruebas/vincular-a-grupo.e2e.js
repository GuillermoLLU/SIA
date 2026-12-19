import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('vincular una issue a un grupo deja sus notas, se queda la padre y da la relación que falta en Remedy', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC3' }), issue('INC3', { module: 'EWMS' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues, plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id, user_name: ANA.name }] } });
  const vinculada = await pedir('/issues/INC1/recurrence/join', { token, metodo: 'POST', cuerpo: { parent: 'INC2' } });
  assert.deepEqual([vinculada.status, vinculada.body.holder, vinculada.body.remedy], [200, ANA.name, [{ parent: 'INC2', child: 'INC1' }]]);
  assert.deepEqual(llamadas().filter(({ funcion }) => funcion !== 'platform_issue_claims' && funcion !== 'platform_issue_notes').map(({ funcion, argumentos }) => [funcion, argumentos.p_issue ?? argumentos.p_candidates, argumentos.p_tag]), [
    ['platform_claim_next_issue', ['INC2'], undefined],
    ['platform_add_issue_note', 'INC1', 'RECURRENCIA'],
    ['platform_add_issue_note', 'INC1', 'ANTECEDENTES'],
  ]);
});
