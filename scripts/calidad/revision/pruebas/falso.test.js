import { test } from 'node:test';
import assert from 'node:assert/strict';
import dns from 'node:dns';
import { lookup } from 'node:dns/promises';
import { syncBuiltinESMExports } from 'node:module';
import { fetch as fetchUndici, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { baseFalsa, morirConElPadre, vpnDentro } from '../ayudantes-falso.js';
import { nuevasCuentas } from '../ayudantes.js';
import { causaDe, preguntarA, puertoLibre, servirPing } from './ayudantes.js';
import { ADMIN, AGENTE, BASE } from './constantes.js';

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

test('las personas son las dos cuentas, con su rol, sus vistas y su contraseña por elegir', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas));
  const { cuerpo } = await preguntar('/rest/v1/rpc/platform_list_users');
  assert.deepEqual(cuerpo.map(({ email, role_id: rol, role_name: nombre, active, must_change_password: elegir, knowledge }) => [email, rol, nombre, active, elegir, knowledge]), [
    ['elena@sia.test', ADMIN, 'Administrador', true, false, []],
    ['luis@sia.test', null, null, true, true, []],
  ]);
  assert.deepEqual(cuerpo[1].views, ['chat', 'metrics']);
});

test('los roles de serie, con cuánta gente los tiene; las bases, las claves y las reglas, vacías', async () => {
  const preguntar = preguntarA(baseFalsa(BASE, nuevasCuentas()));
  const { cuerpo } = await preguntar('/rest/v1/rpc/platform_list_roles');
  assert.deepEqual(cuerpo.map(({ id, name, builtin, people }) => [id, name, builtin, people]), [[ADMIN, 'Administrador', 'admin', 1], [AGENTE, 'Agente', 'agent', 0]]);
  assert.deepEqual(cuerpo.map(({ views, rule_id: regla }) => [views, regla]), [[['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'], null], [['chat', 'issues'], null]]);
  for (const lista of ['platform_list_bases', 'platform_base_access', 'platform_person_keys', 'platform_list_rules']) assert.deepEqual(await preguntar(`/rest/v1/rpc/${lista}`), { status: 200, cuerpo: [] });
});

test('crear, cambiar y borrar un rol se guarda; las vistas, sin repetir y en orden', async () => {
  const preguntar = preguntarA(baseFalsa(BASE, nuevasCuentas()));
  const creado = await preguntar('/rest/v1/rpc/platform_save_role', { cuerpo: { p_role: null, p_name: ' Supervisión ', p_views: ['people', 'lab', 'people'], p_rule: null } });
  assert.equal(creado.status, 200);
  const id = creado.cuerpo;
  assert.deepEqual((await preguntar('/rest/v1/rpc/platform_list_roles')).cuerpo[2], { id, name: 'Supervisión', views: ['lab', 'people'], rule_id: null, builtin: null, people: 0 });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_save_role', { cuerpo: { p_role: id, p_name: 'Supervisores', p_views: ['people'], p_rule: 'r1' } }), { status: 200, cuerpo: id });
  assert.deepEqual((await preguntar('/rest/v1/rpc/platform_list_roles')).cuerpo[2], { id, name: 'Supervisores', views: ['people'], rule_id: 'r1', builtin: null, people: 0 });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_save_role', { cuerpo: { p_role: AGENTE, p_name: 'Agente', p_views: ['issues', 'chat'], p_rule: null } }), { status: 200, cuerpo: AGENTE });
  assert.equal((await preguntar('/rest/v1/rpc/platform_list_roles')).cuerpo[1].builtin, 'agent');
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_delete_role', { cuerpo: { p_role: id } }), { status: 204, cuerpo: null });
  assert.equal((await preguntar('/rest/v1/rpc/platform_list_roles')).cuerpo.length, 2);
});

test('la base falsa rechaza como la real: nombre repetido, rol que no existe, Administrador fijo y los de serie sin borrar', async () => {
  const preguntar = preguntarA(baseFalsa(BASE, nuevasCuentas()));
  const guardar = (cuerpo) => preguntar('/rest/v1/rpc/platform_save_role', { cuerpo });
  assert.deepEqual(await guardar({ p_role: null, p_name: ' agente ', p_views: [], p_rule: null }), { status: 409, cuerpo: { code: '23505', message: 'Ya hay un rol con ese nombre.' } });
  assert.deepEqual(await guardar({ p_role: AGENTE, p_name: 'Agente', p_views: [], p_rule: null }), { status: 200, cuerpo: AGENTE });
  assert.deepEqual(await guardar({ p_role: 'otro', p_name: 'Otro', p_views: [], p_rule: null }), { status: 404, cuerpo: { code: 'P0002', message: 'Ese rol no existe.' } });
  assert.deepEqual(await guardar({ p_role: ADMIN, p_name: 'Administrador', p_views: [], p_rule: null }), { status: 403, cuerpo: { code: '42501', message: 'Administrador tiene todas las vistas y no se cambia.' } });
  for (const id of [ADMIN, AGENTE]) assert.deepEqual(await preguntar('/rest/v1/rpc/platform_delete_role', { cuerpo: { p_role: id } }), { status: 403, cuerpo: { code: '42501', message: 'Administrador y Agente no se borran.' } });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_delete_role', { cuerpo: { p_role: 'otro' } }), { status: 404, cuerpo: { code: 'P0002', message: 'Ese rol no existe.' } });
});
