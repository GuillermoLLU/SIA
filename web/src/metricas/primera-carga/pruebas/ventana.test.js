import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirLaPrimeraCarga, apretar, boton, pieza, pulsar } from './ayudantes.js';

test('al abrir: la ventana con el foco y el periodo del 1 de enero de 2025 a hoy, con hoy subrayado', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  assert.deepEqual([document.activeElement === pieza('ventana-de-la-primera-carga'), elegidos], [true, []]);
  assert.match(pieza('periodo-de-la-primera-carga').textContent, /01\/01\/2025 – 15\/03\/2026 · 439 días/);
  assert.equal(boton('data-pick-day', 'to:3261600').classList.contains('mt-today'), true);
});

test('Cargar datos cierra la ventana y pide la carga del periodo, del primer día al último incluido', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  pulsar(pieza('cargar-la-primera-carga'), 1);
  assert.deepEqual([elegidos, Boolean(pieza('ventana-de-la-primera-carga'))], [[{ from: '2025-01-01', to: '2026-03-15' }], false]);
});

test('elegir otro mes en Desde cambia el periodo que se enseña y el que se pide', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  pulsar(boton('data-pick-month', 'from:61'), 1);
  assert.match(pieza('periodo-de-la-primera-carga').textContent, /01\/02\/2025 – 15\/03\/2026 · 408 días/);
  pulsar(pieza('cargar-la-primera-carga'), 1);
  assert.deepEqual(elegidos, [{ from: '2025-02-01', to: '2026-03-15' }]);
});

test('con un doble clic en Cargar datos se pide una sola vez', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  const cargar = pieza('cargar-la-primera-carga');
  pulsar(cargar, 1);
  pulsar(cargar, 2);
  assert.equal(elegidos.length, 1);
});

test('la × la cierra sin pedir nada', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  pulsar(pieza('cerrar-la-primera-carga'), 1);
  assert.deepEqual([Boolean(pieza('ventana-de-la-primera-carga')), elegidos], [false, []]);
});

test('Cancelar la cierra sin pedir nada', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  pulsar(pieza('cancelar-la-primera-carga'), 1);
  assert.deepEqual([Boolean(pieza('ventana-de-la-primera-carga')), elegidos], [false, []]);
});

test('apretar dentro y soltar fuera no la cierra; apretar en el fondo, sí, sin pedir nada', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  apretar(pieza('ventana-de-la-primera-carga'));
  assert.equal(Boolean(pieza('ventana-de-la-primera-carga')), true);
  apretar(pieza('ventana-de-la-primera-carga').parentElement);
  assert.deepEqual([Boolean(pieza('ventana-de-la-primera-carga')), elegidos], [false, []]);
});

test('‹ › cambian el año que se enseña sin cambiar el periodo', (t) => {
  abrirLaPrimeraCarga(t);
  pulsar(boton('data-year', 'from:-1'), 1);
  assert.deepEqual([Boolean(boton('data-pick-month', 'from:48')), Boolean(boton('data-pick-month', 'from:60'))], [true, false]);
  assert.match(pieza('periodo-de-la-primera-carga').textContent, /01\/01\/2025 – 15\/03\/2026 · 439 días/);
});

test('un día en Hasta acaba el periodo ese día, y es el que se pide', (t) => {
  const elegidos = abrirLaPrimeraCarga(t);
  pulsar(boton('data-pick-day', 'to:3247200'), 1);
  assert.match(pieza('periodo-de-la-primera-carga').textContent, /01\/01\/2025 – 05\/03\/2026 · 429 días/);
  pulsar(pieza('cargar-la-primera-carga'), 1);
  assert.deepEqual(elegidos, [{ from: '2025-01-01', to: '2026-03-05' }]);
});

test('con un doble clic en un mes, el periodo es ese mes entero', (t) => {
  abrirLaPrimeraCarga(t);
  pulsar(boton('data-pick-month', 'from:61'), 2);
  assert.match(pieza('periodo-de-la-primera-carga').textContent, /01\/02\/2025 – 28\/02\/2025 · 28 días/);
});
