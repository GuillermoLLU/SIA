import test from 'node:test';
import assert from 'node:assert/strict';
import { diffData, report } from './changes.js';
import { createRemedy, INCIDENT, WORKLOG } from './remedy.js';
import { seedOf } from './seed.js';
import { DEMO_ROWS } from './demo.js';

const WRITE = { login: 'escritura', access: 'write' };
const NOW = () => new Date('2026-12-05T10:00:00Z');

test('sin cambios desde que se cargó, nada', () => {
  const data = seedOf(DEMO_ROWS);
  assert.deepEqual(diffData(structuredClone(data), data), { incidents: [], worklogs: [], audit: [] });
});

test('lo hecho desde SIA: los campos cambiados, las notas nuevas y el historial nuevo; sin la fecha de modificación', () => {
  const original = seedOf(DEMO_ROWS);
  const data = structuredClone(original);
  const remedy = createRemedy(data, { now: NOW });
  remedy.update(WRITE, INCIDENT, '000000000000001', { Assignee: 'Ana López' });
  remedy.update(WRITE, INCIDENT, '000000000000001', { Status: 'In Progress' });
  remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC000000900001', 'Detailed Description': '[SITUACION INICIAL] No imprime' });
  const diff = diffData(original, data);
  assert.deepEqual(diff.incidents, [{ number: 'INC000000900001', fields: [['Status', 'Assigned', 'In Progress'], ['Assignee', null, 'Ana López']] }]);
  assert.deepEqual(diff.worklogs.map((w) => w['Detailed Description']), ['[SITUACION INICIAL] No imprime']);
  assert.deepEqual(diff.audit.map((a) => a.Log), ['Assignee:  → Ana López', 'Status: Assigned → In Progress']);
  const text = report(diff);
  assert.match(text, /Incidencias cambiadas: 1\n {2}INC000000900001\n {4}Status: «Assigned» → «In Progress»\n {4}Assignee: — → «Ana López»/);
  assert.match(text, /Notas de trabajo nuevas: 1\n {2}2026-12-05T10:00:00.000Z INC000000900001 Internal · escritura: \[SITUACION INICIAL\] No imprime/);
  assert.match(text, /Historial nuevo: 2\n {2}2026-12-05T10:00:00.000Z INC000000900001 · escritura: Assignee: {2}→ Ana López/);
});
