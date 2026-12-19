import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDe, preguntaDe } from '../ayudantes-reglas.js';

test('la pregunta antes de quitar nombra la hija; sin ella, la pregunta sin nombre', () => {
  assert.deepEqual([preguntaDe('INC7'), preguntaDe('INC000027680013'), preguntaDe('')], ['¿Quitar la relación con INC7?', '¿Quitar la relación con INC000027680013?', '¿Quitar la relación con ?']);
});

test('el aviso al quitar: las notas guardadas y la relación que falta quitar en Remedy', () => {
  assert.equal(avisoDe({ family: null, remedy: { parent: 'INC4', child: 'INC7' } }), 'Notas [ACT] guardadas. Falta quitar la relación en Remedy: INC7 como hija de INC4.');
});
