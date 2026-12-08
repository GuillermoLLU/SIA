import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar, escribir } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { elegirEn, guardar, montar, pulsar, valorDe } from './ayudantes.js';
import { DATOS, ISSUE } from './constantes.js';

const VER = 'GET /api/issues/INC1/categorization';
const GUARDAR = 'PUT /api/issues/INC1/categorization';

test('lo que pinta antes de cargar es lo que ya tiene', (t) => {
  const { categorizacion } = montar(t, {});
  assert.match(categorizacion.panelHtml(ISSUE), /data-marca="categorizacion-fija"/);
});

test('al cargar pide la de la issue abierta y pinta el formulario con lo que tiene', async (t) => {
  const { raiz, categorizacion, llamadas } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }) });
  await categorizacion.cargar();
  assert.deepEqual([llamadas.map(({ clave }) => clave), valorDe(raiz, 'title'), valorDe(raiz, 'cat:product:2'), valorDe(raiz, 'cat:operational:0')], [[VER], 'Fallo', 'PACKING', 'BUG DEL SISTEMA']);
});

test('si no se puede cargar, dice por qué y enseña lo que tiene', async (t) => {
  const { panel, categorizacion } = montar(t, { [VER]: () => ({ status: 409, body: { error: 'Configura Remedy.' } }) });
  await categorizacion.cargar();
  assert.deepEqual([panel().querySelector(conMarca('error-de-la-categorizacion')).textContent, Boolean(panel().querySelector(conMarca('categorizacion-fija')))], ['Configura Remedy.', true]);
});

test('si entretanto se abre otra issue, lo que llega de la anterior no se pinta', async (t) => {
  let responder;
  const { panel, categorizacion, abierta } = montar(t, { [VER]: () => new Promise((listo) => { responder = listo; }), 'GET /api/issues/INC2/categorization': () => ({ status: 500, body: { error: 'x' } }) });
  const primera = categorizacion.cargar();
  await asentar();
  abierta.issue = { ...ISSUE, id: 'INC2' };
  await categorizacion.cargar();
  responder({ status: 200, body: DATOS });
  await primera;
  assert.deepEqual([Boolean(panel().querySelector(conMarca('formulario-de-categorizacion'))), panel().querySelector(conMarca('error-de-la-categorizacion')).textContent], [false, 'x']);
});

test('si falla la de una issue que ya no está abierta, tampoco se pinta', async (t) => {
  let responder;
  const { panel, categorizacion, abierta } = montar(t, { [VER]: () => new Promise((listo) => { responder = listo; }) });
  panel().innerHTML = '<p data-marca="antes"></p>';
  const primera = categorizacion.cargar();
  await asentar();
  abierta.issue = { ...ISSUE, id: 'INC2' };
  responder({ status: 409, body: { error: 'no' } });
  await primera.catch(() => {});
  await asentar();
  assert.equal(Boolean(panel().querySelector(conMarca('antes'))), true);
});

test('elegir en un nivel vacía los de debajo, elige solo lo que solo tiene una opción y no pierde el título escrito', async (t) => {
  const { raiz, categorizacion } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }) });
  await categorizacion.cargar();
  escribir(raiz.querySelector('[name="title"]'), 'Otro título');
  await elegirEn(raiz, 'cat:product:1', 'ECOM ZARA');
  assert.deepEqual(['title', 'cat:product:1', 'cat:product:2', 'cat:product:3'].map((nombre) => valorDe(raiz, nombre)), ['Otro título', 'ECOM ZARA', 'PACKING', 'GESTION']);
});

test('el clic en un desplegable del formulario es suyo y no sigue; uno de fuera no lo atiende', async (t) => {
  const { raiz, categorizacion } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }) });
  await categorizacion.cargar();
  const vistos = [];
  raiz.addEventListener('click', () => vistos.push('mesa'));
  await pulsar(raiz.querySelector('[name="cat:product:0"]').closest('[data-pick]').querySelector('[data-pick-btn]'));
  const abierto = raiz.querySelector('[name="cat:product:0"]').closest('[data-pick]').querySelector('[data-pick-btn]').getAttribute('aria-expanded');
  await pulsar(raiz.querySelector('.iss-cat-type'));
  assert.deepEqual([abierto, vistos], ['true', ['mesa']]);
});

test('lo que se escribe fuera del formulario, o en otro campo, no repinta', async (t) => {
  const { raiz, categorizacion } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }) });
  await categorizacion.cargar();
  const formulario = raiz.querySelector(conMarca('formulario-de-categorizacion'));
  escribir(raiz.querySelector(conMarca('selector-ajeno')).querySelector('input'), 'x');
  raiz.querySelector('[name="title"]').dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(raiz.querySelector(conMarca('formulario-de-categorizacion')), formulario);
});

test('guardar manda lo elegido, avisa y lo dice a quien relee la issue; dos envíos seguidos, una vez', async (t) => {
  const { raiz, categorizacion, llamadas, sucesos } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }), [GUARDAR]: () => ({ status: 200, body: { ok: true } }) });
  await categorizacion.cargar();
  escribir(raiz.querySelector('[name="title"]'), 'Nuevo');
  const formulario = raiz.querySelector(conMarca('formulario-de-categorizacion'));
  formulario.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  raiz.querySelector(conMarca('formulario-de-categorizacion')).dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await asentar();
  assert.deepEqual([llamadas.filter(({ clave }) => clave === GUARDAR).map(({ cuerpo }) => cuerpo), sucesos], [
    [{ title: 'Nuevo', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', 'GESTION'], operational: ['BUG DEL SISTEMA'] }],
    [['aviso', 'Título y categorización guardados en Remedy.'], ['guardada', 'INC1']],
  ]);
});

test('si el bridge lo rechaza, dice por qué y deja volver a guardar', async (t) => {
  const { raiz, categorizacion, sucesos } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }), [GUARDAR]: () => ({ status: 400, body: { error: 'Falta por cubrir: Categoría operacional.' } }) });
  await categorizacion.cargar();
  await guardar(raiz);
  const error = raiz.querySelector('.iss-act-err');
  assert.deepEqual([error.hidden, error.textContent, raiz.querySelector(conMarca('guardar-la-categorizacion')).disabled, sucesos], [false, 'Falta por cubrir: Categoría operacional.', false, []]);
});

test('elegir después de un rechazo borra el motivo', async (t) => {
  const { raiz, categorizacion } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }), [GUARDAR]: () => ({ status: 400, body: { error: 'no' } }) });
  await categorizacion.cargar();
  await guardar(raiz);
  await elegirEn(raiz, 'cat:product:2', 'ORDERS');
  assert.equal(raiz.querySelector('.iss-act-err').hidden, true);
});

test('un envío de otro formulario no es suyo', async (t) => {
  const { raiz, categorizacion, llamadas } = montar(t, { [VER]: () => ({ status: 200, body: DATOS }) });
  await categorizacion.cargar();
  raiz.insertAdjacentHTML('beforeend', '<form data-marca="otro"></form>');
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  raiz.querySelector(conMarca('otro')).dispatchEvent(evento);
  await asentar();
  assert.deepEqual([evento.defaultPrevented, llamadas.length], [false, 1]);
});
