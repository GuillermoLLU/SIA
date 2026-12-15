export const QUIEN_MIRA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const MIA = { id: 'INC1', center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: 'Lola Pérez', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: 'La PDA no conecta', category: 'Hardware', incidentType: 'BUG DEL SISTEMA', resolution: '', vendorTicket: '', related: '', link: '', changes: [['2026-10-27 09:05', '', 'Assigned'], ['2026-10-28 10:10', 'Assigned', 'In Progress']], worklog: [] };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [MIA] };
export const PASOS = MIA.changes.length;
export const TIPO = MIA.incidentType;
