import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearEnviarLoPendiente } from '../enviar-lo-pendiente.js';

test('al enviarlo para su plazo', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const enviado = [];
  const enviarLoPendiente = crearEnviarLoPendiente((suyo, texto) => enviado.push([suyo === chat, texto]));
  const chat = chatFalso({ pendiente: 'hola', plazo: setTimeout(() => enviado.push('tarde'), 10) });
  enviarLoPendiente(chat);
  enviarLoPendiente(chat);
  t.mock.timers.tick(10);
  assert.deepEqual([enviado, chat.pendiente, chat.plazo], [[[true, 'hola']], null, null]);
});
