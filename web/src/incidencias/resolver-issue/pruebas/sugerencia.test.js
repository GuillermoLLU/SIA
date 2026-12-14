import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { montar } from './ayudantes.js';

const SUGERENCIA = 'GET /api/issues/INC1/resolve/suggestion';
const aviso = (f) => f.querySelector('[data-cat-suggestion]');
const conSugerencia = (body, status = 200) => ({ [SUGERENCIA]: () => ({ status, body }) });

const sugerenciaQueTarda = () => {
  const tarda = {};
  tarda.rutas = { [SUGERENCIA]: () => new Promise((listo) => { tarda.contestar = (body) => listo({ status: 200, body }); }) };
  return tarda;
};

test('sin categoría elegida, SIA propone una: queda elegida, marcada como sugerida con su porqué, y se guarda en el borrador', async (t) => {
  const { f, llamadas, resolver } = await montar(t, { rutas: conSugerencia({ category: 'operativa', reason: 'Fue un mal uso.' }) });
  await asentar();
  assert.deepEqual([f().elements.category.value, f().querySelector('[data-cat-search]').value, aviso(f()).hidden, aviso(f()).dataset.state, aviso(f()).textContent], ['operativa', 'Error operativa', false, 'suggested', 'Sugerida por SIA · Fue un mal uso.']);
  resolver.cerrar();
  await asentar();
  assert.deepEqual(llamadas.filter(({ clave }) => clave === 'PUT /api/issues/INC1/draft').map(({ cuerpo }) => cuerpo.category), ['operativa']);
});

test('sin porqué, solo dice que es sugerida', async (t) => {
  const { f } = await montar(t, { rutas: conSugerencia({ category: 'bug', reason: '' }) });
  await asentar();
  assert.equal(aviso(f()).textContent, 'Sugerida por SIA');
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

test('buscar otra quita la marca de sugerida', async (t) => {
  const { f } = await montar(t, { rutas: conSugerencia({ category: 'operativa', reason: 'x' }) });
  await asentar();
  const busca = f().querySelector('[data-cat-search]');
  busca.value = 'us';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([f().elements.category.value, aviso(f()).hidden], ['', true]);
});

test('si la ventana se cierra antes de que llegue, no se toca nada', async (t) => {
  const tarda = sugerenciaQueTarda();
  const { f, raiz } = await montar(t, { rutas: tarda.rutas });
  const formulario = f();
  raiz.querySelector('.iss-modal').remove();
  tarda.contestar({ category: 'operativa', reason: 'x' });
  await asentar();
  assert.deepEqual([formulario.elements.category.value, formulario.querySelector('[data-cat-suggestion]').hidden], ['', true]);
});
