import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA } from '../../compartido/pruebas/constantes.js';
import { PROYECTO_1, PROYECTO_DESCONOCIDO } from './constantes.js';

test('PUT /api/knowledge/people/:id/projects le da los proyectos de la base; uno que no existe, 409; un id que no es de persona, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTORA, { base: BASE_E2E });
  const { body: { user } } = await pedir('/users', { token, metodo: 'POST', cuerpo: { email: 'ana@sia.test', name: 'Ana', password: 'clave-de-prueba' } });
  assert.deepEqual(await pedir(`/knowledge/people/${user.id}/projects`, { token, metodo: 'PUT', cuerpo: { projects: [PROYECTO_1] } }), { status: 200, body: { ok: true } });
  const ana = (await pedir('/users', { token })).body.users.find(({ id }) => id === user.id);
  assert.deepEqual(ana.knowledge, [{ base_id: BASE_E2E.id, groups: [{ id: PROYECTO_1, name: 'Proyecto 1' }] }]);
  assert.deepEqual(await pedir(`/knowledge/people/${user.id}/projects`, { token, metodo: 'PUT', cuerpo: { projects: [PROYECTO_DESCONOCIDO] } }), { status: 409, body: { error: 'Algún grupo ya no existe en la base: vuelve a abrirla.' } });
  assert.deepEqual(await pedir('/knowledge/people/x/projects', { token, metodo: 'PUT', cuerpo: { projects: [] } }), { status: 404, body: { error: 'No existe.' } });
});
