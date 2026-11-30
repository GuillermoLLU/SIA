import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryPicker, categoryLabel, typing } from './resolve-category.js';
import { CATEGORIES as CATS } from '../../../server/issues/categories.js';

test('al teclear: la elección se deshace, la lista se abre con las que coinciden y, si no coincide ninguna, se dice', () => {
  assert.deepEqual(typing(CATS, 'oper'), { category: '', visible: ['operativa'], none: false, open: true });
  assert.deepEqual(typing(CATS, 'BUG').visible, ['bug']);
  assert.deepEqual(typing(CATS, 'usúa').visible, ['usuarios']);
  assert.deepEqual(typing(CATS, '  ').visible, ['bug', 'operativa', 'usuarios']);
  assert.deepEqual(typing(CATS, undefined).visible, ['bug', 'operativa', 'usuarios']);
  assert.deepEqual(typing(CATS, ''), { category: '', visible: ['bug', 'operativa', 'usuarios'], none: false, open: true });
  assert.deepEqual(typing(CATS, 'zzz'), { category: '', visible: [], none: true, open: true });
  assert.deepEqual(typing([], 'bug'), { category: '', visible: [], none: true, open: true });
});

test('el nombre de la elegida: el de la lista; sin elegir, ausente o fuera de la lista, vacío', () => {
  assert.equal(categoryLabel(CATS, 'operativa'), 'Error operativa');
  assert.equal(categoryLabel(CATS, ''), '');
  assert.equal(categoryLabel(CATS, undefined), '');
  assert.equal(categoryLabel(CATS, 'otra'), '');
  assert.equal(categoryLabel([], 'bug'), '');
});

test('el desplegable: la fila bajo el idioma, el campo oculto, el cuadro de búsqueda y una opción por categoría; ninguna elegida de entrada', () => {
  const html = categoryPicker(CATS, null);
  assert.match(html, /^<div class="rv-gen-row"><span>Categoría de cierre<\/span>\s*<div class="pick rv-catbox" data-pick data-cats>/);
  assert.match(html, /<input type="hidden" name="category" value="" \/>/);
  assert.match(html, /<input type="text" class="pick-btn" id="iss-f-category" data-cat-search data-pick-btn data-pick-label role="combobox" aria-expanded="false" aria-controls="rv-cat-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Busca o elige la categoría" value="" \/>/);
  assert.deepEqual([...html.matchAll(/<li role="option" data-pick-opt="([^"]+)" aria-selected="(true|false)">([^<]+)<\/li>/g)].map((m) => [m[1], m[2], m[3]]),
    [['bug', 'false', 'Bug del sistema'], ['operativa', 'false', 'Error operativa'], ['usuarios', 'false', 'Usuarios']]);
  assert.match(html, /<ul class="pick-list" id="rv-cat-list" role="listbox" hidden>[\s\S]*<li class="rv-catbox-none" role="presentation" hidden>Ninguna categoría coincide<\/li><\/ul>/);
});

test('el desplegable con borrador: la suya elegida y su nombre en el cuadro; con un id que no está, nada; todo escapado', () => {
  const saved = categoryPicker(CATS, { category: 'usuarios' });
  assert.match(saved, /name="category" value="usuarios"/);
  assert.match(saved, /placeholder="Busca o elige la categoría" value="Usuarios"/);
  assert.deepEqual([...saved.matchAll(/aria-selected="true">([^<]+)</g)].map((m) => m[1]), ['Usuarios']);
  const other = categoryPicker(CATS, { category: 'otra' });
  assert.match(other, /name="category" value="otra"/);
  assert.match(other, /placeholder="Busca o elige la categoría" value=""/);
  assert.doesNotMatch(other, /aria-selected="true"/);
  assert.match(categoryPicker([{ id: 'a"b', label: '<b>' }], { category: 'a"b' }), /value="a&quot;b" \/>[\s\S]*value="&lt;b&gt;" \/>[\s\S]*data-pick-opt="a&quot;b" aria-selected="true">&lt;b&gt;</);
  assert.match(categoryPicker([], null), /role="listbox" hidden><li class="rv-catbox-none"/);
});
