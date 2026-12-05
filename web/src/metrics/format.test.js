import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIAS_DE_LA_SEMANA } from './format-constants.js';

test('los días de la semana, cortos y en orden', () => {
  assert.deepEqual([DIAS_DE_LA_SEMANA.length, DIAS_DE_LA_SEMANA[0], DIAS_DE_LA_SEMANA[6]], [7, 'lun', 'dom']);
});
