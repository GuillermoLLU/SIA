import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carpetasAfectadas } from '../carpetas.js';
import { proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { proyectoBase as proyecto } from './ayudantes.js';
import { BASE } from './constantes.js';

test('un fichero de una feature migrada da su carpeta, en cualquiera de las raíces', (t) => {
  assert.deepEqual(carpetasAfectadas(['web/src/acceso/bloquear/bloquear.js', 'server/acceso/bloquear/rutas.js', 'scripts/calidad/unitarias/unitarias.js', 'mcp/conocimiento/borrar-entrada/borrar-entrada.js'], proyecto(t)), ['mcp/conocimiento/borrar-entrada', 'scripts/calidad/unitarias', 'server/acceso/bloquear', 'web/src/acceso/bloquear']);
});

test('varios ficheros de la misma feature, una sola vez y en orden', (t) => {
  assert.deepEqual(carpetasAfectadas(['web/src/acceso/desbloquear/puerta.js', 'web/src/acceso/bloquear/bloquear.js', 'web/src/acceso/bloquear/pruebas/x.test.js'], proyecto(t)), ['web/src/acceso/bloquear', 'web/src/acceso/desbloquear']);
});

test('el compartido de un dominio cuenta como una carpeta más', (t) => {
  assert.deepEqual(carpetasAfectadas(['web/src/acceso/compartido/x.js'], proyecto(t)), ['web/src/acceso/compartido']);
});

for (const fichero of ['web/src/acceso/README.md', 'web/src/issues/issues-view.js', 'web/src/chat/conversation/view.js', 'docs/normas.md', 'package.json', 'serverless/a/b/c.js', 'web/src/main.js']) {
  test(`lo que no está dentro de una feature migrada no cuenta: ${fichero}`, (t) => {
    assert.deepEqual(carpetasAfectadas([fichero], proyecto(t)), []);
  });
}

test('una feature borrada no cuenta', (t) => {
  assert.deepEqual(carpetasAfectadas(['web/src/acceso/vieja/x.js'], proyecto(t)), []);
});

test('una carpeta con caracteres que las órdenes no admiten no cuenta', (t) => {
  const conRaros = proyectoCon(t, { ficheros: { ...BASE, 'web/src/acceso/a b/x.js': 'a' } });
  assert.deepEqual(carpetasAfectadas(['web/src/acceso/a b/x.js'], conRaros), []);
});

test('sin ficheros, nada', (t) => {
  assert.deepEqual(carpetasAfectadas([], proyecto(t)), []);
});
