import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaPin } from '../ayudantes-pin.js';

for (const pin of ['0000', '1234', '9999']) {
  test(`un PIN de 4 cifras repetido igual no tiene problema: ${pin}`, () => {
    assert.equal(problemaPin(pin, pin, 4), '');
  });
}

for (const largo of [1, 6]) {
  test(`el largo es el que se pide: ${largo}`, () => {
    assert.equal(problemaPin('1'.repeat(largo), '1'.repeat(largo), largo), '');
    assert.equal(problemaPin('1'.repeat(largo + 1), '1'.repeat(largo + 1), largo), `El PIN son ${largo} dígitos.`);
  });
}

for (const pin of ['123', '12345', '12a4', '12 4', 'abcd', '-123', '１２３４', '😀😀']) {
  test(`un PIN que no son 4 cifras tiene problema: ${JSON.stringify(pin)}`, () => {
    assert.equal(problemaPin(pin, pin, 4), 'El PIN son 4 dígitos.');
  });
}

test('dos PIN distintos tienen problema', () => {
  assert.equal(problemaPin('1234', '1235', 4), 'Los dos PIN no coinciden.');
});

for (const [pin, repetido, motivo] of [
  ['1234', '', 'Escribe la repetición.'],
  ['1234', '   ', 'Escribe la repetición.'],
  ['', '1234', 'Escribe el PIN.'],
  ['', '', 'Escribe el PIN y la repetición.'],
  ['12', '', 'Escribe la repetición.'],
]) {
  test(`dice cuál falta: ${JSON.stringify([pin, repetido])}`, () => {
    assert.equal(problemaPin(pin, repetido, 4), motivo);
  });
}
