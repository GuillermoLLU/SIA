import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearEnviarACopilot } from '../enviar-a-copilot.js';
import { ponerImagen } from './ayudantes.js';

test('las imágenes del texto van dentro', async (t) => {
  const chat = chatFalso();
  await crearEnviarACopilot(() => {})(chat, `mira ${ponerImagen(t, 'foto.png', 'PNG!')}`);
  assert.deepEqual([chat.pedidos[0][1].prompt, chat.pedidos[0][1].attachments.length], ['mira [imagen adjunta: foto.png]', 1]);
});
