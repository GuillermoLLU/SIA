import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinoDelCorte, entornoEn } from '../corte.js';

for (const plataforma of ['darwin', 'linux']) {
  test(`en ${plataforma} se corta el grupo entero`, () => {
    assert.equal(destinoDelCorte(123, plataforma), -123);
  });
}

test('en Windows, que no tiene grupos, se corta el proceso', () => {
  assert.equal(destinoDelCorte(123, 'win32'), 123);
});

test('el entorno apunta las carpetas temporales a la indicada y deja lo demás', () => {
  assert.deepEqual(entornoEn('/t', { PATH: '/bin', TMPDIR: '/otra' }), { PATH: '/bin', TMPDIR: '/t', TEMP: '/t', TMP: '/t' });
});

test('un entorno vacío se queda con las carpetas temporales', () => {
  assert.deepEqual(entornoEn('/t', {}), { TMPDIR: '/t', TEMP: '/t', TMP: '/t' });
});
