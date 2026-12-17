import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDe, preguntaDe } from '../ayudantes-reglas.js';
import { AVISO, AVISO_DE_REMEDY } from '../constantes.js';

test('la pregunta antes de quitar nombra la hija; sin ella, la pregunta sin nombre', () => {
  assert.deepEqual([preguntaDe('INC7'), preguntaDe('INC000027680013'), preguntaDe('')], ['¿Quitar la relación con INC7?', '¿Quitar la relación con INC000027680013?', '¿Quitar la relación con ?']);
});

test('el aviso al quitar: si la relación venía de Remedy, que el cambio irá también a Remedy; si no, o sin decirlo, que está quitada', () => {
  assert.deepEqual([avisoDe({ family: null, remedy: true }), avisoDe({ family: null, remedy: false }), avisoDe({ family: null })], [AVISO_DE_REMEDY, AVISO, AVISO]);
});
