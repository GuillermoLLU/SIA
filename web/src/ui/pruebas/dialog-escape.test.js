import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from '../dialog.js';
import { conDom, tecla } from './ayudantes-dom.js';
import { abierto, pieza } from './ayudantes-dialogo.js';
import { DIALOGO } from './constantes-dialogo.js';

test('Escape cancela el diálogo y no sale de él; con el diálogo cerrado, ya no lo atiende', async (t) => {
  conDom(t, DIALOGO);
  const fuera = [];
  document.body.addEventListener('keydown', (evento) => fuera.push(evento.key));
  const pregunta = createDialogs(pieza('dialogo')).prompt('Nombre', 'ejemplo');
  const escape = tecla(pieza('respuesta'), 'Escape');
  assert.deepEqual([await pregunta, abierto(), escape.defaultPrevented, fuera], [null, false, true, []]);
  tecla(pieza('dialogo'), 'Escape');
  assert.deepEqual(fuera, ['Escape']);
});
