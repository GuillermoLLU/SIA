import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { crearLanzarCopilot } from '../lanzar-copilot.js';
import { vivo } from './ayudantes.js';
import { ESPERA, LANZADOR_CON_HIJO, SIN_COBERTURA } from './constantes.js';

test('al cerrarlo se cierra también lo que haya lanzado él', { skip: process.platform === 'win32' }, async (t) => {
  const proceso = crearLanzarCopilot({ spec: () => ({ cmd: process.execPath, args: ['-e', LANZADOR_CON_HIJO, String(process.pid)] }), env: () => SIN_COBERTURA, spawn, isWin: false })([]);
  t.after(() => proceso.kill());
  const [hijo] = await once(proceso.stdout, 'data');
  proceso.kill();
  await t.waitFor(() => assert.deepEqual([vivo(proceso.pid), vivo(Number(hijo))], [false, false]), ESPERA);
});
