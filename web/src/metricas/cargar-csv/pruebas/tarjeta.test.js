import { test } from 'node:test';
import assert from 'node:assert/strict';
import { de, tarjetaEnHora } from './ayudantes.js';

test('la barra no retrocede aunque lo que queda crezca', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'compute', done: 90, total: 100 });
  t.mock.timers.tick(2400);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-de-la-carga'), '90');
  tarjeta.set({ phase: 'compute', done: 90, total: 100000 });
  t.mock.timers.tick(200);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-de-la-carga'), '90');
});

test('un avance vacío no borra el último que llegó', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'compute', done: 90, total: 100000 });
  tarjeta.set(null);
  t.mock.timers.tick(1000);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'detalle-de-la-carga'), '90 de 100.000 incidencias');
});
