import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import '../sin-estilos.js';

test('importar una hoja de estilos da un módulo vacío', async (t) => {
  const proyecto = proyectoCon(t, { ficheros: { 'vista.css': '.a { color: red; }' } });
  const modulo = await import(pathToFileURL(path.join(proyecto, 'vista.css')).href);
  assert.deepEqual(Object.keys(modulo), []);
});

test('lo demás se carga tal cual, aunque lleve «.css» en el nombre', async (t) => {
  const proyecto = proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'a.css.js': 'export const a = 1;' } });
  const modulo = await import(pathToFileURL(path.join(proyecto, 'a.css.js')).href);
  assert.equal(modulo.a, 1);
});
