import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('las candidatas de la recurrencia de una issue: padres abiertas, sueltas y, de antecedentes, todas las cerradas de su módulo', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC3' }), issue('INC3', { module: 'EWMS' }), issue('INC4', { module: 'EWMS' }), issue('INC5', { module: 'EWMS', status: 'CLOSED', center: '999' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7' })];
  const { pedir, token } = await abrirConIncidencias(t, { issues });
  const { status, body } = await pedir('/issues/INC1/recurrence', { token });
  assert.deepEqual([status, body.parents.map(({ id }) => id), body.loose.map(({ id }) => id), body.history.map(({ id }) => id)], [200, ['INC2'], ['INC4'], ['INC5', 'INC6']]);
});
