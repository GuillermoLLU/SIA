import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearRelacionadas } from '../ver-relacionadas.js';
import { FAMILIA, ISSUE, MESA } from './constantes.js';

const montar = (t) => {
  conDom(t, MESA);
  const raiz = document.querySelector(conMarca('mesa'));
  return { raiz, relacionadas: crearRelacionadas(raiz) };
};

test('la pestaña es solo la familia de la issue: ni las del mismo centro ni las parecidas', (t) => {
  const pintado = montar(t).relacionadas.html(ISSUE, FAMILIA, false, false);
  assert.match(pintado, /^<section class="iss-family" data-marca="familia" data-issue="INC7">[\s\S]*<\/section>$/);
  assert.doesNotMatch(pintado, /Del mismo centro|Parecidas|Enlazadas en Remedy/);
});

test('nueva y tuya: solo el botón, centrado en la pestaña', (t) => {
  const { relacionadas } = montar(t);
  assert.match(relacionadas.html(ISSUE, null, true, true), /^<section class="iss-family is-solo" data-marca="familia" data-issue="INC7">/);
  assert.deepEqual([relacionadas.html(ISSUE, null, true, false), relacionadas.html(ISSUE, null, false, true)].map((pintado) => pintado.includes('is-solo')), [false, false]);
});

test('repintar cambia solo la familia de la issue que se pidió, ya como suya y sin Buscar recurrencia', (t) => {
  const { raiz, relacionadas } = montar(t);
  raiz.innerHTML = `<div data-marca="panel">${relacionadas.html(ISSUE, null, true, true)}</div>`;
  relacionadas.repintar('INC7', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('buscar-recurrencia')).length, raiz.querySelector(conMarca('familia')).classList.contains('is-solo')], [3, 0, false]);
  relacionadas.repintar('INC7', null);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('sin-familia')).length], [0, 1]);
});

test('repintar la familia de otra issue, o sin la pestaña pintada, no toca nada', (t) => {
  const { raiz, relacionadas } = montar(t);
  relacionadas.repintar('INC7', FAMILIA);
  assert.equal(raiz.innerHTML, '');
  raiz.innerHTML = relacionadas.html(ISSUE, null, true, true);
  relacionadas.repintar('INC1', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('buscar-recurrencia')).length], [0, 1]);
});
