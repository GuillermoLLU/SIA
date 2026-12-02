import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { rangeOf, FIRST_LOAD } from '../query.js';
import { createRepository } from '../repository.js';
import { createMetricsStore } from '../store.js';
import { REQUIRED, GROUP } from '../dataset.js';

const FIRST = '2025-03-10 09:00:00.000', LAST = '2025-06-01 10:00:00.000', SINCE = '2025-06-01 04:00:00.000';
const row = (o) => ({ ...Object.fromEntries(REQUIRED.map((c) => [c, ''])), ASSIGNEDGROUP: GROUP, ...o });
const A = row({ INCIDENTNUMBER: 'INC000000000001', REPORTEDDATE: '2025-01-02 09:00:00.000', LASTMODIFIEDDATE: '2025-01-02 10:00:00.000' });
const B = row({ INCIDENTNUMBER: 'INC000000000002', REPORTEDDATE: FIRST, LASTMODIFIEDDATE: LAST });

const scratch = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-suelo-'));
  const repo = createRepository({ DatabaseSync, file: path.join(dir, 'incidencias.sqlite'), fs, now: () => new Date('2026-10-14T08:00:00Z') });
  t.after(() => { repo.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  return { dir, repo };
};
const fakeSource = (...batches) => {
  const asked = [];
  return { asked, rows: async function* (sql, binds, { onTotal }) { asked.push(binds); const batch = batches.shift() ?? []; onTotal(batch.length); yield* batch; } };
};

test('rangeOf: el límite guardado manda si es anterior a la apertura más antigua', () => {
  assert.deepEqual(rangeOf({ first: FIRST, last: LAST, floor: '2025-01-01 00:00:00.000' }), { floor: '2025-01-01 00:00:00.000', since: SINCE });
  assert.deepEqual(rangeOf({ first: FIRST, last: LAST, floor: '1970-01-01 00:00:00.000' }), { floor: '1970-01-01 00:00:00.000', since: SINCE });
});

test('rangeOf: un límite guardado posterior, igual, ausente o que no es una fecha no cuenta', () => {
  for (const floor of ['2025-04-01 00:00:00.000', '9999-12-31 23:59:59.999', FIRST, undefined, null, '', 'basura']) {
    assert.deepEqual(rangeOf({ first: FIRST, last: LAST, floor }), { floor: FIRST, since: SINCE }, String(floor));
  }
});

test('rangeOf: con la base vacía, la primera carga aunque haya un límite guardado', () => {
  assert.deepEqual(rangeOf({ first: null, last: null, floor: '2025-01-01 00:00:00.000' }), { floor: FIRST_LOAD, since: null });
});

test('el límite se guarda dentro de la transacción: entra con ella, se cambia y se deshace con ella', (t) => {
  const { repo } = scratch(t);
  assert.deepEqual(repo.extremes(), { first: null, last: null });
  const first = repo.begin();
  first.add(B);
  first.floor(FIRST_LOAD);
  first.commit();
  assert.deepEqual(repo.extremes(), { first: FIRST, last: LAST, floor: FIRST_LOAD });
  const undone = repo.begin();
  undone.floor('2025-02-01 00:00:00.000');
  undone.rollback();
  assert.equal(repo.extremes().floor, FIRST_LOAD);
  const next = repo.begin();
  next.floor('2025-02-01 00:00:00.000');
  next.commit();
  assert.equal(repo.extremes().floor, '2025-02-01 00:00:00.000');
});

test('si la incidencia más antigua sale del grupo, el límite no avanza: se sigue pidiendo desde la primera carga', async (t) => {
  const { dir, repo } = scratch(t);
  const source = fakeSource([A, B], [{ ...A, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2025-07-01 10:00:00.000' }], []);
  const store = createMetricsStore(dir, { repo, source, fs });
  await store.update();
  await store.update();
  assert.equal(repo.count(), 1, 'A ya no está guardada');
  await store.update();
  assert.deepEqual(source.asked.map((b) => b[0]), [FIRST_LOAD, FIRST_LOAD, FIRST_LOAD]);
});

test('la primera carga de un periodo deja su inicio como límite, aunque salga del grupo lo más antiguo', async (t) => {
  const { dir, repo } = scratch(t);
  const source = fakeSource([A, B], [{ ...A, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2025-07-01 10:00:00.000' }], []);
  const store = createMetricsStore(dir, { repo, source, fs });
  await store.update({ from: '2025-01-02', to: '2025-12-31' });
  await store.update();
  await store.update();
  assert.deepEqual(source.asked.map((b) => b[0]), ['2025-01-02 00:00:00.000', '2025-01-02 00:00:00.000', '2025-01-02 00:00:00.000']);
});
