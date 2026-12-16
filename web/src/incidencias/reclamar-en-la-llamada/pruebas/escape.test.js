import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montar } from './ayudantes.js';

test('Escape cierra la ventana sin avisar', (t) => {
  const { ventana, avisos } = montar(t);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual([ventana(), avisos], [null, []]);
});
