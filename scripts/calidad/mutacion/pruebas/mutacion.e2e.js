import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lanzar, proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { proyectoConHoja, proyectoConMutantes } from './ayudantes.js';
import { CON_RELOJ, DETECTA, ESPERA, FALLA, MUTANTE_SIN_SITIO, MUTANTES, NO_DETECTA, ORDEN, PAQUETE } from './constantes.js';

test('si las unitarias cazan todos los mutantes, la orden pasa', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConMutantes(DETECTA, MUTANTES)), ['f']);
  assert.equal(salida.status, 0);
  assert.equal(salida.stdout, 'f: 1 de 1 mutantes cazados\n');
});

test('un módulo que importa su hoja de estilos se muta igual: la hoja se carga vacía', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConHoja(DETECTA, MUTANTES)), ['f']);
  assert.equal(salida.status, 0);
  assert.equal(salida.stdout, 'f: 1 de 1 mutantes cazados\n');
});

test('una unitaria que fija el reloj con mock.timers de node:test se muta igual', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConMutantes(CON_RELOJ, MUTANTES)), ['f']);
  assert.equal(salida.status, 0);
  assert.equal(salida.stdout, 'f: 1 de 1 mutantes cazados\n');
});

test('si sobrevive un mutante, la orden falla y dice cuál', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConMutantes(NO_DETECTA, MUTANTES)), ['f']);
  assert.equal(salida.status, 1);
  assert.equal(salida.stdout, 'f: 0 de 1 mutantes cazados\n  vivo: ../doble.js: x * 2 → x / 2\n');
});

test('un mutante con el que una unitaria no termina está cazado', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConMutantes(ESPERA, MUTANTES)), ['f']);
  assert.equal(salida.status, 0);
  assert.equal(salida.stdout, 'f: 1 de 1 mutantes cazados\n');
});

test('una carpeta sin mutantes no tiene nada que mutar', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { carpetas: ['f'], ficheros: { 'package.json': PAQUETE } }), ['f']);
  assert.equal(salida.status, 0);
  assert.equal(salida.stdout, '');
});

test('si las unitarias fallan sin mutar nada, lo dice y no muta', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConMutantes(FALLA, MUTANTES)), ['f']);
  assert.equal(salida.status, 2);
  assert.match(salida.stderr, /^Las unitarias a las que apunta .*mutantes\.js fallan sin mutar nada\.\n$/);
});

test('un mutante que no encuentra lo que cambia se rechaza', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, proyectoConMutantes(DETECTA, MUTANTE_SIN_SITIO)), ['f']);
  assert.equal(salida.status, 2);
  assert.equal(salida.stderr, '«x * 3» sale 0 veces: un mutante cambia algo que sale una sola vez.\n');
});

test('sin carpetas no muta nada: la mutación se lanza por feature', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t), []);
  assert.equal(salida.status, 2);
  assert.equal(salida.stderr, 'Indica al menos una carpeta: la mutación se lanza por feature.\n');
});

test('no deja nada en el proyecto', (t) => {
  const proyecto = proyectoCon(t, proyectoConMutantes(DETECTA, MUTANTES));
  const antes = fs.readdirSync(proyecto, { recursive: true });
  lanzar(ORDEN, proyecto, ['f']);
  assert.deepEqual(fs.readdirSync(proyecto, { recursive: true }), antes);
});
