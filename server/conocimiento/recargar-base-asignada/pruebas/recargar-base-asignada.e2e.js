import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, PROYECTO_1 } from '../../compartido/pruebas/constantes.js';
import { esperarA } from '../../compartido/pruebas/ayudantes.js';
import { EN_USO, GESTORA_CON_ID } from './constantes.js';

test('al cambiar los proyectos de quien llama, el bridge vuelve a cargar su base con ellos', E2E, async (t) => {
  const { pedir, token, salida } = await abrirBridge(t, GESTORA_CON_ID, { base: BASE_E2E });
  await esperarA(() => salida().includes(EN_USO));
  assert.deepEqual(await pedir(`/knowledge/people/${GESTORA_CON_ID.id}/projects`, { token, metodo: 'PUT', cuerpo: { projects: [PROYECTO_1] } }), { status: 200, body: { ok: true } });
  await esperarA(() => salida().split(EN_USO).length === 3);
});
