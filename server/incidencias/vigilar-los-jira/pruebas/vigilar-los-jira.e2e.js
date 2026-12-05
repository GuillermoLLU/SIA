import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('al arrancar el bridge ya sabe cómo están los Jira de los escalados del equipo', E2E, async (t) => {
  const issues = [issue('INC1', { status: 'PENDING', vendorTicket: 'TEC: SISUPAC-9' }), issue('INC2', { status: 'PENDING', vendorTicket: 'SISUPAC-10' })];
  const { pedir, token } = await abrirConIncidencias(t, { issues, jira: { 'SISUPAC-9': { state: 'resolved', at: '2026-10-04 08:00' } } });
  const { escalations } = (await pedir('/issues', { token })).body;
  assert.deepEqual([escalations.items.map(({ jira }) => [jira.key, jira.state]), Number.isNaN(Date.parse(escalations.checkedAt))], [[['SISUPAC-9', 'resolved'], ['SISUPAC-10', 'open']], false]);
});
