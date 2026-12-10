import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearLanzarCopilot } from '../lanzar-copilot.js';

for (const isWin of [false, true]) {
  test(`lanza lo que diga spec, con el entorno de ese momento, sin ventana y en su grupo si no es Windows (${isWin})`, () => {
    const lanzados = [];
    const entorno = { PATH: '/bin' };
    const lanzar = crearLanzarCopilot({ spec: (argumentos) => ({ cmd: 'cmd.exe', args: ['/c', 'copilot.cmd', ...argumentos] }), env: () => ({ ...entorno }), spawn: (...lanzado) => lanzados.push(lanzado), isWin });
    entorno.PATH = '/otra';
    lanzar(['login']);
    assert.deepEqual(lanzados, [['cmd.exe', ['/c', 'copilot.cmd', 'login'], { env: { PATH: '/otra' }, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: !isWin }]]);
  });

  test(`lo lanzado es el proceso, que en Windows se cierra como siempre (${isWin})`, () => {
    const proceso = { pid: undefined, kill: () => 'lo suyo' };
    const lanzado = crearLanzarCopilot({ spec: () => ({ cmd: 'copilot', args: [] }), env: () => ({}), spawn: () => proceso, isWin })([]);
    assert.deepEqual([lanzado === proceso, lanzado.kill()], [true, isWin ? 'lo suyo' : undefined]);
  });
}
