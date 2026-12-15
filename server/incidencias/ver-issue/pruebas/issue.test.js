import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { issueEntera } from '../ayudantes-issue.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

test('una issue entera: quién la tiene, su seguimiento y su familia', async () => {
  const foto = fotoFija();
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS, platform_issue_links: [{ parent_id: 'INC2', child_id: 'INC1' }], platform_issue_backgrounds: [{ owner_id: 'INC2', background_id: 'INC3' }] });
  const entera = await issueEntera({ foto, platform }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual([entera.issue.id, entera.issue.notes, entera.issue.claimedBy, entera.sameCenter, entera.timeline.length, entera.family.parent.id, entera.family.parent.inPhoto, entera.family.children.map(({ id }) => id), entera.family.backgrounds.map(({ id }) => id), entera.isNew], ['INC1', 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, undefined, 4, 'INC2', true, ['INC1'], ['INC3'], false]);
  assert.deepEqual(platform.llamadas, [['jwt', 'platform_issue_claims', undefined], ['jwt', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt', 'platform_issue_notes', { p_issue: 'INC1' }], ['jwt', 'platform_issue_links', undefined], ['jwt', 'platform_issue_backgrounds', undefined]]);
});

test('sin relaciones, sin familia', async () => {
  const foto = fotoFija();
  const entera = await issueEntera({ foto, platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_events: [], platform_issue_notes: [], platform_issue_links: [], platform_issue_backgrounds: [] }) }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual([entera.family, entera.isNew], [null, true]);
});
