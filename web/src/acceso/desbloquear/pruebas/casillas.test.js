import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escribir } from '../../compartido/pruebas/ayudantes-dom.js';
import { clases, montarCasillas as montar } from './ayudantes.js';

test('una casilla por dígito, con el campo invisible encima y la primera activa', (t) => {
  const { casillas, celdas } = montar(t);
  assert.equal(casillas.el.className, 'lock-pin');
  assert.equal(casillas.campo, casillas.el.firstElementChild);
  assert.equal(casillas.campo.outerHTML, '<input type="password" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="PIN">');
  assert.deepEqual(clases(celdas()), ['cell active', 'cell', 'cell', 'cell']);
});

test('el largo lo dice quien las crea', (t) => {
  const { casillas, celdas } = montar(t, 6);
  assert.equal(celdas().length, 6);
  assert.equal(casillas.campo.maxLength, 6);
});

test('cada dígito escrito llena su casilla y activa la siguiente', (t) => {
  const { casillas, celdas, llenos } = montar(t);
  escribir(casillas.campo, '12');
  assert.deepEqual(clases(celdas()), ['cell filled', 'cell filled', 'cell active', 'cell']);
  assert.deepEqual(llenos, []);
});

test('lo que no es una cifra no se escribe', (t) => {
  const { casillas } = montar(t);
  escribir(casillas.campo, '1a');
  assert.equal(casillas.campo.value, '1');
});

test('al llenar la última, se apaga y avisa una sola vez con el PIN', (t) => {
  const { casillas, celdas, llenos } = montar(t);
  escribir(casillas.campo, '1234');
  assert.deepEqual(llenos, ['1234']);
  assert.equal(casillas.campo.disabled, true);
  assert.equal(casillas.el.classList.contains('off'), true);
  assert.deepEqual(clases(celdas()), ['cell filled', 'cell filled', 'cell filled', 'cell filled']);
  escribir(casillas.campo, '1234');
  assert.deepEqual(llenos, ['1234']);
});

test('lo pegado de más se recorta al largo y avisa con los primeros', (t) => {
  const { casillas, llenos } = montar(t);
  escribir(casillas.campo, '123456');
  assert.deepEqual(llenos, ['1234']);
});

test('acertar: las casillas en verde y sin apagarse', (t) => {
  const { casillas } = montar(t);
  escribir(casillas.campo, '1234');
  casillas.acertar();
  assert.equal(casillas.el.className, 'lock-pin ok');
});

test('fallar reinicia la sacudida: quita la clase antes de volver a ponerla', (t) => {
  const { casillas } = montar(t);
  const quitadas = [];
  const quitar = casillas.el.classList.remove.bind(casillas.el.classList);
  casillas.el.classList.remove = (...clasesQuitadas) => { quitadas.push(...clasesQuitadas); quitar(...clasesQuitadas); };
  escribir(casillas.campo, '1234');
  quitadas.length = 0;
  casillas.fallar();
  assert.equal(quitadas[0], 'bad');
  assert.equal(casillas.el.classList.contains('bad'), true);
});

test('fallar: sacudida, vacías, activas otra vez y con el foco', (t) => {
  const { casillas, celdas, llenos } = montar(t);
  escribir(casillas.campo, '1234');
  casillas.fallar();
  assert.equal(casillas.el.className, 'lock-pin bad');
  assert.equal(casillas.campo.value, '');
  assert.equal(casillas.campo.disabled, false);
  assert.equal(document.activeElement, casillas.campo);
  assert.deepEqual(clases(celdas()), ['cell active', 'cell', 'cell', 'cell']);
  escribir(casillas.campo, '5678');
  assert.deepEqual(llenos, ['1234', '5678']);
});

test('al volver a escribir tras un fallo se quita la sacudida', (t) => {
  const { casillas } = montar(t);
  escribir(casillas.campo, '1234');
  casillas.fallar();
  escribir(casillas.campo, '1');
  assert.equal(casillas.el.classList.contains('bad'), false);
});

test('retener: vacías, apagadas y sin casilla activa', (t) => {
  const { casillas, celdas, llenos } = montar(t);
  escribir(casillas.campo, '12');
  casillas.retener();
  assert.equal(casillas.campo.value, '');
  assert.equal(casillas.campo.disabled, true);
  assert.equal(casillas.el.classList.contains('off'), true);
  assert.deepEqual(clases(celdas()), ['cell', 'cell', 'cell', 'cell']);
  escribir(casillas.campo, '1234');
  assert.deepEqual(llenos, []);
});

test('soltar: otra vez activas y con el foco', (t) => {
  const { casillas, celdas, llenos } = montar(t);
  casillas.retener();
  casillas.soltar();
  assert.equal(casillas.campo.disabled, false);
  assert.equal(casillas.el.classList.contains('off'), false);
  assert.equal(document.activeElement, casillas.campo);
  assert.deepEqual(clases(celdas()), ['cell active', 'cell', 'cell', 'cell']);
  escribir(casillas.campo, '1234');
  assert.deepEqual(llenos, ['1234']);
});

test('enfocar lleva el foco al campo', (t) => {
  const { casillas } = montar(t);
  casillas.enfocar();
  assert.equal(document.activeElement, casillas.campo);
});
