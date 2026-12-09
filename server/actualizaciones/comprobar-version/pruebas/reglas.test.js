import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNewer, versionInfo } from '../ayudantes.js';

test('si una versión es posterior: major.minor.patch, número a número; igual, más corta, con sufijo o anterior, no; una parte que no es un número cuenta como 0, en las dos', () => {
  assert.deepEqual([isNewer('1.2.0', '1.1.9'), isNewer('1.10.0', '1.9.0'), isNewer('2.0.0', '1.9.9'), isNewer('1.0.1', '1.0.0'), isNewer('1.0.0', '1.0.0'), isNewer('1.0', '1.0.1'), isNewer('1.0.0-beta', '1.0.0'), isNewer('1.1.0', '1.2.0'), isNewer('0.9.9', '1.0.0'), isNewer('1.0.1', '1.0'), isNewer('1.x.0', '0.9.0'), isNewer('', '0.0.1'), isNewer('0.1', '0.x'), isNewer('1.0.0', '')],
    [true, true, true, true, false, false, false, false, false, true, true, false, true, true]);
});

test('lo que se responde: con fila, si hay algo más nuevo; sin fila, nada', () => {
  assert.deepEqual([versionInfo('1.0.0', { version: '1.1.0', url: 'u', notes: 'n' }), versionInfo('1.0.0', null), versionInfo('2.0.0', { version: '1.1.0' })], [
    { current: '1.0.0', latest: '1.1.0', url: 'u', notes: 'n', updateAvailable: true }, { current: '1.0.0', latest: null, url: null, notes: '', updateAvailable: false }, { current: '2.0.0', latest: '1.1.0', url: null, notes: '', updateAvailable: false },
  ]);
});
