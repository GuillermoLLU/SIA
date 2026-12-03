import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aTexto, ponerFicha, ponerTexto, quitarFichas, rangoEn, volcarEditor } from '../ayudantes-editor.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';

test('del editor al texto: el texto tal cual, cada ficha como [imagenN], los saltos y bloques como líneas, sin el apoyo invisible ni comentarios', (t) => {
  conDom(t, '<div><div class="rv-ed" data-ed="note">uno<span class="rv-chip" data-n="2">x</span>​<br>dos<div>tres</div><div>cuatro</div><!-- c --></div><input type="hidden" name="note" /></div>');
  const editor = document.querySelector('.rv-ed');
  assert.equal(aTexto(editor), 'uno[imagen2]\ndos\ntres\ncuatro');
  volcarEditor(editor);
  assert.equal(document.querySelector('input').value, 'uno[imagen2]\ndos\ntres\ncuatro');
  document.querySelector('.rv-ed').innerHTML = '<div>a</div>';
  assert.equal(aTexto(editor), 'a');
  editor.innerHTML = 'a<br><div>b</div>';
  assert.equal(aTexto(editor), 'a\nb');
});

test('poner el texto pinta sus fichas y lo vuelca al campo', (t) => {
  conDom(t, '<div><div class="rv-ed" data-ed="what"></div><input type="hidden" name="what" /></div>');
  const editor = document.querySelector('.rv-ed');
  ponerTexto(editor, 'ver [imagen3] <b>');
  assert.deepEqual([editor.querySelector('.rv-chip').dataset.n, document.querySelector('input').value, editor.textContent], ['3', 'ver [imagen3] <b>', 'ver [imagen3] <b>']);
});

test('una ficha va donde está el cursor, con espacios si hace falta y un apoyo invisible detrás si no hay texto; sin cursor, al final', (t) => {
  conDom(t, '<div><div class="rv-ed" data-ed="note">holamundo</div><input type="hidden" name="note" /></div><p id="fuera">x</p>');
  const editor = document.querySelector('.rv-ed');
  const entradas = [];
  editor.addEventListener('input', () => entradas.push(true));
  const rango = document.createRange();
  rango.setStart(editor.firstChild, 4);
  rango.collapse(true);
  document.getSelection().removeAllRanges();
  document.getSelection().addRange(rango);
  ponerFicha(editor, 1);
  assert.deepEqual([document.querySelector('input').value, entradas.length], ['hola [imagen1] mundo', 1]);
  const fuera = document.createRange();
  fuera.selectNodeContents(document.getElementById('fuera'));
  document.getSelection().removeAllRanges();
  document.getSelection().addRange(fuera);
  ponerFicha(editor, 2);
  assert.equal(document.querySelector('input').value, 'hola [imagen1] mundo[imagen2]');
  assert.equal(editor.lastChild.nodeValue, '​');
  document.getSelection().removeAllRanges();
  ponerTexto(editor, 'a b');
  const enMedio = document.createRange();
  enMedio.setStart(editor.firstChild, 2);
  enMedio.collapse(true);
  ponerFicha(editor, 3, enMedio);
  assert.equal(document.querySelector('input').value, 'a [imagen3] b');
});

test('quitar una imagen quita sus fichas y los espacios que deja', (t) => {
  conDom(t, '<div><div class="rv-ed" data-ed="note"></div><input type="hidden" name="note" /></div>');
  const editor = document.querySelector('.rv-ed');
  ponerTexto(editor, 'a [imagen1] b [imagen2] c [imagen1]');
  quitarFichas(editor, 1);
  assert.deepEqual([document.querySelector('input').value, editor.querySelectorAll('.rv-chip').length], ['a b [imagen2] c', 1]);
});

test('dónde cae un arrastre: por la posición del cursor del navegador o por su rango; si no da ninguno, en ningún sitio', (t) => {
  conDom(t, '<p>texto</p>');
  const nodo = document.querySelector('p').firstChild;
  document.caretPositionFromPoint = () => ({ offsetNode: nodo, offset: 2 });
  const rango = rangoEn(document, 1, 2);
  assert.deepEqual([rango.startContainer, rango.startOffset, rango.collapsed], [nodo, 2, true]);
  document.caretPositionFromPoint = () => null;
  assert.equal(rangoEn(document, 1, 2), null);
  delete document.caretPositionFromPoint;
  const otro = document.createRange();
  document.caretRangeFromPoint = (x, y) => (x === 5 && y === 6 ? otro : null);
  assert.deepEqual([rangoEn(document, 5, 6), rangoEn(document, 1, 1)], [otro, null]);
  delete document.caretRangeFromPoint;
  assert.equal(rangoEn(document, 5, 6), null);
});
