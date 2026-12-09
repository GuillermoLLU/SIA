import { test } from 'node:test';
import assert from 'node:assert/strict';
import { variablesClaras } from '../ayudantes.js';

test('siempre las del tema claro, aunque se use el oscuro; un tema desconocido, vacío o ausente, el claro', () => {
  assert.deepEqual([variablesClaras('dark') === variablesClaras('light'), variablesClaras('nord') === variablesClaras(null), variablesClaras('') === variablesClaras('light')], [true, true, true]);
});

test('cada variable del tema claro, «nombre: valor», separadas por «; »', () => {
  const claras = variablesClaras('light');
  assert.deepEqual([claras.startsWith('--bg: #f7f7f7; --surface: #ffffff; '), claras.endsWith('--series2: #1b5ea7'), claras.split('; ').length], [true, true, 12]);
});
