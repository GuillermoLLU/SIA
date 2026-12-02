export const BASE = { id: 'p-1', key: 'publica', tokens: ['prj-sga', 'prj-sisu'] };
export const TABLAS = {
  projects: [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }, { id: 3, name: 'Ajeno' }],
  access_grants: [{ token: 'prj-sga', project_id: 1 }, { token: 'prj-sisu', project_id: 2 }, { token: 'prj-sisu', project_id: 1 }, { token: 'prj-otro', project_id: 3 }, { token: 'prj-sga', project_id: 9 }],
};
export const QUIEN = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lara', views: ['chat'] };
export const BASE_E2E = { id: '88888888-8888-4888-8888-888888888888', name: 'Base SIA', url: 'https://aaaaaaaaaaaaaaaaaaaa.supabase.co', grupos: [], clave: 'clave-del-dueno-e2e', asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }], tablas: { projects: [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }], access_grants: [{ token: 'prj-sga-e2e', project_id: 1 }, { token: 'prj-otro-e2e', project_id: 2 }] } };
