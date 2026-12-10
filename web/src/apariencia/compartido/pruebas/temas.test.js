import { test } from 'node:test';
import assert from 'node:assert/strict';
import { variablesDe } from '../ayudantes-temas.js';
import { COLORES, SIN_VALOR, VARIABLES } from './constantes.js';

test('cada color del tema en su variable CSS', () => {
  assert.deepEqual(variablesDe(COLORES), VARIABLES);
});

test('sin colores o con algo que no son colores, cada variable sin valor', () => {
  assert.deepEqual([variablesDe({}), variablesDe(5), variablesDe({ bg: '#1' })['--bg'], variablesDe({ bg: '#1' })['--surface']], [SIN_VALOR, SIN_VALOR, '#1', undefined]);
});
