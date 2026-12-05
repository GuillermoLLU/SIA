import test from 'node:test';
import assert from 'node:assert/strict';
import { iaStats } from './ia.js';

// 6 issues: 1 y 2 de Ana (OK y fallo), 3 de Luis (sin revisar, IA_SOLVED), 4 de Luis sin IA, 5 sin responsable con IA,
// 6 de Eva sin IA
const C = { fl: [0, 2048 | 4096, 64, 32, 0, 2048, 0], as: [0, 1, 1, 2, 2, 0, 3] };

test('las cifras de IA de una lista', () => {
  const s = iaStats([1, 2, 3, 4, 5, 6], C);
  assert.deepEqual({ n: s.n, ia: s.ia, solved: s.solved, ok: s.ok, fail: s.fail, unrev: s.unrev, users: s.users, people: s.people },
    { n: 6, ia: 4, solved: 1, ok: 1, fail: 1, unrev: 2, users: 2, people: 3 });
  assert.equal(s.share, 4 / 6);
  assert.equal(s.okShare, 0.25);
  assert.equal(s.unrevShare, 0.5);
});

test('sin incidencias con IA, los repartos no tienen dato', () => {
  const s = iaStats([4, 6], C);
  assert.equal(s.ia, 0);
  assert.equal(s.share, 0);
  assert.equal(s.okShare, null);
  assert.equal(iaStats([], C).share, null);
});
