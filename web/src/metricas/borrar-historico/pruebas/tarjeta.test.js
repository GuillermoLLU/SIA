import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barra, de, tarjetaDe, tarjetaEnHora } from './ayudantes.js';

test('la barra no retrocede aunque lo que queda crezca', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  t.mock.timers.tick(2000);
  tarjeta.tick();
  assert.deepEqual([de(tarjeta, 'porcentaje-del-borrado'), barra(tarjeta).style.width, tarjetaDe(tarjeta).getAttribute('aria-valuenow')], ['50', '50%', '50']);
  tarjeta.set({ phase: 'clear', done: 50, total: 100000 });
  t.mock.timers.tick(200);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-del-borrado'), '50');
});

test('un avance vacío no borra el último que llegó', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  tarjeta.set(null);
  t.mock.timers.tick(4000);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'queda-del-borrado'), 'Casi está');
});

test('el ritmo cuenta desde que llega el primer avance, no desde que se abre la capa', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  t.mock.timers.tick(10000);
  tarjeta.set({ phase: 'clear', done: 10, total: 100 });
  t.mock.timers.tick(1000);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'queda-del-borrado'), 'Calculando cuánto queda…');
});

test('al avanzar, el porcentaje, la barra y su valor se ponen al día sobre la misma tarjeta', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  t.mock.timers.tick(2000);
  tarjeta.tick();
  const primera = barra(tarjeta);
  tarjeta.set({ phase: 'clear', done: 75, total: 100 });
  t.mock.timers.tick(1000);
  tarjeta.tick();
  assert.deepEqual([barra(tarjeta) === primera, de(tarjeta, 'porcentaje-del-borrado'), barra(tarjeta).style.width, tarjetaDe(tarjeta).getAttribute('aria-valuenow')], [true, '75', '75%', '75']);
});

test('el porcentaje cuenta desde que se abre la capa, aunque el reloj no empiece en cero', (t) => {
  const tarjeta = tarjetaEnHora(t, 5000);
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  t.mock.timers.tick(2000);
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-del-borrado'), '50');
});
