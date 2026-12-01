import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { montarCambio } from './ayudantes.js';
import { CLAVES, ID, NO_VALIDOS, VALIDOS } from './constantes.js';

for (const [cambio, enLaBase, claves] of VALIDOS) {
  test(`cambia en la base solo lo que llega y pone sus claves al día si cambia su acceso: ${JSON.stringify(cambio).slice(0, 60)}`, async (t) => {
    const { url, base, sincronizadas, refrescados } = await montarCambio(t);
    assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', cambio), { status: 200, body: { ok: true } });
    assert.deepEqual(base.llamadas, enLaBase ? [[QUIEN.accessToken, 'platform_update_user', { p_user: ID, ...enLaBase }]] : []);
    assert.deepEqual(sincronizadas, claves ? [[QUIEN.accessToken, ID]] : []);
    assert.deepEqual(refrescados, []);
  });
}

for (const clave of CLAVES) {
  test(`una contraseña nueva va a la función, sin tocar la base: ${clave.length} unidades`, async (t) => {
    const { url, base } = await montarCambio(t);
    assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', { password: clave }), { status: 200, body: { ok: true } });
    assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'sia-users set_password', { action: 'set_password', id: ID, password: clave }]]);
  });
}

test('datos y contraseña a la vez: primero la base, luego la función', async (t) => {
  const { url, base } = await montarCambio(t);
  await pedir(`${url}/${ID}`, 'PUT', { name: 'Ana', password: '123456' });
  assert.deepEqual(base.llamadas.map(([, clave]) => clave), ['platform_update_user', 'sia-users set_password']);
});

for (const [cambio, error] of NO_VALIDOS) {
  test(`lo que no es un cambio se rechaza con su motivo sin ir a la base: ${JSON.stringify(cambio).slice(0, 60)}`, async (t) => {
    const { url, base, sincronizadas } = await montarCambio(t);
    assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', cambio), { status: 400, body: { error } });
    assert.deepEqual([base.llamadas, sincronizadas], [[], []]);
  });
}

for (const id of ['x', '1234', `${ID}x`]) {
  test(`un id que no es de persona da 404 sin leer nada: ${id}`, async (t) => {
    const { url, base } = await montarCambio(t);
    assert.deepEqual(await pedir(`${url}/${id}`, 'PUT', '{roto'), { status: 404, body: { error: 'Ese usuario no existe.' } });
    assert.deepEqual(base.llamadas, []);
  });
}

test('un cuerpo vacío (null) no cambia nada', async (t) => {
  const { url, base, sincronizadas } = await montarCambio(t);
  assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', 'null'), { status: 200, body: { ok: true } });
  assert.deepEqual([base.llamadas, sincronizadas], [[], []]);
});

test('lo enviado que no es JSON se rechaza', async (t) => {
  const { url } = await montarCambio(t);
  assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('cambiar los datos de uno mismo refresca su perfil en la sesión', async (t) => {
  const { url, refrescados } = await montarCambio(t);
  assert.deepEqual(await pedir(`${url}/${QUIEN.user.id}`, 'PUT', { name: 'Yo' }), { status: 200, body: { ok: true } });
  assert.deepEqual(refrescados, [QUIEN.token]);
});

test('si las claves no se ponen al día, lo avisa sin deshacer el cambio', async (t) => {
  const { url } = await montarCambio(t, { problemas: ['la base no responde'] });
  assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', { active: false }), { status: 200, body: { ok: true, warning: 'Hecho, pero sin su clave de poder en la base: la base no responde' } });
});

test('lo que rechaza la base llega con su estado y su motivo, sin tocar claves; si no responde, 503', async (t) => {
  const propio = Object.assign(new Error('No puedes cambiar tu propio rol, tus vistas ni tu regla, ni desactivarte.'), { status: 403 });
  const { url, sincronizadas } = await montarCambio(t, { respuestas: { platform_update_user: propio } });
  assert.deepEqual(await pedir(`${url}/${ID}`, 'PUT', { active: false }), { status: 403, body: { error: propio.message } });
  assert.deepEqual(sincronizadas, []);
  const caida = await montarCambio(t, { respuestas: { 'sia-users set_password': caidaDeLaBase() } });
  assert.equal((await pedir(`${caida.url}/${ID}`, 'PUT', { password: '123456' })).status, 503);
});
