import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { PATRON_UNITARIAS } from '../constantes.js';

test('el patrón de las unitarias recoge los .test.js y nada más', () => {
  assert.equal(path.matchesGlob('signo.test.js', PATRON_UNITARIAS), true);
  assert.equal(path.matchesGlob('signo.e2e.js', PATRON_UNITARIAS), false);
  assert.equal(path.matchesGlob('signo.js', PATRON_UNITARIAS), false);
});
