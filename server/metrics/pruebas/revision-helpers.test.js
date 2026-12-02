import test from 'node:test';
import assert from 'node:assert/strict';
import { puertoDe } from './revision-helpers.js';

test('puertoDe: un puerto de 1024 a 65535, incluidos los extremos', () => {
  assert.equal(puertoDe('58492'), 58492);
  assert.equal(puertoDe('1024'), 1024);
  assert.equal(puertoDe('65535'), 65535);
});

test('puertoDe: vacío, fuera de rango o que no es un número entero, null', () => {
  for (const texto of [undefined, null, '', ' ', '1023', '65536', '0', '-1', '99999', '123456', '58492a', 'abc', '5849.2', '５８４９２', ' 58492', '😀']) {
    assert.equal(puertoDe(texto), null, String(texto));
  }
});
