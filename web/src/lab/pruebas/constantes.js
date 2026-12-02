export const QUIEN_LLEVA_SKILLS = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lara', views: ['lab'] };
export const BASE_CON_SKILLS = {
  id: '88888888-8888-4888-8888-888888888888',
  name: 'Base SIA',
  clave: 'clave-del-dueno-e2e',
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }, { name: 'SISU', token: 'prj-sisu-e2e' }],
  tablas: {
    access_groups: [{ token: 'prj-sga-e2e', name: 'SGA' }, { token: 'prj-sisu-e2e', name: 'SISU' }],
    skills: [
      { id: 'faq', label: 'FAQ', description: 'Preguntas', category: 'data', version: '1.0.0', enabled: true, scope: 'prj-sisu-e2e' },
      { id: 'jira', label: 'Jira', description: '', category: 'data', version: '1.0.0', enabled: true, scope: null },
    ],
    skill_files: [{ id: 1, skill_id: 'faq', path: 'SKILL.md', content: '# FAQ' }, { id: 2, skill_id: 'jira', path: 'SKILL.md', content: '# Jira' }],
  },
};
