import { test } from 'node:test';
import assert from 'node:assert/strict';
import { desdeLaDireccion, direccionesDe, elegirBridge } from '../ayudantes.js';
import { DEV, INSTALADO } from './constantes.js';

test('los puertos que pasa la app de escritorio en la dirección; si falta uno, nada', () => {
  assert.deepEqual([desdeLaDireccion(new URLSearchParams('ws=1&api=2')), desdeLaDireccion(new URLSearchParams('ws=1')), desdeLaDireccion(new URLSearchParams('api=2')), desdeLaDireccion(new URLSearchParams(''))],
    [{ wsUrl: 'ws://localhost:1', apiBase: 'http://localhost:2/api' }, null, null, null]);
  assert.deepEqual(direccionesDe({ w: 9, a: 10 }), { wsUrl: 'ws://localhost:9', apiBase: 'http://localhost:10/api' });
});

test('el bridge de desarrollo antes que el primero que responde; sin ninguno, el primer par', () => {
  assert.deepEqual([elegirBridge([INSTALADO, DEV]), elegirBridge([INSTALADO]), elegirBridge([])], [DEV, INSTALADO, { w: 57413, a: 57414 }]);
});

