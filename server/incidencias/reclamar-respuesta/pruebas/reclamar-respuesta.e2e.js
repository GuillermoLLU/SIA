import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('reclamar respuesta en una pendiente: la nota queda en la base (sin Remedy ni Jira, solo en SIA)', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1', { status: 'PENDING', vendorTicket: 'ERA-1' })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const r = await pedir('/issues/INC1/chase', { token, metodo: 'POST', cuerpo: { note: 'Reclamado a Proveedor: ¿cómo va?', message: '¿Novedades?' } });
  assert.deepEqual([r.status, r.body.remedy, r.body.jira, r.body.key], [200, false, 'skipped', 'ERA-1']);
  assert.equal(llamadas().at(-1).argumentos.p_body, 'Reclamado a Proveedor: ¿cómo va?');
});
