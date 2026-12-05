import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sesionExigida } from '../sesion-exigida.js';
import { autenticacionCon } from '../../compartido/pruebas/ayudantes.js';
import { ADMIN, CLAVE } from '../../compartido/pruebas/constantes.js';
import { partes, peticion } from './ayudantes.js';
import { CON_SESION, ELIGE_CONTRASENA, INICIA_SESION, SIN_SESION } from './constantes.js';

for (const [ruta, metodo] of SIN_SESION) {
  test(`${metodo} ${ruta} no pide sesión ni pregunta a la base`, async (t) => {
    const { autenticacion, plataforma } = autenticacionCon(t);
    assert.deepEqual(await sesionExigida(autenticacion, peticion(metodo), partes(ruta)), { who: null });
    assert.deepEqual(plataforma.llamadas, []);
  });
}

for (const [ruta, metodo] of CON_SESION) {
  test(`${metodo} ${ruta} sin sesión: 401 «Inicia sesión.»`, async (t) => {
    const { autenticacion } = autenticacionCon(t);
    assert.deepEqual(await sesionExigida(autenticacion, peticion(metodo), partes(ruta)), INICIA_SESION);
  });
}

for (const token of ['', 'otro', 'x'.repeat(5000)]) {
  test(`con un token que no es una sesión: 401: ${token.length} caracteres`, async (t) => {
    const { autenticacion } = autenticacionCon(t);
    assert.deepEqual(await sesionExigida(autenticacion, peticion('GET', token), partes('/api/metrics')), INICIA_SESION);
  });
}

test('con una sesión que vale: quién llama, su JWT y su token', async (t) => {
  const { autenticacion } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  assert.deepEqual(await sesionExigida(autenticacion, peticion('GET', token), partes('/api/metrics')), { who: { user: ADMIN, accessToken: 'at1', token } });
});

test('con la contraseña por elegir: 401 «Elige tu contraseña para seguir.»', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  plataforma.rpc = async () => ({ ...ADMIN, must_change_password: true });
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  assert.deepEqual(await sesionExigida(autenticacion, peticion('GET', token), partes('/api/config')), ELIGE_CONTRASENA);
});

test('si la base no responde y no hay nada conocido: 503 con el motivo', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(3_600_000);
  plataforma.caida = true;
  assert.deepEqual(await sesionExigida(autenticacion, peticion('GET', token), partes('/api/metrics')), { respuesta: { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } } });
});

test('un fallo propio al comprobar la sesión no se disfraza de base caída: sube tal cual', async () => {
  const fallo = new TypeError('roto');
  const autenticacion = { context: async () => { throw fallo; } };
  await assert.rejects(sesionExigida(autenticacion, peticion('GET', 't'), partes('/api/metrics')), (error) => error === fallo);
});
