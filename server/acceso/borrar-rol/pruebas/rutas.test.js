import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaBorrarRol } from '../rutas.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa, caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { ROL } from './constantes.js';

test('borra el rol en la base con el JWT de quien llama', async (t) => {
  const base = baseFalsa();
  const url = await servirConSesion(t, rutaBorrarRol(base));
  assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'platform_delete_role', { p_role: ROL }]]);
});

for (const id of ['x', '1234', `${ROL}0`]) {
  test(`un id que no es de rol da 404 sin ir a la base: ${id}`, async (t) => {
    const base = baseFalsa();
    const url = await servirConSesion(t, rutaBorrarRol(base));
    assert.deepEqual(await pedir(`${url}/roles/${id}`, 'DELETE'), { status: 404, body: { error: 'Ese rol no existe.' } });
    assert.deepEqual(base.llamadas, []);
  });
}

test('lo que rechaza la base llega con su estado y su motivo', async (t) => {
  const rechazo = Object.assign(new Error('Administrador y Agente no se borran.'), { status: 403 });
  const url = await servirConSesion(t, rutaBorrarRol(baseFalsa({ platform_delete_role: rechazo })));
  assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'DELETE'), { status: 403, body: { error: 'Administrador y Agente no se borran.' } });
});

test('si la base no responde, 503', async (t) => {
  const url = await servirConSesion(t, rutaBorrarRol(baseFalsa({ platform_delete_role: caidaDeLaBase() })));
  assert.equal((await pedir(`${url}/roles/${ROL}`, 'DELETE')).status, 503);
});
