import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearTurno } from '../turno.js';
import { tareaQueApunta } from './ayudantes.js';

test('cada tarea espera a que acabe la anterior y da su resultado', async () => {
  const pasos = [];
  const enTurno = crearTurno();
  assert.deepEqual(await Promise.all([enTurno(tareaQueApunta(pasos, 'una')), enTurno(tareaQueApunta(pasos, 'otra'))]), ['una', 'otra']);
  assert.deepEqual(pasos, ['una empieza', 'una acaba', 'otra empieza', 'otra acaba']);
});

test('si una falla da su error, y la siguiente se hace', async () => {
  const pasos = [];
  const enTurno = crearTurno();
  await assert.rejects(enTurno(async () => { throw new Error('no deja'); }), { message: 'no deja' });
  assert.equal(await enTurno(tareaQueApunta(pasos, 'otra')), 'otra');
});
