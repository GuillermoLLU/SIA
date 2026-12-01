import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeClaves } from '../aviso-de-claves.js';

test('sin problemas con las claves no hay aviso; con alguno, el aviso dice el primero', () => {
  assert.deepEqual(avisoDeClaves([]), {});
  assert.deepEqual(avisoDeClaves(['la base no responde', 'otra']), { warning: 'Hecho, pero sin su clave de poder en la base: la base no responde' });
});
