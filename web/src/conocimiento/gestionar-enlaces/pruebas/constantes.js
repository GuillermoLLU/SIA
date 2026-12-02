import { fileURLToPath } from 'node:url';

export const INDEX = fileURLToPath(new URL('../../../../index.html', import.meta.url));
export const API_BASE = 'http://bridge.test/api';
export const PROYECTOS = [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }];
export const ENLACES = [
  { id: 1, project_id: 1, title: 'Jira', url: 'https://jira.test', image: null, notes: '**Entrar** con la cuenta' },
  { id: 2, project_id: 2, title: '😀 Portal <b>', url: 'https://portal.test', image: 'data:image/png;base64,iVBO', notes: '  ' },
  { id: 3, project_id: 9, title: 'Suelto', url: 'https://suelto.test', image: null, notes: null },
];
export const FILAS = ['JJiraSGA', '😀 Portal <b>SISU', 'SSueltoSin conocimiento'];
export const SIN_TITULO = 'el título no puede estar vacío';
export const LISTAS = { 'GET /api/access/projects': () => ({ status: 200, body: PROYECTOS }), 'GET /api/links': () => ({ status: 200, body: ENLACES }) };
export const CREADO_4 = { status: 200, body: { id: 4 } };
export const QUIEN_ENLAZA = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lola', views: ['links'] };
export const BASE_CON_ENLACES = {
  id: '88888888-8888-4888-8888-888888888888',
  name: 'Base SIA',
  clave: 'clave-del-dueno-e2e',
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }],
  tablas: {
    projects: [{ id: 1, name: 'SGA' }],
    access_grants: [{ token: 'prj-sga-e2e', project_id: 1 }],
    project_links: [{ id: 1, project_id: 1, title: 'Jira', url: 'https://jira.test', image: null, notes: '**Entrar** con la cuenta' }],
  },
};
export const TITULO_REPETIDO = 'Ya hay un enlace con ese título en ese conocimiento.';
export const TITULO_LARGO = 'el título no puede pasar de 120 caracteres';
export const PNG_DE_VERDAD = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
