import { createHash } from 'node:crypto';

export const GESTORA = { id: 'u-gestora', email: 'e2e@sia.test', name: 'Gestora', views: ['people'] };
export const BASE_E2E = { id: '88888888-8888-4888-8888-888888888888', name: 'Base SIA', url: 'https://aaaaaaaaaaaaaaaaaaaa.supabase.co', grupos: [{ token: 'token-uno', name: 'Proyecto 1' }] };
export const JWT = 'jwt-de-quien-llama';
export const ACCESO = { id: BASE_E2E.id, url: BASE_E2E.url, publishable_key: 'publica', power_key: 'del-dueno' };
export const CONEXION = { url: ACCESO.url, key: ACCESO.publishable_key, powerKey: ACCESO.power_key };
export const ANA = { id: 'u-ana', email: 'ana@sia.test', active: true, views: ['chat', 'links'] };
export const LUIS = { id: 'u-luis', email: 'luis@sia.test', active: true, views: ['lab'] };
export const SOLO_LINKS = { lab: false, admin: false, links: true };
export const SOLO_LAB = { lab: true, admin: false, links: false };
export const RECHAZO = 'permission denied for table power_keys';
export const SIN_PERMISO = `La base no deja gestionar claves de poder (${RECHAZO}): la instancia tiene que tener la clave del dueño.`;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const BASE_DE_LA_INSTANCIA = { id: BASE_E2E.id, name: BASE_E2E.name };
export const PROYECTO_1 = createHash('sha256').update('token-uno').digest('hex');
export const FILAS_ASIGNADAS = [
  { base_id: BASE_E2E.id, base_name: 'Base SIA', url: BASE_E2E.url, publishable_key: 'sb_publishable_base', group_name: 'SGA', group_token: 'token-sga', power_key: 'clave-de-ana' },
  { base_id: BASE_E2E.id, base_name: 'Base SIA', url: BASE_E2E.url, publishable_key: 'sb_publishable_base', group_name: 'SISU', group_token: 'token-sisu', power_key: 'clave-de-ana' },
];
export const BASE_ASIGNADA = { id: `p-${BASE_E2E.id}`, name: 'Base SIA', url: BASE_E2E.url, key: 'sb_publishable_base', tokens: ['token-sga', 'token-sisu'], powerKey: 'clave-de-ana' };
export const FILA_SIN_PROYECTOS = { ...FILAS_ASIGNADAS[0], group_name: null, group_token: null, power_key: null };
export const BASE_SIN_PROYECTOS = { ...BASE_ASIGNADA, tokens: [], powerKey: '' };
export const SESION_AGENTE = { user: { id: ANA.id, views: ['chat', 'links'] }, accessToken: 'jwt-de-ana', token: 'token-de-ana' };
export const SESION_GESTORA = { user: { id: 'u-gestora', views: ['people'] }, accessToken: 'jwt-de-la-gestora', token: 'token-de-la-gestora' };
export const SESIONES = { 'token-de-ana': SESION_AGENTE, 'token-de-la-gestora': SESION_GESTORA };

