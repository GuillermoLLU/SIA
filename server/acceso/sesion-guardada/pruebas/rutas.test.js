import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { conToken } from '../../compartido/pruebas/ayudantes.js';
import { ADMIN, CLAVE } from '../../compartido/pruebas/constantes.js';
import { montarSesionGuardada } from './ayudantes.js';

test('sesión guardada: con un token vivo, el perfil al día, y se carga lo suyo', async (t) => {
  const { url, entradas, autenticacion, plataforma } = await montarSesionGuardada(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  const antes = plataforma.llamadas.length;
  assert.deepEqual(await pedir(url, 'GET', undefined, conToken(token)), { status: 200, body: { user: ADMIN } });
  assert.deepEqual(plataforma.llamadas.slice(antes), ['platform_whoami']);
  assert.deepEqual(entradas, [token]);
});

for (const cabeceras of [{}, conToken('otro')]) {
  test(`sesión guardada: sin un token vivo, 401: ${JSON.stringify(cabeceras)}`, async (t) => {
    const { url, entradas } = await montarSesionGuardada(t);
    assert.deepEqual(await pedir(url, 'GET', undefined, cabeceras), { status: 401, body: { error: 'sin sesión' } });
    assert.deepEqual(entradas, []);
  });
}

test('sesión guardada con la base caída y nada conocido: 503', async (t) => {
  const { url, autenticacion, plataforma } = await montarSesionGuardada(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  t.mock.timers.tick(3_600_000);
  plataforma.caida = true;
  assert.deepEqual(await pedir(url, 'GET', undefined, conToken(token)), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});

test('sesión guardada: solo responde a GET', async (t) => {
  const { url } = await montarSesionGuardada(t);
  assert.deepEqual(await pedir(url, 'POST'), { status: 404, body: { error: 'no encontrado' } });
});
