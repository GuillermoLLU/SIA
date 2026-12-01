import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATRON_UNITARIAS, SIN_ESTILOS } from '../constantes.js';

test('el patrón de las unitarias recoge los .test.js y nada más', () => {
  assert.equal(path.matchesGlob('signo.test.js', PATRON_UNITARIAS), true);
  assert.equal(path.matchesGlob('signo.e2e.js', PATRON_UNITARIAS), false);
  assert.equal(path.matchesGlob('signo.js', PATRON_UNITARIAS), false);
});

test('el gancho de estilos apunta al fichero que lo registra', () => {
  const fichero = fileURLToPath(SIN_ESTILOS);
  assert.equal(path.basename(fichero), 'sin-estilos.js');
  assert.equal(fs.existsSync(fichero), true);
});
