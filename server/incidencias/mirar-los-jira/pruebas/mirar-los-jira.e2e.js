import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('Refrescar mira los Jira en el acto, sin esperar a la media hora', E2E, async (t) => {
  const { pedir, token, casa } = await abrirConIncidencias(t, { issues: [issue('INC1', { status: 'PENDING', vendorTicket: 'SISUPAC-9' })] });
  const antes = (await pedir('/issues', { token })).body.escalations;
  fs.writeFileSync(path.join(casa(), 'workspace', 'issues', 'jira-prueba.json'), JSON.stringify({ 'SISUPAC-9': { state: 'resolved' } }));
  const { status, body } = await pedir('/issues/escalations/check', { token, metodo: 'POST' });
  const despues = (await pedir('/issues', { token })).body.escalations;
  assert.deepEqual([status, body.checkedAt >= antes.checkedAt, despues.checkedAt, antes.items[0].jira.state, despues.items[0].jira.state], [200, true, body.checkedAt, 'open', 'resolved']);
});
