import { test } from 'node:test';
import assert from 'node:assert/strict';
import { notaDeAntecedentes, problemaDeLosAntecedentes } from '../ayudantes.js';

const ANTECEDENTES = [{ id: 'INC6', text: 'Sorter parado' }, { id: 'INC7', text: 'PDA sin red' }];

for (const [marcadas, problema] of [
  [[], null],
  [['INC6'], null],
  [['INC6', 'INC7'], null],
  [['INC6', 'INC6'], 'Una de las marcadas ya no es un antecedente: vuelve a buscar.'],
  [['INC9'], 'Una de las marcadas ya no es un antecedente: vuelve a buscar.'],
  [['INC6', 7], 'Una de las marcadas ya no es un antecedente: vuelve a buscar.'],
  [undefined, 'Una de las marcadas ya no es un antecedente: vuelve a buscar.'],
  ['INC6', 'Una de las marcadas ya no es un antecedente: vuelve a buscar.'],
]) {
  test(`antecedentes ${JSON.stringify(marcadas)}: ${problema ?? 'valen'}`, () => assert.equal(problemaDeLosAntecedentes(marcadas, ANTECEDENTES), problema));
}

test('la nota: las marcadas con su texto, o sin antecedentes', () => {
  assert.deepEqual([notaDeAntecedentes(ANTECEDENTES), notaDeAntecedentes([ANTECEDENTES[0]]), notaDeAntecedentes([])], ['Antecedentes en Remedy: INC6 (Sorter parado); INC7 (PDA sin red).', 'Antecedentes en Remedy: INC6 (Sorter parado).', 'Sin antecedentes.']);
});
