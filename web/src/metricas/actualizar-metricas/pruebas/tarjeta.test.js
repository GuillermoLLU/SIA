import { test } from 'node:test';
import assert from 'node:assert/strict';
import { de, tarjetaEnHora } from './ayudantes.js';

test('la capa de la actualización, con Cancelar a la vista y sin pintar hasta el primer paso', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  assert.deepEqual([tarjeta.el.dataset.marca, tarjeta.el.textContent], ['capa-de-la-actualizacion', '']);
  tarjeta.tick();
  assert.deepEqual([de(tarjeta, 'cancelar-la-actualizacion').hidden, de(tarjeta, 'cancelar-la-actualizacion').textContent, de(tarjeta, 'porcentaje-de-la-actualizacion').textContent], [false, 'Cancelar', '0']);
});

test('al avanzar se pone al día sobre la misma tarjeta: el porcentaje, la barra, su valor, la fase, lo que queda, el detalle y los pasos', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.tick();
  const barra = de(tarjeta, 'barra-de-la-actualizacion');
  tarjeta.set({ phase: 'compute', done: 50, total: 100 });
  t.mock.timers.tick(2000);
  tarjeta.tick();
  assert.deepEqual([de(tarjeta, 'barra-de-la-actualizacion') === barra, de(tarjeta, 'porcentaje-de-la-actualizacion').textContent, barra.style.width, de(tarjeta, 'tarjeta-de-la-actualizacion').getAttribute('aria-valuenow'), de(tarjeta, 'fase-de-la-actualizacion').textContent, de(tarjeta, 'queda-de-la-actualizacion').textContent, de(tarjeta, 'detalle-de-la-actualizacion').textContent, [...de(tarjeta, 'pasos-de-la-actualizacion').children].map((li) => li.className), de(tarjeta, 'cancelar-la-actualizacion').hidden], [true, '14', '14%', '14', 'Recalcular el informe', 'Quedan unos 15 s', '50 de 100 incidencias', ['mt-done', 'mt-done', 'mt-done', 'mt-now', ''], true]);
});

test('al acabar: el 100 %, el último paso y que abre los datos nuevos', (t) => {
  const tarjeta = tarjetaEnHora(t, 0);
  tarjeta.tick();
  tarjeta.finish();
  assert.deepEqual([de(tarjeta, 'porcentaje-de-la-actualizacion').textContent, de(tarjeta, 'barra-de-la-actualizacion').style.width, de(tarjeta, 'fase-de-la-actualizacion').textContent, de(tarjeta, 'queda-de-la-actualizacion').textContent, de(tarjeta, 'detalle-de-la-actualizacion').textContent, [...de(tarjeta, 'pasos-de-la-actualizacion').children].map((li) => li.className)], ['100', '100%', 'Traer los tickets de Jira', 'Hecho', 'Abriendo las métricas con los datos nuevos…', ['mt-done', 'mt-done', 'mt-done', 'mt-done', 'mt-now']]);
});
