import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearRelacionadas } from '../ver-relacionadas.js';
import { dobleClic } from './ayudantes.js';
import { FAMILIA, ISSUE, MESA } from './constantes.js';

const montar = (t, abrir = async () => {}) => {
  conDom(t, MESA);
  const raiz = document.querySelector(conMarca('mesa'));
  const fallos = [];
  return { raiz, fallos, relacionadas: crearRelacionadas(raiz, { abrir, avisarDelFallo: (mensaje) => fallos.push(mensaje) }) };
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

test('repintar cambia solo la familia de la issue que se pidió, ya como suya: con el grupo hecho, con Buscar recurrencia debajo; sin familia, sin él', (t) => {
  const { raiz, relacionadas } = montar(t);
  raiz.innerHTML = `<div data-marca="panel">${relacionadas.html(ISSUE, null, true, true)}</div>`;
  relacionadas.repintar('INC7', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('buscar-recurrencia')).length, raiz.querySelectorAll(conMarca('buscar-mas')).length, raiz.querySelector(conMarca('familia')).classList.contains('is-solo')], [3, 0, 1, false]);
  relacionadas.repintar('INC7', null);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('sin-familia')).length, raiz.querySelectorAll(conMarca('buscar-mas')).length], [0, 1, 0]);
});

test('repintar la familia de otra issue, o sin la pestaña pintada, no toca nada', (t) => {
  const { raiz, relacionadas } = montar(t);
  relacionadas.repintar('INC7', FAMILIA);
  assert.equal(raiz.innerHTML, '');
  raiz.innerHTML = relacionadas.html(ISSUE, null, true, true);
  relacionadas.repintar('INC1', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('buscar-recurrencia')).length], [0, 1]);
});

test('doble clic en otra incidencia de la familia la abre, una sola vez aunque se repita mientras se abre', async (t) => {
  const pedidas = [];
  let soltar;
  const { raiz, relacionadas } = montar(t, (id) => { pedidas.push(id); return new Promise((resolver) => { soltar = resolver; }); });
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, false, false);
  const padre = raiz.querySelector('[data-nodo="INC1"] .iss-code');
  dobleClic(padre);
  dobleClic(padre);
  soltar();
  await new Promise(setImmediate);
  dobleClic(padre);
  assert.deepEqual(pedidas, ['INC1', 'INC1']);
});

test('doble clic en la que tratas o fuera de un nodo no abre nada', (t) => {
  const pedidas = [];
  const { raiz, relacionadas } = montar(t, async (id) => pedidas.push(id));
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, false, false);
  dobleClic(raiz.querySelector('[data-nodo="INC7"]'));
  dobleClic(raiz.querySelector(conMarca('familia')));
  assert.deepEqual(pedidas, []);
});

test('si no se puede abrir, avisa con su motivo y deja volver a intentarlo', async (t) => {
  let veces = 0;
  const { raiz, fallos, relacionadas } = montar(t, async () => { veces += 1; throw new Error('No existe.'); });
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, false, false);
  dobleClic(raiz.querySelector('[data-nodo="INC1"]'));
  await new Promise(setImmediate);
  dobleClic(raiz.querySelector('[data-nodo="INC1"]'));
  await new Promise(setImmediate);
  assert.deepEqual([fallos, veces], [['No existe.', 'No existe.'], 2]);
});
