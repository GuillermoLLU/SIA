import test from 'node:test';
import assert from 'node:assert/strict';
import { createMetricsStore } from '../store.js';
import { fakeRepo, gate, slowSource, tick } from './ayudantes.js';

test('cancelar mientras Snowflake aún no responde: la actualización acaba al momento y se puede lanzar otra', async () => {
  const gates = [gate(), gate()], released = [], added = [], signals = [];
  const store = createMetricsStore('.', { repo: fakeRepo(added), source: slowSource(gates, released, signals), fs: {} });

  const first = store.update();
  await tick();
  assert.deepEqual(store.cancel(), { cancelled: true });
  await assert.rejects(first, (e) => e.cancelled === true && e.status === 409);
  assert.equal(signals[0].aborted, true, 'el conector se entera de la cancelación');

  const second = store.update();
  await tick();
  assert.deepEqual(store.progress(), { phase: 'prepare', done: 0, total: 0 });

  gates[0].open();
  await tick();
  assert.deepEqual(store.progress(), { phase: 'prepare', done: 0, total: 0 }, 'la conexión cancelada ya no mueve el avance de la nueva');
  assert.deepEqual(released, [0], 'la conexión cancelada se suelta en cuanto Snowflake responde');

  gates[1].open();
  await tick();
  assert.deepEqual(store.progress(), { phase: 'download', done: 1, total: 5 });
  assert.equal(store.task(), 'update');
  assert.deepEqual(added, ['INC000000000001']);

  store.cancel();
  await assert.rejects(second, (e) => e.cancelled === true);
  assert.equal(store.progress(), null);
  assert.equal(store.task(), null);
});
