import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('lo escrito llega a Copilot con sus imágenes dentro', E2E, async (t) => {
  const { hasta, hastaCopilot, decir, ponerFichero } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  const ruta = ponerFichero('mi foto.png', 'PNG!');
  decir(`mira ${ruta} y dime`);
  const { params } = await hastaCopilot(({ method }) => method === 'session.send');
  assert.deepEqual([params.prompt, params.displayPrompt, params.mode], ['mira [imagen adjunta: mi foto.png] y dime', `mira ${ruta} y dime`, 'enqueue']);
  assert.deepEqual(params.attachments, [{ type: 'blob', data: 'UE5HIQ==', mimeType: 'image/png', displayName: 'mi foto.png' }]);
});
