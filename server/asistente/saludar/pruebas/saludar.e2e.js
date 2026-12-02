import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('al conectar dice si Copilot está, las skills, los chats abiertos y los proyectos', E2E, async (t) => {
  const { hasta } = await abrirSocket(t);
  assert.deepEqual(await hasta(({ type }) => type === 'hello'), { type: 'hello', copilot: { available: true }, skills: [], sessions: [], accessProjects: [] });
});
