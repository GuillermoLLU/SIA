import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlaceAQuitar, notasDeLaCorreccion } from '../reglas.js';

const ENLACES = [{ padre: 'INC1', hija: 'INC2' }, { padre: 'INC1', hija: 'INC3' }];

test('la relación que se quita: la de esa hija, si la issue es su padre o ella misma; si no, ninguna', () => {
  assert.deepEqual([enlaceAQuitar('INC1', 'INC2', ENLACES), enlaceAQuitar('INC3', 'INC3', ENLACES), enlaceAQuitar('INC3', 'INC2', ENLACES), enlaceAQuitar('INC1', 'INC9', ENLACES), enlaceAQuitar('INC1', 'INC2', [])], [ENLACES[0], ENLACES[1], null, null, null]);
});

test('las notas de la corrección: una en la hija y otra en la padre', () => {
  assert.deepEqual(notasDeLaCorreccion(ENLACES[0]), [
    ['INC2', 'Corrección: ya no es hija de INC1; se quita la relación de recurrencia.'],
    ['INC1', 'Corrección: INC2 ya no es su hija; se quita la relación de recurrencia.'],
  ]);
});
