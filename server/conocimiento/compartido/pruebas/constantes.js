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
  { base_id: BASE_E2E.id, base_name: 'Base SIA', url: BASE_E2E.url, publishable_key: 'sb_publishable_base0123456789ab', group_name: 'SGA', group_token: 'token-sga', power_key: 'clave-de-ana' },
  { base_id: BASE_E2E.id, base_name: 'Base SIA', url: BASE_E2E.url, publishable_key: 'sb_publishable_base0123456789ab', group_name: 'SISU', group_token: 'token-sisu', power_key: 'clave-de-ana' },
];
export const BASE_ASIGNADA = { id: `p-${BASE_E2E.id}`, name: 'Base SIA', url: BASE_E2E.url, key: 'sb_publishable_base0123456789ab', tokens: ['token-sga', 'token-sisu'], powerKey: 'clave-de-ana' };
export const BASE_SIN_PROYECTOS = { ...BASE_ASIGNADA, tokens: [], powerKey: '' };
export const SESION_AGENTE = { user: { id: ANA.id, views: ['chat', 'links'] }, accessToken: 'jwt-de-ana', token: 'token-de-ana' };
export const SESION_GESTORA = { user: { id: 'u-gestora', views: ['people'] }, accessToken: 'jwt-de-la-gestora', token: 'token-de-la-gestora' };
export const SESIONES = { 'token-de-ana': SESION_AGENTE, 'token-de-la-gestora': SESION_GESTORA };
const FILA = FILAS_ASIGNADAS[0];
export const RESPUESTAS_SIN_BASE = [
  ['no es una lista', null],
  ['es un objeto', {}],
  ['es un texto', 'filas'],
  ['la fila es nula', [null]],
  ['la fila no está', [undefined]],
  ['la fila no es un objeto', ['fila']],
  ['sin id de base', [{ ...FILA, base_id: undefined }]],
  ['el id de base no es un uuid', [{ ...FILA, base_id: 'base-1' }]],
  ['sin nombre', [{ ...FILA, base_name: undefined }]],
  ['el nombre no es un texto', [{ ...FILA, base_name: 60 }]],
  ['el nombre está vacío', [{ ...FILA, base_name: '' }]],
  ['el nombre pasa de 60', [{ ...FILA, base_name: 'a'.repeat(61) }]],
  ['el nombre lleva un salto de línea', [{ ...FILA, base_name: 'Base\nSIA' }]],
  ['sin dirección', [{ ...FILA, url: undefined }]],
  ['la dirección no es un texto', [{ ...FILA, url: 443 }]],
  ['la dirección no va cifrada', [{ ...FILA, url: 'http://aaaaaaaaaaaaaaaaaaaa.supabase.co' }]],
  ['la dirección lleva algo delante', [{ ...FILA, url: `x${FILA.url}` }]],
  ['la dirección lleva una ruta', [{ ...FILA, url: `${FILA.url}/rest` }]],
  ['la dirección lleva usuario', [{ ...FILA, url: 'https://ana@aaaaaaaaaaaaaaaaaaaa.supabase.co' }]],
  ['la dirección no tiene equipo', [{ ...FILA, url: 'https://' }]],
  ['el equipo pasa de 253', [{ ...FILA, url: `https://${'a'.repeat(254)}` }]],
  ['el puerto está vacío', [{ ...FILA, url: `${FILA.url}:` }]],
  ['el puerto pasa de 5 cifras', [{ ...FILA, url: `${FILA.url}:123456` }]],
  ['el puerto no es un número', [{ ...FILA, url: `${FILA.url}:http` }]],
  ['sin clave publicable', [{ ...FILA, publishable_key: undefined }]],
  ['la clave es la secret', [{ ...FILA, publishable_key: 'sb_secret_0123456789abcdef' }]],
  ['la clave publicable es corta', [{ ...FILA, publishable_key: `sb_publishable_${'a'.repeat(15)}` }]],
  ['la clave publicable pasa de 200', [{ ...FILA, publishable_key: `sb_publishable_${'a'.repeat(201)}` }]],
  ['la clave publicable lleva algo delante', [{ ...FILA, publishable_key: `x${FILA.publishable_key}` }]],
  ['la clave publicable lleva algo detrás', [{ ...FILA, publishable_key: `${FILA.publishable_key}!` }]],
];
export const FILAS_EN_EL_LIMITE = [
  ['un nombre de 1 carácter', { ...FILA, base_name: 'S' }],
  ['un nombre de 60 caracteres', { ...FILA, base_name: 'ñ'.repeat(60) }],
  ['una dirección con puerto', { ...FILA, url: 'https://127.0.0.1:1' }],
  ['un equipo de 1 carácter', { ...FILA, url: 'https://a' }],
  ['un equipo de 253 caracteres', { ...FILA, url: `https://${'a-9.'.repeat(63)}a` }],
  ['un puerto de 5 cifras', { ...FILA, url: `${FILA.url}:65535` }],
  ['una clave publicable de 16', { ...FILA, publishable_key: `sb_publishable_${'Az09_-'.repeat(2)}abcd` }],
  ['una clave publicable de 200', { ...FILA, publishable_key: `sb_publishable_${'a'.repeat(200)}` }],
];
export const TOKENS_MEZCLADOS = ['token-sga', 'token-sga', 'corto77', 'abcdefgh', 'a'.repeat(200), 'b'.repeat(201), 'con,coma1', 'con espacio', ' token-sga', 'token-sga ', '!+-~!+-~', 'tok\x7fen-sga', null, 5];
export const TOKENS_QUE_QUEDAN = ['token-sga', 'abcdefgh', 'a'.repeat(200), '!+-~!+-~'];
export const CLAVES_DE_PODER = [
  ['clave-de-ana', 'clave-de-ana'],
  ['k', 'k'],
  ['!+-~', '!+-~'],
  ['a'.repeat(1000), 'a'.repeat(1000)],
  ['a'.repeat(1001), ''],
  ['', ''],
  ['con,coma', ''],
  ['con espacio', ''],
  [' k', ''],
  ['k ', ''],
  ['k\x7f', ''],
  [null, ''],
  [5, ''],
];
export const ADMINISTRADORA = { id: 'u-administradora', email: 'e2e@sia.test', name: 'Dueña', views: ['admin'] };
export const CLAVE_DEL_DUENO = 'clave-del-dueno-e2e';
export const ABRE_TODO = { name: 'Dueña', owner: true, lab: true, admin: true, links: true };
export const SIN_ADMINISTRACION_EN_LA_CLAVE = { name: 'SIA · ana@sia.test', owner: false, lab: true, admin: false, links: true };
export const NO_ABRE = 'Tu clave de poder no abre la Administración.';

export const VISIBLES = [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }];
export const ENLACES = [
  { id: 1, project_id: 1, title: 'Jira', url: 'https://jira.test', image: null, notes: 'Cómo entrar', created_at: 'antes', updated_at: 'antes' },
  { id: 2, project_id: 3, title: 'Oculto', url: 'https://oculto.test', image: null, notes: null, created_at: 'antes', updated_at: 'antes' },
  { id: 3, project_id: 2, title: 'Confluence', url: 'https://confluence.test', image: null, notes: null, created_at: 'antes', updated_at: 'antes' },
];
export const SOLO_LECTURA = { name: 'SIA · luis@sia.test', owner: false, lab: false, admin: false, links: false };
export const NO_EDITA = 'Tu clave de poder no permite editar enlaces.';
export const QUIEN_ENLAZA = { id: 'u-enlaza', email: 'e2e@sia.test', name: 'Lola', views: ['links'] };
export const BASE_CON_ENLACES = {
  ...BASE_E2E,
  clave: CLAVE_DEL_DUENO,
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }],
  tablas: {
    projects: [{ id: 1, name: 'SGA' }, { id: 3, name: 'Oculto' }],
    access_grants: [{ token: 'prj-sga-e2e', project_id: 1 }, { token: 'prj-oculto-e2e', project_id: 3 }],
    project_links: ENLACES.slice(0, 2),
  },
};
export const NO_LABORATORIO = 'Sin acceso al Laboratorio.';
export const ID_MAL = 'id inválido';
export const BORRADOR = [{ path: 'SKILL.md', content: '---\nname: faq\n---\n# FAQ 😀' }, { path: 'phases/01-captura.md', content: 'Paso uno' }];
export const IDS_DE_SKILL_NO_VALIDOS = ['a', 'a'.repeat(65), '-faq', '_faq', 'con espacio', 'a.b', 'a%2Fb', '%E0%A4%A', 'ñandú', '😀faq'];
export const IDS_DE_SKILL_EN_EL_LIMITE = ['ab', `a${'b'.repeat(63)}`, 'Faq_2-x', '%66aq'];
export const QUIEN_PRUEBA_SKILLS = { id: 'u-laboratorio', email: 'e2e@sia.test', name: 'Lara', views: ['lab'] };
export const BASE_DEL_LABORATORIO = { ...BASE_E2E, clave: CLAVE_DEL_DUENO };
const TOKEN_SGA = 'prj-sga-e2e';
export const HUELLA_SGA = createHash('sha256').update(TOKEN_SGA).digest('hex');
export const BASE_DE_QUIEN_LLAMA = { id: 'p-1', name: 'Base SIA', tokens: ['prj-sisu-e2e', TOKEN_SGA] };
const GRUPOS = [{ token: 'prj-sisu-e2e', name: 'SISU' }, { token: 'prj-otro-e2e', name: 'Otro' }, { token: TOKEN_SGA, name: 'SGA' }];
export const SKILLS = [
  { id: 'jira', label: 'Jira', description: '', category: 'data', version: '1.0.0', enabled: true, scope: null },
  { id: 'faq', label: 'FAQ', description: 'Preguntas', category: 'data', version: '1.0.0', enabled: true, scope: TOKEN_SGA },
  { id: 'ajena', label: 'Ajena', description: '', category: 'data', version: '1.0.0', enabled: true, scope: 'prj-otro-e2e' },
];
const FICHEROS_DE_SKILLS = [
  { id: 1, skill_id: 'faq', path: 'phases/01.md', content: 'Paso uno' },
  { id: 2, skill_id: 'faq', path: 'SKILL.md', content: '---\ncommandLabel: FAQ\n---\n😀' },
  { id: 3, skill_id: 'jira', path: 'SKILL.md', content: '---\ncommandLabel: Jira\n---' },
];
export const BASE_CON_SKILLS = {
  ...BASE_E2E,
  clave: CLAVE_DEL_DUENO,
  asignados: [{ name: 'SGA', token: TOKEN_SGA }],
  tablas: { access_groups: GRUPOS, skills: SKILLS, skill_files: FICHEROS_DE_SKILLS },
};
export const ESPERA_MS = 5_000;
export const SONDEO_MS = 50;
