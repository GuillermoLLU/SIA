import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearLanzarCopilot } from '../lanzar-copilot.js';

test('lanza lo que diga spec, con el entorno de ese momento y sin ventana', () => {
  const lanzados = [];
  const entorno = { PATH: '/bin' };
  const lanzar = crearLanzarCopilot({ spec: (argumentos) => ({ cmd: 'cmd.exe', args: ['/c', 'copilot.cmd', ...argumentos] }), env: () => ({ ...entorno }), spawn: (...lanzado) => lanzados.push(lanzado) });
  entorno.PATH = '/otra';
  lanzar(['login']);
  assert.deepEqual(lanzados, [['cmd.exe', ['/c', 'copilot.cmd', 'login'], { env: { PATH: '/otra' }, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }]]);
});
