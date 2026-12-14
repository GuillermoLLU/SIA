import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FALTA_LO_QUE_SE_RECLAMA } from '../constantes.js';
import { apretar, clicar, escribir, estado, montar } from './ayudantes.js';
import { RECLAMO } from './constantes.js';

test('abrir pinta la ventana en el body, encima de lo que hubiera, con el foco en qué se reclama y Enviar apagado diciendo qué falta', (t) => {
  const { ventana } = montar(t);
  assert.deepEqual([ventana().parentElement === document.body, document.activeElement === ventana().querySelector(conMarca('lo-que-se-reclama-en-la-llamada')), estado(ventana())], [true, true, [true, FALTA_LO_QUE_SE_RECLAMA]]);
});

test('Enviar se enciende al escribir qué se reclama y se apaga si se borra o queda solo con espacios', (t) => {
  const { ventana } = montar(t);
  escribir(ventana(), RECLAMO);
  assert.deepEqual(estado(ventana()), [false, '']);
  escribir(ventana(), '   ');
  assert.deepEqual(estado(ventana()), [true, FALTA_LO_QUE_SE_RECLAMA]);
});

test('enviar cierra la ventana y avisa una sola vez de que la reclamación queda pendiente', (t) => {
  const { ventana, avisos } = montar(t);
  escribir(ventana(), RECLAMO);
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  ventana().querySelector(conMarca('formulario-de-reclamar-en-la-llamada')).dispatchEvent(evento);
  assert.deepEqual([evento.defaultPrevented, ventana(), avisos], [true, null, ['Pendiente la reclamación a Proveedor de INC000027680010: actualizar el Jira y dejar la nota en Remedy aún no está integrado.']]);
});

test('Cancelar cierra sin avisar', (t) => {
  const { ventana, avisos } = montar(t);
  clicar(ventana().querySelector(conMarca('cancelar-la-reclamacion')));
  assert.deepEqual([ventana(), avisos], [null, []]);
});

test('pulsar el fondo cierra; pulsar dentro, el segundo clic de un doble clic o empezar dentro y soltar en el fondo, no', (t) => {
  const { ventana, avisos } = montar(t);
  clicar(ventana().querySelector(conMarca('formulario-de-reclamar-en-la-llamada')));
  clicar(ventana(), 2);
  apretar(ventana().querySelector(conMarca('lo-que-se-reclama-en-la-llamada')));
  clicar(ventana());
  assert.notEqual(ventana(), null);
  apretar(ventana());
  clicar(ventana());
  assert.deepEqual([ventana(), avisos], [null, []]);
});
