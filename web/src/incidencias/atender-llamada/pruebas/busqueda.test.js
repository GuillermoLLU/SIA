import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { ESPERA_AL_ESCRIBIR_MS, MIN_CIFRAS_PARA_BUSCAR } from '../constantes.js';
import { buscar, clicar, montar, pulsarTecla } from './ayudantes.js';
import { RESULTADOS } from './constantes.js';

test('la tarjeta se pinta en la mesa con la lista escondida y, sin nada escrito ni el foco en el buscador, no está ocupada', (t) => {
  const m = montar(t);
  assert.deepEqual([m.raiz.querySelectorAll(conMarca('llamada-de-un-centro')).length, m.lista().hidden, m.atencion.ocupada()], [1, true, false]);
});

test('con menos de cuatro cifras no busca: si hay algo escrito pide las cifras; si no, esconde la lista', async (t) => {
  const m = montar(t);
  buscar(m, 'INC 276');
  assert.deepEqual([m.lista().hidden, Boolean(m.lista().querySelector(conMarca('pocas-cifras')))], [false, true]);
  buscar(m, '  ');
  assert.equal(m.lista().hidden, true);
  buscar(m, 'abc');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS * 10);
  await asentar();
  assert.deepEqual([m.lista().hidden, m.llamadas, MIN_CIFRAS_PARA_BUSCAR, ESPERA_AL_ESCRIBIR_MS], [false, [], 4, 180]);
});

test('con cuatro cifras busca cuando se deja de escribir, una sola vez, y pinta lo encontrado con la primera elegida', async (t) => {
  const m = montar(t);
  buscar(m, '276');
  buscar(m, '2768');
  buscar(m, '27680');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS - 1);
  await asentar();
  assert.deepEqual(m.llamadas, []);
  t.mock.timers.tick(1);
  await asentar();
  const elegidas = [...m.lista().querySelectorAll('[data-incoming-open]')].map((r) => [r.dataset.incomingOpen, r.getAttribute('aria-selected')]);
  assert.deepEqual([m.llamadas.map(({ clave }) => clave), m.lista().hidden, elegidas], [['GET /api/issues/search'], false, RESULTADOS.map(({ id }, k) => [id, String(k === 0)])]);
});

test('una búsqueda que llega tarde no pisa lo escrito después', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { 'GET /api/issues/search': () => pendiente.then(() => ({ status: 200, body: { results: RESULTADOS } })) } });
  buscar(m, '2768');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  buscar(m, '27');
  soltar();
  await asentar();
  assert.deepEqual([m.llamadas.length, Boolean(m.lista().querySelector(conMarca('pocas-cifras'))), m.lista().querySelectorAll('[data-incoming-open]').length], [1, true, 0]);
});

test('si el bridge no puede buscar, avisa con su motivo y dice que no hay ninguna', async (t) => {
  const m = montar(t, { rutas: { 'GET /api/issues/search': () => ({ status: 503, body: { error: 'La base no responde.' } }) } });
  buscar(m, '2768');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  assert.deepEqual([m.avisos, Boolean(m.lista().querySelector(conMarca('ninguna-incidencia')))], [['La base no responde.'], true]);
});

test('las flechas mueven la elegida dando la vuelta; sin resultados no hacen nada', async (t) => {
  const m = montar(t);
  const elegida = () => m.lista().querySelector('[aria-selected="true"]')?.dataset.incomingOpen;
  assert.equal(pulsarTecla(m, 'ArrowDown').defaultPrevented, true);
  assert.equal(m.lista().hidden, true);
  buscar(m, '2768');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  pulsarTecla(m, 'ArrowDown');
  assert.equal(elegida(), RESULTADOS[1].id);
  pulsarTecla(m, 'ArrowUp');
  pulsarTecla(m, 'ArrowUp');
  assert.equal(elegida(), RESULTADOS[2].id);
  pulsarTecla(m, 'ArrowDown');
  assert.equal(elegida(), RESULTADOS[0].id);
});

test('Intro abre la elegida y esconde la lista', async (t) => {
  const m = montar(t);
  buscar(m, '2768');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  pulsarTecla(m, 'ArrowDown');
  assert.equal(pulsarTecla(m, 'Enter').defaultPrevented, true);
  await asentar();
  assert.deepEqual([m.lista().hidden, m.llamadas.at(-1).clave], [true, `GET /api/issues/${RESULTADOS[1].id}`]);
});

test('Intro sin resultados no abre nada; otra tecla no hace nada', async (t) => {
  const m = montar(t);
  assert.deepEqual([pulsarTecla(m, 'Enter').defaultPrevented, pulsarTecla(m, 'a').defaultPrevented], [true, false]);
  await asentar();
  assert.deepEqual([m.llamadas, m.ventana()], [[], null]);
});

test('Escape vacía el buscador, esconde la lista y para la búsqueda pendiente; sin nada escrito ni lista, lo deja pasar', async (t) => {
  const m = montar(t);
  const pasan = [];
  document.addEventListener('keydown', (evento) => pasan.push(evento.key));
  buscar(m, '2768');
  const evento = pulsarTecla(m, 'Escape');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  assert.deepEqual([evento.defaultPrevented, m.buscador().value, m.lista().hidden, m.llamadas, pasan], [true, '', true, [], []]);
  assert.equal(pulsarTecla(m, 'Escape').defaultPrevented, false);
  buscar(m, '27');
  m.buscador().value = '';
  assert.equal(pulsarTecla(m, 'Escape').defaultPrevented, true);
  assert.deepEqual([m.lista().hidden, pasan], [true, ['Escape']]);
});

test('pulsar fuera del buscador esconde la lista; pulsar en el buscador vuelve a enseñar lo encontrado, y en su icono no', async (t) => {
  const m = montar(t);
  clicar(m.buscador());
  assert.equal(m.lista().hidden, true);
  buscar(m, '2768');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.equal(m.lista().hidden, true);
  clicar(m.raiz.querySelector('.inc-search .inc-ic'));
  assert.equal(m.lista().hidden, true);
  clicar(m.buscador());
  assert.deepEqual([m.lista().hidden, m.lista().querySelectorAll('[data-incoming-open]').length], [false, 3]);
});

test('lo que se escribe o se pulsa fuera del buscador no busca', async (t) => {
  const m = montar(t);
  const fuera = m.raiz.querySelector(conMarca('fuera'));
  fuera.dispatchEvent(new window.Event('input', { bubbles: true }));
  fuera.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  assert.deepEqual([m.llamadas, m.lista().hidden], [[], true]);
});

test('ocupada: con algo escrito o con el foco en el buscador; sin la tarjeta en la mesa, no', (t) => {
  const m = montar(t);
  m.buscador().focus();
  assert.equal(m.atencion.ocupada(), true);
  m.buscador().blur();
  m.buscador().value = '27';
  assert.equal(m.atencion.ocupada(), true);
  m.raiz.innerHTML = '';
  assert.equal(m.atencion.ocupada(), false);
});

test('sin la tarjeta en la mesa, pulsar no falla y lo encontrado después no se pinta', async (t) => {
  const m = montar(t);
  buscar(m, '2768');
  m.raiz.innerHTML = '<p data-marca="fuera">Fuera</p>';
  clicar(m.raiz.querySelector(conMarca('fuera')));
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  assert.deepEqual([m.llamadas.length, m.lista(), m.avisos], [1, null, []]);
});

test('soltar para la búsqueda pendiente y deja de escuchar la mesa', async (t) => {
  const m = montar(t);
  buscar(m, '2768');
  m.atencion.soltar();
  buscar(m, '27680');
  t.mock.timers.tick(ESPERA_AL_ESCRIBIR_MS);
  await asentar();
  assert.deepEqual(m.llamadas, []);
});
