import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elOtroTema, temaDe } from '../ayudantes-temas.js';
import { TEMAS } from '../constantes.js';
import { HEXADECIMAL } from './constantes.js';
import { etiquetaDelBoton, modoDe } from '../ayudantes.js';

test('el botón dice a qué tema lleva, y el modo de cada tema', () => {
  assert.deepEqual([etiquetaDelBoton({ dark: true }), etiquetaDelBoton({}), modoDe({ dark: true }), modoDe({ dark: false })], ['Modo claro', 'Modo oscuro', 'dark', 'light']);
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
