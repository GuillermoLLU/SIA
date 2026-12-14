import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { clicar, montar } from './ayudantes.js';

test('pulsar la cabecera la pliega y volver a pulsarla la despliega', async (t) => {
  const m = montar(t);
  const estados = [m.boton().getAttribute('aria-expanded')];
  await clicar(m.boton());
  estados.push(m.boton().getAttribute('aria-expanded'));
  await clicar(m.boton());
  estados.push(m.boton().getAttribute('aria-expanded'));
  assert.deepEqual(estados, ['true', 'false', 'true']);
});

test('un doble clic en la cabecera la pliega o la despliega una sola vez: el segundo clic no cuenta', async (t) => {
  const m = montar(t);
  await clicar(m.boton(), 1);
  await clicar(m.boton(), 2);
  const plegada = m.boton().getAttribute('aria-expanded');
  await clicar(m.boton(), 1);
  await clicar(m.boton(), 2);
  assert.deepEqual([plegada, m.boton().getAttribute('aria-expanded')], ['false', 'true']);
});

test('plegar la deja plegada aunque ya lo esté, y sin la tarjeta en pantalla no hace nada', async (t) => {
  const m = montar(t);
  m.datos.plegar();
  m.datos.plegar();
  const plegada = m.boton().getAttribute('aria-expanded');
  m.raiz.querySelector(conMarca('lateral')).innerHTML = '';
  m.datos.plegar();
  assert.equal(plegada, 'false');
});

test('pulsar fuera no la toca', async (t) => {
  const m = montar(t);
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.equal(m.boton().getAttribute('aria-expanded'), 'true');
});

test('pulsar la criticidad pide cambiarla, una sola vez con un doble clic; pulsar en otro sitio de la tarjeta, no', async (t) => {
  const m = montar(t);
  await clicar(m.criticidad(), 1);
  await clicar(m.criticidad(), 2);
  await clicar(m.boton());
  assert.deepEqual(m.cambios, ['cambiar']);
});
