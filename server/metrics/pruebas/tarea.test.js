import test from 'node:test';
import assert from 'node:assert/strict';
import { createMetricsStore } from '../store.js';
import { fakeRepo, gate, slowSource, tick } from './ayudantes.js';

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

test('con una actualización en curso, cargar un CSV o borrar el histórico responden 409 y no tocan nada', async () => {
  const gates = [gate()], released = [], added = [], cleared = [];
  const repo = { ...fakeRepo(added), count: () => 0, clearAll: async () => { cleared.push(true); } };
  const store = createMetricsStore('.', { repo, source: slowSource(gates, released, []), fs: {} });
  const corriendo = store.update();
  await tick();
  await assert.rejects(store.importCsv((async function* () { yield ''; })(), 'otro.csv'), (e) => e.status === 409 && e.message === 'Ya se está cargando: espera a que termine.');
  await assert.rejects(store.clear(), (e) => e.status === 409 && e.message === 'Hay una carga en marcha: espera a que termine.');
  assert.equal(store.task(), 'update');
  assert.deepEqual(cleared, []);
  store.cancel();
  await assert.rejects(corriendo, (e) => e.cancelled === true);
});
