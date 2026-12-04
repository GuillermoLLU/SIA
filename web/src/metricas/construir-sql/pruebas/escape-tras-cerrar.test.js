import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaConsulta, apretar, pieza } from './ayudantes.js';
import { CONSULTA } from './constantes.js';

test('cerrada desde el fondo, deja de atender Escape', (t) => {
  abrirLaConsulta(t, async () => ({ status: 200, body: { sql: CONSULTA } }));
  apretar(pieza('ventana-de-la-consulta').parentElement);
  assert.equal(tecla(document.body, 'Escape').defaultPrevented, false);
});
