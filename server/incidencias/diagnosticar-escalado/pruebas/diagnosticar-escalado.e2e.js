import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('establecer el diagnóstico de un escalado: la nota con su prefijo (sin Remedy, sigue pendiente)', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1', { status: 'PENDING', vendorTicket: 'ERA-1' })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/diagnose', { token, metodo: 'POST', cuerpo: { text: 'Corregido' } }), { status: 200, body: { ok: true, started: false } });
  assert.equal(llamadas().at(-1).argumentos.p_body, 'Diagnóstico del escalado de ERA-1: Corregido');
});
