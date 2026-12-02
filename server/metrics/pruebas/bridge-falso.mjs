import { randomUUID } from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import { MockAgent, setGlobalDispatcher } from 'undici';
import { IP_PRIVADA, RAIZ, SNOWFLAKE_FALSO, USUARIO } from './constantes.js';

if (process.connected) process.on('disconnect', () => process.exit(0));

const sesion = () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 });
const agente = new MockAgent();
agente.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
const supabase = agente.get(process.env.SIA_PLATFORM_URL);
supabase.intercept({ path: '/auth/v1/health', method: 'GET' }).reply(200, {}).persist();
supabase.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST', body: (cuerpo) => JSON.parse(cuerpo).password === process.env.SIA_E2E_CLAVE }).reply(200, sesion).persist();
supabase.intercept({ path: '/auth/v1/token?grant_type=refresh_token', method: 'POST' }).reply(200, sesion).persist();
supabase.intercept({ path: '/auth/v1/logout?scope=local', method: 'POST' }).reply(204, '').persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_whoami', method: 'POST' }).reply(200, USUARIO).persist();
setGlobalDispatcher(agente);

const vpn = JSON.parse(fs.readFileSync(path.join(RAIZ, 'sia-instance.json'), 'utf8')).vpn.probeHost;
const buscar = dns.promises.lookup;
dns.promises.lookup = (host, opciones) => (host === vpn ? Promise.resolve([{ address: IP_PRIVADA, family: 4 }]) : buscar(host, opciones));
syncBuiltinESMExports();

registerHooks({
  resolve: (especificador, contexto, siguiente) => (especificador === 'snowflake-sdk' ? { url: SNOWFLAKE_FALSO, shortCircuit: true } : siguiente(especificador, contexto)),
});
