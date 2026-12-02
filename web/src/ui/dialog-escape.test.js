import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from './dialog.js';
import { asentar, conDom, tecla } from './pruebas/ayudantes-dom.js';
import { abierto, pieza } from './pruebas/ayudantes-dialogo.js';
import { DIALOGO } from './pruebas/constantes-dialogo.js';

test('Escape cancela el que se ve y no sale de él; con el diálogo cerrado, ya no lo atiende', async (t) => {
  conDom(t, DIALOGO);
  const fuera = [];
  document.body.addEventListener('keydown', (evento) => fuera.push(evento.key));
  const dialogs = createDialogs(pieza('#dialog-overlay'));
  const pregunta = dialogs.prompt('Nombre', 'ejemplo');
  tecla(pieza('#dialog-body input'), 'Escape');
  assert.deepEqual([await pregunta, abierto()], [null, false]);
  await asentar();
  const confirmacion = dialogs.confirm('Borrar');
  const escape = tecla(pieza('.primary'), 'Escape');
  assert.deepEqual([await confirmacion, escape.defaultPrevented, fuera], [false, true, []]);
  tecla(pieza('#dialog-overlay'), 'Escape');
  assert.deepEqual(fuera, ['Escape']);
});
