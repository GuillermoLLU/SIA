import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resultadoDesbloqueo } from '../resultado.js';

test('acierto: se abre', () => {
  assert.deepEqual(resultadoDesbloqueo({ ok: true, status: 200 }), { accion: 'abrir' });
});

test('freno: se espera los segundos que dice el bridge', () => {
  assert.deepEqual(resultadoDesbloqueo({ ok: false, status: 429, data: { wait: 30 } }), { accion: 'esperar', segundos: 30 });
});

test('un 429 sin segundos es un fallo', () => {
  assert.deepEqual(resultadoDesbloqueo({ ok: false, status: 429, data: {} }), { accion: 'fallar' });
  assert.deepEqual(resultadoDesbloqueo({ ok: false, status: 429 }), { accion: 'fallar' });
});

test('cualquier otro error es un fallo', () => {
  assert.deepEqual(resultadoDesbloqueo({ ok: false, status: 403, data: { wait: 30 } }), { accion: 'fallar' });
  assert.deepEqual(resultadoDesbloqueo({ ok: false }), { accion: 'fallar' });
});
