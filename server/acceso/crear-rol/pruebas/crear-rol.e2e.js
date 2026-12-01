import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';

test('POST /api/users/roles crea el rol en la base (con la regla básica, que la base guarda como ninguna) y da su id; sin nombre, 400 con el motivo', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR);
  const creado = await pedir('/users/roles', { token, metodo: 'POST', cuerpo: { name: 'Supervisión', views: ['people'], rule: 'basic' } });
  assert.equal(creado.status, 200);
  assert.deepEqual((await pedir('/users/roles', { token })).body.roles, [{ id: creado.body.id, name: 'Supervisión', views: ['people'], rule: null }]);
  assert.deepEqual(await pedir('/users/roles', { token, metodo: 'POST', cuerpo: { name: ' ', views: [] } }), { status: 400, body: { error: 'Ponle al rol un nombre de 1 a 40 caracteres.' } });
});
