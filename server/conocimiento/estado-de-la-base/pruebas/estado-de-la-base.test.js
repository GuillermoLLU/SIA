import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montar } from './ayudantes.js';
import { BASE, ESTADO } from './constantes.js';

test('pide el estado de la base con su clave', async (t) => {
  const { estado, pedidas } = montar(t);
  assert.deepEqual([await estado(BASE), pedidas], [ESTADO, [['p-1', 'poder', 'sia_status']]]);
});

test('en los 15 segundos siguientes da el guardado', async (t) => {
  const { estado, pedidas } = montar(t);
  await estado(BASE);
  t.mock.timers.tick(14_999);
  assert.deepEqual([await estado(BASE), pedidas.length], [ESTADO, 1]);
});

test('a los 15 segundos lo vuelve a pedir', async (t) => {
  const { estado, pedidas } = montar(t);
  await estado(BASE);
  t.mock.timers.tick(15_000);
  await estado(BASE);
  assert.equal(pedidas.length, 2);
});

test('al vaciar los guardados lo vuelve a pedir', async (t) => {
  const { estado, pedidas, guardados } = montar(t);
  await estado(BASE);
  guardados.clear();
  await estado(BASE);
  assert.equal(pedidas.length, 2);
});

test('lo que no responde también se guarda', async (t) => {
  const { estado, pedidas } = montar(t, { data: null, error: { message: 'no' } });
  await estado(BASE);
  assert.deepEqual([await estado(BASE), pedidas.length], [null, 1]);
});

for (const cambio of [{ id: 'p-2' }, { powerKey: 'otra' }]) {
  test(`cada base y cada clave, el suyo: ${JSON.stringify(cambio)}`, async (t) => {
    const { estado, pedidas } = montar(t);
    await estado(BASE);
    await estado({ ...BASE, ...cambio });
    assert.equal(pedidas.length, 2);
  });
}

test('sin base no hay estado ni pide nada', async (t) => {
  const { estado, pedidas } = montar(t);
  assert.deepEqual([await estado(null), pedidas], [null, []]);
});
