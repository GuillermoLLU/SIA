export const DIALOGO = '<div id="dialog-overlay" hidden><div class="modal"><span id="dialog-title"></span><div id="dialog-body"></div><footer id="dialog-actions"></footer></div></div>';
export const QUIEN_VE_SKILLS_Y_ENLACES = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lara', views: ['lab', 'links'] };
export const BASE_CON_SKILL_Y_ENLACE = {
  id: '88888888-8888-4888-8888-888888888888',
  name: 'Base SIA',
  clave: 'clave-del-dueno-e2e',
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }],
  tablas: {
    projects: [{ id: 1, name: 'SGA' }],
    access_groups: [{ token: 'prj-sga-e2e', name: 'SGA' }],
    access_grants: [{ token: 'prj-sga-e2e', project_id: 1 }],
    project_links: [{ id: 1, project_id: 1, title: 'Confluence', url: 'https://confluence.test', image: null, notes: null }],
    skills: [{ id: 'jira', label: 'Jira', description: '', category: '', version: '1.0.0', enabled: true, scope: null }],
    skill_files: [],
  },
};
