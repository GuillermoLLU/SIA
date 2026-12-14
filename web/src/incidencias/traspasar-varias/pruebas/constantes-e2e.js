export const QUIEN_TRASPASA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const BASE = { center: 'Tienda 1', priority: 'HIGH', reason: '', assignee: 'LOLA PEREZ', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: 'Texto inventado.', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
const ISSUES = [
  { ...BASE, id: 'INC1', text: 'PDA sin red', status: 'IN_PROGRESS' },
  { ...BASE, id: 'INC2', text: 'Error al cerrar caja', status: 'PENDING', reason: 'Proveedor', sisu: true },
  { ...BASE, id: 'INC3', text: 'Escáner no lee', status: 'RESOLVED', resolved: '2026-10-28 10:00' },
];
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: ISSUES };
export const COGIDAS = ISSUES.map((i) => ({ issue_id: i.id, user_id: 'u-lola', user_name: 'Lola Pérez', claimed_at: '2026-10-28T09:00:00.000Z' }));
export const MOTIVO_E2E = 'Vacaciones: las lleva Telecomunicaciones.';
export const NOTA_E2E = `Traspasada a Telecomunicaciones: ${MOTIVO_E2E}`;
