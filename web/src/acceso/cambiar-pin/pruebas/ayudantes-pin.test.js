import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaPin } from '../ayudantes-pin.js';

for (const pin of ['0000', '1234', '9999']) {
  test(`un PIN de 4 cifras repetido igual no tiene problema: ${pin}`, () => {
    assert.equal(problemaPin({ actual: null, nuevo: pin, repetido: pin }, 4), '');
  });
}

for (const largo of [1, 6]) {
  test(`el largo es el que se pide: ${largo}`, () => {
    assert.equal(problemaPin({ actual: null, nuevo: '1'.repeat(largo), repetido: '1'.repeat(largo) }, largo), '');
    assert.equal(problemaPin({ actual: null, nuevo: '1'.repeat(largo + 1), repetido: '1'.repeat(largo + 1) }, largo), `El PIN son ${largo} dígitos.`);
  });
}

for (const pin of ['123', '12345', '12a4', '12 4', 'abcd', '-123', '１２３４', '😀😀']) {
  test(`un PIN que no son 4 cifras tiene problema: ${JSON.stringify(pin)}`, () => {
    assert.equal(problemaPin({ actual: null, nuevo: pin, repetido: pin }, 4), 'El PIN son 4 dígitos.');
  });
}

test('dos PIN distintos tienen problema', () => {
  assert.equal(problemaPin({ actual: '1234', nuevo: '1234', repetido: '1235' }, 4), 'Los dos PIN no coinciden.');
});

for (const [actual, nuevo, repetido, motivo] of [
  [null, '1234', '', 'Escribe la repetición.'],
  [null, '', '1234', 'Escribe el PIN nuevo.'],
  [null, '', '', 'Escribe el PIN nuevo y la repetición.'],
  ['', '1234', '1234', 'Escribe el PIN actual.'],
  ['   ', '1234', '1234', 'Escribe el PIN actual.'],
  ['', '', '', 'Escribe el PIN actual, el PIN nuevo y la repetición.'],
  ['1234', '12', '', 'Escribe la repetición.'],
]) {
  test(`dice cuál falta: ${JSON.stringify([actual, nuevo, repetido])}`, () => {
    assert.equal(problemaPin({ actual, nuevo, repetido }, 4), motivo);
  });
}

test('el PIN actual no se mira más que para ver si está: lo comprueba el bridge', () => {
  assert.equal(problemaPin({ actual: 'x', nuevo: '1234', repetido: '1234' }, 4), '');
});
