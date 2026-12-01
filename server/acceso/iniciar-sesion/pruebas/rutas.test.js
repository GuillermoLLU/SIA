import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conToken, pedir } from '../../compartido/pruebas/ayudantes.js';
import { ADMIN, CLAVE } from '../../compartido/pruebas/constantes.js';
import { montarComprobacion, montarEntrada, montarSesionGuardada } from './ayudantes.js';
import { EMAIL_MAXIMO, MALOS } from './constantes.js';

test('entrar: con las credenciales buenas, el token y el perfil, y se carga lo suyo', async (t) => {
  const { url, entradas, autenticacion } = await montarEntrada(t);
  const respuesta = await pedir(url, 'POST', { email: ADMIN.email, password: CLAVE, remember: true });
  assert.equal(respuesta.status, 200);
  assert.deepEqual(respuesta.body.user, ADMIN);
  assert.deepEqual(entradas, [respuesta.body.token]);
  assert.ok(await autenticacion.context(respuesta.body.token));
});

test('entrar sin «Mantener la sesión» la deja solo en memoria', async (t) => {
  const { url, config } = await montarEntrada(t);
  assert.equal((await pedir(url, 'POST', { email: ADMIN.email, password: CLAVE })).status, 200);
  assert.equal((await pedir(url, 'POST', { email: ADMIN.email, password: CLAVE, remember: false })).status, 200);
  assert.equal(config.actual().sessions, undefined);
});

test('entrar con «Mantener la sesión» la guarda', async (t) => {
  const { url, config } = await montarEntrada(t);
  await pedir(url, 'POST', { email: ADMIN.email, password: CLAVE, remember: true });
  assert.equal(config.actual().sessions.length, 1);
});

test('mínimo y máximo: un email de 3 y de 320 caracteres, aunque lleve espacios alrededor, y una contraseña de 1 y de 1024 llegan a la base', async (t) => {
  const { url, plataforma } = await montarEntrada(t);
  for (const credenciales of [{ email: 'a@b', password: 'x' }, { email: EMAIL_MAXIMO, password: 'x'.repeat(1024) }, { email: ` ${EMAIL_MAXIMO} `, password: 'x' }]) {
    assert.deepEqual(await pedir(url, 'POST', credenciales), { status: 401, body: { error: 'Email o contraseña incorrectos.' } });
  }
  assert.equal(EMAIL_MAXIMO.length, 320);
  assert.equal(plataforma.llamadas.filter((l) => l === 'signIn').length, 3);
});

for (const [credenciales, error] of MALOS) {
  test(`entrar con credenciales que no valen no llega a la base: ${JSON.stringify(credenciales).slice(0, 60)}`, async (t) => {
    const { url, plataforma } = await montarEntrada(t);
    assert.deepEqual(await pedir(url, 'POST', credenciales), { status: 400, body: { error } });
    assert.deepEqual(plataforma.llamadas, []);
  });
}

test('entrar con credenciales malas: 401 con el motivo; tras cinco, 429 con la espera', async (t) => {
  const { url, entradas } = await montarEntrada(t);
  for (let i = 0; i < 4; i += 1) assert.deepEqual(await pedir(url, 'POST', { email: ADMIN.email, password: 'mala' }), { status: 401, body: { error: 'Email o contraseña incorrectos.' } });
  assert.deepEqual(await pedir(url, 'POST', { email: ADMIN.email, password: 'mala' }), { status: 429, body: { error: 'Demasiados intentos. Espera 30 s.', wait: 30 } });
  assert.deepEqual(entradas, []);
});

test('entrar con la base caída: 503 con el motivo', async (t) => {
  const { url, plataforma } = await montarEntrada(t);
  plataforma.caida = true;
  assert.deepEqual(await pedir(url, 'POST', { email: ADMIN.email, password: CLAVE }), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});

test('entrar: lo enviado que no es JSON se rechaza, y solo responde a POST', async (t) => {
  const { url } = await montarEntrada(t);
  assert.deepEqual(await pedir(url, 'POST', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
  assert.deepEqual(await pedir(url, 'GET'), { status: 404, body: { error: 'no encontrado' } });
});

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

test('comprobar el equipo: listo, ok', async (t) => {
  assert.deepEqual(await pedir(await montarComprobacion(t), 'POST'), { status: 200, body: { ok: true } });
});

test('comprobar el equipo: si falta algo, 503 con su code y la guía', async (t) => {
  const url = await montarComprobacion(t, { vpn: false });
  assert.deepEqual(await pedir(url, 'POST'), { status: 503, body: { error: 'No estás conectado a la VPN del cliente.', code: 'vpn' } });
});

test('comprobar el equipo: solo responde a POST', async (t) => {
  assert.deepEqual(await pedir(await montarComprobacion(t), 'GET'), { status: 404, body: { error: 'no encontrado' } });
});
