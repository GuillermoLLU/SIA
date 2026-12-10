import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearOrdenDeCopilot } from '../orden-de-copilot.js';

test('fuera de Windows, lo encontrado con sus argumentos', () => {
  assert.deepEqual(crearOrdenDeCopilot({ encontrar: () => '/usr/bin/copilot.cmd', isWin: false })(['login']), { cmd: '/usr/bin/copilot.cmd', args: ['login'] });
});

for (const encontrado of ['C:\\npm\\copilot.cmd', 'C:\\npm\\copilot.CMD', 'C:\\npm\\copilot.bat', 'C:\\npm\\copilot.BAT']) {
  test(`en Windows, ${encontrado} va por cmd.exe`, () => {
    assert.deepEqual(crearOrdenDeCopilot({ encontrar: () => encontrado, isWin: true })(['login', '--device-code']), { cmd: 'cmd.exe', args: ['/c', encontrado, 'login', '--device-code'] });
  });
}

for (const encontrado of ['C:\\npm\\copilot.exe', 'C:\\npm\\copilot', 'C:\\npm\\copilotcmd', 'C:\\npm\\copilot.cmd.exe', 'C:\\npm\\copilot.cmdx']) {
  test(`en Windows, ${encontrado} va solo`, () => {
    assert.deepEqual(crearOrdenDeCopilot({ encontrar: () => encontrado, isWin: true })([]), { cmd: encontrado, args: [] });
  });
}

test('en Windows, por el intérprete del equipo si lo hay', () => {
  assert.equal(crearOrdenDeCopilot({ encontrar: () => 'C:\\copilot.cmd', isWin: true, comspec: 'D:\\cmd.exe' })([]).cmd, 'D:\\cmd.exe');
});

for (const [encontrado, isWin] of [[null, true], [null, false], ['', true], ['', false]]) {
  test(`si no está (${JSON.stringify(encontrado)}), la orden pelada (${isWin ? 'en' : 'fuera de'} Windows)`, () => {
    assert.deepEqual(crearOrdenDeCopilot({ encontrar: () => encontrado, isWin })(['login']), { cmd: 'copilot', args: ['login'] });
  });
}

test('busca cada vez', () => {
  const hallazgos = ['/uno/copilot', '/dos/copilot'];
  const orden = crearOrdenDeCopilot({ encontrar: () => hallazgos.shift(), isWin: false });
  assert.deepEqual([orden([]).cmd, orden([]).cmd], ['/uno/copilot', '/dos/copilot']);
});
