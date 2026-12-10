import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claveFuerte } from '../ayudantes-clave.js';

test('la contraseña inicial: dos tramos de cinco letras y cifras sin las que se confunden, del azar seguro', (t) => {
  const pedidas = [];
  t.mock.method(crypto, 'getRandomValues', (lista) => {
    pedidas.push(lista.length);
    return lista.map((_, i) => i * 55);
  });
  assert.equal(claveFuerte(), 'A9876-5432z');
  assert.deepEqual(pedidas, [10]);
});

test('sin el azar falso, cada vez una distinta y con su forma', () => {
  const claves = new Set(Array.from({ length: 20 }, () => claveFuerte()));
  assert.equal(claves.size, 20);
  for (const clave of claves) assert.match(clave, /^[A-HJ-NP-Za-km-z2-9]{5}-[A-HJ-NP-Za-km-z2-9]{5}$/);
});
