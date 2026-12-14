import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaDeLasNotas, sinRepetir } from '../ayudantes.js';
import { CIEN } from './constantes.js';

test('lo que pide anotar varias: issues y la nota, con sus límites', () => {
  assert.deepEqual([
    problemaDeLasNotas({ ids: ['INC1'], body: 'x' }),
    problemaDeLasNotas({ ids: CIEN, body: ` ${'😀'.repeat(4000)} ` }),
    problemaDeLasNotas({ ids: [...CIEN, 'INC101'], body: 'x' }),
    problemaDeLasNotas({ ids: [], body: 'x' }),
    problemaDeLasNotas({ body: 'x' }),
    problemaDeLasNotas({ ids: 'INC1', body: 'x' }),
    problemaDeLasNotas({ ids: ['INC1', 'abc'], body: 'x' }),
    problemaDeLasNotas({ ids: [null], body: 'x' }),
    problemaDeLasNotas({ ids: [['INC1']], body: 'x' }),
    problemaDeLasNotas({ ids: ['INC1'], body: ' \n ' }),
    problemaDeLasNotas({ ids: ['INC1'], body: 5 }),
    problemaDeLasNotas({ ids: ['INC1'] }),
    problemaDeLasNotas({ ids: ['INC1'], body: '😀'.repeat(4001) }),
  ], [
    null, null,
    'Como mucho 100 issues de una vez.',
    'Marca al menos una issue.', 'Marca al menos una issue.', 'Marca al menos una issue.',
    'Alguna de las marcadas no es una issue.', 'Alguna de las marcadas no es una issue.', 'Alguna de las marcadas no es una issue.',
    'Escribe la nota.', 'Escribe la nota.', 'Escribe la nota.',
    'La nota admite hasta 4.000 caracteres.',
  ]);
});

test('cada issue se anota una sola vez, en el orden en que llega', () => {
  assert.deepEqual([sinRepetir(['INC2', 'INC1', 'INC2']), sinRepetir(['INC1']), sinRepetir([])], [['INC2', 'INC1'], ['INC1'], []]);
});
