import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarRoles } from '../rutas.js';
import { baseFalsa, caidaDeLaBase, pedir, servirConSesion } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';

test('lista los roles de la base con el JWT de quien llama', async (t) => {
  const base = baseFalsa({ platform_list_roles: [{ id: 'r1', name: 'Agente' }] });
  const url = await servirConSesion(t, rutaListarRoles(base), QUIEN);
  assert.deepEqual(await pedir(`${url}/roles`, 'GET'), { status: 200, body: { roles: [{ id: 'r1', name: 'Agente' }] } });
  assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'platform_list_roles', undefined]]);
});

test('si la base no responde, 503 con su motivo', async (t) => {
  const url = await servirConSesion(t, rutaListarRoles(baseFalsa({ platform_list_roles: caidaDeLaBase() })), QUIEN);
  assert.deepEqual(await pedir(`${url}/roles`, 'GET'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});
