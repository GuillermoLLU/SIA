export const DIALOGO = '<div id="dialog-overlay" data-marca="dialogo" hidden><div data-marca="caja-del-dialogo"><span id="dialog-title" data-marca="titulo-del-dialogo"></span><div id="dialog-body" data-marca="cuerpo-del-dialogo"></div><footer id="dialog-actions" data-marca="botones-del-dialogo"></footer></div></div>';
export const QUIEN_VE_SKILLS = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lara', views: ['lab'] };
export const BASE_CON_SKILL = {
  id: '88888888-8888-4888-8888-888888888888',
  name: 'Base SIA',
  clave: 'clave-del-dueno-e2e',
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }],
  tablas: {
    access_groups: [{ token: 'prj-sga-e2e', name: 'SGA' }],
    skills: [{ id: 'jira', label: 'Jira', description: '', category: '', version: '1.0.0', enabled: true, scope: null }],
    skill_files: [],
  },
};
