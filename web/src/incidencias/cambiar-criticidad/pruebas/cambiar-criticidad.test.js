import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { apagado, elegir, enviar, escribir, falta, montar } from './ayudantes.js';
import { FALTA_EL_MOTIVO, FALTA_OTRA_CRITICIDAD } from '../constantes.js';
import { MOTIVO } from './constantes.js';

test('abrir pinta la ventana con su issue, la criticidad que tiene elegida, el motivo vacío y Guardar apagado', (t) => {
  const { raiz, f } = montar(t);
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-de-cambiar-criticidad')).length, f().elements.priority.value, f().elements.comment.value, apagado(f())], [1, 'HIGH', '', true]);
  assert.deepEqual([...f().querySelectorAll('[data-pick-opt]')].map((o) => [o.dataset.pickOpt, o.getAttribute('aria-selected')]), [['CRITICAL', 'false'], ['HIGH', 'true'], ['MEDIUM', 'false'], ['LOW', 'false']]);
});

test('Guardar se enciende solo con otra criticidad y el motivo, y si no, dice qué falta; volver a la que tenía o borrar el motivo lo apaga', (t) => {
  const { f } = montar(t);
  assert.deepEqual([apagado(f()), falta(f())], [true, FALTA_OTRA_CRITICIDAD]);
  escribir(f(), MOTIVO);
  assert.deepEqual([apagado(f()), falta(f())], [true, FALTA_OTRA_CRITICIDAD]);
  elegir(f(), 'CRITICAL');
  assert.deepEqual([apagado(f()), falta(f())], [false, '']);
  elegir(f(), 'HIGH');
  assert.deepEqual([apagado(f()), falta(f())], [true, FALTA_OTRA_CRITICIDAD]);
  elegir(f(), 'LOW');
  escribir(f(), '   ');
  assert.deepEqual([apagado(f()), falta(f())], [true, FALTA_EL_MOTIVO]);
});

test('guardar cierra y avisa de que el cambio de criticidad queda pendiente en Remedy', (t) => {
  const { f, sucesos } = montar(t);
  elegir(f(), 'CRITICAL');
  escribir(f(), MOTIVO);
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, sucesos], [true, [['cerrada'], ['aviso', 'Pendiente cambiar la criticidad de INC7 a Crítica en Remedy: aún no está integrado.']]]);
});

test('lo que se escribe o se envía fuera de la ventana no la toca', (t) => {
  const { raiz, f, sucesos } = montar(t);
  const fuera = raiz.querySelector(conMarca('campo-de-fuera'));
  fuera.value = 'x';
  fuera.dispatchEvent(new window.Event('input', { bubbles: true }));
  const otra = raiz.querySelector('[data-act-form="otra"]');
  otra.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  assert.deepEqual([apagado(f()), sucesos], [true, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', (t) => {
  const { criticidad, sucesos } = montar(t);
  criticidad.cerrar();
  criticidad.cerrar();
  assert.deepEqual(sucesos, []);
});
