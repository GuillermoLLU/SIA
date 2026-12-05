import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { HOLA, QUIEN_ADJUNTA } from './constantes.js';

test('POST /api/upload guarda el fichero en este equipo; vacío, 400', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_ADJUNTA);
  const { status, body } = await pedir('/upload', { token, metodo: 'POST', cuerpo: { name: 'nota.txt', data: HOLA } });
  assert.deepEqual([status, body.ok, body.name, fs.readFileSync(body.absPath, 'utf8')], [200, true, '1-nota.txt', 'hola ñ 😀']);
  assert.deepEqual(await pedir('/upload', { token, metodo: 'POST', cuerpo: { name: 'nota.txt', data: '' } }), { status: 400, body: { error: 'El fichero está vacío.' } });
});

test('sin sesión no se sube nada', E2E, async (t) => {
  const { pedir } = await abrirBridge(t, QUIEN_ADJUNTA);
  assert.equal((await pedir('/upload', { metodo: 'POST', cuerpo: { name: 'nota.txt', data: HOLA } })).status, 401);
});
