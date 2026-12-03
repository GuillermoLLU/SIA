import test from 'node:test';
import assert from 'node:assert/strict';
import { createMetricsStore } from '../store.js';
import { fakeRepo } from './ayudantes.js';

test('la tarea en curso: «csv» mientras se lee un CSV y «clear» mientras se borra; al acabar, null', async () => {
  const seen = [];
  const repo = { ...fakeRepo([]), count: () => 0, clearAll: async () => { seen.push(store.task()); } };
  const store = createMetricsStore('.', { repo, source: {}, fs: { rmSync: () => {} } });
  assert.equal(store.task(), null);
  const chunks = (async function* () { seen.push(store.task()); yield ''; })();
  await assert.rejects(store.importCsv(chunks, 'vacio.csv'), /no tiene filas/);
  await store.clear();
  assert.deepEqual(seen, ['csv', 'clear']);
  assert.equal(store.task(), null);
});
