import { test } from 'node:test';
import assert from 'node:assert/strict';
import { takesOrders } from '../takes-orders.js';
import { EN_MARCHA, NO_ADMITEN } from './constantes.js';

test('un chat con su conversación montada, vivo y conectado admite órdenes', () => {
  assert.equal(takesOrders(EN_MARCHA), true);
});

for (const [cual, sesion] of NO_ADMITEN) {
  test(`no las admite ${cual}`, () => {
    assert.equal(takesOrders(sesion), false);
  });
}
