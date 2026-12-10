import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirElSelector, montar, selectoresAbiertos } from './ayudantes.js';

test('Escape con un selector abierto lo cierra; con ninguno, cierra la ventana', async (t) => {
  const { raiz, f, sucesos } = await montar(t);
  abrirElSelector(f(), 'person');
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual([selectoresAbiertos(raiz), sucesos], [0, []]);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual(sucesos, [['cerrada']]);
});
