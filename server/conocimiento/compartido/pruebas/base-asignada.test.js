import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearBaseAsignada } from '../base-asignada.js';
import { BASE_ASIGNADA, BASE_SIN_PROYECTOS } from './constantes.js';

test('empieza sin base y cambiarA solo avisa cuando la base cambia, con la nueva', async () => {
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  assert.equal(baseAsignada.actual(), null);
  await baseAsignada.cambiarA(null);
  await baseAsignada.cambiarA(BASE_ASIGNADA);
  await baseAsignada.cambiarA({ ...BASE_ASIGNADA });
  await baseAsignada.cambiarA(BASE_SIN_PROYECTOS);
  assert.deepEqual([avisos, baseAsignada.actual()], [[BASE_ASIGNADA, BASE_SIN_PROYECTOS], BASE_SIN_PROYECTOS]);
});

test('olvidar la deja sin base y avisa siempre, aunque ya no hubiera', async () => {
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  await baseAsignada.cambiarA(BASE_ASIGNADA);
  await baseAsignada.olvidar();
  await baseAsignada.olvidar();
  assert.deepEqual([avisos, baseAsignada.actual()], [[BASE_ASIGNADA, null, null], null]);
});

test('cambiarA y olvidar esperan al aviso', async () => {
  const pasos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { await Promise.resolve(); pasos.push(base); });
  await baseAsignada.cambiarA(BASE_ASIGNADA);
  pasos.push('cambiada');
  await baseAsignada.olvidar();
  pasos.push('olvidada');
  assert.deepEqual(pasos, [BASE_ASIGNADA, 'cambiada', null, 'olvidada']);
});
