import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createJiraStates, stateOf } from './jira-states.js';
import { createJira as createClient } from '../metrics/jira.js';
import { createJira as createFakeJira } from '../entorno-falso/jira/jira.js';
import { createHandler } from '../entorno-falso/jira/http.js';

test('el estado de un ticket: resuelto con fecha; descartado o cancelado, descartado; lo demás, abierto', () => {
  assert.deepEqual(stateOf({ status: 'Cerrada', resolved: '2026-11-17 08:00:31' }), { state: 'resolved', at: '2026-11-17 08:00', status: 'Cerrada' });
  assert.deepEqual(stateOf({ status: 'Discarded', resolved: '2026-11-17 08:00:31' }), { state: 'discarded', at: '2026-11-17 08:00', status: 'Discarded' });
  assert.deepEqual(stateOf({ status: 'Cancelado', resolved: '' }), { state: 'discarded', status: 'Cancelado' });
  assert.deepEqual(stateOf({ status: 'En Curso', resolved: '' }), { state: 'open', status: 'En Curso' });
  // terminado por su nombre, aunque Jira no traiga la fecha
  assert.deepEqual(stateOf({ status: 'Resolved', resolved: '' }), { state: 'resolved', status: 'Resolved' });
  assert.deepEqual(stateOf({ status: 'Ready to Verify', resolved: '' }).state, 'open');
});

test('sin Jira configurado, el de prueba; con él, sus tickets (lo que no existe, abierto)', async () => {
  const fallback = { states: async (keys) => new Map(keys.map((k) => [k, { state: 'open', from: 'fichero' }])) };
  const off = createJiraStates({ jira: { ready: () => false }, fallback });
  assert.equal((await off.states(['A-1'])).get('A-1').from, 'fichero');
  const jira = { ready: () => true, tickets: async () => ({ found: [{ key: 'A-1', status: 'Cerrada', resolved: '2026-11-17 08:00:00' }], missing: ['A-2'] }) };
  assert.deepEqual([...await createJiraStates({ jira, fallback }).states(['A-1', 'A-2'])], [['A-1', { state: 'resolved', at: '2026-11-17 08:00', status: 'Cerrada' }], ['A-2', { state: 'open' }]]);
});

test('contra el Jira falso del entorno, por red: el resuelto, el descartado y el movido de proyecto por su clave vieja', async (t) => {
  const st = (id, name, key) => ({ id, name, statusCategory: { key } });
  const issue = (id, key, status, resolutiondate = null) => ({ id, key, fields: { summary: key, status, created: '2026-11-01T10:00:00.000+0100', resolutiondate, project: { key: key.split('-')[0] } }, changelog: { histories: [] } });
  const data = {
    issues: [issue('1', 'SISUPAC-1', st('6', 'Cerrada', 'done'), '2026-11-17T08:00:00.000+0100'), issue('2', 'SISUPAC-2', st('7', 'Discarded', 'done'), '2026-11-18T09:00:00.000+0100'), issue('3', 'SISUARCH-5', st('3', 'En Curso', 'indeterminate'))],
    aliases: { 'SISUPAC-3': 'SISUARCH-5' },
  };
  const server = http.createServer(createHandler({ jira: createFakeJira(data), tokens: { escritura: { name: 'escritura', access: 'write' } }, save: () => {} }));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const jira = createClient({ config: () => ({ baseUrl: `http://127.0.0.1:${server.address().port}`, token: 'escritura' }) });
  const states = await createJiraStates({ jira, fallback: null }).states(['SISUPAC-1', 'SISUPAC-2', 'SISUPAC-3', 'NOPE-1']);
  assert.deepEqual([...states].map(([k, s]) => [k, s.state, s.at]), [
    ['SISUPAC-1', 'resolved', '2026-11-17 08:00'], ['SISUPAC-2', 'discarded', '2026-11-18 09:00'], ['SISUPAC-3', 'open', undefined], ['NOPE-1', 'open', undefined],
  ]);
});
