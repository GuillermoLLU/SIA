import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digitos } from '../digitos.js';

test('se queda solo con las cifras', () => {
  assert.equal(digitos('1a2 b3-4', 4), '1234');
});

test('recorta al largo', () => {
  assert.equal(digitos('123456', 4), '1234');
});

test('vacío o sin cifras, nada', () => {
  assert.equal(digitos('', 4), '');
  assert.equal(digitos('abc', 4), '');
});

test('las cifras que no son de 0 a 9 no cuentan', () => {
  assert.equal(digitos('١٢٣٤', 4), '');
});
