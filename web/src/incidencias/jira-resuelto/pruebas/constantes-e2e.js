export const QUIEN_MIRA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
// la mía, pendiente de su escalado ERA-1, que el vigía da por resuelto (sin Jira, el fichero de prueba)
const MIA = { id: 'INC1', center: '100297', text: 'PDA sin red', summary: '100297 Alta - PDA sin red', priority: 'HIGH', status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', assignee: 'Lola Pérez', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: 'AYS BR › ECOM', resolution: '', vendorTicket: 'ERA-1', related: '', link: '', changes: [], worklog: [], parent: '', children: [] };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [MIA] };
export const JIRA_DE_PRUEBA = { 'ERA-1': { state: 'resolved', at: '2026-10-28 09:00' } };
export const COGIDA = { issue_id: 'INC1', user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00.000Z' };
