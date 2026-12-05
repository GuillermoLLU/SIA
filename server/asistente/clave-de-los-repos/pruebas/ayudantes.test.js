import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entornoDeCopilot } from '../ayudantes.js';
import { COMO_SU_CUENTA, GUION } from './constantes.js';

test('la clave va con otro nombre y la pone el guion', () => {
  assert.deepEqual(entornoDeCopilot({ PATH: '/bin', ...COMO_SU_CUENTA }, GUION), { env: { PATH: '/bin', SIA_GH_TOKEN: 'clave', BASH_ENV: GUION }, args: ['--bash-env', 'on'] });
});

for (const guion of [GUION, null]) {
  test(`sin clave, ${guion ? 'con' : 'sin'} guion, solo se quita lo que tomaría por su cuenta`, () => {
    assert.deepEqual(entornoDeCopilot({ PATH: '/bin', GITHUB_TOKEN: 'x', COPILOT_GITHUB_TOKEN: 'y' }, guion), { env: { PATH: '/bin' }, args: [] });
  });
}

test('con la clave vacía, como sin ella', () => {
  assert.deepEqual(entornoDeCopilot({ GH_TOKEN: '', BASH_ENV: '/suyo' }, GUION), { env: { BASH_ENV: '/suyo' }, args: [] });
});

test('sin guion, la clave no llega', () => {
  assert.deepEqual(entornoDeCopilot({ PATH: '/bin', BASH_ENV: '/suyo', ...COMO_SU_CUENTA }, null), { env: { PATH: '/bin', BASH_ENV: '/suyo' }, args: [] });
});

test('el BASH_ENV de la persona sigue valiendo', () => {
  assert.deepEqual(entornoDeCopilot({ GH_TOKEN: 'clave', BASH_ENV: '/suyo' }, GUION).env, { SIA_GH_TOKEN: 'clave', BASH_ENV: GUION, SIA_USER_BASH_ENV: '/suyo' });
});

for (const propio of ['', GUION]) {
  test(`un BASH_ENV ${propio ? 'que ya es el guion' : 'vacío'} no se encadena`, () => {
    assert.deepEqual(entornoDeCopilot({ GH_TOKEN: 'clave', BASH_ENV: propio }, GUION).env, { SIA_GH_TOKEN: 'clave', BASH_ENV: GUION });
  });
}

test('un entorno vacío se queda vacío', () => assert.deepEqual(entornoDeCopilot({}, GUION), { env: {}, args: [] }));
