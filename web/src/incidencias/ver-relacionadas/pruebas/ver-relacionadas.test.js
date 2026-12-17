import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearRelacionadas } from '../ver-relacionadas.js';
import { dobleClic } from './ayudantes.js';
import { CON_ANTECEDENTES, FAMILIA, ISSUE, MESA } from './constantes.js';

const montar = (t, abrir = async () => {}) => {
  conDom(t, MESA);
  const raiz = document.querySelector(conMarca('mesa'));
  const fallos = [];
  return { raiz, fallos, relacionadas: crearRelacionadas(raiz, { abrir, avisarDelFallo: (mensaje) => fallos.push(mensaje) }) };
};

test('la pestaña es solo la familia de la issue: ni las del mismo centro ni las parecidas', (t) => {
  const pintado = montar(t).relacionadas.html(ISSUE, FAMILIA, false);
  assert.match(pintado, /^<section class="iss-family" data-marca="familia" data-issue="INC7">[\s\S]*<\/section>$/);
  assert.doesNotMatch(pintado, /Del mismo centro|Parecidas|Enlazadas en Remedy/);
});

test('sin familia y tuya: solo la caja +, centrada en la pestaña; sin ser tuya, no', (t) => {
  const { relacionadas } = montar(t);
  assert.deepEqual([relacionadas.html(ISSUE, null, true), relacionadas.html(ISSUE, null, false), relacionadas.html(ISSUE, FAMILIA, true)].map((pintado) => pintado.includes('is-solo')), [true, false, false]);
});

test('repintar cambia solo el contenido de la familia de la issue que se pidió, ya como suya, y deja el hueco de la búsqueda', (t) => {
  const { raiz, relacionadas } = montar(t);
  raiz.innerHTML = `<div data-marca="panel">${relacionadas.html(ISSUE, null, true)}</div>`;
  const hueco = relacionadas.abrirHueco('INC7');
  hueco.innerHTML = '<form data-marca="busqueda"></form>';
  relacionadas.repintar('INC7', FAMILIA);
  const conFamilia = [raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('anadir-hijas')).length, raiz.querySelector(conMarca('familia')).classList.contains('is-solo'), raiz.querySelector(conMarca('busqueda')) !== null, raiz.querySelector(conMarca('contenido-de-la-familia')).hidden];
  relacionadas.repintar('INC7', null);
  assert.deepEqual([...conFamilia, raiz.querySelectorAll(conMarca('buscar-relaciones')).length, raiz.querySelector(conMarca('familia')).classList.contains('is-solo')], [3, 1, false, true, true, 1, true]);
});

test('repintar la familia de otra issue, o sin la pestaña pintada, no toca nada', (t) => {
  const { raiz, relacionadas } = montar(t);
  relacionadas.repintar('INC7', FAMILIA);
  assert.equal(raiz.innerHTML, '');
  raiz.innerHTML = relacionadas.html(ISSUE, null, true);
  relacionadas.repintar('INC1', FAMILIA);
  assert.deepEqual([raiz.querySelectorAll('[data-nodo]').length, raiz.querySelectorAll(conMarca('buscar-relaciones')).length], [0, 1]);
});

test('abrir el hueco esconde la familia y da el hueco; cerrarlo lo vacía y vuelve a enseñar la familia', (t) => {
  const { raiz, relacionadas } = montar(t);
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, true);
  const hueco = relacionadas.abrirHueco('INC7');
  hueco.innerHTML = '<form></form>';
  const abierto = [hueco === raiz.querySelector(conMarca('hueco-de-busqueda')), hueco.hidden, raiz.querySelector(conMarca('contenido-de-la-familia')).hidden];
  relacionadas.cerrarHueco('INC7');
  assert.deepEqual([...abierto, hueco.hidden, hueco.innerHTML, raiz.querySelector(conMarca('contenido-de-la-familia')).hidden], [true, false, true, true, '', false]);
});

test('sin la familia de esa issue en la pestaña, no hay hueco que abrir ni que cerrar', (t) => {
  const { raiz, relacionadas } = montar(t);
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, true);
  relacionadas.cerrarHueco('INC1');
  assert.deepEqual([relacionadas.abrirHueco('INC1'), raiz.querySelector(conMarca('contenido-de-la-familia')).hidden], [null, false]);
});

test('doble clic en otra incidencia de la familia la abre, una sola vez aunque se repita mientras se abre', async (t) => {
  const pedidas = [];
  let soltar;
  const { raiz, relacionadas } = montar(t, (id) => { pedidas.push(id); return new Promise((resolver) => { soltar = resolver; }); });
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, false);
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
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, false);
  dobleClic(raiz.querySelector('[data-nodo="INC7"]'));
  dobleClic(raiz.querySelector(conMarca('familia')));
  assert.deepEqual(pedidas, []);
});

test('si no se puede abrir, avisa con su motivo y deja volver a intentarlo', async (t) => {
  let veces = 0;
  const { raiz, fallos, relacionadas } = montar(t, async () => { veces += 1; throw new Error('No existe.'); });
  raiz.innerHTML = relacionadas.html(ISSUE, FAMILIA, false);
  dobleClic(raiz.querySelector('[data-nodo="INC1"]'));
  await new Promise(setImmediate);
  dobleClic(raiz.querySelector('[data-nodo="INC1"]'));
  await new Promise(setImmediate);
  assert.deepEqual([fallos, veces], [['No existe.', 'No existe.'], 2]);
});

test('doble clic en el icono de quitar enlace de una hija no abre la hija', (t) => {
  const pedidas = [];
  const { raiz, relacionadas } = montar(t, async (id) => pedidas.push(id));
  raiz.innerHTML = relacionadas.html({ id: 'INC1' }, FAMILIA, true);
  dobleClic(raiz.querySelector('[data-quitar-relacion]'));
  assert.deepEqual([raiz.querySelectorAll('[data-quitar-relacion]').length, pedidas], [1, []]);
});

test('doble clic en el icono de quitar enlace de un antecedente no abre el antecedente', (t) => {
  const pedidas = [];
  const { raiz, relacionadas } = montar(t, async (id) => pedidas.push(id));
  raiz.innerHTML = relacionadas.html({ id: 'INC7' }, CON_ANTECEDENTES, true);
  dobleClic(raiz.querySelector('[data-quitar-antecedente]'));
  assert.deepEqual([raiz.querySelectorAll('[data-quitar-antecedente]').length, pedidas], [2, []]);
});
