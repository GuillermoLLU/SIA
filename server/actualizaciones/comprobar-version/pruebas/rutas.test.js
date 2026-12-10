import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseCon, servirVersion } from './ayudantes.js';
import { FILA, SIN_AVISO } from './constantes.js';

test('con una versión publicada en la base, dice si hay algo más nuevo', async (t) => {
  assert.deepEqual(await pedir(await servirVersion(t, baseCon(async () => ({ data: FILA }))), 'GET'), { status: 200, body: { current: '1.0.0', latest: '1.1.0', url: 'https://x.test', notes: 'n', updateAvailable: true } });
});

for (const [caso, db] of [['sin base', null], ['sin fila', baseCon(async () => ({ data: null }))], ['si la base no responde', baseCon(async () => { throw new Error('sin red'); })]]) {
  test(`${caso}, sin aviso`, async (t) => {
    assert.deepEqual(await pedir(await servirVersion(t, db), 'GET'), { status: 200, body: SIN_AVISO });
  });
}
