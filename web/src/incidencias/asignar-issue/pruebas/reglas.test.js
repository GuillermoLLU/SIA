import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asignadaA, nombreDe } from '../ayudantes-reglas.js';
import { EQUIPO } from './constantes.js';

test('el nombre de quien se elige sale del equipo; si no está, «esa persona»', () => {
  assert.deepEqual([nombreDe(EQUIPO, 'u-luis'), nombreDe(EQUIPO, 'u-otra'), nombreDe([], 'u-ana'), nombreDe([{ id: 'u-x', name: '' }], 'u-x')], ['Luis', 'esa persona', 'esa persona', 'esa persona']);
});

test('el aviso de asignada lleva el nombre tal cual', () => {
  assert.equal(asignadaA('Ana <R> 🙂'), 'Asignada a Ana <R> 🙂: ya está en su mesa.');
});
