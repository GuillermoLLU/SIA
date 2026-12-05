import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conBorrador, cursorEn, escribir, imagen, pegar, volcar } from './ayudantes.js';
import { EN_EL_MOTIVO } from './constantes-pantalla.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('del editor al campo: el texto tal cual, cada ficha como [imagenN], los saltos y bloques como líneas, sin el apoyo invisible ni comentarios', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO);
  assert.equal(volcar(f(), 'uno<span class="rv-chip" data-n="2">x</span>\u200B<br>dos<div>tres</div><div>cuatro</div>', document.createComment('nota')), 'uno[imagen2]\ndos\ntres\ncuatro');
  assert.equal(volcar(f(), '<div>a</div>'), 'a');
  assert.equal(volcar(f(), 'a<br><div>b</div>'), 'a\nb');
  assert.equal(volcar(f(), '<div>a</div><div><br></div><div>b</div>'), 'a\n\nb');
});

test('una captura pegada va donde está el cursor, con un espacio a cada lado si hace falta y el apoyo invisible detrás si no hay texto', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO);
  const editor = escribir(f(), 'hola mundo');
  cursorEn(editor.firstChild, 5);
  pegar(editor, [imagen('uno.png')]);
  await asentar();
  assert.equal(f().elements.reason.value, 'hola [imagen1] mundo');
  escribir(f(), 'hola');
  cursorEn(editor.firstChild, 0);
  pegar(editor, [imagen('dos.png')]);
  await asentar();
  assert.deepEqual([f().elements.reason.value, editor.querySelector(conMarca('ficha')).nextSibling.nodeValue], ['[imagen2] hola', ' ']);
  escribir(f(), 'fin');
  cursorEn(editor.firstChild, 3);
  pegar(editor, [imagen('tres.png')]);
  await asentar();
  assert.deepEqual([f().elements.reason.value, editor.querySelector(conMarca('ficha')).nextSibling.nodeValue], ['fin [imagen3]', '\u200B']);
});

test('sin cursor en el motivo, o con él en otra parte, la captura va al final', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO);
  const editor = escribir(f(), 'texto');
  document.getSelection().removeAllRanges();
  pegar(editor, [imagen('uno.png')]);
  await asentar();
  assert.equal(f().elements.reason.value, 'texto[imagen1]');
  escribir(f(), 'otro');
  cursorEn(f().querySelector(conMarca('titulo-de-escalar')).firstChild, 2);
  pegar(editor, [imagen('dos.png')]);
  await asentar();
  assert.equal(f().elements.reason.value, 'otro[imagen2]');
});
