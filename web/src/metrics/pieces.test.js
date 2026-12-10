import test from 'node:test';
import assert from 'node:assert/strict';
import { blocksOf } from './pieces.js';

test('las filas se agrupan por sus cabeceras; las de antes de la primera, en un bloque sin título', () => {
  const a = { label: 'a' }, b = { label: 'b' }, c = { label: 'c' };
  assert.deepEqual(blocksOf([{ head: 'X', note: 'n' }, a, b, { head: 'Y' }, c]), [{ head: 'X', note: 'n', rows: [a, b] }, { head: 'Y', note: undefined, rows: [c] }]);
  assert.deepEqual(blocksOf([a, { head: 'Y' }, c]), [{ rows: [a] }, { head: 'Y', note: undefined, rows: [c] }]);
  assert.deepEqual(blocksOf([]), []);
});
