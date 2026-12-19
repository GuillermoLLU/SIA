import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sigueLaCadena } from '../ayudantes-reglas.js';

for (const [caso, estado, id, sigue] of [
  ['la hija que tocaba, con más detrás', { cola: ['INC2'], actual: 'INC3' }, 'INC3', true],
  ['la última hija', { cola: [], actual: 'INC2' }, 'INC2', true],
  ['otra issue en plena cadena', { cola: ['INC2'], actual: 'INC3' }, 'INC9', false],
  ['sin cadena', { cola: null, actual: null }, 'INC3', false],
  ['sin cadena, ni id', { cola: null, actual: null }, null, false],
]) {
  test(`sigue la cadena: ${caso}, ${sigue ? 'sí' : 'no'}`, () => assert.equal(sigueLaCadena(estado, id), sigue));
}
