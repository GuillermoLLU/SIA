import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estado, montar, pulsar } from './ayudantes.js';

test('sin tema guardado, el claro: sus colores, guardado y el botón que lleva al oscuro', (t) => {
  montar(t);
  assert.deepEqual(estado(), ['light', '#f7f7f7', 'light', '#f7f7f7', 'Modo oscuro', 'Modo oscuro', 'false']);
});

test('con el oscuro guardado, el oscuro; el botón cambia al otro y lo guarda', (t) => {
  montar(t, 'dark');
  const oscuro = estado();
  pulsar();
  assert.deepEqual([oscuro, estado()], [['dark', '#121212', 'dark', '#121212', 'Modo claro', 'Modo claro', 'true'], ['light', '#f7f7f7', 'light', '#f7f7f7', 'Modo oscuro', 'Modo oscuro', 'false']]);
});

test('con doble clic cambia una sola vez; un tema guardado desconocido da el claro', (t) => {
  montar(t, 'nord');
  pulsar(1);
  pulsar(2);
  assert.equal(estado()[0], 'dark');
});
