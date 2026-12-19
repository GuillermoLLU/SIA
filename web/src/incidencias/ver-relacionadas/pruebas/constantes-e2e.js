export const QUIEN_MIRA = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const BASE = { center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'ASSIGNED', reason: '', assignee: 'Lola Pérez', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
const MIA = { ...BASE, id: 'INC1', related: 'INC000000000009 | INC000000000010' };
const HIJA = { ...BASE, id: 'INC000000000009', assignee: 'Otro Técnico', center: 'Tienda 2' };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [MIA, HIJA] };
export const HIJA_EN_LA_FOTO = HIJA.id;
export const HIJAS = 2;
