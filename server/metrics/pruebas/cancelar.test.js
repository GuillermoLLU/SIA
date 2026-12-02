import test from 'node:test';
import assert from 'node:assert/strict';
import { createMetricsStore } from '../store.js';
import { REQUIRED, GROUP } from '../dataset.js';

const ROW = { ...Object.fromEntries(REQUIRED.map((c) => [c, ''])), INCIDENTNUMBER: 'INC000000000001', ASSIGNEDGROUP: GROUP, REPORTEDDATE: '2026-02-01 10:00:00.000' };
const gate = () => { let open; const shut = new Promise((ok) => { open = ok; }); return { shut, open }; };
const tick = () => new Promise((ok) => setTimeout(ok, 5));

const slowSource = (gates, released) => {
  let call = 0;
  return {
    async *rows(sql, binds, { onConnect, onTotal }) {
      const mine = gates[call++];
      try {
        await mine.shut;
        onConnect();
        onTotal(5);
        yield ROW;
        await new Promise(() => {});
      } finally {
        released.push(gates.indexOf(mine));
      }
    },
  };
};
const fakeRepo = (added) => ({
  extremes: () => ({ first: null, last: null }),
  begin: () => ({ add: (r) => added.push(r.INCIDENTNUMBER), remove() {}, floor() {}, commit: () => ({}), rollback() {}, removed: 0 }),
});

test('cancelar mientras Snowflake aún no responde: la actualización acaba al momento y se puede lanzar otra', async () => {
  const gates = [gate(), gate()], released = [], added = [];
  const store = createMetricsStore('.', { repo: fakeRepo(added), source: slowSource(gates, released), fs: {} });

  const first = store.update();
  await tick();
  assert.deepEqual(store.cancel(), { cancelled: true });
  await assert.rejects(first, (e) => e.cancelled === true && e.status === 409);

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
  assert.deepEqual(added, ['INC000000000001']);

  store.cancel();
  await assert.rejects(second, (e) => e.cancelled === true);
  assert.equal(store.progress(), null);
});
