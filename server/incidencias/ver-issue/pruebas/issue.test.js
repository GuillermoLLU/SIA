import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoFija, lecturaFalsa, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { LUIS, QUIEN } from '../../compartido/pruebas/constantes.js';
import { issueEntera } from '../ayudantes-issue.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

test('una issue entera: quién la tiene, sus relaciones y su seguimiento', async () => {
  const foto = fotoFija();
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS });
  const entera = await issueEntera({ foto, platform, lectura: lecturaFalsa() }, QUIEN, foto.buscar('INC1'));
  assert.deepEqual([entera.issue.id, entera.issue.notes, entera.issue.claimedBy, entera.relations.candidates.map(({ id }) => id), entera.relations.editable, entera.timeline.length],
    ['INC1', 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, ['INC11', 'INC12', 'INC13', 'INC17'], false, 4]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt-de-ana', 'platform_issue_notes', { p_issue: 'INC1' }]]);
});

test('las notas de SIA cuentan para los pasos, y la de mi mesa se relaciona', async () => {
  const foto = fotoFija();
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: QUIEN.user.id }], platform_issue_events: [], platform_issue_notes: [{ tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-10-03T08:00:00Z', edited_at: null }] });
  const { relations } = await issueEntera({ foto, platform, lectura: lecturaFalsa() }, QUIEN, foto.buscar('INC1'));
  assert.deepEqual([relations.steps, relations.editable], [{ recurrence: true, background: false }, true]);
});
