import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listarAfectadas } from '../listar.js';
import { argv, formato, repoConCambios, salidas, textos } from './ayudantes.js';

test('escribe las carpetas de feature que toca el cambio respecto a la base, separadas por espacios', (t) => {
  const consola = salidas(t);
  const proyecto = repoConCambios(t, { cambiar: { 'web/src/acceso/bloquear/bloquear.js': 'b', 'server/acceso/bloquear/rutas.js': 'b', 'web/src/issues/issues-view.js': 'b' } });
  assert.equal(listarAfectadas(argv('base'), proyecto), 0);
  assert.deepEqual(textos(consola.normal), [['server/acceso/bloquear web/src/acceso/bloquear']]);
  assert.deepEqual(textos(consola.error), []);
});

test('si el cambio no toca ninguna feature migrada, una línea vacía', (t) => {
  const consola = salidas(t);
  const proyecto = repoConCambios(t, { cambiar: { 'docs/normas.md': 'b' } });
  assert.equal(listarAfectadas(argv('base'), proyecto), 0);
  assert.deepEqual(textos(consola.normal), [['']]);
});

test('una feature borrada en el cambio no se lista', (t) => {
  const consola = salidas(t);
  const proyecto = repoConCambios(t, { borrar: ['web/src/acceso/desbloquear'] });
  assert.equal(listarAfectadas(argv('base'), proyecto), 0);
  assert.deepEqual(textos(consola.normal), [['']]);
});

test('admite un commit relativo como base', (t) => {
  const consola = salidas(t);
  const proyecto = repoConCambios(t, { cambiar: { 'web/src/acceso/bloquear/bloquear.js': 'b' } });
  assert.equal(listarAfectadas(argv('HEAD~1'), proyecto), 0);
  assert.deepEqual(textos(consola.normal), [['web/src/acceso/bloquear']]);
});

test('mínimo: una base de un carácter', (t) => {
  const consola = salidas(t);
  const proyecto = repoConCambios(t);
  assert.equal(listarAfectadas(argv('a'), proyecto), 2);
  assert.deepEqual(textos(consola.error), [['No se puede comparar con la rama base "a".']]);
});

test('máximo: una base de 200 caracteres se admite', (t) => {
  const consola = salidas(t);
  const base = 'b'.repeat(200);
  assert.equal(listarAfectadas(argv(base), repoConCambios(t)), 2);
  assert.deepEqual(textos(consola.error), [[`No se puede comparar con la rama base ${JSON.stringify(base)}.`]]);
});

for (const base of [undefined, '', 'b'.repeat(201), '-c', '--output=x', 'base;rm', 'base main', '$(id)', 'rama\n']) {
  test(`una base que no vale no llega a git y dice por qué: ${JSON.stringify(base)}`, (t) => {
    const consola = salidas(t);
    assert.equal(listarAfectadas(argv(base), repoConCambios(t)), 2);
    assert.deepEqual(textos(consola.error), [[formato(base ?? '')]]);
    assert.deepEqual(textos(consola.normal), []);
  });
}

test('fuera de un repositorio git no se puede comparar', (t) => {
  const consola = salidas(t);
  assert.equal(listarAfectadas(argv('base'), '/'), 2);
  assert.deepEqual(textos(consola.error), [['No se puede comparar con la rama base "base".']]);
});
