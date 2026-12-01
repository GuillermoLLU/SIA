import { randomUUID } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { MockAgent } from 'undici';
import { CREDENCIALES_MALAS, INSTANCIA, IP_VPN, JWT_MALO, PREFIJO_JWT, REFRESCO_MALO, VACIO, VIDA_JWT_S } from './constantes.js';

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

export const vpnDentro = () => {
  const { vpn } = JSON.parse(fs.readFileSync(INSTANCIA));
  const resolver = dns.promises.lookup;
  dns.promises.lookup = async (nombre, opciones) => (nombre === vpn.probeHost ? IP_VPN : resolver(nombre, opciones));
  syncBuiltinESMExports();
};

export const baseFalsa = (url, cuentas) => {
  const estado = { cuentas, deToken: new Map(), deRefresco: new Map(), cambiadas: new Set() };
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
  return agente;
};

export const morirConElPadre = () => process.on('disconnect', () => process.exit(0));
