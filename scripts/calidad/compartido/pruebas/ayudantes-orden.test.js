import { test } from 'node:test';
import assert from 'node:assert/strict';
import { terminarGrupo } from '../ayudantes-orden.js';
import { ESPERA_GRUPO_MS } from '../constantes.js';

test('espera a que no quede nadie en el grupo', async (t) => {
  const vivos = [true, true];
  const kill = t.mock.method(process, 'kill', () => {
    if (vivos.pop()) return true;
    throw new Error('ESRCH');
  });
  await terminarGrupo(-123);
  assert.deepEqual(kill.mock.calls.map((llamada) => llamada.arguments), [[-123, 0], [-123, 0], [-123, 0], [-123, 'SIGKILL']]);
});

test('si el grupo no termina a tiempo, lo mata', async (t) => {
  const kill = t.mock.method(process, 'kill', () => true);
  const horas = [0, ESPERA_GRUPO_MS];
  t.mock.method(Date, 'now', () => horas.shift());
  await terminarGrupo(-123);
  assert.deepEqual(kill.mock.calls.at(-1).arguments, [-123, 'SIGKILL']);
});
