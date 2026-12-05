import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('la pregunta con la que se abre es lo primero que recibe Copilot', E2E, async (t) => {
  const { mandar, hastaCopilot } = await abrirSocket(t);
  mandar({ type: 'start', knowledge: 'auto', projects: [], prompt: '  ¿Qué hace la PDA?  ' });
  assert.equal((await hastaCopilot(({ method }) => method === 'session.send')).params.prompt, '¿Qué hace la PDA?');
});

test('una pregunta de más se rechaza con su motivo', E2E, async (t) => {
  const { mandar, hasta } = await abrirSocket(t);
  mandar({ type: 'start', prompt: 'x'.repeat(200_001) });
  assert.equal((await hasta(({ type }) => type === 'error')).message, 'El mensaje es demasiado largo: como mucho, 200.000 caracteres.');
});
