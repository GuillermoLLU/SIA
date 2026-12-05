import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIA } from '../constantes-tiempo.js';

test('los minutos de un día', () => {
  assert.equal(DIA, 1440);
});
