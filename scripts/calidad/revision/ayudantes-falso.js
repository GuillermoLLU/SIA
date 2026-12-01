import { randomUUID } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { MockAgent } from 'undici';
import { ADMIN_FIJO, BORRADO, CREDENCIALES_MALAS, DE_SERIE_FIJOS, INSTANCIA, IP_VPN, JWT_MALO, LISTAS_VACIAS, PREFIJO_JWT, REFRESCO_MALO, ROL_INEXISTENTE, ROL_REPETIDO, ROLES_DE_SERIE, VACIO, VIDA_JWT_S } from './constantes.js';

const autorizacion = (opciones) => Object.entries(opciones.headers).find(([clave]) => clave.toLowerCase() === 'authorization')?.[1];

const emailDe = (estado, opciones) => estado.deToken.get(autorizacion(opciones)?.slice(PREFIJO_JWT.length));

const emitir = (estado, email) => {
  const acceso = randomUUID();
  const refresco = randomUUID();
  estado.deToken.set(acceso, email);
  estado.deRefresco.set(refresco, email);
  return { statusCode: 200, data: { access_token: acceso, refresh_token: refresco, expires_in: VIDA_JWT_S } };
};

const perfil = (estado, email) => {
  const { user } = estado.cuentas.find((cuenta) => cuenta.email === email);
  return { ...user, must_change_password: Boolean(user.must_change_password) && !estado.cambiadas.has(email) };
};

const entrar = (estado, opciones) => {
  const { email, password } = JSON.parse(opciones.body);
  return estado.cuentas.some((cuenta) => cuenta.email === email && cuenta.password === password) ? emitir(estado, email) : CREDENCIALES_MALAS;
};

const renovar = (estado, opciones) => {
  const email = estado.deRefresco.get(JSON.parse(opciones.body).refresh_token);
  return email ? emitir(estado, email) : REFRESCO_MALO;
};

const quienSoy = (estado, opciones) => {
  const email = emailDe(estado, opciones);
  return email ? { statusCode: 200, data: perfil(estado, email) } : JWT_MALO;
};

const contrasenaCambiada = (estado, opciones) => {
  estado.cambiadas.add(emailDe(estado, opciones));
  return VACIO;
};

const personas = (estado) => estado.cuentas.map((cuenta) => ({
  ...perfil(estado, cuenta.email),
  role_id: cuenta.rol,
  role_name: estado.roles.get(cuenta.rol)?.name ?? null,
  rule_id: null,
  active: true,
  last_sign_in_at: null,
  created_at: null,
  knowledge: [],
}));

const rolesListados = (estado) => [...estado.roles.values()].map((rol) => ({ ...rol, people: estado.cuentas.filter((cuenta) => cuenta.rol === rol.id).length }));

const problemaAlGuardar = (estado, { p_role: id, p_name: nombre }) => {
  if (id !== null && !estado.roles.has(id)) return ROL_INEXISTENTE;
  if (estado.roles.get(id)?.builtin === 'admin') return ADMIN_FIJO;
  return [...estado.roles.values()].some((rol) => rol.id !== id && rol.name.toLowerCase() === nombre.trim().toLowerCase()) ? ROL_REPETIDO : null;
};

const guardarRol = (estado, opciones) => {
  const cambio = JSON.parse(opciones.body);
  const problema = problemaAlGuardar(estado, cambio);
  if (problema) return problema;
  const id = cambio.p_role ?? randomUUID();
  estado.roles.set(id, { id, name: cambio.p_name.trim(), views: [...new Set(cambio.p_views)].sort(), rule_id: cambio.p_rule, builtin: estado.roles.get(id)?.builtin ?? null });
  return { statusCode: 200, data: JSON.stringify(id) };
};

const borrarRol = (estado, opciones) => {
  const { p_role: id } = JSON.parse(opciones.body);
  if (!estado.roles.has(id)) return ROL_INEXISTENTE;
  if (estado.roles.get(id).builtin) return DE_SERIE_FIJOS;
  estado.roles.delete(id);
  return BORRADO;
};

export const vpnDentro = () => {
  const { vpn } = JSON.parse(fs.readFileSync(INSTANCIA));
  const resolver = dns.promises.lookup;
  dns.promises.lookup = async (nombre, opciones) => (nombre === vpn.probeHost ? IP_VPN : resolver(nombre, opciones));
  syncBuiltinESMExports();
};

export const baseFalsa = (url, cuentas) => {
  const estado = { cuentas, deToken: new Map(), deRefresco: new Map(), cambiadas: new Set(), roles: new Map(ROLES_DE_SERIE.map((rol) => [rol.id, rol])) };
  const agente = new MockAgent();
  agente.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
  const base = agente.get(url);
  base.intercept({ path: '/auth/v1/health', method: 'GET' }).reply(200, {}).persist();
  base.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST' }).reply((opciones) => entrar(estado, opciones)).persist();
  base.intercept({ path: '/auth/v1/token?grant_type=refresh_token', method: 'POST' }).reply((opciones) => renovar(estado, opciones)).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_whoami', method: 'POST' }).reply((opciones) => quienSoy(estado, opciones)).persist();
  base.intercept({ path: '/auth/v1/user', method: 'PUT' }).reply(200, {}).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_password_changed', method: 'POST' }).reply((opciones) => contrasenaCambiada(estado, opciones)).persist();
  base.intercept({ path: '/auth/v1/logout?scope=local', method: 'POST' }).reply(204).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_list_users', method: 'POST' }).reply(() => ({ statusCode: 200, data: personas(estado) })).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_list_roles', method: 'POST' }).reply(() => ({ statusCode: 200, data: rolesListados(estado) })).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_save_role', method: 'POST' }).reply((opciones) => guardarRol(estado, opciones)).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_delete_role', method: 'POST' }).reply((opciones) => borrarRol(estado, opciones)).persist();
  for (const lista of LISTAS_VACIAS) base.intercept({ path: `/rest/v1/rpc/${lista}`, method: 'POST' }).reply(200, []).persist();
  return agente;
};

export const morirConElPadre = () => process.on('disconnect', () => process.exit(0));
