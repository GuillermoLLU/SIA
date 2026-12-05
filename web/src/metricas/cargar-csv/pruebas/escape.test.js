import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { montarMetricas, pieza, recargando } from './ayudantes.js';

test('Escape cierra la ventana', (t) => {
  montarMetricas(t, {}, recargando);
  const ventana = pieza('ventana-del-csv');
  tecla(document.body, 'Escape');
  assert.equal(ventana.isConnected, false);
});
