import { test } from 'node:test';
import assert from 'node:assert/strict';
import { editorHtml } from '../ayudantes-vista.js';

test('el editor lleva su issue y su nota, el texto escapado, el aviso de lo que falta escondido, Cancelar y Guardar', () => {
  const html = editorHtml({ issue: 'INC"1', id: 7, texto: 'a <b> & "c"' });
  assert.match(html, /^<form class="iss-note-edit" data-note-edit data-issue="INC&quot;1" data-nota="7" novalidate>/);
  assert.match(html, /<textarea name="note" rows="3" aria-label="Editar la nota" data-marca="nota-editada">a &lt;b&gt; &amp; &quot;c&quot;<\/textarea>/);
  assert.match(html, /<p class="iss-edit-err" data-marca="error-de-la-edicion" hidden><\/p>/);
  assert.match(html, /<footer><button type="button" class="lab-btn" data-edit-cancel>Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="guardar-la-edicion">Guardar<\/button><\/footer>/);
});
