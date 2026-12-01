import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaPin } from '../ayudantes.js';

test('un PIN bien formado y repetido igual no tiene problema', () => {
  assert.equal(problemaPin('1234', '1234', 4), '');
  assert.equal(problemaPin('0000', '0000', 4), '');
  assert.equal(problemaPin('9999', '9999', 4), '');
});

for (const pin of ['', '123', '12345', '12a4', '12 4']) {
  test(`un PIN que no son 4 cifras tiene problema: ${JSON.stringify(pin)}`, () => {
    assert.equal(problemaPin(pin, pin, 4), 'El PIN son 4 dígitos.');
  });
}

test('dos PIN distintos tienen problema', () => {
  assert.equal(problemaPin('1234', '1235', 4), 'Los dos PIN no coinciden.');
  assert.equal(problemaPin('1234', '', 4), 'Los dos PIN no coinciden.');
});
