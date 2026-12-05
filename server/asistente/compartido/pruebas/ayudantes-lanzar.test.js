import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cerrarGrupo } from '../ayudantes-lanzar.js';

test('cierra el grupo de ese proceso', (t) => {
  const kill = t.mock.method(process, 'kill', () => true);
  cerrarGrupo(123);
  assert.deepEqual(kill.mock.calls.map((llamada) => llamada.arguments), [[-123]]);
});

test('si no llegó a lanzarse no cierra nada', (t) => {
  const kill = t.mock.method(process, 'kill', () => true);
  cerrarGrupo(undefined);
  assert.equal(kill.mock.callCount(), 0);
});

test('si ya no está, no falla', (t) => {
  const kill = t.mock.method(process, 'kill', () => { throw Object.assign(new Error('no está'), { code: 'ESRCH' }); });
  cerrarGrupo(123);
  assert.equal(kill.mock.callCount(), 1);
});

test('si no se puede cerrar por otra cosa, falla', (t) => {
  t.mock.method(process, 'kill', () => { throw Object.assign(new Error('no deja'), { code: 'EPERM' }); });
  assert.throws(() => cerrarGrupo(123), { message: 'no deja' });
});
