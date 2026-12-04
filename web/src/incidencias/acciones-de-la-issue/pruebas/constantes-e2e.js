export const QUIEN_TRABAJA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const MIA = { id: 'INC1', center: 'Tienda 1', text: 'PDA sin red', priority: 'CRITICAL', status: 'IN_PROGRESS', reason: '', assignee: 'Lola Pérez', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: 'La PDA no conecta', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
const PENDIENTE = { ...MIA, id: 'INC2', text: 'PDA esperando al proveedor', priority: 'HIGH', status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [MIA, PENDIENTE] };
export const COGIDA = { issue_id: 'INC1', user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00.000Z' };
