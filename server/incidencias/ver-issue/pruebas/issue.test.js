import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { issueEntera } from '../ayudantes-issue.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

const fotoDe = (issues) => ({ leer: () => ({ issues }), buscar: (id) => issues.find((una) => una.id === id) });

test('una issue entera: quién la tiene, su seguimiento y su familia de Remedy', async () => {
  const foto = fotoDe([issue('INC1'), issue('INC2', { related: 'INC1' })]);
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS });
  const entera = await issueEntera({ foto, platform }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual([entera.issue.id, entera.issue.notes, entera.issue.claimedBy, entera.sameCenter, entera.timeline.length, entera.family.parent.id, entera.family.parent.inPhoto, entera.family.children.map(({ id }) => id)], ['INC1', 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, undefined, 4, 'INC2', true, ['INC1']]);
  assert.deepEqual(platform.llamadas, [['jwt', 'platform_issue_claims', undefined], ['jwt', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt', 'platform_issue_notes', { p_issue: 'INC1' }]]);
});

test('sin relaciones, sin familia', async () => {
  const foto = fotoDe([issue('INC1')]);
  const entera = await issueEntera({ foto, platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_events: [], platform_issue_notes: [] }) }, 'jwt', foto.buscar('INC1'));
  assert.equal(entera.family, null);
});
