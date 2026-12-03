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

test('plegar la deja plegada aunque ya lo esté, y sin la tarjeta en pantalla no hace nada', async (t) => {
  const m = montar(t);
  m.datos.plegar();
  m.datos.plegar();
  const plegada = m.boton().getAttribute('aria-expanded');
  m.raiz.querySelector(conMarca('lateral')).innerHTML = '';
  m.datos.plegar();
  assert.equal(plegada, 'false');
});

test('pulsar fuera no la toca; soltar deja de escuchar la mesa', async (t) => {
  const m = montar(t);
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  m.datos.soltar();
  await clicar(m.boton());
  assert.equal(m.boton().getAttribute('aria-expanded'), 'true');
});
