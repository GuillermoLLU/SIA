import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { montarMetricas, pieza, pulsar, recargando } from './ayudantes.js';

test('cerrada con la ×, deja de atender Escape', (t) => {
  montarMetricas(t, {}, recargando);
  pulsar(pieza('cerrar-la-ventana-del-csv'));
  assert.equal(tecla(document.body, 'Escape').defaultPrevented, false);
});
