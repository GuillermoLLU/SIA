import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, fotoFija, issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { issueEntera } from '../ayudantes-issue.js';
import { suJira } from '../ayudantes-jira.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

const NADA_VISTO = { estados: new Map() };

test('una issue entera: quién la tiene, las de su centro y su seguimiento', async () => {
  const foto = fotoFija();
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: LUIS.id, user_name: LUIS.name, claimed_at: 'ayer' }], platform_issue_events: MOVIMIENTOS, platform_issue_notes: NOTAS });
  const entera = await issueEntera({ foto, platform, visto: NADA_VISTO }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual([entera.issue.id, entera.issue.notes, entera.issue.claimedBy, entera.sameCenter.map(({ id }) => id), entera.timeline.length], ['INC1', 'No va', { id: LUIS.id, name: LUIS.name, at: 'ayer' }, ['INC2', 'INC11', 'INC12', 'INC13', 'INC14', 'INC15', 'INC16', 'INC17'], 4]);
  assert.deepEqual(platform.llamadas, [['jwt', 'platform_issue_claims', undefined], ['jwt', 'platform_issue_events', { p_issue: 'INC1' }], ['jwt', 'platform_issue_notes', { p_issue: 'INC1' }]]);
});

test('su Jira: una pendiente con un Jira en su número de proveedor lleva lo que sabe el vigía (abierto si aún nada); si no, nada', () => {
  const pendiente = issue('INC1', { status: 'PENDING', vendorTicket: 'ITD: ERA-1' });
  assert.deepEqual(suJira(pendiente, new Map([['ERA-1', { state: 'resolved', at: '2026-12-02 10:00' }]])), { jira: { key: 'ERA-1', state: 'resolved', at: '2026-12-02 10:00' } });
  assert.deepEqual(suJira(pendiente, new Map()), { jira: { key: 'ERA-1', state: 'open' } });
  assert.deepEqual([suJira({ ...pendiente, status: 'IN_PROGRESS' }, new Map()), suJira({ ...pendiente, vendorTicket: 'llamado' }, new Map())], [{}, {}]);
});

test('la issue entera lleva su Jira, con lo que sabe el vigía', async () => {
  const foto = fotoEnMemoria([issue('INC1', { status: 'PENDING', vendorTicket: 'ITD: ERA-1' })]);
  const platform = plataformaFalsa({ platform_issue_claims: [], platform_issue_events: [], platform_issue_notes: [] });
  const entera = await issueEntera({ foto, platform, visto: { estados: new Map([['ERA-1', { state: 'resolved' }]]) } }, 'jwt', foto.buscar('INC1'));
  assert.deepEqual(entera.issue.jira, { key: 'ERA-1', state: 'resolved' });
});
