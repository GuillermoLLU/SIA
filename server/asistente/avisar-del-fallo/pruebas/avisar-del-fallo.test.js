import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearAvisarDelFallo } from '../avisar-del-fallo.js';
import { CON_SESION, SIN_SABER, SIN_SESION } from './constantes.js';

test('si en el equipo sí hay sesión, la tarjeta lo dice', async () => {
  const chat = chatFalso();
  await crearAvisarDelFallo(async () => CON_SESION)(chat, 'error 401');
  assert.deepEqual(chat.piezas.slice(1), [{ kind: 'auth-state', id: chat.tarjeta.id, state: 'logged' }]);
  assert.equal(chat.tarjeta.estado, 'logged');
});

test('si la persona ha seguido mientras se comprobaba, no dice nada más', async () => {
  const chat = chatFalso();
  const aviso = crearAvisarDelFallo(async () => CON_SESION)(chat, 'error 401');
  chat.tarjeta = null;
  await aviso;
  assert.equal(chat.piezas.length, 1);
});

test('si la sesión ha vuelto mientras se comprobaba, no lo pisa', async () => {
  const chat = chatFalso();
  const aviso = crearAvisarDelFallo(async () => CON_SESION)(chat, 'error 401');
  chat.tarjeta.estado = 'ready';
  await aviso;
  assert.deepEqual([chat.piezas.length, chat.tarjeta.estado], [1, 'ready']);
});

test('si ya lo ha dicho él no se repite', async () => {
  const chat = chatFalso({ piezas: [{ kind: 'text', text: 'Sin cupo' }] });
  await crearAvisarDelFallo(async () => CON_SESION)(chat, 'Sin cupo');
  assert.deepEqual(chat.mandado, []);
});

test('un motivo vacío se avisa igual', async () => {
  const chat = chatFalso();
  await crearAvisarDelFallo(async () => CON_SESION)(chat, '');
  assert.equal(chat.piezas[0].text, '⚠️ No se pudo completar: ');
});

for (const [cuenta, tipos] of [[SIN_SESION, ['text', 'auth']], [CON_SESION, ['text']], [SIN_SABER, ['text']]]) {
  test(`tras un fallo cualquiera, con la cuenta ${JSON.stringify(cuenta)}: ${tipos}`, async () => {
    const chat = chatFalso();
    await crearAvisarDelFallo(async () => cuenta)(chat, 'stream disconnected');
    assert.deepEqual(chat.piezas.map(({ kind }) => kind), tipos);
  });
}

test('si ya hay una tarjeta no pone otra', async () => {
  const chat = chatFalso({ tarjeta: { id: 'auth-1', estado: 'needed' } });
  await crearAvisarDelFallo(async () => SIN_SESION)(chat, 'stream disconnected');
  assert.deepEqual(chat.piezas.map(({ kind }) => kind), ['text']);
});

test('falla por la sesión y en el equipo no la hay: solo la tarjeta, con lo que no llegó', async () => {
  const chat = chatFalso({ dicho: 'hola' });
  await crearAvisarDelFallo(async () => SIN_SESION)(chat, 'Not logged in · Please run /login');
  const { id, ...tarjeta } = chat.piezas[0];
  assert.deepEqual([chat.piezas.length, tarjeta, chat.tarjeta], [1, { kind: 'auth', detail: 'Not logged in', retry: 'hola', ts: null }, { id, estado: 'needed' }]);
});

test('el motivo de otro fallo va a la conversación', async () => {
  const chat = chatFalso();
  await crearAvisarDelFallo(async () => CON_SESION)(chat, 'Sin cupo');
  const { id, ...motivo } = chat.piezas[0];
  assert.deepEqual([id.startsWith('err-'), motivo], [true, { kind: 'text', text: '⚠️ No se pudo completar: Sin cupo', ts: null }]);
});
