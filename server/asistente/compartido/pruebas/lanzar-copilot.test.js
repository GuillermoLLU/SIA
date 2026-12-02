import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cerrarGrupo } from '../ayudantes-lanzar.js';
import { crearLanzarCopilot } from '../lanzar-copilot.js';
import { vivo } from './ayudantes.js';
import { ESPERA, LANZADOR_CON_HIJO, NO_HAY } from './constantes.js';

for (const [isWin, detached] of [[false, true], [true, false]]) {
  test(`lanza lo que diga spec, con el entorno de ese momento y sin ventana (Windows: ${isWin})`, () => {
    const lanzados = [];
    const entorno = { PATH: '/bin' };
    const lanzar = crearLanzarCopilot({ spec: (argumentos) => ({ cmd: 'cmd.exe', args: ['/c', 'copilot.cmd', ...argumentos] }), env: () => ({ ...entorno }), spawn: (...lanzado) => lanzados.push(lanzado), isWin });
    entorno.PATH = '/otra';
    lanzar(['login']);
    assert.deepEqual(lanzados, [['cmd.exe', ['/c', 'copilot.cmd', 'login'], { env: { PATH: '/otra' }, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached }]]);
  });
}

test('al cerrarlo se cierra también lo que haya lanzado él', { skip: process.platform === 'win32' }, async (t) => {
  const lanzar = crearLanzarCopilot({ spec: () => ({ cmd: process.execPath, args: ['-e', LANZADOR_CON_HIJO] }), env: () => process.env, spawn, isWin: false });
  const proceso = lanzar([]);
  const [hijo] = await once(proceso.stdout, 'data');
  proceso.kill();
  await t.waitFor(() => assert.deepEqual([vivo(proceso.pid), vivo(Number(hijo))], [false, false]), ESPERA);
});

test('cerrar lo que ya no está, o no llegó a estar, no falla', () => {
  cerrarGrupo(undefined);
  cerrarGrupo(NO_HAY);
});

test('si no se puede cerrar por otra cosa, falla', (t) => {
  t.mock.method(process, 'kill', () => { throw Object.assign(new Error('no deja'), { code: 'EPERM' }); });
  assert.throws(() => cerrarGrupo(NO_HAY), { message: 'no deja' });
});
