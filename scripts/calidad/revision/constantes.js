import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
export const WEB = fileURLToPath(new URL('../../../web/', import.meta.url));
export const VITE = pathToFileURL(fileURLToPath(new URL('../../../web/node_modules/vite/dist/node/index.js', import.meta.url))).href;
export const INSTANCIA = fileURLToPath(new URL('../../../sia-instance.json', import.meta.url));
export const SUPABASE_FALSO = fileURLToPath(new URL('./supabase-falso.js', import.meta.url));
export const FORMA_PUERTO = /^\d{4,5}$/;
export const PUERTO_MINIMO = 1024;
export const PUERTO_MAXIMO = 65535;
export const USO = 'Di el puerto donde servir SIA, entre 1024 y 65535: npm run revision -- <puerto>.';
export const PUERTOS_BRIDGE = { desde: 30_000, hasta: 39_998 };
export const SONDEOS_BRIDGE = 150;
export const SONDEO_MS = 100;
export const SIN_BRIDGE = 'El bridge de revisión no arrancó.';
export const AUN_NO = 'ECONNREFUSED';
export const PLATAFORMA = 'https://revision.supabase.co';
export const TODAS_LAS_VISTAS = ['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'];
export const SENALES = ['SIGTERM', 'SIGINT'];
export const IP_VPN = [{ address: '10.0.0.1', family: 4 }];
export const CREDENCIALES_MALAS = { statusCode: 400, data: { error_code: 'invalid_credentials' } };
export const REFRESCO_MALO = { statusCode: 400, data: { error_code: 'refresh_token_not_found' } };
export const JWT_MALO = { statusCode: 401, data: { message: 'JWT inválido' } };
export const VACIO = { statusCode: 200, data: {} };
export const VIDA_JWT_S = 3600;
export const PREFIJO_JWT = 'Bearer ';
export const ROL_ADMIN = '00000000-0000-4000-8000-000000000001';
export const ROL_AGENTE = '00000000-0000-4000-8000-000000000002';
export const ROLES_DE_SERIE = [
  { id: ROL_ADMIN, name: 'Administrador', views: TODAS_LAS_VISTAS, rule_id: null, builtin: 'admin' },
  { id: ROL_AGENTE, name: 'Agente', views: ['chat', 'issues'], rule_id: null, builtin: 'agent' },
];
export const LISTAS_VACIAS = ['platform_list_bases', 'platform_base_access', 'platform_person_keys', 'platform_list_rules'];
export const ROL_REPETIDO = { statusCode: 409, data: { code: '23505', message: 'Ya hay un rol con ese nombre.' } };
export const ROL_INEXISTENTE = { statusCode: 404, data: { code: 'P0002', message: 'Ese rol no existe.' } };
export const ADMIN_FIJO = { statusCode: 403, data: { code: '42501', message: 'Administrador tiene todas las vistas y no se cambia.' } };
export const DE_SERIE_FIJOS = { statusCode: 403, data: { code: '42501', message: 'Administrador y Agente no se borran.' } };
export const BORRADO = { statusCode: 204 };
