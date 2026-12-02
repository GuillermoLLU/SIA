export const BASE = { id: 'p-1', tokens: ['prj-sga', 'prj-sisu'] };
export const TABLAS = {
  projects: [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }, { id: 3, name: 'Ajeno' }],
  access_grants: [{ token: 'prj-sga', project_id: 1 }, { token: 'prj-sisu', project_id: 2 }, { token: 'prj-sisu', project_id: 1 }, { token: 'prj-otro', project_id: 3 }, { token: 'prj-sga', project_id: 9 }],
};
