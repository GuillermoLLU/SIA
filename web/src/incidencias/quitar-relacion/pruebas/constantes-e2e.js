export const QUIEN_QUITA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const BASE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: '', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [{ ...BASE, id: 'INC5' }, { ...BASE, id: 'INC4', related: 'INC6' }, { ...BASE, id: 'INC6' }] };
export const COGIDAS = [{ issue_id: 'INC5', user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00Z' }];
export const ENLACES = [{ parent_id: 'INC4', child_id: 'INC5' }];
export const FOTO_DE_REMEDY = { ...FOTO, issues: [{ ...BASE, id: 'INC5' }, { ...BASE, id: 'INC4', related: 'INC5' }] };
