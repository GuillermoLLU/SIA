import { test } from 'node:test';
import assert from 'node:assert/strict';
import { variablesDe } from '../ayudantes-temas.js';
import { COLORES, VARIABLES } from './constantes.js';

test('cada color del tema en su variable CSS', () => {
  assert.deepEqual(variablesDe(COLORES), VARIABLES);
});
