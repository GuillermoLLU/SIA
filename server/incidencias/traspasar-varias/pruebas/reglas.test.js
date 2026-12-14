import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaDelTraspaso, sinRepetir } from '../ayudantes.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { CIEN } from './constantes.js';

test('lo que pide traspasar varias: issues, compañero y motivo, con sus límites', () => {
  assert.deepEqual([
    problemaDelTraspaso({ ids: ['INC1'], to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: CIEN, to: LUIS.id, comment: ` ${'😀'.repeat(4000)} ` }),
    problemaDelTraspaso({ ids: [...CIEN, 'INC101'], to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: [], to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: 'INC1', to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: ['INC1', 'abc'], to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: [7], to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: [['INC1']], to: LUIS.id, comment: 'x' }),
    problemaDelTraspaso({ ids: ['INC1'], to: 'luis', comment: 'x' }),
    problemaDelTraspaso({ ids: ['INC1'], comment: 'x' }),
    problemaDelTraspaso({ ids: ['INC1'], to: LUIS.id, comment: ' \n ' }),
    problemaDelTraspaso({ ids: ['INC1'], to: LUIS.id, comment: 5 }),
    problemaDelTraspaso({ ids: ['INC1'], to: LUIS.id }),
    problemaDelTraspaso({ ids: ['INC1'], to: LUIS.id, comment: '😀'.repeat(4001) }),
  ], [
    null, null,
    'Como mucho 100 issues de una vez.',
    'Marca al menos una issue.', 'Marca al menos una issue.', 'Marca al menos una issue.',
    'Alguna de las marcadas no es una issue.', 'Alguna de las marcadas no es una issue.', 'Alguna de las marcadas no es una issue.',
    'Elige a qué compañero traspasarlas.', 'Elige a qué compañero traspasarlas.',
    'Escribe el motivo del traspaso.', 'Escribe el motivo del traspaso.', 'Escribe el motivo del traspaso.',
    'El motivo admite hasta 4.000 caracteres.',
  ]);
});

test('cada issue se traspasa una sola vez, en el orden en que llega', () => {
  assert.deepEqual([sinRepetir(['INC2', 'INC1', 'INC2']), sinRepetir(['INC1']), sinRepetir([])], [['INC2', 'INC1'], ['INC1'], []]);
});
