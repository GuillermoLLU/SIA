import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preguntaDe } from '../ayudantes-reglas.js';

test('la pregunta antes de quitar nombra la hija; sin ella, la pregunta sin nombre', () => {
  assert.deepEqual([preguntaDe('INC7'), preguntaDe('INC000027680013'), preguntaDe('')], ['¿Quitar la relación con INC7?', '¿Quitar la relación con INC000027680013?', '¿Quitar la relación con ?']);
});
