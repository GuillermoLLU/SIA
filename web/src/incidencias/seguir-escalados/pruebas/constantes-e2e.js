export const QUIEN_SIGUE = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const PENDIENTE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-20 09:00', resolved: '', notes: '', category: '', resolution: '', related: '', link: '', changes: [], worklog: [] };
const MIA = { ...PENDIENTE, id: 'INC1', assignee: 'Lola Pérez', modified: '2026-10-22 10:10', vendorTicket: 'SISUPAC-1' };
const DE_OTRO = { ...PENDIENTE, id: 'INC2', assignee: 'Luis Gil', modified: '2026-10-25 10:10', vendorTicket: 'SISUPAC-2' };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [MIA, DE_OTRO] };
export const COGIDA = { issue_id: 'INC1', user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00.000Z' };
