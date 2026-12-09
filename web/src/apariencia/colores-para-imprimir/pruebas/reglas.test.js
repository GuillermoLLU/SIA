import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elOtroTema, temaDe } from '../ayudantes-temas.js';
import { TEMAS } from '../constantes.js';
import { HEXADECIMAL } from './constantes.js';
import { variablesClaras } from '../ayudantes.js';

test('siempre las del tema claro, aunque se use el oscuro; un tema desconocido, vacío o ausente, el claro', () => {
  assert.deepEqual([variablesClaras('dark') === variablesClaras('light'), variablesClaras('nord') === variablesClaras(null), variablesClaras('') === variablesClaras('light')], [true, true, true]);
});

test('cada variable del tema claro, «nombre: valor», separadas por «; »', () => {
  const claras = variablesClaras('light');
  assert.deepEqual([claras.startsWith('--bg: #f7f7f7; --surface: #ffffff; '), claras.endsWith('--series2: #1b5ea7'), claras.split('; ').length], [true, true, 12]);
});

test('dos temas, claro y oscuro, con ids distintos y todos sus colores en hexadecimal', () => {
  assert.deepEqual([TEMAS.map((t) => [t.id, !!t.dark]), TEMAS.every((t) => Object.values(t.ui).every((v) => HEXADECIMAL.test(v)))], [[['light', false], ['dark', true]], true]);
});

test('el tema de un id; uno desconocido, vacío o ausente da el claro', () => {
  assert.deepEqual([temaDe('dark').id, temaDe('light').id, temaDe('nord').id, temaDe('').id, temaDe(null).id], ['dark', 'light', 'light', 'light', 'light']);
});

test('el otro tema: del claro, el oscuro; del oscuro, el claro; de uno desconocido, el oscuro', () => {
  assert.deepEqual([elOtroTema('light').id, elOtroTema('dark').id, elOtroTema('nord').id], ['dark', 'light', 'dark']);
});
