import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updatesRoutes } from '../routes.js';
import { baseCon, pedirVersion } from './ayudantes.js';
import { FILA, SIN_AVISO } from './constantes.js';

test('con una versión publicada en la base, dice si hay algo más nuevo', async () => {
  assert.deepEqual(await pedirVersion(updatesRoutes, baseCon(async () => ({ data: FILA }))), { status: 200, body: { current: '1.0.0', latest: '1.1.0', url: 'https://x.test', notes: 'n', updateAvailable: true } });
});

for (const [caso, db] of [['sin base', null], ['sin fila', baseCon(async () => ({ data: null }))], ['si la base no responde', baseCon(async () => { throw new Error('sin red'); })]]) {
  test(`${caso}, sin aviso`, async () => {
    assert.deepEqual(await pedirVersion(updatesRoutes, db), { status: 200, body: SIN_AVISO });
  });
}

test('otro método da 404', async () => {
  assert.equal((await pedirVersion(updatesRoutes, null, 'POST')).status, 404);
});
