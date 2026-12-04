import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diaDe, fechaCorta } from '../ayudantes-fechas.js';

test('la fecha corta, con dos cifras en el día y en el mes', () => {
  assert.deepEqual([fechaCorta(Date.UTC(2026, 0, 5)), fechaCorta(Date.UTC(2026, 10, 15))], ['05/01/2026', '15/11/2026']);
});

test('el día de un minuto, como AAAA-MM-DD: todo el día es el mismo', () => {
  const base = Date.UTC(2020, 0, 1);
  assert.deepEqual([diaDe(0, base), diaDe(1439, base), diaDe(1440, base)], ['2020-01-01', '2020-01-01', '2020-01-02']);
});
