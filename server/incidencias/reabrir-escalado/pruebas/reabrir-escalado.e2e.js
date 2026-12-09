import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('reabrir un escalado sin Jira configurado: hay que mirarlo en Jira y no se reabre', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { status: 'PENDING', vendorTicket: 'ERA-1' })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const r = await pedir('/issues/INC1/reopen', { token, metodo: 'POST', cuerpo: { reason: 'No va' } });
  assert.deepEqual([r.status, /hay que mirarlo en Jira/.test(r.body.error)], [409, true]);
});
