import test from 'node:test';
import assert from 'node:assert/strict';
import { createJiraStates, stateOf, BATCH } from './jira-states.js';

const CONFIG = () => ({ baseUrl: 'https://jira.example.com/jira', token: 't0k' });
const jira = (key, category, status = '', resolution = null, resolutiondate = null) => ({ key, fields: { status: { name: status, statusCategory: { key: category } }, resolution: resolution && { name: resolution }, resolutiondate } });

test('el estado de un Jira: abierto, resuelto (cerrado y solucionado) o descartado (cerrado sin solucionar)', () => {
  assert.deepEqual(stateOf(jira('A-1', 'indeterminate', 'En Curso')), { state: 'open' });
  assert.deepEqual(stateOf(jira('A-1', 'done', 'Cerrada', 'Solucionado', '2026-11-17T08:00:00.000+0100')), { state: 'resolved', at: '2026-11-17 08:00' });
  assert.equal(stateOf(jira('A-1', 'done', 'Discarded', 'No Solucionado ')).state, 'discarded');
  assert.equal(stateOf(jira('A-1', 'done', 'Cerrada', 'No Solucionado')).state, 'discarded');
  assert.deepEqual(stateOf(jira('A-1', 'done', 'Cerrada', 'Solucionado')), { state: 'resolved' });   // sin fecha
});

test('SOLO LECTURA: un GET a la búsqueda por lotes; lo que no sale, abierto; las claves que no valen ni se preguntan', async () => {
  const calls = [];
  const fetch = async (url, opts) => {
    calls.push({ url: decodeURIComponent(url), opts });
    return { ok: true, json: async () => ({ issues: [jira('SISUPAC-1', 'done', 'Cerrada', 'Solucionado', '2026-11-17T08:00:00.000+0100')] }) };
  };
  const got = await createJiraStates({ config: CONFIG, fetch }).states(['SISUPAC-1', 'SISUPAC-2', 'SISUPAC-1', 'mal; DROP']);
  assert.deepEqual([...got], [['SISUPAC-1', { state: 'resolved', at: '2026-11-17 08:00' }], ['SISUPAC-2', { state: 'open' }]]);
  assert.equal(calls.length, 1);
  assert.deepEqual([calls[0].opts.method, calls[0].opts.body, calls[0].opts.headers.Authorization], ['GET', undefined, 'Bearer t0k']);
  assert.match(calls[0].url, /^https:\/\/jira\.example\.com\/jira\/rest\/api\/2\/search\?jql=key in \(SISUPAC-1, SISUPAC-2\)&fields=status,resolution,resolutiondate/);
  // muchas claves: de BATCH en BATCH
  const many = Array.from({ length: BATCH + 5 }, (_, i) => `SISUPAC-${i + 1}`);
  calls.length = 0;
  await createJiraStates({ config: CONFIG, fetch }).states(many);
  assert.equal(calls.length, 2);
});

test('sin Jira configurado o si Jira falla, un error (el vigía se queda con lo último que supo)', async () => {
  await assert.rejects(createJiraStates({ config: () => ({ baseUrl: '', token: '' }) }).states(['A-1']), /sin Jira configurado/);
  await assert.rejects(createJiraStates({ config: CONFIG, fetch: async () => ({ ok: false, status: 401 }) }).states(['SISUPAC-1']), /401/);
});
