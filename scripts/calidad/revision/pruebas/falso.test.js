import { test } from 'node:test';
import assert from 'node:assert/strict';
import dns from 'node:dns';
import { lookup } from 'node:dns/promises';
import { syncBuiltinESMExports } from 'node:module';
import { fetch as fetchUndici, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { baseFalsa, morirConElPadre, vpnDentro } from '../ayudantes-falso.js';
import { nuevasCuentas } from '../ayudantes.js';
import { causaDe, preguntarA, puertoLibre, servirPing } from './ayudantes.js';
import { BASE } from './constantes.js';

test('la base falsa responde a la comprobación del equipo', async () => {
  assert.deepEqual(await preguntarA(baseFalsa(BASE, nuevasCuentas()))('/auth/v1/health', { metodo: 'GET' }), { status: 200, cuerpo: {} });
});

test('entrar: solo con la clave de cada cuenta; si no, credenciales malas', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis]));
  const dentro = await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: elena.email, password: elena.password } });
  assert.equal(dentro.status, 200);
  assert.equal(dentro.cuerpo.expires_in, 3600);
  assert.match(dentro.cuerpo.access_token, /^[\da-f-]{36}$/);
  assert.notEqual(dentro.cuerpo.access_token, dentro.cuerpo.refresh_token);
  for (const cuerpo of [{ email: elena.email, password: luis.password }, { email: 'nadie@sia.test', password: elena.password }]) {
    assert.deepEqual(await preguntar('/auth/v1/token?grant_type=password', { cuerpo }), { status: 400, cuerpo: { error_code: 'invalid_credentials' } });
  }
});

test('el perfil es el de la cuenta del JWT; sin JWT o con uno desconocido, 401', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis]));
  const { access_token: token } = (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: elena.email, password: elena.password } })).cuerpo;
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_whoami', { token }), { status: 200, cuerpo: { ...elena.user, must_change_password: false } });
  for (const otro of [undefined, 'desconocido']) {
    assert.deepEqual(await preguntar('/rest/v1/rpc/platform_whoami', { token: otro }), { status: 401, cuerpo: { message: 'JWT inválido' } });
  }
});

test('la contraseña por elegir deja de estarlo al cambiarla, solo para esa cuenta', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis]));
  const entrar = async (cuenta) => (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: cuenta.email, password: cuenta.password } })).cuerpo.access_token;
  const deLuis = await entrar(luis);
  assert.equal((await preguntar('/rest/v1/rpc/platform_whoami', { token: deLuis })).cuerpo.must_change_password, true);
  assert.deepEqual(await preguntar('/auth/v1/user', { metodo: 'PUT', token: deLuis, cuerpo: { password: 'nueva' } }), { status: 200, cuerpo: {} });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_password_changed', { token: deLuis }), { status: 200, cuerpo: {} });
  assert.equal((await preguntar('/rest/v1/rpc/platform_whoami', { token: deLuis })).cuerpo.must_change_password, false);
  const otra = preguntarA(baseFalsa(BASE, [elena, luis]));
  const deLuisOtraVez = (await otra('/auth/v1/token?grant_type=password', { cuerpo: { email: luis.email, password: luis.password } })).cuerpo.access_token;
  assert.equal((await otra('/rest/v1/rpc/platform_whoami', { token: deLuisOtraVez })).cuerpo.must_change_password, true);
});

test('renovar con el refresh token da otro JWT de la misma cuenta; con uno desconocido, 400', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis]));
  const { refresh_token: refresco } = (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: luis.email, password: luis.password } })).cuerpo;
  const renovada = await preguntar('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: refresco } });
  assert.equal(renovada.status, 200);
  assert.equal((await preguntar('/rest/v1/rpc/platform_whoami', { token: renovada.cuerpo.access_token })).cuerpo.email, luis.email);
  assert.deepEqual(await preguntar('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: 'otro' } }), { status: 400, cuerpo: { error_code: 'refresh_token_not_found' } });
});

test('cerrar la sesión en la base responde sin cuerpo', async () => {
  assert.deepEqual(await preguntarA(baseFalsa(BASE, nuevasCuentas()))('/auth/v1/logout?scope=local'), { status: 204, cuerpo: null });
});

test('con la VPN falsa, el nombre interno de sia-instance.json resuelve a una dirección privada y los demás como siempre', async (t) => {
  const original = dns.promises.lookup;
  t.after(() => {
    dns.promises.lookup = original;
    syncBuiltinESMExports();
  });
  vpnDentro();
  assert.deepEqual(await dns.promises.lookup('jira.inditex.com', { all: true }), [{ address: '10.0.0.1', family: 4 }]);
  assert.deepEqual(await lookup('jira.inditex.com', { all: true }), [{ address: '10.0.0.1', family: 4 }]);
  const local = await dns.promises.lookup('localhost', { all: true });
  assert.ok(local.some(({ address }) => ['127.0.0.1', '::1'].includes(address)));
});

test('la base falsa deja pasar lo de esta máquina, con o sin puerto, y nada más', async (t) => {
  const agente = baseFalsa(BASE, nuevasCuentas());
  const puerto = await puertoLibre();
  await servirPing(t, puerto, 200);
  const pedirCon = (url) => causaDe(fetchUndici(url, { dispatcher: agente }).then((respuesta) => respuesta.text()));
  assert.equal(await pedirCon(`http://127.0.0.1:${puerto}/api/ping`), 'ok');
  assert.equal(await pedirCon(`http://localhost:${puerto}/api/ping`), 'ok');
  assert.notEqual(await pedirCon('http://127.0.0.1/api/ping'), 'UND_MOCK_ERR_MOCK_NOT_MATCHED');
  for (const ajena of ['http://mi-localhost:9999/', 'http://localhost.ejemplo.test:9999/', 'https://ejemplo.test/']) {
    assert.equal(await pedirCon(ajena), 'UND_MOCK_ERR_MOCK_NOT_MATCHED');
  }
});

test('al cargarse en el bridge, pone la VPN falsa y la base falsa con las cuentas del entorno', async (t) => {
  const original = { lookup: dns.promises.lookup, despachador: getGlobalDispatcher(), url: process.env.SIA_PLATFORM_URL, cuentas: process.env.SIA_REVISION_CUENTAS };
  t.after(() => {
    dns.promises.lookup = original.lookup;
    syncBuiltinESMExports();
    setGlobalDispatcher(original.despachador);
    process.env.SIA_PLATFORM_URL = original.url ?? '';
    process.env.SIA_REVISION_CUENTAS = original.cuentas ?? '';
  });
  const desconexiones = process.listeners('disconnect');
  t.after(() => process.listeners('disconnect').filter((oyente) => !desconexiones.includes(oyente)).forEach((oyente) => process.off('disconnect', oyente)));
  const [elena] = nuevasCuentas();
  process.env.SIA_PLATFORM_URL = BASE;
  process.env.SIA_REVISION_CUENTAS = JSON.stringify([elena]);
  await import('../supabase-falso.js');
  assert.equal(process.listeners('disconnect').length, desconexiones.length + 1);
  assert.deepEqual(await lookup('jira.inditex.com', { all: true }), [{ address: '10.0.0.1', family: 4 }]);
  const respuesta = await fetchUndici(`${BASE}/auth/v1/token?grant_type=password`, { method: 'POST', body: JSON.stringify({ email: elena.email, password: elena.password }) });
  assert.equal(respuesta.status, 200);
});

test('el bridge de revisión sale con 0 cuando se corta el canal con quien lo lanzó', (t) => {
  const antes = process.listeners('disconnect');
  morirConElPadre();
  const [oyente] = process.listeners('disconnect').filter((otro) => !antes.includes(otro));
  t.after(() => process.off('disconnect', oyente));
  const salida = t.mock.method(process, 'exit', () => {});
  oyente();
  assert.deepEqual(salida.mock.calls.map((llamada) => llamada.arguments), [[0]]);
});
