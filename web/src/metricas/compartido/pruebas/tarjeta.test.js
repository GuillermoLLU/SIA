import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaEnHora } from './ayudantes.js';

test('la tarjeta va en una capa con su marca y aún sin pintar', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  assert.deepEqual([tarjeta.el.tagName, tarjeta.el.className, tarjeta.el.dataset.marca, tarjeta.el.textContent], ['DIV', 'mt-loading', 'tarjeta-de-prueba', '']);
});

test('cuenta el tiempo desde que se crea y el de la fase desde que llega su primer avance', (t) => {
  const tarjeta = tarjetaEnHora(t, 5000);
  t.mock.timers.tick(1000);
  tarjeta.tick();
  assert.equal(tarjeta.el.textContent, '0 1000 1000');
  tarjeta.set({ phase: 'leer', done: 10 });
  t.mock.timers.tick(2000);
  tarjeta.tick();
  assert.equal(tarjeta.el.textContent, '10 3000 2000');
});

test('otro avance de la misma fase no vuelve a contar su tiempo; uno de otra fase, sí', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'leer', done: 10 });
  t.mock.timers.tick(1000);
  tarjeta.set({ phase: 'leer', done: 20 });
  t.mock.timers.tick(1000);
  tarjeta.tick();
  assert.equal(tarjeta.el.textContent, '20 2000 2000');
  tarjeta.set({ phase: 'calcular', done: 30 });
  t.mock.timers.tick(500);
  tarjeta.tick();
  assert.equal(tarjeta.el.textContent, '30 2500 500');
});

test('el porcentaje nunca retrocede', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'leer', done: 50 });
  tarjeta.tick();
  tarjeta.set({ phase: 'leer', done: 20 });
  tarjeta.tick();
  assert.equal(tarjeta.el.textContent, '50 0 0');
});

test('un avance vacío no borra el último que llegó', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.set({ phase: 'leer', done: 40 });
  tarjeta.set(null);
  tarjeta.tick();
  assert.equal(tarjeta.el.textContent.split(' ')[0], '40');
});
