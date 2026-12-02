import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearEnviarACopilot } from '../enviar-a-copilot.js';

test('lo manda, y el turno está en marcha', async () => {
  const chat = chatFalso({ tarjeta: { id: 'auth-1' } });
  const envio = crearEnviarACopilot(() => {})(chat, 'hola');
  assert.deepEqual([chat.ocupado, chat.dicho, chat.tarjeta, chat.enTurno], [true, 'hola', null, false]);
  await envio;
  assert.deepEqual([chat.pedidos, chat.enTurno], [[['session.send', { sessionId: 'S1', prompt: 'hola', mode: 'enqueue' }]], true]);
});

test('lo que se ve puede ser otra cosa', async () => {
  const chat = chatFalso();
  await crearEnviarACopilot(() => {})(chat, 'datos', 'Vamos con INC1');
  assert.deepEqual([chat.pedidos[0][1].displayPrompt, chat.dicho], ['Vamos con INC1', 'datos']);
});

test('si Copilot no lo admite, el turno acaba mal con su motivo', async () => {
  const acabados = [];
  const chat = chatFalso({ pedir: async () => { throw new Error('sin cupo'); } });
  await crearEnviarACopilot((suyo, fin) => acabados.push([suyo === chat, fin]))(chat, 'hola');
  assert.deepEqual([acabados, chat.enTurno], [[[true, { error: true, text: 'Copilot: sin cupo' }]], false]);
});
