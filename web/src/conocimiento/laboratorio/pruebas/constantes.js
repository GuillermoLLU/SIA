import { fileURLToPath } from 'node:url';

export const INDEX = fileURLToPath(new URL('../../../../index.html', import.meta.url));
export const API_BASE = 'http://bridge.test/api';
export const VISIBILIDADES = [{ id: 'h-sga', name: 'SGA' }, { id: 'h-sisu', name: 'SISU' }];
export const SKILLS = [
  { id: 'faq', label: 'FAQ <b>', description: 'Preguntas', category: 'data', version: '1.2.0', enabled: true, scope: 'h-sisu', scopeName: 'SISU' },
  { id: 'jira', label: 'Jira', description: '', category: '', version: '1.0.0', enabled: false, scope: null, scopeName: null },
];
export const LECTURAS = {
  'GET /api/skills': () => ({ status: 200, body: SKILLS }),
  'GET /api/drafts': () => ({ status: 200, body: ['prisa'] }),
  'GET /api/groups': () => ({ status: 200, body: VISIBILIDADES }),
};
export const FICHEROS = [{ path: 'phases/01.md', content: 'Paso uno' }, { path: 'SKILL.md', content: '# FAQ' }];
export const ABRIR = {
  ...LECTURAS,
  'GET /api/skills/faq': () => ({ status: 200, body: { ...SKILLS[0], files: FICHEROS } }),
  'GET /api/skills/jira': () => ({ status: 200, body: { ...SKILLS[1], files: [{ path: 'SKILL.md', content: '# Jira' }] } }),
  'GET /api/drafts/prisa': () => ({ status: 200, body: { id: 'prisa', files: [{ path: 'SKILL.md', content: '# Prisa' }] } }),
};
export const HECHO = { status: 200, body: { ok: true } };
export const DUENO = { owner: true };
export const AGENTE = { owner: false };
export const NO_DEJA = { status: 503, body: { error: 'La base <no> deja' } };
export const SIN_VISTA = { status: 403, body: { error: 'Sin acceso al Laboratorio.' } };
export const COPIA = { skills: [SKILLS[1]], drafts: ['vieja'] };
export const CLAVE = 'sia-lab-cache';
export const SKILL_MD_VACIO = 'SKILL.md está vacío';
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
export const BASE_CON_ENLACE = {
  ...BASE_CON_SKILLS,
  tablas: {
    ...BASE_CON_SKILLS.tablas,
    projects: [{ id: 1, name: 'SGA' }],
    access_grants: [{ token: 'prj-sga-e2e', project_id: 1 }],
    project_links: [{ id: 1, project_id: 1, title: 'Confluence', url: 'https://confluence.test', image: null, notes: null }],
  },
};
