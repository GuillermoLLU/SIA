import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { CIERRE, MOVIMIENTOS, NOTAS } from './constantes.js';

test('al abrir una issue se ve entera, con quién la tiene, su categoría de cierre confirmada, las de su centro y su seguimiento', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: '2026-10-29T08:00:00Z' }], movimientos: MOVIMIENTOS, notas: NOTAS, cierres: CIERRE.map((cierre) => ({ ...cierre, issue_id: 'INC1' })) } });
  const { status, body } = await pedir('/issues/INC1', { token });
  assert.deepEqual([status, body.issue.id, body.issue.claimedBy.name, body.issue.closing.category, body.sameCenter.map(({ id }) => id), body.timeline.length], [200, 'INC1', LUIS.name, 'BBDD', ['INC2'], 4]);
});
