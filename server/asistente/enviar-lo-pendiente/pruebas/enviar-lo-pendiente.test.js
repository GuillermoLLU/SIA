import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearEnviarLoPendiente } from '../enviar-lo-pendiente.js';

test('sin nada pendiente no envía', () => {
  const enviado = [];
  crearEnviarLoPendiente((...todo) => enviado.push(todo))(chatFalso());
  assert.deepEqual(enviado, []);
});

test('envía lo pendiente, una vez', () => {
  const enviado = [];
  const enviarLoPendiente = crearEnviarLoPendiente((suyo, texto) => enviado.push([suyo === chat, texto]));
  const chat = chatFalso({ pendiente: 'hola' });
  enviarLoPendiente(chat);
  enviarLoPendiente(chat);
  assert.deepEqual([enviado, chat.pendiente, chat.plazo], [[[true, 'hola']], null, null]);
});
