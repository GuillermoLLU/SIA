import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from './dialog.js';
import { conDom, tecla } from './pruebas/ayudantes-dom.js';
import { abierto, pieza } from './pruebas/ayudantes-dialogo.js';
import { DIALOGO } from './pruebas/constantes-dialogo.js';

test('Escape cancela el diálogo y no sale de él; con el diálogo cerrado, ya no lo atiende', async (t) => {
  conDom(t, DIALOGO);
  const fuera = [];
  document.body.addEventListener('keydown', (evento) => fuera.push(evento.key));
  const pregunta = createDialogs(pieza('#dialog-overlay')).prompt('Nombre', 'ejemplo');
  const escape = tecla(pieza('#dialog-body input'), 'Escape');
  assert.deepEqual([await pregunta, abierto(), escape.defaultPrevented, fuera], [null, false, true, []]);
  tecla(pieza('#dialog-overlay'), 'Escape');
  assert.deepEqual(fuera, ['Escape']);
});
