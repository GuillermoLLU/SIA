import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaPrimeraCarga, pieza, pulsar } from './ayudantes.js';

test('cerrada con Cargar datos, deja de atender Escape', (t) => {
  abrirLaPrimeraCarga(t);
  pulsar(pieza('cargar-la-primera-carga'), 1);
  assert.equal(tecla(document.body, 'Escape').defaultPrevented, false);
});
