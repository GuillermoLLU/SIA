import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ventanaHtml } from '../ayudantes-vista.js';

test('la ventana escapa el id y muestra la criticidad que tiene la issue', () => {
  const html = ventanaHtml({ id: '<b>INC7</b>', priority: 'HIGH' });
  assert.match(html, /<header><h3>Cambiar la criticidad<\/h3><span>&lt;b&gt;INC7&lt;\/b&gt;<\/span><\/header>/);
  assert.match(html, /<input type="hidden" name="priority" value="HIGH"/);
  assert.match(html, /<span data-pick-label>Alta<\/span>/);
});

test('sin criticidad el selector enseña una raya y no hay ninguna elegida', () => {
  const html = ventanaHtml({ id: 'INC7', priority: '' });
  assert.match(html, /<span data-pick-label class="pick-ph">—<\/span>/);
  assert.doesNotMatch(html, /aria-selected="true"/);
});
