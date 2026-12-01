import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaCrearRol } from '../rutas.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa, caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { NO_VALIDOS, VALIDOS } from './constantes.js';

for (const [rol, esperado] of VALIDOS) {
  test(`crea el rol con lo que llega, del mínimo al máximo, y devuelve su id: ${JSON.stringify(rol).slice(0, 50)}`, async (t) => {
    const base = baseFalsa({ platform_save_role: 'r-nuevo' });
    const url = await servirConSesion(t, rutaCrearRol(base));
    assert.deepEqual(await pedir(`${url}/roles`, 'POST', rol), { status: 200, body: { id: 'r-nuevo' } });
    assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'platform_save_role', { p_role: null, ...esperado }]]);
  });
}

for (const [rol, error] of NO_VALIDOS) {
  test(`lo que no es un rol se rechaza con su motivo sin ir a la base: ${JSON.stringify(rol)?.slice(0, 50)}`, async (t) => {
    const base = baseFalsa();
    const url = await servirConSesion(t, rutaCrearRol(base));
    assert.deepEqual(await pedir(`${url}/roles`, 'POST', JSON.stringify(rol)), { status: 400, body: { error } });
    assert.deepEqual(base.llamadas, []);
  });
}

test('lo enviado que no es JSON se rechaza', async (t) => {
  const url = await servirConSesion(t, rutaCrearRol(baseFalsa()));
  assert.deepEqual(await pedir(`${url}/roles`, 'POST', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('lo que rechaza la base llega con su estado y su motivo; si no responde, 503', async (t) => {
  const repetido = Object.assign(new Error('Ya hay un rol con ese nombre.'), { status: 409 });
  const url = await servirConSesion(t, rutaCrearRol(baseFalsa({ platform_save_role: repetido })));
  assert.deepEqual(await pedir(`${url}/roles`, 'POST', { name: 'Agente', views: [] }), { status: 409, body: { error: 'Ya hay un rol con ese nombre.' } });
  const caida = await servirConSesion(t, rutaCrearRol(baseFalsa({ platform_save_role: caidaDeLaBase() })));
  assert.equal((await pedir(`${caida}/roles`, 'POST', { name: 'Agente', views: [] })).status, 503);
});
