import { randomUUID } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import { createRequire, syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { Agent, MockAgent, setGlobalDispatcher } from 'undici';
import { deTabla, postgrestFalso } from '../../../../server/shared/pruebas/postgrest-falso.js';
import { BASE_LOCAL, DEL_BRIDGE, REGLA_DE_SERIE } from './constantes.js';

const { vpn } = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sia-instance.json'), 'utf8'));
const resolver = dns.promises.lookup;
dns.promises.lookup = async (nombre, opciones) => (nombre === vpn.probeHost ? [{ address: '10.0.0.1', family: 4 }] : resolver(nombre, opciones));
syncBuiltinESMExports();

const usuario = JSON.parse(process.env.SIA_E2E_USUARIO);
const cuenta = { cambiada: false };
const interno = new Agent();
const agente = new MockAgent({ agent: interno });
agente.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
const supabase = agente.get(process.env.SIA_PLATFORM_URL);
supabase.intercept({ path: '/auth/v1/health', method: 'GET' }).reply(200, {}).persist();
supabase.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST', body: (cuerpo) => JSON.parse(cuerpo).password === process.env.SIA_E2E_CLAVE }).reply(200, () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 })).persist();
supabase.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST' }).reply(400, { error_code: 'invalid_credentials' }).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_whoami', method: 'POST' }).reply(200, () => ({ ...usuario, must_change_password: Boolean(usuario.must_change_password) && !cuenta.cambiada })).persist();
supabase.intercept({ path: '/auth/v1/user', method: 'PUT' }).reply(200, {}).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_password_changed', method: 'POST' }).reply(200, () => {
  cuenta.cambiada = true;
  return {};
}).persist();
supabase.intercept({ path: '/auth/v1/logout?scope=local', method: 'POST' }).reply(204, '').persist();
const roles = new Map();
const guardarRol = (opciones) => {
  const { p_role: id, p_name: nombre, p_views: vistas, p_rule: regla } = JSON.parse(opciones.body);
  const rol = { id: id ?? randomUUID(), name: nombre.trim(), views: vistas, rule_id: regla, builtin: null, people: 0 };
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
const cambiarPersona = (opciones) => {
  const { p_user: id, p_views: vistas, p_active: activa } = JSON.parse(opciones.body);
  personas.set(id, { ...personas.get(id), ...(vistas === undefined ? {} : { role_id: null, views: vistas }), ...(activa === undefined ? {} : { active: activa }) });
  return { statusCode: 204, data: '' };
};
const accion = (nombre) => (cuerpo) => JSON.parse(cuerpo).action === nombre;
supabase.intercept({ path: '/rest/v1/rpc/platform_list_users', method: 'POST' }).reply(200, () => [...personas.values()]).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('create') }).reply(darDeAlta).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('delete') }).reply(borrarPersona).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('set_password') }).reply(200, { ok: true }).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_update_user', method: 'POST' }).reply(cambiarPersona).persist();
const reglas = new Map([[REGLA_DE_SERIE.id, REGLA_DE_SERIE]]);
const guardarRegla = (opciones) => {
  const { p_rule: id, p_name: nombre, p_criteria: criterios } = JSON.parse(opciones.body);
  const regla = { ...reglas.get(id), id: id ?? randomUUID(), name: nombre, criteria: criterios };
  reglas.set(regla.id, regla);
  return { statusCode: 200, data: JSON.stringify(regla.id) };
};
const borrarRegla = (opciones) => {
  reglas.delete(JSON.parse(opciones.body).p_rule);
  return { statusCode: 204, data: '' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_list_rules', method: 'POST' }).reply(200, () => [...reglas.values()]).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_save_rule', method: 'POST' }).reply(guardarRegla).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_delete_rule', method: 'POST' }).reply(borrarRegla).persist();
for (const lista of ['platform_list_bases', 'platform_base_access', 'platform_person_keys']) supabase.intercept({ path: `/rest/v1/rpc/${lista}`, method: 'POST' }).reply(200, []).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_issue_claims', method: 'POST' }).reply(200, () => JSON.parse(process.env.SIA_E2E_COGIDAS)).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_take_issue', method: 'POST' }).reply(200, () => null).persist();
const cogerLaPrimera = (opciones) => ({ statusCode: 200, data: JSON.stringify(JSON.parse(opciones.body).p_candidates[0] ?? null) });
supabase.intercept({ path: '/rest/v1/rpc/platform_claim_next_issue', method: 'POST' }).reply(cogerLaPrimera).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_release_issue', method: 'POST' }).reply(200, () => null).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_add_issue_note', method: 'POST' }).reply(200, () => '00000000-0000-4000-8000-000000000001').persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_issue_notes', method: 'POST' }).reply(200, () => JSON.parse(process.env.SIA_E2E_NOTAS)).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_edit_issue_note', method: 'POST' }).reply(200, () => null).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_my_transfers', method: 'POST' }).reply(200, () => JSON.parse(process.env.SIA_E2E_TRASPASOS ?? '[]')).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_issue_teammates', method: 'POST' }).reply(200, () => JSON.parse(process.env.SIA_E2E_COMPANEROS ?? '[]')).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_assign_issue', method: 'POST' }).reply(200, () => null).persist();
for (const lista of ['platform_issue_events', 'platform_my_issue_events']) supabase.intercept({ path: `/rest/v1/rpc/${lista}`, method: 'POST' }).reply(200, []).persist();
const enlaces = JSON.parse(process.env.SIA_E2E_ENLACES ?? '[]');
const vincular = (opciones) => {
  const { p_issue, p_parent } = JSON.parse(opciones.body);
  enlaces.push({ parent_id: p_parent, child_id: p_issue });
  return { statusCode: 200, data: JSON.stringify(usuario.name) };
};
const agrupar = (opciones) => {
  const { p_parent, p_members } = JSON.parse(opciones.body);
  enlaces.push(...p_members.filter((miembro) => miembro !== p_parent).map((miembro) => ({ parent_id: p_parent, child_id: miembro })));
  return { statusCode: 200, data: JSON.stringify(usuario.name) };
};
const anadir = (opciones) => {
  const { p_parent, p_members } = JSON.parse(opciones.body);
  enlaces.push(...p_members.map((miembro) => ({ parent_id: p_parent, child_id: miembro })));
  return { statusCode: 200, data: JSON.stringify(usuario.name) };
};
const desenlazar = (opciones) => {
  const { p_child } = JSON.parse(opciones.body);
  enlaces.splice(0, enlaces.length, ...enlaces.filter((enlace) => enlace.child_id !== p_child));
  return { statusCode: 200, data: 'null' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_issue_links', method: 'POST' }).reply(200, () => enlaces).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_join_recurrence', method: 'POST' }).reply(vincular).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_create_recurrence_group', method: 'POST' }).reply(agrupar).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_add_to_group', method: 'POST' }).reply(anadir).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_unlink_issues', method: 'POST' }).reply(desenlazar).persist();
const anular = (opciones) => {
  const { p_parent, p_child } = JSON.parse(opciones.body);
  enlaces.push({ parent_id: p_parent, child_id: p_child, cut: true });
  return { statusCode: 200, data: 'null' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_cut_remedy_link', method: 'POST' }).reply(anular).persist();
const antecedentes = JSON.parse(process.env.SIA_E2E_ANTECEDENTES ?? '[]');
const anotarAntecedentes = (opciones) => {
  const { p_owner, p_backgrounds } = JSON.parse(opciones.body);
  antecedentes.push(...p_backgrounds.map((antecedente) => ({ owner_id: p_owner, background_id: antecedente })));
  return { statusCode: 200, data: 'null' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_issue_backgrounds', method: 'POST' }).reply(200, () => antecedentes).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_record_background', method: 'POST' }).reply(anotarAntecedentes).persist();
const quitarAntecedente = (opciones) => {
  const { p_owner, p_background } = JSON.parse(opciones.body);
  antecedentes.splice(0, antecedentes.length, ...antecedentes.filter((guardado) => guardado.owner_id !== p_owner || guardado.background_id !== p_background));
  return { statusCode: 200, data: 'null' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_remove_background', method: 'POST' }).reply(quitarAntecedente).persist();
const base = JSON.parse(process.env.SIA_E2E_BASE ?? 'null');
const loAsignado = () => (base ? (base.asignados ?? [{ name: null, token: null }]).map((grupo) => ({ base_id: base.id, base_name: base.name, url: BASE_LOCAL, publishable_key: 'sb_publishable_e2e0123456789abcdef', group_name: grupo.name, group_token: grupo.token, power_key: base.clave ?? null })) : []);
supabase.intercept({ path: '/rest/v1/rpc/platform_my_knowledge', method: 'POST' }).reply(200, loAsignado).persist();
if (base) {
  const enUso = agente.get(BASE_LOCAL);
  const tablas = postgrestFalso(base.tablas ?? {});
  enUso.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST' }).reply(200, { version: 2, owner: false, me: base.clave ? { name: 'Dueña', owner: true } : null }).persist();
  enUso.intercept({ path: deTabla, method: 'GET' }).reply(tablas.leer).persist();
  enUso.intercept({ path: deTabla, method: 'POST' }).reply(tablas.insertar).persist();
  enUso.intercept({ path: deTabla, method: 'PATCH' }).reply(tablas.cambiar).persist();
  enUso.intercept({ path: deTabla, method: 'DELETE' }).reply(tablas.borrar).persist();
}
const { Agent: AgenteDelBridge } = createRequire(DEL_BRIDGE)('undici');
const despachar = AgenteDelBridge.prototype.dispatch;
AgenteDelBridge.prototype.dispatch = function (opciones, manejador) {
  return this === interno ? despachar.call(this, opciones, manejador) : agente.dispatch(opciones, manejador);
};
Object.defineProperty(AgenteDelBridge.prototype, 'isMockActive', { get: () => true });
setGlobalDispatcher(agente);
