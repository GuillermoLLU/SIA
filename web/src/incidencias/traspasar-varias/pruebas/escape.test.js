import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montar } from './ayudantes.js';

test('Escape con un selector abierto lo cierra; sin ninguno, cierra la ventana', async (t) => {
  const { f, sucesos } = await montar(t);
  const selector = f().querySelector('[data-tv-pane="person"] [data-pick-btn]');
  selector.setAttribute('aria-expanded', 'true');
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual([selector.getAttribute('aria-expanded'), sucesos], ['false', []]);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual(sucesos, [['cerrada']]);
});
