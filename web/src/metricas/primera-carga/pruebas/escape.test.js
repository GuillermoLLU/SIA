import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaPrimeraCarga, pieza } from './ayudantes.js';

test('Escape cierra la ventana sin pedir nada', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  const ventana = pieza('ventana-de-la-primera-carga');
  tecla(document.body, 'Escape');
  assert.deepEqual([ventana.isConnected, elegidos], [false, []]);
});
