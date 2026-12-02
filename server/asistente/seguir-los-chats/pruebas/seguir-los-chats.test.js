import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as asentar } from 'node:timers/promises';
import { abiertoFalso, abiertosFalsos } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearSeguirLosChats } from '../seguir-los-chats.js';

test('siguen todos: los listos ya, los que arrancan al estarlo, y los que no arrancan nunca', async () => {
  const { promise, resolve } = Promise.withResolvers();
  const seguidos = [];
  const { abiertos } = abiertosFalsos(abiertoFalso({ listo: Promise.resolve('uno') }), abiertoFalso({ id: 's2', listo: promise }), abiertoFalso({ id: 's3', listo: Promise.resolve(null) }));
  crearSeguirLosChats({ abiertos, seguir: (chat) => seguidos.push(chat) })();
  await asentar();
  assert.deepEqual(seguidos, ['uno']);
  resolve('dos');
  await asentar();
  assert.deepEqual(seguidos, ['uno', 'dos']);
});

test('sin chats no hace nada', () => {
  assert.doesNotThrow(crearSeguirLosChats({ abiertos: abiertosFalsos().abiertos, seguir: () => {} }));
});
