import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diaDe } from '../ayudantes-fechas.js';

test('el día de un minuto, como AAAA-MM-DD: todo el día es el mismo', () => {
  const base = Date.UTC(2020, 0, 1);
  assert.deepEqual([diaDe(0, base), diaDe(1439, base), diaDe(1440, base)], ['2020-01-01', '2020-01-01', '2020-01-02']);
});
