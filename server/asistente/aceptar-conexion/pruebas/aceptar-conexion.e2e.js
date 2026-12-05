import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { noConecta } from './ayudantes.js';

test('con la sesión se conecta; sin ella, o con otra, no', E2E, async (t) => {
  const { direccionDelSocket, hasta } = await abrirSocket(t);
  await hasta(({ type }) => type === 'hello');
  const { origin } = new URL(direccionDelSocket);
  for (const direccion of [`${origin}/`, `${origin}/?a=`, `${origin}/?a=otro`]) assert.equal(await noConecta(direccion), true);
});
