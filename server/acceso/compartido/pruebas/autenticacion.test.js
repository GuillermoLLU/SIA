import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAutenticacion } from '../autenticacion.js';
import { autenticacionCon, configFalsa, plataformaFalsa } from './ayudantes.js';
import { ADMIN, CLAVE } from './constantes.js';

test('entrar: el perfil sale de la base; con «Mantener» se guarda el refresh token, nunca el JWT ni el token', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const entrada = await autenticacion.login(' Admin@Empresa.com ', CLAVE, true);
  assert.deepEqual(entrada.user, ADMIN);
  const guardado = JSON.stringify(config.actual().sessions);
  assert.equal(guardado.includes('r1'), true);
  assert.equal(guardado.includes('at1'), false);
  assert.equal(guardado.includes(entrada.token), false);
  assert.deepEqual((await autenticacion.context(entrada.token)).user, ADMIN);
});

test('entrar sin «Mantener»: la sesión vive solo en memoria', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const entrada = await autenticacion.login(ADMIN.email, CLAVE, false);
  assert.equal(config.actual().sessions, undefined);
  assert.deepEqual(await autenticacion.context(entrada.token), { user: ADMIN, accessToken: 'at1' });
});

test('al crearse, recupera las sesiones guardadas que siguen vivas', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const entrada = await autenticacion.login(ADMIN.email, CLAVE, true);
  const otra = crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  assert.deepEqual((await otra.context(entrada.token)).user, ADMIN);
});

test('credenciales malas: el motivo de la base; cuenta desactivada: se cierra su sesión de Supabase', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  assert.deepEqual(await autenticacion.login(ADMIN.email, 'mala', false), { error: 'Email o contraseña incorrectos.' });
  plataforma.activa = false;
  assert.deepEqual(await autenticacion.login(ADMIN.email, CLAVE, false), { error: 'Tu cuenta está desactivada o no tiene acceso a SIA.' });
  assert.equal(plataforma.llamadas.filter((l) => l === 'signOut').length, 1);
});

test('cinco fallos seguidos imponen 30 s, en los que ni la clave buena llega a la base', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  for (let i = 0; i < 4; i += 1) await autenticacion.login(ADMIN.email, 'mala', false);
  assert.deepEqual(await autenticacion.login(ADMIN.email, 'mala', false), { wait: 30 });
  const intentos = plataforma.llamadas.length;
  t.mock.timers.tick(10_000);
  assert.deepEqual(await autenticacion.login(ADMIN.email, CLAVE, false), { wait: 20 });
  assert.equal(plataforma.llamadas.length, intentos);
  t.mock.timers.tick(20_000);
  assert.ok((await autenticacion.login(ADMIN.email, CLAVE, false)).token);
});

test('un acierto reinicia la cuenta de fallos', async (t) => {
  const { autenticacion } = autenticacionCon(t);
  for (let i = 0; i < 4; i += 1) await autenticacion.login(ADMIN.email, 'mala', false);
  await autenticacion.login(ADMIN.email, CLAVE, false);
  for (let i = 0; i < 4; i += 1) assert.deepEqual(await autenticacion.login(ADMIN.email, 'mala', false), { error: 'Email o contraseña incorrectos.' });
});

test('la cuenta desactivada cuenta como fallo para el freno', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  plataforma.activa = false;
  for (let i = 0; i < 4; i += 1) await autenticacion.login(ADMIN.email, CLAVE, false);
  assert.deepEqual(await autenticacion.login(ADMIN.email, CLAVE, false), { wait: 30 });
});

test('si la base no responde al entrar, se avisa y no cuenta como fallo', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  plataforma.caida = true;
  for (let i = 0; i < 6; i += 1) await assert.rejects(autenticacion.login(ADMIN.email, CLAVE, false), { status: 503 });
  plataforma.caida = false;
  assert.ok((await autenticacion.login(ADMIN.email, CLAVE, false)).token);
});

test('si la base cae justo al pedir el perfil, se avisa y se cierra la sesión de Supabase', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  plataforma.rpc = async () => { throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 502 }); };
  await assert.rejects(autenticacion.login(ADMIN.email, CLAVE, false), { status: 502 });
  assert.equal(plataforma.llamadas.includes('signOut'), true);
});

test('dentro del minuto, el perfil no se vuelve a pedir; pasado, sí', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  const antes = plataforma.llamadas.length;
  await autenticacion.context(token);
  assert.equal(plataforma.llamadas.length, antes);
  t.mock.timers.tick(59_999);
  await autenticacion.context(token);
  assert.equal(plataforma.llamadas.length, antes);
  t.mock.timers.tick(1);
  await autenticacion.context(token);
  assert.deepEqual(plataforma.llamadas.slice(antes), ['platform_whoami']);
});

test('desactivada o revocada, la sesión cae y se borra', async (t) => {
  const { autenticacion, plataforma, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  t.mock.timers.tick(61_000);
  plataforma.activa = false;
  assert.equal(await autenticacion.context(token), null);
  assert.deepEqual(config.actual().sessions, []);
  assert.equal(await autenticacion.context(token), null);
});

test('una sesión en memoria revocada también cae', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(61_000);
  plataforma.activa = false;
  assert.equal(await autenticacion.context(token), null);
  plataforma.activa = true;
  assert.equal(await autenticacion.context(token), null);
});

test('con fresh se pregunta siempre, aunque esté dentro del minuto', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  plataforma.activa = false;
  assert.ok(await autenticacion.context(token));
  assert.equal(await autenticacion.context(token, { fresh: true }), null);
});

test('antes de caducar, renueva el JWT una sola vez aunque lo pidan dos a la vez, y guarda el refresh rotado', async (t) => {
  const { autenticacion, plataforma, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  t.mock.timers.tick(3_600_000 - 60_000);
  const [uno, otro] = await Promise.all([autenticacion.context(token), autenticacion.context(token)]);
  assert.equal(plataforma.llamadas.filter((l) => l === 'refresh').length, 1);
  assert.equal(uno.accessToken, 'at2');
  assert.equal(otro.accessToken, 'at2');
  assert.equal(config.actual().sessions[0].refreshToken, 'r2');
});

test('a más de un minuto de caducar no se renueva', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(3_600_000 - 60_001);
  assert.equal((await autenticacion.context(token)).accessToken, 'at1');
  assert.equal(plataforma.llamadas.includes('refresh'), false);
});

test('a un minuto justo de caducar se renueva, aunque el perfil se haya revisado hace poco', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  plataforma.vida = 90_000;
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(30_000);
  assert.equal((await autenticacion.context(token)).accessToken, 'at2');
  assert.equal(plataforma.llamadas.filter((l) => l === 'refresh').length, 1);
});

test('tras renovar, el contexto se reutiliza dentro del minuto sin volver a la base', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(3_600_000);
  await autenticacion.context(token);
  const antes = plataforma.llamadas.length;
  assert.deepEqual(await autenticacion.context(token), { user: ADMIN, accessToken: 'at2' });
  assert.equal(plataforma.llamadas.length, antes);
});

test('al renovar una sesión en memoria, el refresh rotado no se escribe en la config', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(3_600_000);
  assert.equal((await autenticacion.context(token)).accessToken, 'at2');
  assert.equal(config.actual().sessions, undefined);
});

test('una sesión guardada sin JWT en memoria (tras reiniciar) se renueva al usarla', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  const otra = crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  assert.equal((await otra.context(token)).accessToken, 'at2');
});

test('con la base caída se sigue con lo último conocido mientras el JWT valga; después, se avisa', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(61_000);
  plataforma.caida = true;
  assert.deepEqual((await autenticacion.context(token)).user, ADMIN);
  t.mock.timers.tick(3_600_000);
  await assert.rejects(autenticacion.context(token), { status: 503 });
});

test('con la base caída, en el instante en que el JWT caduca ya se avisa', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  t.mock.timers.tick(3_600_000);
  plataforma.caida = true;
  await assert.rejects(autenticacion.context(token), { status: 503 });
});

test('con la base caída y sin nada conocido (tras reiniciar), se avisa', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  const caida = plataformaFalsa();
  caida.caida = true;
  const otra = crearAutenticacion({ platform: caida, readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  await assert.rejects(otra.context(token), { status: 503 });
});

test('un token desconocido no tiene contexto', async (t) => {
  const { autenticacion } = autenticacionCon(t);
  assert.equal(await autenticacion.context('otro'), null);
});

test('refrescar el perfil hace que el siguiente contexto lo vuelva a pedir', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  autenticacion.refreshProfile(token);
  autenticacion.refreshProfile('otro');
  const antes = plataforma.llamadas.length;
  await autenticacion.context(token);
  assert.deepEqual(plataforma.llamadas.slice(antes), ['platform_whoami']);
});

test('refrescar el perfil de una sesión guardada sin JWT en memoria no hace nada', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  const otra = crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  assert.doesNotThrow(() => otra.refreshProfile(token));
});

test('salir cierra la sesión de Supabase y la local, y la borra de la config', async (t) => {
  const { autenticacion, plataforma, config } = autenticacionCon(t, { jira: { baseUrl: 'x' } });
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  await autenticacion.logout(token);
  assert.equal(plataforma.llamadas.at(-1), 'signOut');
  assert.deepEqual(config.actual(), { jira: { baseUrl: 'x' }, sessions: [] });
  assert.equal(await autenticacion.context(token), null);
});

test('salir de una sesión guardada conserva las demás guardadas y no guarda las de memoria', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const una = await autenticacion.login(ADMIN.email, CLAVE, true);
  const otra = await autenticacion.login(ADMIN.email, CLAVE, true);
  const efimera = await autenticacion.login(ADMIN.email, CLAVE, false);
  await autenticacion.logout(una.token);
  const recuperada = crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  assert.equal(config.actual().sessions.length, 1);
  assert.equal(await recuperada.context(una.token), null);
  assert.equal(await recuperada.context(efimera.token), null);
  assert.deepEqual((await recuperada.context(otra.token)).user, ADMIN);
  assert.deepEqual((await autenticacion.context(efimera.token)).user, ADMIN);
});

test('salir de una sesión en memoria no toca la config', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const guardada = await autenticacion.login(ADMIN.email, CLAVE, true);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  const escrituras = config.escrituras();
  await autenticacion.logout(token);
  assert.equal(config.escrituras(), escrituras);
  assert.equal(await autenticacion.context(token), null);
  assert.deepEqual((await autenticacion.context(guardada.token)).user, ADMIN);
});

test('salir aunque Supabase no responda: la sesión local se cierra igual', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, false);
  plataforma.caida = true;
  await autenticacion.logout(token);
  assert.equal(await autenticacion.context(token), null);
});

test('salir con un token desconocido no hace nada', async (t) => {
  const { autenticacion, plataforma } = autenticacionCon(t);
  await autenticacion.logout('otro');
  assert.deepEqual(plataforma.llamadas, []);
});

test('salir de una sesión guardada sin JWT en memoria la borra sin llamar a Supabase', async (t) => {
  const { autenticacion, config } = autenticacionCon(t);
  const { token } = await autenticacion.login(ADMIN.email, CLAVE, true);
  const plataforma = plataformaFalsa();
  const otra = crearAutenticacion({ platform: plataforma, readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  await otra.logout(token);
  assert.deepEqual(plataforma.llamadas, []);
  assert.deepEqual(config.actual().sessions, []);
});

test('una sesión guardada que ya caducó se ignora al crearse, sin reescribir la config', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const caducada = { hash: 'h', userId: 'x', refreshToken: 'r', expires: 1 };
  const config = configFalsa({ sessions: [caducada], otra: 1 });
  crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
  assert.equal(config.escrituras(), 0);
  assert.deepEqual(config.actual(), { sessions: [caducada], otra: 1 });
});

test('lo guardado sin forma de sesión ni lista de sesiones se ignora al crearse, sin reescribir la config', (t) => {
  for (const sessions of [undefined, {}, 'x']) {
    const config = configFalsa({ sessions });
    crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
    assert.equal(config.escrituras(), 0);
  }
});

test('las sesiones de versiones antiguas, sin refresh token, se borran al crearse y se conservan las vivas y lo demás', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const viva = { hash: 'v', userId: 'x', refreshToken: 'r', remember: true, expires: 2_000_000 };
  for (const antigua of [{ hash: 'h', userId: 'x', expires: 2_000_000 }, null]) {
    const config = configFalsa({ sessions: [antigua, viva], otra: 1 });
    crearAutenticacion({ platform: plataformaFalsa(), readConfig: config.read, writeConfig: (nueva) => config.patch(nueva) });
    assert.deepEqual(config.actual(), { sessions: [viva], otra: 1 });
  }
});
