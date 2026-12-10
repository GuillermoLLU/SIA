import test from 'node:test';
import assert from 'node:assert/strict';
import { compareFigure } from './compare.js';
import { enPorcentaje as pct, duracion as dur, numero as num } from '../metricas/compartido/ayudantes-formato.js';
import { decimal as dec } from '../metricas/compartido/ayudantes-formato.js';

const figure = (x, y, fmt, better) => compareFigure({ n: 10, v: x }, { n: 10, v: y }, (s) => fmt(s.v), (s) => s.v, better);

test('tiempos: la diferencia en tiempo; al lado, en %', () => {
  assert.deepEqual(figure(10368, 4320, dur, 'low'), { main: '+4 días 5 h', other: '+140 %', cls: 'bad', a: '7 días 5 h', b: '3 días', pts: null });
  assert.deepEqual(figure(300, 600, dur, 'low'), { main: '−5 h', other: '−50 %', cls: 'good', a: '5 h', b: '10 h', pts: null });
});

test('porcentajes: cuánto más o menos que la otra; al lado, en puntos; pts, los puntos con los decimales con que se ven', () => {
  assert.deepEqual(figure(0.36, 0.58, pct, 'high'), { main: '−38 %', other: '−22,0 pts', cls: 'bad', a: '36 %', b: '58 %', pts: '−22 pts' });
  assert.equal(figure(0.083, 0.06, (v) => pct(v, 1)).pts, '+2,3 pts');
  assert.equal(figure(0.131, 0.134, pct).pts, '=');   // 13 % y 13 %
});

test('recuentos: en unidades; sin sentido mejor, sin color', () => {
  assert.deepEqual(figure(146, 78, num), { main: '+68', other: '+87 %', cls: '', a: '146', b: '78', pts: null });
  assert.deepEqual(figure(1.6, 2.4, dec), { main: '−0,8', other: '−33 %', cls: '', a: '1,6', b: '2,4', pts: null });
});

test('iguales al redondeo: «=»; sin dato en una de las dos: null', () => {
  assert.equal(figure(0.5, 0.5, pct, 'high').main, '=');
  assert.equal(compareFigure({ n: 0 }, { n: 3 }, String, () => 1), null);
  assert.equal(compareFigure({ n: 2 }, { n: 3 }, String, (s) => (s.n === 2 ? null : 1)), null);
});

test('cualquier diferencia cuenta: mejor o peor según el sentido; iguales, sin color', () => {
  assert.equal(figure(2, 1, num, 'low').cls, 'bad');
  assert.equal(figure(2, 1, num, 'high').cls, 'good');
  assert.equal(figure(1, 1, num, 'high').cls, '');
});
