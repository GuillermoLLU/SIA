import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryItem, categoryStep } from './resolve-category.js';
import { CATEGORIES as CATS } from '../../../server/issues/categories.js';

const CHOSEN = { n: 1, title: 'Categoría', excerpt: 'Error operativa', label: 'Elegida', level: 'ok', images: 0 };
const NONE = { n: 1, title: 'Categoría', excerpt: '', label: 'Sin elegir', level: 'low', images: 0 };

test('la fila del resumen: elegida, con el nombre de la lista; sin elegir, ausente, vacía o con un id que no está, en rojo y sin texto', () => {
  assert.deepEqual(categoryItem({ category: 'operativa' }, CATS), CHOSEN);
  for (const id of CATS.map((c) => c.id)) assert.equal(categoryItem({ category: id }, CATS).level, 'ok');
  assert.deepEqual(categoryItem({}, CATS), NONE);
  assert.deepEqual(categoryItem({ category: '' }, CATS), NONE);
  assert.deepEqual(categoryItem({ category: 'otra' }, CATS), NONE);
  assert.deepEqual(categoryItem({ category: 'BUG' }, CATS), NONE);
  assert.deepEqual(categoryItem({ category: 'bug' }, []), NONE);
});

test('el paso: un botón por categoría, en el orden de la lista, ninguno elegido de entrada; la de Remedy solo como información', () => {
  const html = categoryStep(CATS, { category: 'ECOM <ZARA> › PACKING' }, null);
  assert.match(html, /^<section class="rv-step rv-step-one" data-rstep="1">/);
  assert.match(html, /<small class="rv-cat-now">Hoy en Remedy: ECOM &lt;ZARA&gt; › PACKING<\/small>/);
  assert.deepEqual([...html.matchAll(/name="category" value="([^"]+)"( checked)?/g)].map((m) => [m[1], Boolean(m[2])]), [['bug', false], ['operativa', false], ['usuarios', false]]);
  assert.deepEqual([...html.matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1]), ['Bug del sistema', 'Error operativa', 'Usuarios']);
  assert.match(html, /<legend>Categoría de cierre<\/legend>/);
  assert.doesNotMatch(html, /<textarea|rv-ed"/);
});

test('el paso: con borrador vuelve elegida la suya; sin categoría en Remedy se dice; una lista vacía no rompe nada', () => {
  const saved = categoryStep(CATS, { category: 'x' }, { category: 'usuarios' });
  assert.deepEqual([...saved.matchAll(/value="([^"]+)" checked/g)].map((m) => m[1]), ['usuarios']);
  assert.doesNotMatch(categoryStep(CATS, { category: 'x' }, { category: 'otra' }), /checked/);
  assert.match(categoryStep(CATS, { category: null }, null), /<small class="rv-cat-now">Sin categoría en Remedy<\/small>/);
  assert.match(categoryStep(CATS, { category: '' }, null), /Sin categoría en Remedy/);
  assert.match(categoryStep([], { category: 'x' }, null), /<legend>Categoría de cierre<\/legend><\/fieldset>/);
  assert.match(categoryStep([{ id: 'a"b', label: '<b>' }], { category: 'x' }, null), /value="a&quot;b"[^>]*\/><span>&lt;b&gt;<\/span>/);
});
