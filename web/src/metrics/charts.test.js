import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from './model.js';
import { createCharts, yGrid } from './charts.js';
import { data } from './fixture.js';

test('yGrid: tres líneas (0, la mitad y el máximo) con su cifra a la izquierda, en el formato que se pida', () => {
  const y = (v) => 100 - v;
  const grid = yGrid({ W: 100, L: 10, R: 10 }, y, 50, String);
  assert.equal((grid.match(/<line /g) || []).length, 3);
  assert.match(grid, /<line x1="10" x2="90" y1="100" y2="100" class="mt-gridline"\/><text x="4" y="104" text-anchor="end" class="mt-axis">0<\/text>/);
  assert.match(grid, /y1="75" y2="75"[^>]*\/><text[^>]*>25<\/text>/);
  assert.match(grid, /y1="50" y2="50"[^>]*\/><text[^>]*>50<\/text>/);
  assert.match(yGrid({ W: 100, L: 10, R: 10 }, y, 10000), />10\.000<\/text>/);   // de serie, en formato español
  assert.equal((yGrid({ W: 100, L: 10, R: 10 }, y, 0, String).match(/>0<\/text>/g) || []).length, 3);   // sin máximo, todo en el 0
});

const charts = () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  return { m, ch: createCharts(m, { exp: {}, sort: {} }) };
};

test('donut: un tramo por parte con algo, en el orden dado y con su nota; el total en el centro; con f, se pincha para filtrar', () => {
  const { ch } = charts();
  const svg = ch.donut([{ label: 'A', v: 3, cls: 'asig', f: 'sit:1', tip: 'nota' }, { label: 'B', v: 1, cls: 'curso', f: 'sit:0|sit:2' }, { label: 'C', v: 0, cls: 'otro' }], ['4', 'incidencias']);
  assert.match(svg, /^<svg class="mt-donut" viewBox="0 0 120 120" width="116" height="116" role="img" aria-label="incidencias: 4\. A: 3, B: 1, C: 0">/);
  assert.equal((svg.match(/pathLength="100"/g) || []).length, 2);   // la C, sin nada, no se pinta
  assert.match(svg, /<circle class="mt-dn-asig mt-clk " [^>]*stroke-dasharray="74\.20 25\.80" stroke-dashoffset="0\.00" data-f="sit:1" data-tip="A: 3 \(75,0 %\)\nnota"\/>/);
  assert.match(svg, /<circle class="mt-dn-curso mt-clk " [^>]*stroke-dasharray="24\.20 75\.80" stroke-dashoffset="-75\.00" data-f2="sit:0\|sit:2" data-tip="B: 1 \(25,0 %\)"\/>/);
  assert.match(svg, /<text x="60" y="58" text-anchor="middle" class="mt-dn-n">4<\/text><text x="60" y="74" text-anchor="middle" class="mt-dn-l">incidencias<\/text>/);
});

test('donut: una sola parte, sin hueco; sin nada, un anillo vacío; sin f, no se pincha; el tamaño, el que se pida', () => {
  const { ch } = charts();
  const one = ch.donut([{ label: 'A', v: 5, cls: 'asig' }], ['5', 'abiertas'], 96);
  assert.match(one, /width="96" height="96"/);
  assert.match(one, /<circle class="mt-dn-asig" [^>]*stroke-dasharray="100\.00 0\.00" stroke-dashoffset="0\.00" +data-tip="A: 5 \(100,0 %\)"\/>/);
  assert.doesNotMatch(one, /data-f|mt-clk/);
  const empty = ch.donut([{ label: 'A', v: 0, cls: 'asig' }], ['0', 'abiertas']);
  assert.doesNotMatch(empty, /pathLength/);
  assert.match(empty, /<circle class="mt-dn-track" cx="60" cy="60" r="46"\/><g transform="rotate\(-90 60 60\)"><\/g>/);
  assert.doesNotMatch(empty, /undefined|NaN/);
});

test('donut: con un filtro de situación puesto, el tramo elegido se destaca y los demás se apagan', () => {
  const { m, ch } = charts();
  m.toggle('sit', 1); m.refilter();
  const svg = ch.donut([{ label: 'A', v: 3, cls: 'asig', f: 'sit:1' }, { label: 'B', v: 1, cls: 'curso', f: 'sit:0' }], ['4', 'incidencias']);
  assert.match(svg, /class="mt-dn-asig mt-clk mt-sel"/);
  assert.match(svg, /class="mt-dn-curso mt-clk mt-off"/);
});
