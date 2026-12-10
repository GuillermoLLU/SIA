import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanzar } from '../../compartido/pruebas/ayudantes.js';
import { repoConCambios } from './ayudantes.js';
import { ORDEN } from './constantes.js';

test('lista las features tocadas respecto a la rama base', (t) => {
  const proyecto = repoConCambios(t, { cambiar: { 'web/src/acceso/bloquear/bloquear.js': 'b', 'scripts/calidad/unitarias/unitarias.js': 'b' } });
  const salida = lanzar(ORDEN, proyecto, ['base']);
  assert.equal(salida.status, 0);
  assert.equal(salida.stdout, 'scripts/calidad/unitarias web/src/acceso/bloquear\n');
});

test('con una base que no existe, lo dice y falla', (t) => {
  const salida = lanzar(ORDEN, repoConCambios(t), ['no-existe']);
  assert.equal(salida.status, 2);
  assert.equal(salida.stderr, 'No se puede comparar con la rama base "no-existe".\n');
});
