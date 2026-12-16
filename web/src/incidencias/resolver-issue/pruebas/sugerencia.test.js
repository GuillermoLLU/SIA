import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { insigniaHtml } from '../ayudantes-vista-informe.js';
import { aviso, conSugerencia, montar, sugerenciaQueTarda } from './ayudantes.js';
import { GUARDADO, INICIO } from './constantes.js';

test('sin categoría elegida, SIA propone una: queda elegida, con la etiqueta de recomendada en su opción y en el aviso con su porqué, y se guarda en el borrador', async (t) => {
  const { f, llamadas, resolver } = await montar(t, { rutas: conSugerencia({ category: 'operativa', reason: 'Fue un <mal> uso.' }) });
  await asentar();
  assert.deepEqual([f().elements.category.value, f().querySelector('[data-cat-search]').value, aviso(f()).hidden, aviso(f()).dataset.state, aviso(f()).innerHTML], ['operativa', 'Error operativa', false, 'suggested', `${insigniaHtml()}Fue un &lt;mal&gt; uso.`]);
  assert.deepEqual([...f().querySelectorAll(`[data-cats] ${conMarca('recomendada')}`)].map((insignia) => insignia.closest('[data-pick-opt]').dataset.pickOpt), ['operativa']);
  resolver.cerrar();
  await asentar();
  assert.deepEqual(llamadas.filter(({ clave }) => clave === 'PUT /api/issues/INC1/draft').map(({ cuerpo }) => cuerpo.category), ['operativa']);
});

test('sin porqué, el aviso solo lleva la etiqueta de recomendada', async (t) => {
  const { f } = await montar(t, { rutas: conSugerencia({ category: 'bug', reason: '' }) });
  await asentar();
  assert.equal(aviso(f()).innerHTML, insigniaHtml());
});

test('mientras pregunta lo dice; si no propone ninguna, dice por qué y la deja sin elegir', async (t) => {
  const tarda = sugerenciaQueTarda();
  const { f } = await montar(t, { rutas: tarda.rutas });
  assert.deepEqual([aviso(f()).hidden, aviso(f()).dataset.state, aviso(f()).textContent], [false, 'loading', 'SIA está proponiendo una categoría…']);
  tarda.contestar({ category: null, reason: 'Sin diagnóstico ni resolución, no hay en qué basarse.' });
  await asentar();
  assert.deepEqual([f().elements.category.value, aviso(f()).dataset.state, aviso(f()).textContent], ['', 'none', 'Sin propuesta de SIA: Sin diagnóstico ni resolución, no hay en qué basarse.']);
});

test('si no se puede pedir, lo dice y la deja sin elegir', async (t) => {
  const { f } = await montar(t, { rutas: conSugerencia({ error: 'Error interno.' }, 500) });
  await asentar();
  assert.deepEqual([f().elements.category.value, aviso(f()).textContent], ['', 'Sin propuesta de SIA: No se ha podido pedir.']);
});

test('si el técnico elige antes de que llegue, se queda la suya', async (t) => {
  const tarda = sugerenciaQueTarda();
  const { f } = await montar(t, { rutas: tarda.rutas });
  f().elements.category.value = 'bug';
  f().elements.category.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(aviso(f()).hidden, true);
  tarda.contestar({ category: 'operativa', reason: 'x' });
  await asentar();
  assert.deepEqual([f().elements.category.value, aviso(f()).hidden], ['bug', true]);
});

test('buscar otra quita la marca de sugerida, también la etiqueta de su opción', async (t) => {
  const { f } = await montar(t, { rutas: conSugerencia({ category: 'operativa', reason: 'x' }) });
  await asentar();
  const busca = f().querySelector('[data-cat-search]');
  busca.value = 'us';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([f().elements.category.value, aviso(f()).hidden, f().querySelectorAll(`[data-cats] ${conMarca('recomendada')}`).length], ['', true, 0]);
});

test('si la ventana se cierra antes de que llegue, no se toca nada', async (t) => {
  const tarda = sugerenciaQueTarda();
  const { f } = await montar(t, { rutas: tarda.rutas });
  const formulario = f();
  formulario.remove();
  tarda.contestar({ category: 'operativa', reason: 'x' });
  await asentar();
  assert.deepEqual([formulario.elements.category.value, formulario.querySelector('[data-cat-suggestion]').hidden], ['', true]);
});

test('la sugerida y su porqué se guardan con el borrador; al cambiar de categoría, dejan de ser la sugerida', async (t) => {
  const { f, llamadas, resolver } = await montar(t, { rutas: conSugerencia({ category: 'operativa', reason: 'Fue un mal uso.' }) });
  await asentar();
  assert.deepEqual([f().elements.suggested.value, f().elements.why.value], ['operativa', 'Fue un mal uso.']);
  resolver.cerrar();
  await asentar();
  const [guardado] = llamadas.filter(({ clave }) => clave === 'PUT /api/issues/INC1/draft').map(({ cuerpo }) => cuerpo);
  assert.deepEqual([guardado.category, guardado.suggested, guardado.why], ['operativa', 'operativa', 'Fue un mal uso.']);
  const busca = f().querySelector('[data-cat-search]');
  busca.value = 'bug';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([f().elements.suggested.value, f().elements.why.value], ['', '']);
});

test('al volver con la sugerida aún elegida, sigue marcada y no se vuelve a pedir', async (t) => {
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, category: 'operativa', suggested: 'operativa', why: 'Fue un mal uso.', images: [] } } });
  await asentar();
  assert.deepEqual([aviso(f()).hidden, aviso(f()).dataset.state, aviso(f()).innerHTML, f().querySelector(`[data-pick-opt="operativa"] ${conMarca('recomendada')}`) !== null, llamadas.some(({ clave }) => clave.endsWith('/resolve/suggestion'))], [false, 'suggested', `${insigniaHtml()}Fue un mal uso.`, true, false]);
});
