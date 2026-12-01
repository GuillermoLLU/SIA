import { randomUUID } from 'node:crypto';
import { MockAgent, setGlobalDispatcher } from 'undici';

const agente = new MockAgent();
agente.enableNetConnect(/^(127\.0\.0\.1|localhost)(:\d+)?$/);
const supabase = agente.get(process.env.SIA_PLATFORM_URL);
supabase.intercept({ path: '/auth/v1/token?grant_type=password', method: 'POST', body: (cuerpo) => JSON.parse(cuerpo).password === process.env.SIA_E2E_CLAVE }).reply(200, () => ({ access_token: randomUUID(), refresh_token: randomUUID(), expires_in: 3600 })).persist();
supabase.intercept({ path: '/rest/v1/rpc/platform_whoami', method: 'POST' }).reply(200, JSON.parse(process.env.SIA_E2E_USUARIO)).persist();
setGlobalDispatcher(agente);
