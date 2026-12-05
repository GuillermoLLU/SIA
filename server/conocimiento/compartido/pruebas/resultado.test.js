import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resultado } from '../resultado.js';

for (const data of [[{ id: 1 }], [], null]) {
  test(`da lo que responde la base: ${JSON.stringify(data)}`, async () => {
    assert.deepEqual(await resultado(Promise.resolve({ data, error: null })), data);
  });
}

test('si la base da un error, falla con su motivo', async () => {
  await assert.rejects(resultado(Promise.resolve({ data: [{ id: 1 }], error: { message: 'no deja' } })), { message: 'no deja', status: 500 });
});
