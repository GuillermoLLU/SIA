import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirLaVentana, clicar, montar } from './ayudantes.js';

test('Escape con el desplegable de la criticidad abierto lo cierra y deja la ventana; otra vez, la cierra', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  clicar(ventana.querySelector('[data-pick-btn]'));
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual([ventana.querySelector('[data-pick-btn]').getAttribute('aria-expanded'), m.ventana() === ventana], ['false', true]);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(m.ventana(), null);
});
