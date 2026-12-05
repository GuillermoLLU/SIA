import { test } from 'node:test';
import assert from 'node:assert/strict';
import { megas } from '../ayudantes-numeros.js';
import { MEGA } from './constantes.js';

test('los MB, con un decimal como mucho', () => {
  assert.deepEqual([megas(50 * MEGA), megas(1.25 * MEGA), megas(0)], ['50 MB', '1,3 MB', '0 MB']);
});
