import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { montarEdicion } from './ayudantes.js';
import { NO_VALIDOS, ROL, VALIDOS } from './constantes.js';

for (const [rol, esperado] of VALIDOS) {
  test(`guarda el rol con lo que llega y pone al día las claves de todos: ${JSON.stringify(rol).slice(0, 50)}`, async (t) => {
    const { url, base, sincronizadas } = await montarEdicion(t);
    assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'PUT', rol), { status: 200, body: { ok: true } });
    assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'platform_save_role', { p_role: ROL, ...esperado }]]);
    assert.deepEqual(sincronizadas, [[QUIEN.accessToken, null]]);
  });
}

test('si alguna clave no se pudo poner al día, lo dice con el primer motivo', async (t) => {
  const { url } = await montarEdicion(t, { problemas: ['la base no responde', 'otra'] });
  assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'PUT', { name: 'Agente', views: [] }), { status: 200, body: { ok: true, warning: 'Hecho, pero sin su clave de poder en la base: la base no responde' } });
});

for (const [rol, error] of NO_VALIDOS) {
  test(`lo que no es un rol se rechaza con su motivo sin ir a la base: ${JSON.stringify(rol)?.slice(0, 50)}`, async (t) => {
    const { url, base, sincronizadas } = await montarEdicion(t);
    assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'PUT', JSON.stringify(rol)), { status: 400, body: { error } });
    assert.deepEqual([base.llamadas, sincronizadas], [[], []]);
  });
}

for (const id of ['x', '1234', `${ROL}0`]) {
  test(`un id que no es de rol da 404 sin leer nada: ${id}`, async (t) => {
    const { url, base } = await montarEdicion(t);
    assert.deepEqual(await pedir(`${url}/roles/${id}`, 'PUT', { name: 'Agente', views: [] }), { status: 404, body: { error: 'Ese rol no existe.' } });
    assert.deepEqual(base.llamadas, []);
  });
}

test('lo enviado que no es JSON se rechaza', async (t) => {
  const { url } = await montarEdicion(t);
  assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'PUT', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('lo que rechaza la base llega con su estado y su motivo, sin tocar las claves; si no responde, 503', async (t) => {
  const propio = Object.assign(new Error('No puedes cambiar el rol que tienes tú.'), { status: 403 });
  const { url, sincronizadas } = await montarEdicion(t, { respuestas: { platform_save_role: propio } });
  assert.deepEqual(await pedir(`${url}/roles/${ROL}`, 'PUT', { name: 'Agente', views: [] }), { status: 403, body: { error: 'No puedes cambiar el rol que tienes tú.' } });
  assert.deepEqual(sincronizadas, []);
  const caida = await montarEdicion(t, { respuestas: { platform_save_role: caidaDeLaBase() } });
  assert.equal((await pedir(`${caida.url}/roles/${ROL}`, 'PUT', { name: 'Agente', views: [] })).status, 503);
});
