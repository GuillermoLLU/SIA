import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso, eventoDeCopilot } from '../../compartido/pruebas/ayudantes-chat.js';
import { contarLoQueDice } from '../contar-lo-que-dice.js';

test('anota lo que escribe la persona, y el turno está en marcha', () => {
  const chat = chatFalso({ fallido: true });
  contarLoQueDice(chat, eventoDeCopilot('user.message', { content: 'hola' }));
  assert.deepEqual([chat.piezas.map(({ text }) => text), chat.enTurno, chat.fallido], [['hola'], true, false]);
});

test('anota lo que responde, sin tocar el turno', () => {
  const chat = chatFalso({ fallido: true });
  contarLoQueDice(chat, eventoDeCopilot('assistant.message', { content: 'Hecho.' }));
  assert.deepEqual([chat.piezas.map(({ text }) => text), chat.enTurno, chat.fallido], [['Hecho.'], false, true]);
});

test('recuerda lo que ya ha contado de una herramienta', () => {
  const chat = chatFalso();
  contarLoQueDice(chat, eventoDeCopilot('tool.execution_start', { toolCallId: 'i1', toolName: 'report_intent' }));
  contarLoQueDice(chat, eventoDeCopilot('tool.execution_complete', { toolCallId: 'i1' }));
  assert.deepEqual(chat.piezas, []);
});

test('lo que no es un evento no cuenta', () => {
  const chat = chatFalso();
  contarLoQueDice(chat, { method: 'userInput.request', id: 1, params: {} });
  assert.deepEqual([chat.mandado, chat.enTurno], [[], false]);
});
