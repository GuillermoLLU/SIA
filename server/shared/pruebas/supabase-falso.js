import { randomUUID } from 'node:crypto';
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
supabase.intercept({ path: '/rest/v1/rpc/platform_list_users', method: 'POST' }).reply(200, [{ ...usuario, role_id: null, role_name: null, rule_id: null, active: true, last_sign_in_at: null, created_at: null, knowledge: [] }]).persist();
for (const lista of ['platform_base_access', 'platform_person_keys']) supabase.intercept({ path: `/rest/v1/rpc/${lista}`, method: 'POST' }).reply(200, []).persist();
setGlobalDispatcher(agente);
