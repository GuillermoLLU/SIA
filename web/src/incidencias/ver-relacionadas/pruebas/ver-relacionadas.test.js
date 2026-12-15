import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearRelacionadas } from '../ver-relacionadas.js';
import { filasDe, otra } from './ayudantes.js';
import { AHORA, FAMILIA, ISSUE, MESA } from './constantes.js';

const montar = (t) => {
  conDom(t, MESA);
  const raiz = document.querySelector(conMarca('mesa'));
  return { raiz, relacionadas: crearRelacionadas(raiz) };
};

const html = (t, ...argumentos) => montar(t).relacionadas.html(...argumentos);

test('primero la familia de la issue, y ya no las enlazadas en Remedy sueltas', (t) => {
  const pintado = html(t, ISSUE, [], FAMILIA, false, false, AHORA);
  assert.match(pintado, /^<section class="iss-family" data-marca="familia" data-issue="INC7">/);
  assert.doesNotMatch(pintado, /Enlazadas en Remedy|data-marca="enlazadas"/);
});

test('las del mismo centro: cuántas son y una fila por cada una', (t) => {
  const pintado = html(t, ISSUE, [otra(), otra({ id: 'INC9' })], null, false, false, AHORA);
  assert.match(pintado, /<h4 class="iss-sub">Del mismo centro <span class="iss-low">· 2<\/span><\/h4>\s*<div class="iss-items" data-marca="del-mismo-centro">/);
  assert.equal(filasDe(pintado), 2);
});

test('sin otras del mismo centro, lo dice', (t) => {
  const pintado = html(t, ISSUE, [], null, false, false, AHORA);
  assert.match(pintado, /<span class="iss-low">· 0<\/span><\/h4>\s*<p class="iss-empty">Ninguna otra abierta de este centro\.<\/p>/);
  assert.equal(filasDe(pintado), 0);
});

test('las parecidas, aún por conectar: lo que serán', (t) => {
  assert.match(html(t, ISSUE, [], null, false, false, AHORA), /<h4 class="iss-sub">Parecidas <span class="iss-badge">Por conectar<\/span><\/h4>\s*<p class="iss-pending">Incidencias de otros centros con el mismo problema y cómo se resolvieron\.<\/p>\s*<\/div>$/);
});

test('repintar cambia solo la familia de la issue que se pidió, ya como suya, sin Buscar recurrencia y con el resto de la pestaña a la vista', (t) => {
  const { raiz, relacionadas } = montar(t);
  raiz.innerHTML = `<div data-marca="panel">${relacionadas.html(ISSUE, [otra()], null, true, true, AHORA)}</div>`;
  relacionadas.repintar('INC7', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelector(conMarca('resto-de-relacionadas')).hidden, raiz.querySelectorAll(conMarca('del-mismo-centro')).length, raiz.querySelectorAll(conMarca('buscar-recurrencia')).length], [3, false, 1, 0]);
  relacionadas.repintar('INC7', null);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('sin-familia')).length], [0, 1]);
});

test('repintar la familia de otra issue, o sin la pestaña pintada, no toca nada', (t) => {
  const { raiz, relacionadas } = montar(t);
  relacionadas.repintar('INC7', FAMILIA);
  assert.equal(raiz.innerHTML, '');
  raiz.innerHTML = relacionadas.html(ISSUE, [], null, true, true, AHORA);
  relacionadas.repintar('INC1', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('buscar-recurrencia')).length, raiz.querySelector(conMarca('resto-de-relacionadas')).hidden], [0, 1, true]);
});

test('nueva y tuya: solo el botón, con el resto de la pestaña escondido; si no, todo a la vista', (t) => {
  const resto = (pintado) => /data-marca="resto-de-relacionadas" data-issue="INC7" hidden>/.test(pintado);
  assert.deepEqual([resto(html(t, ISSUE, [], null, true, true, AHORA)), resto(html(t, ISSUE, [], null, true, false, AHORA)), resto(html(t, ISSUE, [], null, false, true, AHORA))], [true, false, false]);
});
