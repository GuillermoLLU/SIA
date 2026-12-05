import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaDePrueba } from './ayudantes.js';

test('cerrada, deja de atender Escape', (t) => {
  const { cerrar } = abrirLaDePrueba(t);
  cerrar();
  assert.equal(tecla(document.body, 'Escape').defaultPrevented, false);
});
