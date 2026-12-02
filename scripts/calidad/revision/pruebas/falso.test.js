import { test } from 'node:test';
import assert from 'node:assert/strict';
import dns from 'node:dns';
import { lookup } from 'node:dns/promises';
import { createRequire, syncBuiltinESMExports } from 'node:module';
import { Agent, fetch as fetchUndici, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { baseFalsa, desviarAgentes, morirConElPadre, vpnDentro } from '../ayudantes-falso.js';
import { nuevasCuentas } from '../ayudantes.js';
import { causaDe, entrarEnLaBase, preguntarA, puertoLibre, servirPing } from './ayudantes.js';
import { ACCESO_DE_REVISION, ADMIN, AGENTE, BASE, BASE_DE_REVISION, FILA_ASIGNADA, PROYECTO_SGA, PROYECTO_SISU, PROYECTOS_DE_LA_BASE, REGLA_DE_SERIE, SERVIDOR, TABLAS_INICIALES, VISTAS_DE_AGENTE } from './constantes.js';

test('la base falsa responde a la comprobación del equipo', async () => {
  assert.deepEqual(await preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()))('/auth/v1/health', { metodo: 'GET' }), { status: 200, cuerpo: {} });
});

test('entrar: solo con la clave de cada cuenta; si no, credenciales malas', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis], new Agent()));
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
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis], new Agent()));
  const { access_token: token } = (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: elena.email, password: elena.password } })).cuerpo;
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_whoami', { token }), { status: 200, cuerpo: { ...elena.user, must_change_password: false } });
  for (const otro of [undefined, 'desconocido']) {
    assert.deepEqual(await preguntar('/rest/v1/rpc/platform_whoami', { token: otro }), { status: 401, cuerpo: { message: 'JWT inválido' } });
  }
});

test('la contraseña por elegir deja de estarlo al cambiarla, solo para esa cuenta', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis], new Agent()));
  const entrar = async (cuenta) => (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: cuenta.email, password: cuenta.password } })).cuerpo.access_token;
  const deLuis = await entrar(luis);
  assert.equal((await preguntar('/rest/v1/rpc/platform_whoami', { token: deLuis })).cuerpo.must_change_password, true);
  assert.deepEqual(await preguntar('/auth/v1/user', { metodo: 'PUT', token: deLuis, cuerpo: { password: 'nueva' } }), { status: 200, cuerpo: {} });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_password_changed', { token: deLuis }), { status: 200, cuerpo: {} });
  assert.equal((await preguntar('/rest/v1/rpc/platform_whoami', { token: deLuis })).cuerpo.must_change_password, false);
  const otra = preguntarA(baseFalsa(BASE, [elena, luis], new Agent()));
  const deLuisOtraVez = (await otra('/auth/v1/token?grant_type=password', { cuerpo: { email: luis.email, password: luis.password } })).cuerpo.access_token;
  assert.equal((await otra('/rest/v1/rpc/platform_whoami', { token: deLuisOtraVez })).cuerpo.must_change_password, true);
});

test('renovar con el refresh token da otro JWT de la misma cuenta; con uno desconocido, 400', async () => {
  const [elena, luis] = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, [elena, luis], new Agent()));
  const { refresh_token: refresco } = (await preguntar('/auth/v1/token?grant_type=password', { cuerpo: { email: luis.email, password: luis.password } })).cuerpo;
  const renovada = await preguntar('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: refresco } });
  assert.equal(renovada.status, 200);
  assert.equal((await preguntar('/rest/v1/rpc/platform_whoami', { token: renovada.cuerpo.access_token })).cuerpo.email, luis.email);
  assert.deepEqual(await preguntar('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: 'otro' } }), { status: 400, cuerpo: { error_code: 'refresh_token_not_found' } });
});

test('cerrar la sesión en la base responde sin cuerpo', async () => {
  assert.deepEqual(await preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()))('/auth/v1/logout?scope=local'), { status: 204, cuerpo: null });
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
  const agente = baseFalsa(BASE, nuevasCuentas(), new Agent());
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
  const undiciDelBridge = createRequire(SERVIDOR)('undici');
  const original = { lookup: dns.promises.lookup, despachador: getGlobalDispatcher(), despachar: undiciDelBridge.Agent.prototype.dispatch, url: process.env.SIA_PLATFORM_URL, cuentas: process.env.SIA_REVISION_CUENTAS };
  t.after(() => {
    undiciDelBridge.Agent.prototype.dispatch = original.despachar;
    delete undiciDelBridge.Agent.prototype.isMockActive;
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
  const desdeElBridge = await undiciDelBridge.fetch(`${ACCESO_DE_REVISION.url}/rest/v1/projects?order=name.asc`, { dispatcher: new undiciDelBridge.Agent() });
  assert.deepEqual((await desdeElBridge.json()).map(({ name }) => name), ['SGA', 'SISU']);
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
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const { cuerpo } = await preguntar('/rest/v1/rpc/platform_list_users');
  assert.deepEqual(cuerpo.map(({ email, role_id: rol, role_name: nombre, active, must_change_password: elegir, knowledge }) => [email, rol, nombre, active, elegir, knowledge]), [
    ['elena@sia.test', ADMIN, 'Administrador', true, false, [{ base_id: BASE_DE_REVISION.id, groups: [{ id: PROYECTO_SGA, name: 'SGA' }, { id: PROYECTO_SISU, name: 'SISU' }] }]],
    ['luis@sia.test', null, null, true, true, []],
  ]);
  assert.deepEqual(cuerpo[1].views, ['chat', 'metrics']);
});

test('los roles de serie, con cuánta gente los tiene; la regla básica de serie; la base de conocimiento con su acceso; las claves, vacías; y lo asignado, solo con sesión', async () => {
  const preguntar = preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()));
  const { cuerpo } = await preguntar('/rest/v1/rpc/platform_list_roles');
  assert.deepEqual(cuerpo.map(({ id, name, builtin, people }) => [id, name, builtin, people]), [[ADMIN, 'Administrador', 'admin', 1], [AGENTE, 'Agente', 'agent', 0]]);
  assert.deepEqual(cuerpo.map(({ views, rule_id: regla }) => [views, regla]), [[['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'], null], [['chat', 'issues'], null]]);
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_list_rules'), { status: 200, cuerpo: [REGLA_DE_SERIE] });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_list_bases'), { status: 200, cuerpo: [BASE_DE_REVISION] });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_base_access'), { status: 200, cuerpo: [ACCESO_DE_REVISION] });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_person_keys'), { status: 200, cuerpo: [] });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_my_knowledge'), { status: 401, cuerpo: { message: 'JWT inválido' } });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_set_person_key', { cuerpo: { p_user: 'u', p_base: 'b', p_power_key: 'k' } }), { status: 204, cuerpo: null });
});

test('crear, cambiar y borrar un rol se guarda; las vistas, sin repetir y en orden', async () => {
  const preguntar = preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()));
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
  const preguntar = preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()));
  const guardar = (cuerpo) => preguntar('/rest/v1/rpc/platform_save_role', { cuerpo });
  assert.deepEqual(await guardar({ p_role: null, p_name: ' agente ', p_views: [], p_rule: null }), { status: 409, cuerpo: { code: '23505', message: 'Ya hay un rol con ese nombre.' } });
  assert.deepEqual(await guardar({ p_role: AGENTE, p_name: 'Agente', p_views: [], p_rule: null }), { status: 200, cuerpo: AGENTE });
  assert.deepEqual(await guardar({ p_role: 'otro', p_name: 'Otro', p_views: [], p_rule: null }), { status: 404, cuerpo: { code: 'P0002', message: 'Ese rol no existe.' } });
  assert.deepEqual(await guardar({ p_role: ADMIN, p_name: 'Administrador', p_views: [], p_rule: null }), { status: 403, cuerpo: { code: '42501', message: 'Administrador tiene todas las vistas y no se cambia.' } });
  for (const id of [ADMIN, AGENTE]) assert.deepEqual(await preguntar('/rest/v1/rpc/platform_delete_role', { cuerpo: { p_role: id } }), { status: 403, cuerpo: { code: '42501', message: 'Administrador y Agente no se borran.' } });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_delete_role', { cuerpo: { p_role: 'otro' } }), { status: 404, cuerpo: { code: 'P0002', message: 'Ese rol no existe.' } });
});

test('dar de alta crea una cuenta que puede entrar, con la contraseña por elegir y su rol o, sin él, Agente; un email repetido, 409', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const alta = (cuerpo) => preguntar('/functions/v1/sia-users', { cuerpo: { action: 'create', ...cuerpo } });
  const ana = await alta({ email: 'ana@sia.test', name: 'Ana', password: 'clave-de-ana', role: null });
  assert.deepEqual({ ...ana, cuerpo: { user: { ...ana.cuerpo.user, id: typeof ana.cuerpo.user.id } } }, { status: 200, cuerpo: { user: { id: 'string', email: 'ana@sia.test', name: 'Ana', role: null } } });
  const jefa = (await alta({ email: 'jefa@sia.test', name: 'Jefa', password: 'clave-de-jefa', role: ADMIN })).cuerpo.user;
  const equipo = (await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo;
  assert.deepEqual(equipo.slice(2).map(({ id, role_id: rol, views, must_change_password: elegir }) => [id, rol, views, elegir]), [[ana.cuerpo.user.id, AGENTE, VISTAS_DE_AGENTE, true], [jefa.id, ADMIN, cuentas[0].user.views, true]]);
  const deAna = await entrarEnLaBase(preguntar, { email: 'ana@sia.test', password: 'clave-de-ana' });
  assert.deepEqual((({ email, role }) => ({ email, role }))((await preguntar('/rest/v1/rpc/platform_whoami', { token: deAna })).cuerpo), { email: 'ana@sia.test', role: 'agent' });
  assert.deepEqual(await alta({ email: 'luis@sia.test', name: 'Luis', password: 'otra-clave', role: null }), { status: 409, cuerpo: { error: 'Ya hay un usuario con ese email.' } });
});

test('cambiar a una persona: su nombre, su acceso, un rol con sus vistas y su regla, o vistas y regla sueltas que la dejan personalizada', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const token = await entrarEnLaBase(preguntar, cuentas[0]);
  const luis = cuentas[1].user.id;
  const cambiar = async (cambio) => {
    assert.deepEqual(await preguntar('/rest/v1/rpc/platform_update_user', { token, cuerpo: { p_user: luis, ...cambio } }), { status: 204, cuerpo: null });
    const { name, role_id: rol, views, rule_id: regla, active } = (await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo[1];
    return { name, rol, views, regla, active };
  };
  assert.deepEqual(await cambiar({ p_name: ' Luis B ', p_active: false }), { name: 'Luis B', rol: null, views: ['chat', 'metrics'], regla: null, active: false });
  assert.deepEqual(await cambiar({ p_role: AGENTE }), { name: 'Luis B', rol: AGENTE, views: VISTAS_DE_AGENTE, regla: null, active: false });
  assert.deepEqual(await cambiar({ p_name: 'Luis C' }), { name: 'Luis C', rol: AGENTE, views: VISTAS_DE_AGENTE, regla: null, active: false });
  assert.deepEqual(await cambiar({ p_views: ['metrics', 'chat', 'metrics'] }), { name: 'Luis C', rol: null, views: ['chat', 'metrics'], regla: null, active: false });
  assert.deepEqual(await cambiar({ p_role: AGENTE }), { name: 'Luis C', rol: AGENTE, views: VISTAS_DE_AGENTE, regla: null, active: false });
  assert.deepEqual(await cambiar({ p_rule: 'r1', p_active: true }), { name: 'Luis C', rol: null, views: VISTAS_DE_AGENTE, regla: 'r1', active: true });
  assert.deepEqual(await cambiar({ p_views: ['lab'] }), { name: 'Luis C', rol: null, views: ['lab'], regla: 'r1', active: true });
});

test('la base falsa rechaza como la real al cambiar: persona o rol que no existen, y tocarse a uno mismo el rol, las vistas, la regla o el acceso; su nombre sí', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const token = await entrarEnLaBase(preguntar, cuentas[0]);
  const cambiar = (cuerpo) => preguntar('/rest/v1/rpc/platform_update_user', { token, cuerpo });
  const elena = cuentas[0].user.id;
  assert.deepEqual(await cambiar({ p_user: 'otra', p_name: 'X' }), { status: 404, cuerpo: { error: 'Ese usuario no existe.' } });
  assert.deepEqual(await cambiar({ p_user: cuentas[1].user.id, p_role: 'otro' }), { status: 404, cuerpo: { code: 'P0002', message: 'Ese rol no existe.' } });
  for (const cambio of [{ p_role: AGENTE }, { p_views: ['chat'] }, { p_rule: 'r1' }, { p_active: false }]) {
    assert.deepEqual(await cambiar({ p_user: elena, ...cambio }), { status: 403, cuerpo: { code: '42501', message: 'No puedes cambiar tu propio rol, tus vistas ni tu regla, ni desactivarte.' } });
  }
  assert.deepEqual(await cambiar({ p_user: elena, p_name: 'Elena B' }), { status: 204, cuerpo: null });
  assert.equal((await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo[0].name, 'Elena B');
});

test('una contraseña nueva sustituye a la anterior y vuelve a quedar por elegir; a una persona que no existe, 404', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const vieja = cuentas[1].password;
  const deLuis = await entrarEnLaBase(preguntar, cuentas[1]);
  await preguntar('/rest/v1/rpc/platform_password_changed', { token: deLuis });
  const clave = (cuerpo) => preguntar('/functions/v1/sia-users', { cuerpo: { action: 'set_password', ...cuerpo } });
  assert.deepEqual(await clave({ id: cuentas[1].user.id, password: 'clave-nueva' }), { status: 200, cuerpo: { ok: true } });
  assert.equal((await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo[1].must_change_password, true);
  assert.equal(typeof await entrarEnLaBase(preguntar, { email: 'luis@sia.test', password: 'clave-nueva' }), 'string');
  assert.equal(await entrarEnLaBase(preguntar, { email: 'luis@sia.test', password: vieja }), undefined);
  assert.deepEqual(await clave({ id: 'otra', password: 'clave-nueva' }), { status: 404, cuerpo: { error: 'Ese usuario no existe.' } });
});

test('borrar a una persona la quita del equipo; a uno mismo no, y a quien no existe, 404', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const token = await entrarEnLaBase(preguntar, cuentas[0]);
  const borrar = (id) => preguntar('/functions/v1/sia-users', { token, cuerpo: { action: 'delete', id } });
  assert.deepEqual(await borrar(cuentas[0].user.id), { status: 403, cuerpo: { error: 'No puedes borrar tu propio usuario.' } });
  assert.deepEqual(await borrar('otra'), { status: 404, cuerpo: { error: 'Ese usuario no existe.' } });
  const deLuis = await entrarEnLaBase(preguntar, cuentas[1]);
  assert.deepEqual(await preguntar('/functions/v1/sia-users', { token: deLuis, cuerpo: { action: 'delete', id: cuentas[1].user.id } }), { status: 403, cuerpo: { error: 'No puedes borrar tu propio usuario.' } });
  assert.deepEqual(await borrar(cuentas[1].user.id), { status: 200, cuerpo: { ok: true } });
  assert.deepEqual((await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo.map(({ email }) => email), ['elena@sia.test']);
});

test('sin sesión no hay a quién proteger de sí mismo: se borra o se cambia como pida', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_update_user', { cuerpo: { p_user: cuentas[0].user.id, p_active: false } }), { status: 204, cuerpo: null });
  assert.deepEqual(await preguntar('/functions/v1/sia-users', { cuerpo: { action: 'delete', id: cuentas[1].user.id } }), { status: 200, cuerpo: { ok: true } });
});

test('la base de conocimiento de revisión: la clave de la instancia es la del dueño, tiene el esquema, da sus proyectos y deja crear y listar claves de poder', async () => {
  const preguntarAlConocimiento = preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()), ACCESO_DE_REVISION.url);
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/rpc/sia_status'), { status: 200, cuerpo: { version: 2, owner: false, me: { name: 'Dueña', owner: true } } });
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/access_groups?select=token%2C+name&order=name.asc', { metodo: 'GET' }), { status: 200, cuerpo: [{ token: 'proyecto-sga', name: 'SGA' }, { token: 'proyecto-sisu', name: 'SISU' }] });
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/power_keys?select=key%2Cname&owner=eq.false', { metodo: 'GET' }), { status: 200, cuerpo: [] });
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/power_keys?columns=key', { cuerpo: { key: 'k', name: 'SIA · luis@sia.test', owner: false, perms: {} } }), { status: 201, cuerpo: null });
  assert.equal(await causaDe(preguntarAlConocimiento('/rest/v1/rpc/otra')), 'UND_MOCK_ERR_MOCK_NOT_MATCHED');
});

test('la base de conocimiento de revisión empieza con SGA y SISU, cada uno con su token, su acceso y su contexto, y entradas', async () => {
  const preguntarAlConocimiento = preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()), ACCESO_DE_REVISION.url);
  for (const [tabla, filas] of Object.entries(TABLAS_INICIALES)) assert.deepEqual(await preguntarAlConocimiento(`/rest/v1/${tabla}`, { metodo: 'GET' }), { status: 200, cuerpo: filas });
});

test('la base de conocimiento de revisión guarda sus tablas mientras corre: sus proyectos se listan, se crean y se borran', async () => {
  const preguntarAlConocimiento = preguntarA(baseFalsa(BASE, nuevasCuentas(), new Agent()), ACCESO_DE_REVISION.url);
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/projects?select=*&order=name.asc', { metodo: 'GET' }), { status: 200, cuerpo: PROYECTOS_DE_LA_BASE });
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/projects', { cuerpo: { name: 'Nuevo' } }), { status: 201, cuerpo: null });
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/projects?id=eq.2', { metodo: 'PATCH', cuerpo: { name: 'SISU 2' } }), { status: 200, cuerpo: [{ id: 2, name: 'SISU 2', description: 'Conocimiento de SISU' }] });
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/projects?id=eq.1', { metodo: 'DELETE' }), { status: 204, cuerpo: null });
  assert.deepEqual((await preguntarAlConocimiento('/rest/v1/projects?select=*&order=name.asc', { metodo: 'GET' })).cuerpo.map(({ name }) => name), ['Nuevo', 'SISU 2']);
  assert.deepEqual(await preguntarAlConocimiento('/rest/v1/otra', { metodo: 'GET' }), { status: 200, cuerpo: [] });
});

test('lo asignado a quien entra es la base de revisión: con la clave del dueño si tiene Administración, sin clave si no, y un proyecto por fila', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const [elena, luis] = cuentas;
  const [deElena, deLuis] = [await entrarEnLaBase(preguntar, elena), await entrarEnLaBase(preguntar, luis)];
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_my_knowledge', { token: deElena }), { status: 200, cuerpo: [{ ...FILA_ASIGNADA, group_name: 'SGA', group_token: 'proyecto-sga', power_key: ACCESO_DE_REVISION.power_key }, { ...FILA_ASIGNADA, group_name: 'SISU', group_token: 'proyecto-sisu', power_key: ACCESO_DE_REVISION.power_key }] });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_my_knowledge', { token: deLuis }), { status: 200, cuerpo: [FILA_ASIGNADA] });
  await preguntar('/rest/v1/rpc/platform_set_knowledge', { cuerpo: { p_user: luis.user.id, p_base: BASE_DE_REVISION.id, p_groups: [{ name: 'SGA', token: 'proyecto-sga' }, { name: 'SISU', token: 'proyecto-sisu' }] } });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_my_knowledge', { token: deLuis }), { status: 200, cuerpo: [{ ...FILA_ASIGNADA, group_name: 'SGA', group_token: 'proyecto-sga' }, { ...FILA_ASIGNADA, group_name: 'SISU', group_token: 'proyecto-sisu' }] });
  await preguntar('/rest/v1/rpc/platform_set_knowledge', { cuerpo: { p_user: luis.user.id, p_base: BASE_DE_REVISION.id, p_groups: [] } });
  assert.deepEqual(await preguntar('/rest/v1/rpc/platform_my_knowledge', { token: deLuis }), { status: 200, cuerpo: [FILA_ASIGNADA] });
});

test('con los agentes desviados, lo que el bridge pide a la base con su propio agente de undici, cuerpo incluido, también lo contesta la base falsa', async (t) => {
  const original = Agent.prototype.dispatch;
  t.after(() => {
    Agent.prototype.dispatch = original;
    delete Agent.prototype.isMockActive;
  });
  const interno = new Agent();
  desviarAgentes(baseFalsa(BASE, nuevasCuentas(), interno), interno, Agent);
  const propio = new Agent({ connect: { rejectUnauthorized: false } });
  const creado = await fetchUndici(`${ACCESO_DE_REVISION.url}/rest/v1/projects`, { method: 'POST', body: JSON.stringify({ name: 'Nuevo' }), headers: { prefer: 'return=representation', accept: 'application/vnd.pgrst.object+json' }, dispatcher: propio });
  assert.deepEqual([creado.status, (await creado.json()).name], [201, 'Nuevo']);
  const leidos = await fetchUndici(`${ACCESO_DE_REVISION.url}/rest/v1/projects?order=name.asc`, { dispatcher: propio });
  assert.deepEqual((await leidos.json()).map(({ name }) => name), ['Nuevo', 'SGA', 'SISU']);
});

test('asignar proyectos a una persona los deja en su conocimiento, por la huella de su token; sin ninguno, nada; a quien no existe, 404', async () => {
  const cuentas = nuevasCuentas();
  const preguntar = preguntarA(baseFalsa(BASE, cuentas, new Agent()));
  const asignar = (cuerpo) => preguntar('/rest/v1/rpc/platform_set_knowledge', { cuerpo });
  const luis = cuentas[1].user.id;
  assert.deepEqual(await asignar({ p_user: luis, p_base: BASE_DE_REVISION.id, p_groups: [{ name: 'SGA', token: 'proyecto-sga' }] }), { status: 204, cuerpo: null });
  assert.deepEqual((await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo[1].knowledge, [{ base_id: BASE_DE_REVISION.id, groups: [{ id: PROYECTO_SGA, name: 'SGA' }] }]);
  assert.deepEqual(await asignar({ p_user: luis, p_base: BASE_DE_REVISION.id, p_groups: [] }), { status: 204, cuerpo: null });
  assert.deepEqual((await preguntar('/rest/v1/rpc/platform_list_users')).cuerpo[1].knowledge, []);
  assert.deepEqual(await asignar({ p_user: 'otra', p_base: BASE_DE_REVISION.id, p_groups: [] }), { status: 404, cuerpo: { error: 'Ese usuario no existe.' } });
});
