import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Agent, MockAgent, setGlobalDispatcher } from 'undici';
import { BASE_LOCAL, ESTADO_FALSO } from './constantes.js';
import { deTabla, postgrestFalso } from './postgrest-falso.js';

const interno = new Agent();
const agente = new MockAgent({ agent: interno });
const despachar = Agent.prototype.dispatch;
Agent.prototype.dispatch = function (opciones, manejador) {
  return this === interno ? despachar.call(this, opciones, manejador) : agente.dispatch(opciones, manejador);
};
Object.defineProperty(Agent.prototype, 'isMockActive', { get: () => true });
agente.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
const supabase = agente.get(process.env.SIA_PLATFORM_URL);
supabase.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST', body: (cuerpo) => JSON.parse(cuerpo).password === process.env.SIA_E2E_CLAVE }).reply(200, () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 })).persist();
const usuario = JSON.parse(process.env.SIA_E2E_USUARIO);
const cuenta = { cambiada: false };
supabase.intercept({ path: '/rest/v1/rpc/platform_whoami', method: 'POST' }).reply(200, () => ({ ...usuario, must_change_password: Boolean(usuario.must_change_password) && !cuenta.cambiada })).persist();
supabase.intercept({ path: '/auth/v1/user', method: 'PUT' }).reply(200, {}).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_password_changed', method: 'POST' }).reply(200, () => {
  cuenta.cambiada = true;
  return {};
}).persist();
const roles = new Map(JSON.parse(process.env.SIA_E2E_ROLES ?? '[]').map((rol) => [rol.id, rol]));
const guardarRol = (opciones) => {
  const { p_role: id, p_name: nombre, p_views: vistas, p_rule: regla } = JSON.parse(opciones.body);
  const rol = { id: id ?? randomUUID(), name: nombre.trim(), views: vistas, rule: regla };
  roles.set(rol.id, rol);
  return { statusCode: 200, data: JSON.stringify(rol.id) };
};
const borrarRol = (opciones) => {
  roles.delete(JSON.parse(opciones.body).p_role);
  return { statusCode: 204, data: '' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_list_roles', method: 'POST' }).reply(200, () => [...roles.values()]).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_save_role', method: 'POST' }).reply(guardarRol).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_delete_role', method: 'POST' }).reply(borrarRol).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_list_rules', method: 'POST' }).reply(200, JSON.parse(process.env.SIA_E2E_REGLAS ?? '[]')).persist();
const persona = (datos) => ({ role_id: null, role_name: null, rule_id: null, views: ['chat', 'links'], active: true, last_sign_in_at: null, created_at: null, knowledge: [], ...datos });
const personas = new Map([[usuario.id, persona(usuario)]]);
const darDeAlta = (opciones) => {
  const { email, name: nombre, role: rol } = JSON.parse(opciones.body);
  const nueva = { id: randomUUID(), email, name: nombre, role: rol };
  personas.set(nueva.id, persona({ ...nueva, role_id: rol }));
  return { statusCode: 200, data: { user: nueva } };
};
const borrarPersona = (opciones) => {
  personas.delete(JSON.parse(opciones.body).id);
  return { statusCode: 200, data: { ok: true } };
};
const accion = (nombre) => (cuerpo) => JSON.parse(cuerpo).action === nombre;
const cambiarPersona = (opciones) => {
  const { p_user: id, p_name: nombre, p_views: vistas, p_active: activa } = JSON.parse(opciones.body);
  personas.set(id, { ...personas.get(id), ...(nombre === undefined ? {} : { name: nombre }), ...(vistas === undefined ? {} : { views: vistas }), ...(activa === undefined ? {} : { active: activa }) });
  return { statusCode: 204, data: '' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_list_users', method: 'POST' }).reply(200, () => [...personas.values()]).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('create') }).reply(darDeAlta).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('delete') }).reply(borrarPersona).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('set_password') }).reply(200, { ok: true }).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_update_user', method: 'POST' }).reply(cambiarPersona).persist();
const base = JSON.parse(process.env.SIA_E2E_BASE ?? 'null');
const huella = (token) => createHash('sha256').update(token).digest('hex');
const asignados = new Map();
const guardarConocimiento = (opciones) => {
  const { p_user: id, p_base: baseId, p_groups: grupos } = JSON.parse(opciones.body);
  personas.set(id, { ...personas.get(id), knowledge: [{ base_id: baseId, groups: grupos.map(({ name, token }) => ({ id: huella(token), name })) }] });
  asignados.set(id, grupos);
  return { statusCode: 204, data: '' };
};
const filasPropias = () => {
  if (!base) return [];
  const grupos = asignados.get(usuario.id) ?? base.asignados ?? [];
  return (grupos.length ? grupos : [{ name: null, token: null }]).map((grupo) => ({ base_id: base.id, base_name: base.name, url: BASE_LOCAL, publishable_key: 'sb_publishable_e2e0123456789abcdef', group_name: grupo.name, group_token: grupo.token, power_key: base.clave ?? null }));
};
const claves = new Map();
const enLaBase = new Map((base?.claves ?? []).map((clave) => [clave.key, clave]));
const anotar = () => fs.writeFileSync(path.join(process.env.HOME, ESTADO_FALSO), JSON.stringify({ personas: [...claves.values()], base: [...enLaBase.values()] }));
const clavesDePersonas = (opciones) => {
  const { p_user: usuario } = JSON.parse(opciones.body);
  return { statusCode: 200, data: [...claves.values()].filter((fila) => usuario === undefined || fila.user_id === usuario) };
};
const guardarClaveDePersona = (opciones) => {
  const { p_user: usuario, p_base: baseId, p_power_key: clave } = JSON.parse(opciones.body);
  claves.delete(`${usuario} ${baseId}`);
  if (clave) claves.set(`${usuario} ${baseId}`, { user_id: usuario, base_id: baseId, power_key: clave });
  anotar();
  return { statusCode: 204, data: '' };
};
const filtro = (ruta, campo) => new URLSearchParams(ruta.split('?')[1]).get(campo);
const claveDeLaRuta = (ruta) => filtro(ruta, 'key').slice('eq.'.length);
const listarDeLaBase = (opciones) => ({ statusCode: 200, data: [...enLaBase.values()].filter((clave) => filtro(opciones.path, 'owner') === null || `eq.${clave.owner}` === filtro(opciones.path, 'owner')) });
const crearEnLaBase = (opciones) => {
  const clave = JSON.parse(opciones.body);
  enLaBase.set(clave.key, clave);
  anotar();
  return { statusCode: 201, data: '' };
};
const cambiarEnLaBase = (opciones) => {
  const key = claveDeLaRuta(opciones.path);
  if (!enLaBase.has(key)) return { statusCode: 200, data: [] };
  enLaBase.set(key, { ...enLaBase.get(key), ...JSON.parse(opciones.body) });
  anotar();
  return { statusCode: 200, data: [{ key }] };
};
const quitarDeLaBase = (opciones) => {
  enLaBase.delete(claveDeLaRuta(opciones.path));
  anotar();
  return { statusCode: 204, data: '' };
};
const deClaves = (ruta) => ruta.startsWith('/rest/v1/power_keys');
supabase.intercept({ path: '/rest/v1/rpc/platform_list_bases', method: 'POST' }).reply(200, base ? [{ id: base.id, name: base.name }] : []).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_base_access', method: 'POST' }).reply(200, base ? [{ id: base.id, url: base.url, publishable_key: 'publica', power_key: 'del-dueno' }] : []).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_person_keys', method: 'POST' }).reply(clavesDePersonas).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_set_person_key', method: 'POST' }).reply(guardarClaveDePersona).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_set_knowledge', method: 'POST' }).reply(guardarConocimiento).persist();
if (base?.falloAlEntrar) supabase.intercept({ path: '/rest/v1/rpc/platform_my_knowledge', method: 'POST' }).reply(503, { message: 'La instancia no responde.' });
supabase.intercept({ path: '/rest/v1/rpc/platform_my_knowledge', method: 'POST' }).reply(200, filasPropias).persist();
if (base) {
  const conocimiento = agente.get(base.url);
  conocimiento.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST' }).reply(200, { me: { name: 'Dueña', owner: true } }).persist();
  conocimiento.intercept({ path: (ruta) => ruta.startsWith('/rest/v1/access_groups'), method: 'GET' }).reply(200, base.grupos).persist();
  conocimiento.intercept({ path: deClaves, method: 'GET' }).reply(listarDeLaBase).persist();
  conocimiento.intercept({ path: deClaves, method: 'POST' }).reply(crearEnLaBase).persist();
  conocimiento.intercept({ path: deClaves, method: 'PATCH' }).reply(cambiarEnLaBase).persist();
  conocimiento.intercept({ path: deClaves, method: 'DELETE' }).reply(quitarDeLaBase).persist();
}
anotar();
if (base) {
  const enUso = agente.get(BASE_LOCAL);
  const tablas = postgrestFalso(base.tablas ?? {});
  enUso.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST' }).reply(200, { version: 2, owner: false, me: base.clave ? { name: 'Dueña', owner: true } : null }).persist();
  enUso.intercept({ path: deTabla, method: 'GET' }).reply(tablas.leer).persist();
  enUso.intercept({ path: deTabla, method: 'POST' }).reply(tablas.insertar).persist();
  enUso.intercept({ path: deTabla, method: 'PATCH' }).reply(tablas.cambiar).persist();
  enUso.intercept({ path: deTabla, method: 'DELETE' }).reply(tablas.borrar).persist();
}
setGlobalDispatcher(agente);
