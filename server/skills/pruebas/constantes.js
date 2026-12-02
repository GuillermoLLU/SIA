export const QUIEN_LLEVA_SKILLS = { id: 'u-skills', email: 'e2e@sia.test', name: 'Lara', views: ['lab'] };
export const BASE_CON_SKILLS = {
  id: '99999999-9999-4999-8999-999999999999',
  name: 'Base SIA',
  url: 'https://bbbbbbbbbbbbbbbbbbbb.supabase.co',
  grupos: [],
  clave: 'clave-del-dueno-e2e',
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }],
  tablas: {
    skills: [
      { id: 'faq', label: 'FAQ', description: 'Preguntas', category: 'data', version: '1.0.0', enabled: true, scope: 'prj-sga-e2e' },
      { id: 'jira', label: 'Jira', description: '', category: 'data', version: '1.0.0', enabled: true, scope: null },
      { id: 'ajena', label: 'Ajena', description: '', category: 'data', version: '1.0.0', enabled: true, scope: 'prj-otro-e2e' },
    ],
    skill_files: [
      { id: 1, skill_id: 'faq', path: 'SKILL.md', content: '---\ncommandLabel: FAQ\n---' },
      { id: 2, skill_id: 'jira', path: 'SKILL.md', content: '---\ncommandLabel: Jira\n---' },
      { id: 3, skill_id: 'ajena', path: 'SKILL.md', content: '---\ncommandLabel: Ajena\n---' },
    ],
  },
};
export const EN_LA_PALETA = [{ id: 'faq', label: 'FAQ', description: '', category: '' }, { id: 'jira', label: 'Jira', description: '', category: '' }];
