import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preguntaDe } from '../ayudantes-reglas.js';

test('la pregunta antes de quitar nombra el antecedente; sin él, la pregunta sin nombre', () => {
  assert.deepEqual([preguntaDe('INC6'), preguntaDe('INC000027680019'), preguntaDe('')], ['¿Quitar el antecedente INC6?', '¿Quitar el antecedente INC000027680019?', '¿Quitar el antecedente ?']);
});
