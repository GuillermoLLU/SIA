import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { issueEntera } from '../ayudantes-issue.js';
import { CIERRE, MOVIMIENTOS, NOTAS } from './constantes.js';

test('una issue entera: quién la tiene, su categoría de cierre confirmada, las de su centro y su seguimiento', async () => {
  const foto = fotoFija();
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS, platform_issue_closing: CIERRE });
  const entera = await issueEntera({ foto, platform }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual([entera.issue.id, entera.issue.notes, entera.issue.claimedBy, entera.issue.closing, entera.sameCenter.map(({ id }) => id), entera.timeline.length], ['INC1', 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, { category: 'BBDD', by: 'Luis Gil', at: '2026-12-15T10:00:00Z' }, ['INC2', 'INC11', 'INC12', 'INC13', 'INC14', 'INC15', 'INC16', 'INC17'], 4]);
  assert.deepEqual(platform.llamadas, [['jwt', 'platform_issue_claims', undefined], ['jwt', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt', 'platform_issue_notes', { p_issue: 'INC1' }], ['jwt', 'platform_issue_closing', { p_issue: 'INC1' }]]);
});
