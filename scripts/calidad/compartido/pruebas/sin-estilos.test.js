import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { proyectoCon } from './ayudantes.js';

test('con el gancho registrado, importar una hoja de estilos da un módulo vacío', async (t) => {
  await import('../sin-estilos.js');
  const proyecto = proyectoCon(t, { ficheros: { 'vista.css': '.a { color: red; }' } });
  const modulo = await import(pathToFileURL(path.join(proyecto, 'vista.css')).href);
  assert.deepEqual(Object.keys(modulo), []);
});
