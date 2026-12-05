export const QUIEN_SIGUE = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const WORKLOG = [
  { at: '2026-10-28 09:00', who: 'MARTA RUIZ', text: '[ANALISIS] La PDA 3 no coge red. Se reinicia y sigue igual.' },
  { at: '2026-10-28 09:30', who: 'MARTA RUIZ', text: '[CALLKO] +34 600 111 222' },
];
const INC1 = { id: 'INC1', center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: 'LOLA PEREZ', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: WORKLOG };
export const FOTO = { taken: '2026-10-28T11:10:00.000Z', issues: [INC1] };
export const NOTA_PROPIA = { id: 7, kind: 'note', author_id: 'u-lola', author_name: 'Lola Pérez', body: 'Reinicio el punto de acceso.', visibility: 'internal', tag: 'ACT', edited_at: null };
