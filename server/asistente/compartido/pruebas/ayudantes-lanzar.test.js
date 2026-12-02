import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cerrarGrupo } from '../ayudantes-lanzar.js';
import { conKill } from './ayudantes.js';

test('cierra el grupo de ese proceso', () => {
  assert.deepEqual(conKill(() => true, () => cerrarGrupo(123)), [[-123]]);
});

test('si no llegó a lanzarse no cierra nada', () => {
  assert.deepEqual(conKill(() => true, () => cerrarGrupo(undefined)), []);
});

test('si ya no está, no falla', () => {
  assert.equal(conKill(() => { throw Object.assign(new Error('no está'), { code: 'ESRCH' }); }, () => cerrarGrupo(123)).length, 1);
});

test('si no se puede cerrar por otra cosa, falla', () => {
  assert.throws(() => conKill(() => { throw Object.assign(new Error('no deja'), { code: 'EPERM' }); }, () => cerrarGrupo(123)), { message: 'no deja' });
});
