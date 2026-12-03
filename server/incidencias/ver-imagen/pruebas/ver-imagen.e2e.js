import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, PNG } from '../../compartido/pruebas/constantes.js';

test('al retomar Resolver se ve la imagen que se adjuntó', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const data = Buffer.concat([Buffer.from(PNG, 'base64'), Buffer.from('😀 png')]).toString('base64');
  await pedir('/issues/INC1/draft/file', { token, metodo: 'PUT', cuerpo: { name: 'captura.png', type: 'image/png', data } });
  assert.deepEqual(await pedir('/issues/INC1/draft/file/1', { token }), { status: 200, body: { name: 'captura.png', type: 'image/png', data } });
});
