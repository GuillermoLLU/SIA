import { fileURLToPath } from 'node:url';

export const QUIEN_RESUELVE = { id: '99999999-9999-4999-8999-999999999997', email: 'resuelve@sia.test', name: 'Lola Perez', role: 'user', views: ['issues'] };
export const ISSUE_COMPLETA = { id: 'INC7', text: 'PDA sin imagen', center: '100537', priority: 'HIGH', prio: true, sisu: true, status: 'PENDING', reason: 'Proveedor', category: 'A › B', reported: '2026-10-01 10:00', notes: 'El SKU no carga', vendorTicket: 'SISUPAC-1', related: 'INC8' };
export const FOTO_FIJA = fileURLToPath(new URL('./foto.json', import.meta.url));
