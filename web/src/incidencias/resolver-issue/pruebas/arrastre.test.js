import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrastre, escribir, montar } from './ayudantes.js';
import { GUARDADO, INICIO } from './constantes.js';

test('arrastrar una ficha del texto la lleva con su [imagenN] para moverla; una miniatura, para copiarla; lo demás, nada', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, step: 1 } } });
  const ficha = f().querySelector('[data-ed="note"] .rv-chip');
  const datos = {};
  const desdeElTexto = arrastre('dragstart', ficha, { tipos: [], datos });
  assert.deepEqual([datos['text/plain'], desdeElTexto.dataTransfer.effectAllowed, ficha.classList.contains('dragging')], ['[imagen1]', 'move', true]);
  arrastre('dragend', ficha, { tipos: [] });
  assert.equal(ficha.classList.contains('dragging'), false);
  const figura = f().querySelector('[data-rstep="1"] [data-img="2"] figcaption');
  const otros = {};
  const desdeElMuelle = arrastre('dragstart', figura, { tipos: [], datos: otros });
  assert.deepEqual([otros['text/plain'], desdeElMuelle.dataTransfer.effectAllowed], ['[imagen2]', 'copy']);
  const nada = {};
  arrastre('dragstart', f().querySelector('.rv-head'), { tipos: [], datos: nada });
  ficha.firstChild.dispatchEvent(new window.Event('dragstart', { bubbles: true }));
  arrastre('dragend', f().querySelector('.rv-head'), { tipos: [] });
  assert.deepEqual(nada, {});
});

test('sobre un texto, la línea marca dónde caerá: donde diga el navegador o, si no lo sabe, al principio del campo; con archivos o fuera, no', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, step: 1 } } });
  const editor = f().querySelector('[data-ed="note"]');
  const cursor = document.querySelector('.rv-caret');
  document.caretPositionFromPoint = () => ({ offsetNode: editor.firstChild, offset: 2 });
  t.mock.method(window.Range.prototype, 'getBoundingClientRect', () => ({ left: 50, top: 60, height: 0, width: 2 }));
  t.mock.method(editor, 'getBoundingClientRect', () => ({ left: 10, top: 20, height: 100, width: 300 }));
  const encima = arrastre('dragover', editor, { tipos: ['text/plain'], x: 1, y: 2 });
  assert.deepEqual([encima.defaultPrevented, encima.dataTransfer.dropEffect, cursor.hidden, cursor.style.left, cursor.style.top, cursor.style.height], [true, 'copy', false, '50px', '60px', '20px']);
  window.Range.prototype.getBoundingClientRect.mock.mockImplementation(() => ({ left: 50, top: 60, height: 0, width: 0 }));
  arrastre('dragover', editor, { tipos: ['text/plain'] });
  assert.deepEqual([cursor.style.left, cursor.style.top, cursor.style.height], ['20px', '28px', '20px']);
  window.Range.prototype.getBoundingClientRect.mock.mockImplementation(() => ({ left: 7, top: 8, height: 16, width: 0 }));
  arrastre('dragover', editor, { tipos: ['text/plain'] });
  assert.deepEqual([cursor.style.left, cursor.style.height], ['7px', '16px']);
  document.caretPositionFromPoint = () => null;
  arrastre('dragover', editor, { tipos: ['text/plain'] });
  assert.equal(cursor.style.left, '20px');
  arrastre('dragleave', editor, { tipos: ['text/plain'], relacionado: editor.firstChild });
  assert.equal(cursor.hidden, false);
  arrastre('dragleave', editor, { tipos: ['text/plain'], relacionado: f() });
  assert.equal(cursor.hidden, true);
  arrastre('dragover', editor, { tipos: ['text/plain'] });
  arrastre('dragover', editor, { tipos: ['Files'] });
  assert.equal(cursor.hidden, true);
  arrastre('dragleave', f().querySelector('.rv-head'), { tipos: ['text/plain'], relacionado: f() });
  delete document.caretPositionFromPoint;
});

test('soltar una ficha en otro punto del texto la mueve; soltarla sobre sí misma la deja; una miniatura se copia; otra cosa, no', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, note: 'uno dos [imagen1]', step: 1 } } });
  const editor = f().querySelector('[data-ed="note"]');
  const ficha = editor.querySelector('.rv-chip');
  arrastre('dragstart', ficha, { tipos: [], datos: {} });
  document.caretPositionFromPoint = () => ({ offsetNode: editor.firstChild, offset: 3 });
  assert.equal(arrastre('dragover', editor, { tipos: ['text/plain'] }).dataTransfer.dropEffect, 'move');
  assert.equal(arrastre('drop', editor, { tipos: ['text/plain'], datos: { 'text/plain': '[imagen1]' } }).defaultPrevented, true);
  assert.equal(f().elements.note.value, 'uno [imagen1] dos ');
  const movida = editor.querySelector('.rv-chip');
  arrastre('dragstart', movida, { tipos: [], datos: {} });
  document.caretPositionFromPoint = () => ({ offsetNode: movida.firstChild, offset: 1 });
  arrastre('drop', editor, { tipos: ['text/plain'], datos: { 'text/plain': '[imagen1]' } });
  assert.deepEqual([f().elements.note.value, movida.classList.contains('dragging'), movida.isConnected], ['uno [imagen1] dos ', false, true]);
  arrastre('dragstart', f().querySelector('[data-rstep="1"] [data-img="2"]'), { tipos: [], datos: {} });
  document.caretPositionFromPoint = () => null;
  arrastre('drop', editor, { tipos: ['text/plain'], datos: { 'text/plain': '[imagen2]' } });
  assert.match(f().elements.note.value, /\[imagen1\] \[imagen2\]/);
  assert.equal(arrastre('drop', editor, { tipos: ['text/plain'], datos: { 'text/plain': 'hola' } }).defaultPrevented, false);
  assert.equal(arrastre('drop', editor, { tipos: ['Files'], datos: { 'text/plain': '[imagen2]' } }).defaultPrevented, true);
  assert.equal(arrastre('drop', f().querySelector('.rv-head'), { tipos: ['text/plain'], datos: { 'text/plain': '[imagen2]' } }).defaultPrevented, false);
  escribir(f(), 'note', 'x');
  delete document.caretPositionFromPoint;
});

test('una ficha que ya no está en el texto al soltarla se pone igualmente', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, note: 'a [imagen1]', step: 1 } } });
  const editor = f().querySelector('[data-ed="note"]');
  const ficha = editor.querySelector('.rv-chip');
  arrastre('dragstart', ficha, { tipos: [], datos: {} });
  ficha.remove();
  arrastre('drop', editor, { tipos: ['text/plain'], datos: { 'text/plain': '[imagen1]' } });
  assert.match(f().elements.note.value, /^a\s?\[imagen1\]$/);
});
