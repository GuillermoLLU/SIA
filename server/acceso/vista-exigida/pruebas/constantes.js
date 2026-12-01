import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CON_VISTA = [
  ['/api/admin/projects', 'GET', 'admin'],
  ['/api/admin', 'POST', 'admin'],
  ['/api/links', 'POST', 'links'],
  ['/api/links/x', 'DELETE', 'links'],
  ['/api/issues', 'GET', 'issues'],
  ['/api/backlog', 'GET', 'backlog'],
  ['/api/metrics', 'GET', 'metrics'],
  ['/api/metrics/update', 'POST', 'metrics'],
  ['/api/drafts', 'GET', 'lab'],
  ['/api/groups/g1', 'PUT', 'lab'],
  ['/api/skills/x', 'DELETE', 'lab'],
  ['/api/skills/publish', 'POST', 'lab'],
  ['/api/users', 'GET', 'people'],
  ['/api/knowledge/bases', 'GET', 'people'],
];
export const SIN_VISTA = [
  ['/api/admin/check', 'GET'],
  ['/api/skills', 'GET'],
  ['/api/skills/x', 'GET'],
  ['/api/skills/x', 'PUT'],
  ['/api/bases', 'GET'],
  ['/api/config', 'PUT'],
  ['/api/access/projects', 'GET'],
  ['/api/version', 'GET'],
  ['/api/uploads/a.png', 'GET'],
  ['/api/constructor', 'GET'],
  ['/api/__proto__', 'GET'],
  ['/api/toString', 'GET'],
  ['/api', 'GET'],
];
export const TODAS = ['admin', 'links', 'issues', 'backlog', 'metrics', 'lab', 'people', 'chat'];
export const RAIZ = fileURLToPath(new URL('../../../../', import.meta.url));
export const SUPABASE_FALSO = pathToFileURL(fileURLToPath(new URL('./supabase-falso.js', import.meta.url))).href;
export const PLATAFORMA = { SIA_PLATFORM_URL: 'https://e2e.supabase.co', SIA_PLATFORM_KEY: `sb_publishable_${randomUUID()}` };
export const CREDENCIALES = { email: 'e2e@sia.test', password: randomUUID() };
export const PUERTOS = { desde: 20_000, hasta: 29_998 };
export const ESPERA_BRIDGE_MS = 15_000;
export const SONDEO_MS = 100;
export const INTENTOS_BRIDGE = 3;
export const PUERTO_OCUPADO = /puerto \d+ en uso/;
export const E2E = { timeout: 60_000 };
