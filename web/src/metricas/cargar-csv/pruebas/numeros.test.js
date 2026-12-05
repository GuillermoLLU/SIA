import { test } from 'node:test';
import assert from 'node:assert/strict';
import { megas, numero } from '../ayudantes-numeros.js';
import { MEGA } from './constantes.js';

test('las cifras, redondeadas y en español', () => {
  assert.deepEqual([numero(1234567), numero(2.6), numero(0)], ['1.234.567', '3', '0']);
});

test('los MB, con un decimal como mucho', () => {
  assert.deepEqual([megas(50 * MEGA), megas(1.25 * MEGA), megas(0)], ['50 MB', '1,3 MB', '0 MB']);
});
