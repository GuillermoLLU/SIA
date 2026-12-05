export const TABLAS = {
  projects: [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }],
  access_grants: [{ token: 'prj-sga', project_id: 1 }, { token: 'prj-sisu', project_id: 2 }],
  access_groups: [{ token: 'prj-sga', name: 'SGA' }, { token: 'prj-sisu', name: 'SISU' }],
};
export const NO_EXISTE = 'Ese proyecto no existe.';
export const IDS_NO_VALIDOS = ['0', '-1', 'abc', '1.5', '01', '1e3', '9'.repeat(20), '%20'];
export const IDS_EN_EL_LIMITE = ['3', '9'.repeat(19)];
export const PASOS = [['GET', 'access_grants'], ['DELETE', 'access_groups'], ['DELETE', 'projects']];
