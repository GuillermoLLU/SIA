export const QUIEN_MIRA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const issue = (id, assignee, text) => ({ id, center: '100297', text, summary: `100297 Alta - ${text}`, priority: 'HIGH', status: 'ASSIGNED', reason: '', assignee, group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: 'AYS BR › ECOM', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] });
// la mía y otra abierta del mismo centro, de nadie
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [issue('INC1', 'Lola Pérez', 'PDA sin red'), issue('INC2', '', 'La PDA no conecta')] };
