import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir, servir } from '../../../shared/pruebas/ayudantes.js';
import { rutaGuardarConfiguracion } from '../rutas.js';
import { almacenCon } from './ayudantes.js';
import { CON_ROL } from './constantes.js';

test('guarda lo que viene, saneado, sin tocar lo demás', async (t) => {
  const almacen = almacenCon(CON_ROL);
  const url = await servir(t, rutaGuardarConfiguracion(almacen));
  assert.deepEqual(await pedir(url, 'PUT', { jira: { baseUrl: ' j ' }, snowflake: { user: 'luis', role: 'R_NUEVO', warehouse: 'WH_NUEVO' } }), { status: 200, body: { ok: true } });
  assert.deepEqual(almacen.guardada, { sessions: [1], jira: { baseUrl: 'j', token: '' }, snowflake: { user: 'luis', role: 'R_OTRO', warehouse: 'WH_OTRO' } });
});
