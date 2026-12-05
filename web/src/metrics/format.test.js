import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decimal, duracionConSigno } from './format.js';
import { DIAS_DE_LA_SEMANA } from './format-constants.js';

test('una duración con signo: lo que sube con +, lo que baja con −, lo que redondea a cero sin signo y sin dato una raya', () => {
  assert.deepEqual([90, -90, 0.2, -0.3, null].map(duracionConSigno), ['+1,5 h', '−1,5 h', '0 min', '0 min', '—']);
});

test('un decimal, siempre con uno', () => {
  assert.deepEqual([decimal(2), decimal(2.56)], ['2,0', '2,6']);
});

test('los días de la semana, cortos y en orden', () => {
  assert.deepEqual([DIAS_DE_LA_SEMANA.length, DIAS_DE_LA_SEMANA[0], DIAS_DE_LA_SEMANA[6]], [7, 'lun', 'dom']);
});
