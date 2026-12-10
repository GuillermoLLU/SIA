import { createHash, randomUUID } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { MockAgent } from 'undici';
import { deTabla, postgrestFalso } from '../../../server/shared/pruebas/postgrest-falso.js';
import { estadoDeIncidencias, incidenciasFalsas } from './ayudantes-incidencias.js';
import { ACCESO_DE_REVISION, ADMIN_FIJO, BASE_DE_REVISION, BORRADO, CREDENCIALES_MALAS, DE_SERIE_FIJOS, DUENO, EMAIL_REPETIDO, HECHO, INSTANCIA, IP_VPN, JWT_MALO, NO_TE_BORRES, NO_TE_CAMBIES, PERSONA_INEXISTENTE, PREFIJO_JWT, REFRESCO_MALO, ROL_AGENTE, ROL_INEXISTENTE, ROL_REPETIDO, ROLES_DE_SERIE, SIN_PROYECTOS_ASIGNADOS, TABLAS_DE_REVISION, VACIO, VIDA_JWT_S } from './constantes.js';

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
  rule_id: cuenta.regla ?? null,
  active: cuenta.activa ?? true,
  last_sign_in_at: null,
  created_at: null,
  knowledge: conocimientoDe(cuenta),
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

const cuentaDe = (estado, id) => estado.cuentas.find((cuenta) => cuenta.user.id === id);

const cuentaDelToken = (estado, opciones) => estado.cuentas.find((cuenta) => cuenta.email === emailDe(estado, opciones));

const idDe = (estado, opciones) => cuentaDelToken(estado, opciones)?.user.id;

const darDeAlta = (estado, opciones) => {
  const { email, name: nombre, password: clave, role: rol } = JSON.parse(opciones.body);
  if (estado.cuentas.some((cuenta) => cuenta.email === email)) return EMAIL_REPETIDO;
  const id = randomUUID();
  const suRol = rol ?? ROL_AGENTE;
  estado.cuentas.push({ email, password: clave, rol: suRol, user: { id, email, name: nombre, role: 'agent', views: estado.roles.get(suRol).views, must_change_password: true } });
  return { statusCode: 200, data: { user: { id, email, name: nombre, role: rol } } };
};

const borrarPersona = (estado, opciones) => {
  const { id } = JSON.parse(opciones.body);
  if (id === idDe(estado, opciones)) return NO_TE_BORRES;
  const cuenta = cuentaDe(estado, id);
  if (!cuenta) return PERSONA_INEXISTENTE;
  estado.cuentas.splice(estado.cuentas.indexOf(cuenta), 1);
  return HECHO;
};

const cambiarClave = (estado, opciones) => {
  const { id, password: clave } = JSON.parse(opciones.body);
  const cuenta = cuentaDe(estado, id);
  if (!cuenta) return PERSONA_INEXISTENTE;
  cuenta.password = clave;
  cuenta.user.must_change_password = true;
  estado.cambiadas.delete(cuenta.email);
  return HECHO;
};

const tocaElAcceso = ({ p_role: rol, p_views: vistas, p_rule: regla, p_active: activa }) => [rol, vistas, regla, activa].some((valor) => valor !== undefined);

const problemaAlCambiar = (estado, cambio, cuenta, yo) => {
  if (!cuenta) return PERSONA_INEXISTENTE;
  if (cuenta.user.id === yo && tocaElAcceso(cambio)) return NO_TE_CAMBIES;
  return cambio.p_role === undefined || estado.roles.has(cambio.p_role) ? null : ROL_INEXISTENTE;
};

const conRol = (estado, cuenta, id) => Object.assign(cuenta, { rol: id, regla: estado.roles.get(id).rule_id, user: { ...cuenta.user, views: estado.roles.get(id).views } });

const personalizada = (cuenta, { p_views: vistas, p_rule: regla }) => Object.assign(cuenta, {
  rol: null,
  regla: regla ?? cuenta.regla,
  user: { ...cuenta.user, views: vistas === undefined ? cuenta.user.views : [...new Set(vistas)].sort() },
});

const aplicarCambio = (estado, cuenta, cambio) => {
  if (cambio.p_name !== undefined) cuenta.user = { ...cuenta.user, name: cambio.p_name.trim() };
  if (cambio.p_active !== undefined) cuenta.activa = cambio.p_active;
  if (cambio.p_role !== undefined) return conRol(estado, cuenta, cambio.p_role);
  return cambio.p_views === undefined && cambio.p_rule === undefined ? cuenta : personalizada(cuenta, cambio);
};

const cambiarPersona = (estado, opciones) => {
  const cambio = JSON.parse(opciones.body);
  const cuenta = cuentaDe(estado, cambio.p_user);
  const problema = problemaAlCambiar(estado, cambio, cuenta, idDe(estado, opciones));
  if (problema) return problema;
  aplicarCambio(estado, cuenta, cambio);
  return BORRADO;
};

const accion = (nombre) => (cuerpo) => JSON.parse(cuerpo).action === nombre;

const huella = (token) => createHash('sha256').update(token).digest('hex');

const conocimientoDe = (cuenta) => (cuenta.asignados?.length ? [{ base_id: BASE_DE_REVISION.id, groups: cuenta.asignados.map(({ token, name }) => ({ id: huella(token), name })) }] : []);

const guardarConocimiento = (estado, opciones) => {
  const { p_user: id, p_groups: grupos } = JSON.parse(opciones.body);
  const cuenta = cuentaDe(estado, id);
  if (!cuenta) return PERSONA_INEXISTENTE;
  cuenta.asignados = grupos;
  return BORRADO;
};

const filaAsignada = (cuenta, grupo) => ({ base_id: BASE_DE_REVISION.id, base_name: BASE_DE_REVISION.name, url: ACCESO_DE_REVISION.url, publishable_key: ACCESO_DE_REVISION.publishable_key, group_name: grupo.name, group_token: grupo.token, power_key: cuenta.user.views.includes('admin') ? ACCESO_DE_REVISION.power_key : null });

const loAsignado = (estado, opciones) => {
  const cuenta = estado.cuentas.find((alguna) => alguna.email === emailDe(estado, opciones));
  if (!cuenta) return JWT_MALO;
  const grupos = cuenta.asignados?.length ? cuenta.asignados : SIN_PROYECTOS_ASIGNADOS;
  return { statusCode: 200, data: grupos.map((grupo) => filaAsignada(cuenta, grupo)) };
};

const baseDeConocimiento = (agente) => {
  const conocimiento = agente.get(ACCESO_DE_REVISION.url);
  conocimiento.intercept({ path: '/rest/v1/rpc/sia_status', method: 'POST' }).reply(200, DUENO).persist();
  const tablas = postgrestFalso(structuredClone(TABLAS_DE_REVISION));
  conocimiento.intercept({ path: deTabla, method: 'GET' }).reply(tablas.leer).persist();
  conocimiento.intercept({ path: deTabla, method: 'POST' }).reply(tablas.insertar).persist();
  conocimiento.intercept({ path: deTabla, method: 'PATCH' }).reply(tablas.cambiar).persist();
  conocimiento.intercept({ path: deTabla, method: 'DELETE' }).reply(tablas.borrar).persist();
};

export const desviarAgentes = (agente, interno, Agente) => {
  const despachar = Agente.prototype.dispatch;
  Agente.prototype.dispatch = function (opciones, manejador) {
    return this === interno ? despachar.call(this, opciones, manejador) : agente.dispatch(opciones, manejador);
  };
  Object.defineProperty(Agente.prototype, 'isMockActive', { configurable: true, get: () => true });
};

export const vpnDentro = () => {
  const { vpn } = JSON.parse(fs.readFileSync(INSTANCIA));
  const resolver = dns.promises.lookup;
  dns.promises.lookup = async (nombre, opciones) => (nombre === vpn.probeHost ? IP_VPN : resolver(nombre, opciones));
  syncBuiltinESMExports();
};

export const baseFalsa = (url, cuentas, interno) => {
  const estado = { cuentas, deToken: new Map(), deRefresco: new Map(), cambiadas: new Set(), roles: new Map(ROLES_DE_SERIE.map((rol) => [rol.id, rol])) };
  const agente = new MockAgent({ agent: interno });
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
  base.intercept({ path: '/rest/v1/rpc/platform_update_user', method: 'POST' }).reply((opciones) => cambiarPersona(estado, opciones)).persist();
  base.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('create') }).reply((opciones) => darDeAlta(estado, opciones)).persist();
  base.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('delete') }).reply((opciones) => borrarPersona(estado, opciones)).persist();
  base.intercept({ path: '/functions/v1/sia-users', method: 'POST', body: accion('set_password') }).reply((opciones) => cambiarClave(estado, opciones)).persist();
  incidenciasFalsas(base, estadoDeIncidencias(cuentas, new Date()), (opciones) => cuentaDelToken(estado, opciones)?.user);
  base.intercept({ path: '/rest/v1/rpc/platform_list_bases', method: 'POST' }).reply(200, [BASE_DE_REVISION]).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_base_access', method: 'POST' }).reply(200, [ACCESO_DE_REVISION]).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_set_knowledge', method: 'POST' }).reply((opciones) => guardarConocimiento(estado, opciones)).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_set_person_key', method: 'POST' }).reply(204).persist();
  baseDeConocimiento(agente);
  base.intercept({ path: '/rest/v1/rpc/platform_person_keys', method: 'POST' }).reply(200, []).persist();
  base.intercept({ path: '/rest/v1/rpc/platform_my_knowledge', method: 'POST' }).reply((opciones) => loAsignado(estado, opciones)).persist();
  return agente;
};

export const morirConElPadre = () => process.on('disconnect', () => process.exit(0));
