import { createHash, randomUUID } from 'node:crypto';
import { MockAgent, setGlobalDispatcher } from 'undici';

const agente = new MockAgent();
agente.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
const supabase = agente.get(process.env.SIA_PLATFORM_URL);
supabase.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST', body: (cuerpo) => JSON.parse(cuerpo).password === process.env.SIA_E2E_CLAVE }).reply(200, () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 })).persist();
const usuario = JSON.parse(process.env.SIA_E2E_USUARIO);
supabase.intercept({ path: '/rest/v1/rpc/platform_whoami', method: 'POST' }).reply(200, usuario).persist();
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
  const { p_user: id, p_name: nombre, p_active: activa } = JSON.parse(opciones.body);
  personas.set(id, { ...personas.get(id), ...(nombre === undefined ? {} : { name: nombre }), ...(activa === undefined ? {} : { active: activa }) });
  return { statusCode: 204, data: '' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_list_users', method: 'POST' }).reply(200, () => [...personas.values()]).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('create') }).reply(darDeAlta).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('delete') }).reply(borrarPersona).persist();
supabase.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('set_password') }).reply(200, { ok: true }).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_update_user', method: 'POST' }).reply(cambiarPersona).persist();
const base = JSON.parse(process.env.SIA_E2E_BASE ?? 'null');
const huella = (token) => createHash('sha256').update(token).digest('hex');
const guardarConocimiento = (opciones) => {
  const { p_user: id, p_base: baseId, p_groups: grupos } = JSON.parse(opciones.body);
  personas.set(id, { ...personas.get(id), knowledge: [{ base_id: baseId, groups: grupos.map(({ name, token }) => ({ id: huella(token), name })) }] });
  return { statusCode: 204, data: '' };
};
supabase.intercept({ path: '/rest/v1/rpc/platform_list_bases', method: 'POST' }).reply(200, base ? [{ id: base.id, name: base.name }] : []).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_base_access', method: 'POST' }).reply(200, base ? [{ id: base.id, url: base.url, publishable_key: 'publica', power_key: 'del-dueno' }] : []).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_person_keys', method: 'POST' }).reply(200, []).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_set_person_key', method: 'POST' }).reply(204, '').persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_set_knowledge', method: 'POST' }).reply(guardarConocimiento).persist();
if (base) {
  const conocimiento = agente.get(base.url);
  conocimiento.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST' }).reply(200, { me: { name: 'Dueña', owner: true } }).persist();
  conocimiento.intercept({ path: (ruta) => ruta.startsWith('/rest/v1/access_groups'), method: 'GET' }).reply(200, base.grupos).persist();
  conocimiento.intercept({ path: (ruta) => ruta.startsWith('/rest/v1/power_keys'), method: 'POST' }).reply(201, '').persist();
}
setGlobalDispatcher(agente);
