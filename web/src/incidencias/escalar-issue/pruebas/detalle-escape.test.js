import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { montar, pulsar } from './ayudantes.js';

test('Escape con el detalle abierto lo cierra a él y no la ventana; el siguiente Escape ya es de la ventana', async (t) => {
  const { f, cerradas } = await montar(t);
  await pulsar(f().querySelector('[data-ticket-detail="SISUPAC-9211"]'));
  const escape = tecla(document.activeElement, 'Escape');
  assert.deepEqual([escape.defaultPrevented, f().querySelector('[data-esc-detail]').classList.contains('leaving'), document.activeElement, cerradas], [true, true, f().querySelector('[data-ticket-detail="SISUPAC-9211"]'), []]);
  tecla(document.activeElement, 'Escape');
  assert.deepEqual(cerradas, [true]);
});
