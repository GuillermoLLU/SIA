import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { montar } from './ayudantes.js';

test('Escape cierra la ventana; después de cerrar ya no', async (t) => {
  const m = await montar(t);
  tecla(document, 'Escape');
  m.busqueda.cerrar();
  tecla(document, 'Escape');
  assert.deepEqual(m.sucesos, [['cerrada'], ['salida', 'INC1']]);
});
