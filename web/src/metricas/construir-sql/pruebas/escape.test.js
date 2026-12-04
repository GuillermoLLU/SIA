import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaConsulta, pieza } from './ayudantes.js';
import { CONSULTA } from './constantes.js';

test('Escape cierra la ventana', (t) => {
  abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  const ventana = pieza('ventana-de-la-consulta');
  tecla(document.body, 'Escape');
  assert.equal(ventana.isConnected, false);
});
