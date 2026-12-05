import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearAvisarDelFallo } from '../avisar-del-fallo.js';
import { CON_SESION, SIN_SESION } from './constantes.js';

test('falla por la sesión: la tarjeta, con lo que no llegó', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const chat = chatFalso({ dicho: 'hola', piezas: ['a'] });
  await crearAvisarDelFallo(async () => SIN_SESION)(chat, 'Not logged in · Please run /login');
  assert.deepEqual(chat.piezas, ['a', { kind: 'auth', id: 'auth-1000-1', detail: 'Not logged in', retry: 'hola', ts: null }]);
  assert.deepEqual(chat.tarjeta, { id: 'auth-1000-1', estado: 'needed' });
});

test('falla por otra cosa: su motivo', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const chat = chatFalso();
  await crearAvisarDelFallo(async () => CON_SESION)(chat, 'Sin cupo');
  assert.deepEqual(chat.piezas, [{ kind: 'text', id: 'err-1000-0', text: '⚠️ No se pudo completar: Sin cupo', ts: null }]);
});
