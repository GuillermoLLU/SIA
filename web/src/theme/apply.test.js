import test from 'node:test';
import assert from 'node:assert/strict';
import { uiVars, lightVars } from './apply.js';

test('uiVars: cada color del tema en su variable CSS', () => {
  assert.deepEqual(uiVars({ bg: '#1', surface: '#2', border: '#3', text: '#4', textLow: '#5', accent: '#6', scrollbar: '#7', focus: '#8', danger: '#9', warning: '#a', success: '#b', series2: '#c' }), {
    '--bg': '#1', '--surface': '#2', '--border': '#3', '--text': '#4', '--text-low': '#5', '--accent': '#6', '--scrollbar': '#7',
    '--focus': '#8', '--danger': '#9', '--warning': '#a', '--success': '#b', '--series2': '#c',
  });
});

test('lightVars: siempre el tema claro, aunque se use el oscuro; un tema desconocido, el de partida', () => {
  assert.equal(lightVars('no-existe'), lightVars(undefined));
  assert.match(lightVars(undefined), /--text: /);
  assert.equal(lightVars('dark'), lightVars('light'));
});
