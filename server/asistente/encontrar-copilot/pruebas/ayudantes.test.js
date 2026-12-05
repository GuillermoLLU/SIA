import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candidatas } from '../ayudantes.js';

for (const [caso, PATH, esperadas] of [
  ['una carpeta', '/usr/bin', ['/usr/bin/copilot']],
  ['varias, en su orden', '/uno:/dos', ['/uno/copilot', '/dos/copilot']],
  ['huecos entre ellas', ':/uno::/dos:', ['/uno/copilot', '/dos/copilot']],
  ['ninguna', '', []],
  ['sin PATH', undefined, []],
]) {
  test(`fuera de Windows, ${caso}`, () => assert.deepEqual(candidatas({ isWin: false, env: { PATH, PATHEXT: '.CMD' } }), esperadas));
}

for (const [caso, PATHEXT, esperadas] of [
  ['las de PATHEXT y, al final, sin extensión', '.EXE;.CMD', ['C:\\bin\\copilot.EXE', 'C:\\bin\\copilot.CMD', 'C:\\bin\\copilot']],
  ['huecos en PATHEXT', ';.CMD;;', ['C:\\bin\\copilot.CMD', 'C:\\bin\\copilot']],
  ['PATHEXT vacío', '', ['C:\\bin\\copilot']],
  ['sin PATHEXT, las de Windows', undefined, ['C:\\bin\\copilot.COM', 'C:\\bin\\copilot.EXE', 'C:\\bin\\copilot.BAT', 'C:\\bin\\copilot.CMD', 'C:\\bin\\copilot']],
]) {
  test(`en Windows, ${caso}`, () => assert.deepEqual(candidatas({ isWin: true, env: { PATH: 'C:\\bin', PATHEXT } }), esperadas));
}

test('en Windows, cada carpeta con todas sus extensiones antes que la siguiente', () => {
  assert.deepEqual(candidatas({ isWin: true, env: { PATH: 'C:\\uno;C:\\dos', PATHEXT: '.CMD' } }), ['C:\\uno\\copilot.CMD', 'C:\\uno\\copilot', 'C:\\dos\\copilot.CMD', 'C:\\dos\\copilot']);
});

test('en Windows, sin PATH, ninguna', () => assert.deepEqual(candidatas({ isWin: true, env: {} }), []));
