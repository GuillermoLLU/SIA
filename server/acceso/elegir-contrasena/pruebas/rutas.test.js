import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { conToken } from '../../compartido/pruebas/ayudantes.js';
import { montarContrasena } from './ayudantes.js';

test('con sesión: la cambia en la base, marca el cambio y el perfil se vuelve a pedir', async (t) => {
  const { url, token, plataforma, autenticacion } = await montarContrasena(t);
  assert.deepEqual(await pedir(url, 'POST', { password: 'Nueva-Clave-2026' }, conToken(token)), { status: 200, body: { ok: true } });
  const desde = plataforma.llamadas.findIndex((l) => Array.isArray(l));
  assert.deepEqual(plataforma.llamadas.slice(desde), [['updateOwnPassword', 'at1', 'Nueva-Clave-2026'], 'platform_password_changed']);
  await autenticacion.context(token);
  assert.equal(plataforma.llamadas.at(-1), 'platform_whoami');
});

for (const password of ['123456', 'x'.repeat(1024)]) {
  test(`mínimo y máximo: ${password.length} caracteres se aceptan`, async (t) => {
    const { url, token } = await montarContrasena(t);
    assert.equal((await pedir(url, 'POST', { password }, conToken(token))).status, 200);
  });
}

for (const [cuerpo, error] of [['null', 'Escribe la contraseña nueva.'], [{}, 'Escribe la contraseña nueva.'], [{ password: '      ' }, 'Escribe la contraseña nueva.'], [{ password: '12345' }, 'La contraseña necesita 6 caracteres o más.'], [{ password: 123456 }, 'Escribe la contraseña nueva.'], [{ password: 'x'.repeat(1025) }, 'La contraseña admite como mucho 1024 caracteres.']]) {
  test(`una contraseña que no vale no llega a la base: ${JSON.stringify(cuerpo).slice(0, 40)}`, async (t) => {
    const { url, token, plataforma } = await montarContrasena(t);
    assert.deepEqual(await pedir(url, 'POST', cuerpo, conToken(token)), { status: 400, body: { error } });
    assert.equal(plataforma.llamadas.some((l) => Array.isArray(l)), false);
  });
}

for (const cabeceras of [{}, conToken('otro')]) {
  test(`sin sesión no se cambia: ${JSON.stringify(cabeceras)}`, async (t) => {
    const { url, plataforma } = await montarContrasena(t);
    assert.deepEqual(await pedir(url, 'POST', { password: 'Nueva-Clave-2026' }, cabeceras), { status: 401, body: { error: 'Inicia sesión.' } });
    assert.equal(plataforma.llamadas.some((l) => Array.isArray(l)), false);
  });
}

test('si la base falla al cambiarla, su motivo', async (t) => {
  const { url, token, plataforma } = await montarContrasena(t);
  plataforma.updateOwnPassword = async () => { throw Object.assign(new Error('La contraseña nueva tiene que ser distinta de la actual.'), { status: 422 }); };
  assert.deepEqual(await pedir(url, 'POST', { password: 'Nueva-Clave-2026' }, conToken(token)), { status: 422, body: { error: 'La contraseña nueva tiene que ser distinta de la actual.' } });
});

test('lo enviado que no es JSON se rechaza, y solo responde a POST', async (t) => {
  const { url, token } = await montarContrasena(t);
  assert.deepEqual(await pedir(url, 'POST', '{roto', conToken(token)), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
  assert.deepEqual(await pedir(url, 'GET', undefined, conToken(token)), { status: 404, body: { error: 'no encontrado' } });
});
