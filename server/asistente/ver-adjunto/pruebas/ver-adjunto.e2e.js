import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { NO_ESTA, NOTA, QUIEN_MIRA } from './constantes.js';

test('GET /api/uploads/:nombre da el adjunto, también sin sesión; uno que no está, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_MIRA);
  const { body: subido } = await pedir('/upload', { token, metodo: 'POST', cuerpo: { name: 'nota.json', data: Buffer.from(JSON.stringify(NOTA)).toString('base64') } });
  assert.deepEqual(await pedir(`/uploads/${subido.name}`), { status: 200, body: NOTA });
  assert.deepEqual(await pedir('/uploads/7-nada.png'), { status: 404, body: NO_ESTA });
});
