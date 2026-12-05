import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirLaDePrueba, apretar, pieza, pulsar } from './ayudantes.js';

test('abre la ventana sobre un fondo al final de la página, con el foco en ella', (t) => {
  const { fondo } = abrirLaDePrueba(t);
  assert.deepEqual([fondo.className, fondo.parentElement === document.body, fondo.contains(pieza('ventana-de-prueba')), document.activeElement === pieza('ventana-de-prueba')], ['mt-modal-back', true, true, true]);
});

test('apretar dentro y soltar fuera no la cierra; apretar en el fondo, sí', (t) => {
  const { fondo } = abrirLaDePrueba(t);
  apretar(pieza('ventana-de-prueba'));
  assert.equal(fondo.isConnected, true);
  apretar(fondo);
  assert.equal(fondo.isConnected, false);
});

test('la segunda pulsación de un doble clic en el fondo no la cierra, como la del clic que la abrió', (t) => {
  const { fondo } = abrirLaDePrueba(t);
  apretar(fondo, 2);
  assert.equal(fondo.isConnected, true);
});

test('un clic en lo que lleva data-close la cierra', (t) => {
  const { fondo } = abrirLaDePrueba(t);
  pulsar(pieza('cerrar-la-de-prueba'));
  assert.equal(fondo.isConnected, false);
});

test('un clic en otra cosa de la ventana no la cierra', (t) => {
  const { fondo } = abrirLaDePrueba(t);
  pulsar(pieza('otro-de-prueba'));
  assert.equal(fondo.isConnected, true);
});

test('cerrar la quita de la página', (t) => {
  const { fondo, cerrar } = abrirLaDePrueba(t);
  cerrar();
  assert.equal(fondo.isConnected, false);
});
