import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LUIS, TOMADA } from '../../compartido/pruebas/constantes.js';

test('la mesa de quien entra: lo suyo, la que le toca, los escalados del equipo y lo medido en SIA', E2E, async (t) => {
  const issues = [issue('INC1', { assignee: 'ANA LOPEZ GARCIA', status: 'IN_PROGRESS' }), issue('INC2', { prio: true }), issue('INC3', { status: 'PENDING', vendorTicket: 'TEC: SISUPAC-9', assignee: 'LUIS PEREZ' })];
  const plataforma = { cogidas: [{ issue_id: 'INC3', user_id: LUIS.id, user_name: LUIS.name, claimed_at: '2026-10-03T09:00:00Z' }] };
  const { pedir, token } = await abrirConIncidencias(t, { issues, plataforma });
  const { status, body } = await pedir('/issues', { token });
  assert.deepEqual([status, body.taken, body.free, body.next.id, body.maxDoing, body.canTake], [200, TOMADA, 1, 'INC2', 5, true]);
  assert.deepEqual(body.desk.map(({ id, claimed }) => [id, claimed]), [['INC1', false]]);
  assert.deepEqual(body.escalations.items.map(({ id, owner, mine, jira }) => [id, owner, mine, jira.key]), [['INC3', LUIS.name, false, 'SISUPAC-9']]);
  assert.deepEqual([typeof body.escalations.checkedAt, body.history.weeks.length, body.today], ['string', 12, { resolved: 0, sga: 0, sisu: 0 }]);
});
