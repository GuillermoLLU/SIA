import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintarCon } from './ayudantes.js';
import { GUARDADO } from './constantes.js';

test('con la copia guardada, sus colores antes de que exista la app', (t) => {
  assert.deepEqual(pintarCon(t, GUARDADO), ['#121212', '#438fff', GUARDADO]);
});

test('sin copia, nada', (t) => {
  assert.deepEqual(pintarCon(t), ['', '', null]);
});

test('una copia estropeada no pinta nada y se borra', (t) => {
  assert.deepEqual(pintarCon(t, '{roto'), ['', '', null]);
});

test('una copia sin los colores de un tema no pinta nada y se borra', (t) => {
  assert.deepEqual([pintarCon(t, '{}'), pintarCon(t, '5')], [['', '', null], ['', '', null]]);
});
