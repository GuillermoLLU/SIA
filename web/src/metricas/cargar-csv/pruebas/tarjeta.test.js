import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { de, tarjetaConReloj } from './ayudantes.js';

test('la barra no retrocede aunque lo que queda crezca', (t) => {
  conDom(t);
  const { reloj, tarjeta } = tarjetaConReloj();
  tarjeta.set({ phase: 'compute', done: 90, total: 100 });
  reloj.ms = 2400;
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-de-la-carga'), '90');
  tarjeta.set({ phase: 'compute', done: 90, total: 100000 });
  reloj.ms = 2600;
  tarjeta.tick();
  assert.equal(de(tarjeta, 'porcentaje-de-la-carga'), '90');
});

test('un avance vacío no borra el último que llegó', (t) => {
  conDom(t);
  const { reloj, tarjeta } = tarjetaConReloj();
  tarjeta.set({ phase: 'compute', done: 90, total: 100000 });
  tarjeta.set(null);
  reloj.ms = 1000;
  tarjeta.tick();
  assert.equal(de(tarjeta, 'detalle-de-la-carga'), '90 de 100.000 incidencias');
});
