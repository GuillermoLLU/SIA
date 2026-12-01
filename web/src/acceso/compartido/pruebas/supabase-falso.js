import { randomUUID } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { MockAgent, setGlobalDispatcher } from 'undici';

const { vpn } = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sia-instance.json'), 'utf8'));
const resolver = dns.promises.lookup;
dns.promises.lookup = async (nombre, opciones) => (nombre === vpn.probeHost ? [{ address: '10.0.0.1', family: 4 }] : resolver(nombre, opciones));
syncBuiltinESMExports();

const usuario = JSON.parse(process.env.SIA_E2E_USUARIO);
const cuenta = { cambiada: false };
const agente = new MockAgent();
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
setGlobalDispatcher(agente);
