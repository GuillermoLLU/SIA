export const QUIEN_REPARTE = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['backlog'], groups: ['SGA', 'SISU'] };
const LIBRE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'ASSIGNED', reason: '', assignee: '', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [{ ...LIBRE, id: 'INC1' }, { ...LIBRE, id: 'INC2', sisu: true, priority: 'CRITICAL', text: 'Báscula parada' }, { ...LIBRE, id: 'INC3', priority: 'LOW', text: 'Etiqueta borrosa' }] };
export const LA_COLA = '/api/backlog';
