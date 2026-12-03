import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montar, pasoDe, preparar, pulsar, visibles } from './ayudantes.js';
import { BLOQUEADO, COMPLETO, GUARDADO, INICIO } from './constantes.js';

test('abrir Resolver: pide al bridge lo de la issue y enseña el primer paso, con el foco en la nota y los demás pasos aún sin alcanzar', async (t) => {
  const { raiz, llamadas, f } = await montar(t);
  assert.deepEqual(llamadas.map((llamada) => llamada.clave), ['GET /api/issues/INC1/resolve']);
  assert.equal(raiz.querySelectorAll('.iss-modal').length, 1);
  assert.deepEqual([pasoDe(f()), visibles(f()), document.activeElement.dataset.ed], [1, [1], 'note']);
  assert.deepEqual([...f().querySelectorAll('[data-step-mark]')].map((marca) => marca.classList.contains('locked')), [false, true, true, true, true]);
});

test('un borrador se retoma en el paso en el que se quedó, con su texto, su categoría y sus miniaturas pedidas al bridge', async (t) => {
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, step: 3 } }, rutas: { 'GET /api/issues/INC1/draft/file/2': () => ({ status: 200, body: { type: 'image/png', data: 'AAA' } }), 'GET /api/issues/INC1/draft/file/1': () => ({ status: 200, body: { type: 'image/png', data: 'BBB' } }) } });
  assert.deepEqual([pasoDe(f()), visibles(f()), f().elements.category.value, document.activeElement.dataset.ed], [3, [3], 'bug', 'how']);
  assert.deepEqual(llamadas.map((llamada) => llamada.clave).sort(), ['GET /api/issues/INC1/draft/file/1', 'GET /api/issues/INC1/draft/file/2', 'GET /api/issues/INC1/resolve']);
  assert.deepEqual([...f().querySelectorAll('[data-rstep="1"] .rv-img img')].map((imagen) => imagen.getAttribute('src')), ['data:image/png;base64,BBB', 'data:image/png;base64,AAA']);
});

test('sin las notas del método, el aviso con el foco en pedir ayuda; pedirla lo quita y lo avisa', async (t) => {
  const { raiz, avisos } = await montar(t, { inicio: { ...INICIO, check: BLOQUEADO } });
  assert.equal(document.activeElement, raiz.querySelector('[data-resolve-chat]'));
  assert.equal(raiz.querySelector('[data-act-form]'), null);
  await pulsar(raiz.querySelector('[data-resolve-chat]'));
  assert.deepEqual([raiz.querySelector('.iss-modal'), avisos], [null, ['Se lanzaría un comando al chat para ayudar con la resolución.']]);
  await pulsar(raiz);
  assert.deepEqual(avisos.length, 1);
});

test('si el bridge no deja abrirlo, abrir falla con su motivo y no pinta nada', async (t) => {
  const { raiz, resolver } = preparar(t, { 'GET /api/issues/INC1/resolve': () => ({ status: 409, body: { error: 'Esta incidencia ya está resuelta o cerrada.' } }) });
  await assert.rejects(resolver.abrir('INC1', null, () => {}), { message: 'Esta incidencia ya está resuelta o cerrada.' });
  assert.equal(raiz.querySelector('.iss-modal'), null);
});

test('soltar quita lo que pone en la página: la línea de arrastre y el filtro de soltar archivos fuera', async (t) => {
  const { resolver } = preparar(t);
  assert.equal(document.querySelectorAll('.rv-caret').length, 1);
  resolver.soltar();
  assert.equal(document.querySelectorAll('.rv-caret').length, 0);
  const evento = new window.Event('dragover', { bubbles: true, cancelable: true });
  Object.defineProperty(evento, 'dataTransfer', { value: { types: ['Files'] } });
  document.body.dispatchEvent(evento);
  assert.equal(evento.defaultPrevented, false);
  await asentar();
});

test('cerrar sin nada abierto no hace nada', async (t) => {
  const { resolver } = preparar(t);
  resolver.cerrar();
  assert.equal(document.querySelector(conMarca('mesa')).innerHTML, '');
});
