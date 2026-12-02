import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clienteSinBase } from '../sin-base.js';
import { RESULTADO } from './constantes.js';

test('cualquier cadena de llamadas da el mismo error', async () => {
  assert.deepEqual(await clienteSinBase().from('x').select('*').eq('a', 1).single(), RESULTADO);
});

test('un rpc, también', async () => {
  assert.deepEqual(await clienteSinBase().rpc('sia_status'), RESULTADO);
});
