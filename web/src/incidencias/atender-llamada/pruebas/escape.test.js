import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirLaVentana, montar } from './ayudantes.js';

test('Escape cierra la ventana', async (t) => {
  const m = montar(t);
  await abrirLaVentana(t, m);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(m.ventana(), null);
});
