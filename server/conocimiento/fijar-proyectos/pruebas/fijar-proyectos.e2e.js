import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA, PROYECTO_1 } from '../../compartido/pruebas/constantes.js';
import { conocimientoDe } from './ayudantes.js';
import { ALTA, DESCONOCIDO, YA_NO_EXISTE } from './constantes.js';

test('al dar de alta con proyectos y al asignarlos después, la persona ve en la instancia los de la base que se marcaron', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTORA, { base: BASE_E2E });
  const { body: { user, warning } } = await pedir('/users', { token, metodo: 'POST', cuerpo: { ...ALTA, projects: [PROYECTO_1] } });
  assert.equal(warning, undefined);
  assert.deepEqual(await conocimientoDe(pedir, token, user.id), [{ base_id: BASE_E2E.id, groups: [{ id: PROYECTO_1, name: 'Proyecto 1' }] }]);
  assert.deepEqual(await pedir(`/knowledge/people/${user.id}/projects`, { token, metodo: 'PUT', cuerpo: { projects: [] } }), { status: 200, body: { ok: true } });
  assert.deepEqual(await conocimientoDe(pedir, token, user.id), [{ base_id: BASE_E2E.id, groups: [] }]);
  assert.deepEqual(await pedir(`/knowledge/people/${user.id}/projects`, { token, metodo: 'PUT', cuerpo: { projects: [DESCONOCIDO] } }), { status: 409, body: { error: YA_NO_EXISTE } });
  assert.deepEqual(await conocimientoDe(pedir, token, user.id), [{ base_id: BASE_E2E.id, groups: [] }]);
});
