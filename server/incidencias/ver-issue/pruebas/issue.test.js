import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { issueEntera } from '../ayudantes-issue.js';
import { CIERRE, MOVIMIENTOS, NOTAS } from './constantes.js';

const fotoDe = (issues) => ({ leer: () => ({ issues }), buscar: (id) => issues.find((una) => una.id === id) });

test('una issue entera: quién la tiene, su categoría de cierre confirmada, su seguimiento y su familia de Remedy', async () => {
  const foto = fotoDe([issue('INC1'), issue('INC2', { related: 'INC1' })]);
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS, platform_issue_closing: CIERRE });
  const entera = await issueEntera({ foto, platform }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual([entera.issue.id, entera.issue.notes, entera.issue.claimedBy, entera.issue.closing, entera.sameCenter, entera.timeline.length, entera.family.parent.id, entera.family.parent.inPhoto, entera.family.children.map(({ id }) => id)], ['INC1', 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, { category: 'BBDD', by: 'Luis Gil', at: '2026-12-15T10:00:00Z' }, undefined, 4, 'INC2', true, ['INC1']]);
  assert.deepEqual(platform.llamadas, [['jwt', 'platform_issue_claims', undefined], ['jwt', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt', 'platform_issue_notes', { p_issue: 'INC1' }], ['jwt', 'platform_issue_closing', { p_issue: 'INC1' }]]);
});

test('sin relaciones, sin familia', async () => {
  const foto = fotoDe([issue('INC1')]);
  const entera = await issueEntera({ foto, platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_events: [], platform_issue_notes: [], platform_issue_closing: [] }) }, 'jwt', foto.buscar('INC1'));
  assert.equal(entera.family, null);
});
