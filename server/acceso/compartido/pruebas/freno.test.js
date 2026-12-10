import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearFreno } from '../freno.js';

test('cinco fallos seguidos imponen 30 s de espera, en la que ni el acierto entra', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const freno = crearFreno();
  for (let i = 0; i < 4; i += 1) assert.deepEqual(freno.intentar(false), { ok: false });
  assert.deepEqual(freno.intentar(false), { ok: false, wait: 30 });
  t.mock.timers.tick(10_500);
  assert.deepEqual(freno.intentar(true), { ok: false, wait: 20 });
  t.mock.timers.tick(19_499);
  assert.deepEqual(freno.intentar(true), { ok: false, wait: 1 });
  t.mock.timers.tick(1);
  assert.deepEqual(freno.intentar(true), { ok: true });
});

test('un acierto reinicia la cuenta de fallos', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const freno = crearFreno();
  for (let i = 0; i < 4; i += 1) freno.intentar(false);
  assert.deepEqual(freno.intentar(true), { ok: true });
  for (let i = 0; i < 4; i += 1) assert.deepEqual(freno.intentar(false), { ok: false });
});

test('tras la espera, la cuenta vuelve a empezar', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const freno = crearFreno();
  for (let i = 0; i < 5; i += 1) freno.intentar(false);
  t.mock.timers.tick(30_000);
  for (let i = 0; i < 4; i += 1) assert.deepEqual(freno.intentar(false), { ok: false });
  assert.deepEqual(freno.intentar(false), { ok: false, wait: 30 });
});

test('la espera dice los segundos que faltan, y 0 si no hay freno', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const freno = crearFreno();
  assert.equal(freno.espera(), 0);
  for (let i = 0; i < 5; i += 1) freno.intentar(false);
  assert.equal(freno.espera(), 30);
  t.mock.timers.tick(29_001);
  assert.equal(freno.espera(), 1);
  t.mock.timers.tick(999);
  assert.equal(freno.espera(), 0);
});
