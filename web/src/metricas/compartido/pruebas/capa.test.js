import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { pasar, pieza, taparLaDePrueba } from './ayudantes.js';

test('tapa la vista: la sube arriba del todo, la marca como ocupada, deja lo de debajo sin poder usarse y pone encima la tarjeta, ya pintada', (t) => {
  const { raiz, tarjeta } = taparLaDePrueba(t, [null]);
  assert.deepEqual([raiz.scrollTop, raiz.classList.contains('mt-updating'), pieza('pagina-de-prueba').inert, pieza('aviso-de-prueba').inert, raiz.lastElementChild === tarjeta.el, tarjeta.el.inert, tarjeta.el.textContent], [0, true, true, true, true, false, '0 0 0']);
});

test('cada 400 ms pregunta el avance al bridge y se lo da a la tarjeta; cada 200 ms la vuelve a pintar', async (t) => {
  const { tarjeta, pedidas } = taparLaDePrueba(t, [{ phase: 'leer', done: 30 }]);
  await pasar(t, 399);
  assert.deepEqual(pedidas, []);
  await pasar(t, 1);
  assert.deepEqual([pedidas, tarjeta.el.textContent], [['GET /api/metrics/progress'], '0 400 400']);
  await pasar(t, 200);
  assert.equal(tarjeta.el.textContent, '30 600 200');
});

test('si el avance no llega, la tarjeta sigue con el último que llegó', async (t) => {
  const { tarjeta, pedidas } = taparLaDePrueba(t, [{ phase: 'leer', done: 30 }, new TypeError('Failed to fetch')]);
  await pasar(t, 800);
  await pasar(t, 200);
  assert.deepEqual([pedidas.length, tarjeta.el.textContent.split(' ')[0]], [2, '30']);
});

test('parar deja de preguntar y de pintar, con la vista aún tapada', async (t) => {
  const { raiz, tarjeta, pedidas, capa } = taparLaDePrueba(t, [{ phase: 'leer', done: 30 }]);
  capa.parar();
  await pasar(t, 2000);
  assert.deepEqual([pedidas, tarjeta.el.textContent, tarjeta.el.isConnected, raiz.classList.contains('mt-updating')], [[], '0 0 0', true, true]);
});

test('quitar deja de preguntar, quita la tarjeta y deja usar la vista otra vez', async (t) => {
  const { raiz, tarjeta, pedidas, capa } = taparLaDePrueba(t, [{ phase: 'leer', done: 30 }]);
  capa.quitar();
  await asentar();
  await pasar(t, 2000);
  assert.deepEqual([pedidas, tarjeta.el.isConnected, raiz.classList.contains('mt-updating'), pieza('pagina-de-prueba').inert, pieza('aviso-de-prueba').inert], [[], false, false, false, false]);
});
