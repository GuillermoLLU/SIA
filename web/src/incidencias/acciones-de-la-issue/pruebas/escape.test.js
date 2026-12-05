import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clicar, montar, pulsarEscape } from './ayudantes.js';

test('Escape cierra «Otras acciones»', async (t) => {
  const m = montar(t);
  await clicar(m.de('[data-more]'));
  const antes = m.abierto();
  await pulsarEscape();
  assert.deepEqual([antes, m.abierto(), m.de('[data-more]').nextElementSibling.hidden], ['true', 'false', true]);
});
