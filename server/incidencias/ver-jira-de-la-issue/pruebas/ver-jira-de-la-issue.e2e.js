import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('el Jira de su escalado: sin Jira configurado, la clave y por qué no hay detalle', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { vendorTicket: 'ITD: ERA-1' })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const r = await pedir('/issues/INC1/jira', { token });
  assert.deepEqual([r.status, r.body.key, r.body.jira, r.body.diagnosis], [200, 'ERA-1', null, '']);
  assert.match(r.body.jiraError, /Configura Jira/);
});
