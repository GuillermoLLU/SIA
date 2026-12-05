import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { barra, de, tarjetaConReloj, tarjetaDe } from './ayudantes.js';

test('la barra no retrocede aunque lo que queda crezca', (t) => {
  conDom(t);
  const { reloj, tarjeta } = tarjetaConReloj();
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  reloj.ms = 2000;
  tarjeta.tick();
  assert.deepEqual([de(tarjeta, 'porcentaje-del-borrado'), barra(tarjeta).style.width, tarjetaDe(tarjeta).getAttribute('aria-valuenow')], ['50', '50%', '50']);
  tarjeta.set({ phase: 'clear', done: 50, total: 100000 });
  reloj.ms = 2200;
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-del-borrado'), '50');
});

test('un avance vacío no borra el último que llegó', (t) => {
  conDom(t);
  const { reloj, tarjeta } = tarjetaConReloj();
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  tarjeta.set(null);
  reloj.ms = 4000;
  tarjeta.tick();
  assert.equal(de(tarjeta, 'queda-del-borrado'), 'Casi está');
});

test('el ritmo cuenta desde que llega el primer avance, no desde que se abre la capa', (t) => {
  conDom(t);
  const { reloj, tarjeta } = tarjetaConReloj();
  reloj.ms = 10000;
  tarjeta.set({ phase: 'clear', done: 10, total: 100 });
  reloj.ms = 11000;
  tarjeta.tick();
  assert.equal(de(tarjeta, 'queda-del-borrado'), 'Calculando cuánto queda…');
});

test('al avanzar, el porcentaje, la barra y su valor se ponen al día sobre la misma tarjeta', (t) => {
  conDom(t);
  const { reloj, tarjeta } = tarjetaConReloj();
  tarjeta.set({ phase: 'clear', done: 50, total: 100 });
  reloj.ms = 2000;
  tarjeta.tick();
  const primera = barra(tarjeta);
  tarjeta.set({ phase: 'clear', done: 75, total: 100 });
  reloj.ms = 3000;
  tarjeta.tick();
  assert.deepEqual([barra(tarjeta) === primera, de(tarjeta, 'porcentaje-del-borrado'), barra(tarjeta).style.width, tarjetaDe(tarjeta).getAttribute('aria-valuenow')], [true, '75', '75%', '75']);
});
