import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaDePrueba } from './ayudantes.js';

test('Escape la cierra', (t) => {
  const { fondo } = abrirLaDePrueba(t);
  tecla(document.body, 'Escape');
  assert.equal(fondo.isConnected, false);
});
