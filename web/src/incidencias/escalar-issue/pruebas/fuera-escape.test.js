import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirElPanel, panelAbierto } from './ayudantes-fuera.js';
import { montar } from './ayudantes.js';

test('Escape con el panel de escalado por fuera abierto lo cierra a él y no la ventana; el siguiente Escape ya es de la ventana', async (t) => {
  const { f, cerradas } = await montar(t);
  await abrirElPanel(f());
  tecla(document.activeElement, 'Escape');
  const tras = [panelAbierto(f()), cerradas.length];
  tecla(document.activeElement, 'Escape');
  assert.deepEqual([tras, cerradas], [[false, 0], [true]]);
});
