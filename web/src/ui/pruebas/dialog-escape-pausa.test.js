import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from './dialog.js';
import { asentar, conDom, tecla } from './pruebas/ayudantes-dom.js';
import { dejarReposar, pieza, relojDePrueba, tapado } from './pruebas/ayudantes-dialogo.js';
import { DIALOGO } from './pruebas/constantes-dialogo.js';

test('Escape no hace nada mientras un diálogo espera; después cancela el que sale', async (t) => {
  conDom(t, DIALOGO);
  relojDePrueba(t);
  const fuera = [];
  document.body.addEventListener('keydown', (evento) => fuera.push(evento.key));
  const dialogs = createDialogs(pieza('#dialog-overlay'));
  const primera = dialogs.confirm('Uno');
  const segunda = dialogs.confirm('Dos');
  pieza('.primary').click();
  await primera;
  await asentar();
  tecla(document.body, 'Escape');
  assert.deepEqual([tapado(), fuera], [true, []]);
  await dejarReposar(t);
  tecla(pieza('.primary'), 'Escape');
  assert.equal(await segunda, false);
  tecla(document.body, 'Escape');
  assert.deepEqual(fuera, ['Escape']);
});
