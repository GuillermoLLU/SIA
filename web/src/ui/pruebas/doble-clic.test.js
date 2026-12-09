import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esUnClicDeMas } from '../doble-clic.js';

test('el clic de más de un doble clic no cuenta: el primero sí, y el que llega solo también', () => {
  assert.deepEqual([esUnClicDeMas({ detail: 0 }), esUnClicDeMas({ detail: 1 }), esUnClicDeMas({ detail: 2 }), esUnClicDeMas({ detail: 3 })], [false, false, true, true]);
});
