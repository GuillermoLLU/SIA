export const QUIEN_RESUELVE = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lola Perez', views: ['issues'] };
export const BASE = {
  id: '88888888-8888-4888-8888-888888888888',
  name: 'SGA',
  asignados: [{ name: 'SGA', token: 'prj-sga-e2e' }],
  tablas: { projects: [{ id: 1, name: 'SGA' }], access_grants: [{ token: 'prj-sga-e2e', project_id: 1 }] },
};
export const FOTO = {
  taken: '2026-10-21T11:10:00.000Z',
  issues: [{ id: 'INC1', center: '', text: 'PDA sin red', priority: 'LOW', status: 'IN_PROGRESS', reason: '', assignee: 'LOLA PEREZ', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-20 09:00', modified: '2026-10-21 13:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] }],
};
export const PRESENTACION = 'Vamos a trabajar la incidencia INC1: PDA sin red';
export const DE_MAS = 'x'.repeat(200_001);
export const PROYECTOS = [{ id: 1, name: 'Otro SGA' }, { id: 6, name: 'ZZZ' }, { id: 2, name: 'SGA' }, { id: 4, name: 'SGA' }, { id: 3, name: ' sisu ' }];
