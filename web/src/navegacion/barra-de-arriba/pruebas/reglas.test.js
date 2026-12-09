import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrastrando, bloqueaAlSoltar, bloqueaYa, desplazado, esUnClicDeMas, flotaSobreLaVista, veloDe } from '../ayudantes.js';
import { DE_LA_MESA, DE_TODO, SIN_CHAT, SIN_MESA } from './constantes.js';

test('arrastrar la inicial: dentro de su recorrido y sin ir hacia atrás; un clic con el pulso movido no es arrastrar', () => {
  assert.deepEqual([desplazado(-5, 100), desplazado(0, 100), desplazado(40, 100), desplazado(100, 100), desplazado(150, 100), desplazado(10, 0)], [0, 0, 40, 100, 100, 0]);
  assert.deepEqual([arrastrando(4), arrastrando(5), arrastrando(-10)], [false, true, false]);
});

test('el velo está del todo justo donde soltar ya bloquea; bloquea al final sin soltar y, pasada la mitad, al soltar', () => {
  assert.deepEqual([veloDe(0, 100), veloDe(25, 100), veloDe(50, 100), veloDe(100, 100)], [0, 0.5, 1, 1]);
  assert.deepEqual([bloqueaYa(99, 100), bloqueaYa(100, 100), bloqueaAlSoltar(49, 100), bloqueaAlSoltar(50, 100), bloqueaAlSoltar(0, 0)], [false, true, false, true, true]);
});

test('la barra flota sobre la vista solo para quien tiene la mesa y, como mucho, el Chat y los enlaces', () => {
  assert.deepEqual([flotaSobreLaVista(DE_LA_MESA), flotaSobreLaVista(SIN_CHAT), flotaSobreLaVista(DE_TODO), flotaSobreLaVista(SIN_MESA), flotaSobreLaVista({})], [true, true, false, false, false]);
});

test('el clic de más de un doble clic no cuenta: el primero sí, y el que llega solo también', () => {
  assert.deepEqual([esUnClicDeMas({ detail: 0 }), esUnClicDeMas({ detail: 1 }), esUnClicDeMas({ detail: 2 }), esUnClicDeMas({ detail: 3 })], [false, false, true, true]);
});
