export const QUIEN_RELACIONA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const BASE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: '', group: 'AYS SOPORTE', sisu: false, prio: false, modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
const MIA = { ...BASE, id: 'INC5', reported: '2026-10-27 09:00' };
const MAS_ANTIGUA = { ...BASE, id: 'INC4', center: 'Tienda 2', reported: '2026-10-20 09:00' };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [MIA, MAS_ANTIGUA] };
export const COGIDAS = [{ issue_id: 'INC5', user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00Z' }];
export const LA_OTRA = 'INC4';
