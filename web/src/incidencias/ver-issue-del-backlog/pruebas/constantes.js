export const API_BASE = 'http://bridge.test/api';
export const AHORA = new Date('2026-10-07T12:00:00');
export const NOTAS = [
  { at: '2026-10-06 14:40', who: 'ANA <L>', text: 'Llamada <al> centro\nsegunda' },
  { at: '2026-10-07 09:10', who: 'LUIS', text: 'Sin respuesta' },
];
const ISSUE = { id: 'INC1', text: 'PDA <sin> red', priority: 'HIGH', center: '', sisu: true, prio: true, reported: '2026-10-07 10:00', modified: '2026-10-07 11:00', status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', category: '', assignee: '', notes: '', link: 'https://remedy.test/INC1?v="1"', worklog: NOTAS };
export const DETALLE = { issue: ISSUE, claimedBy: null };
export const COGIDA = { issue: { ...ISSUE, link: '', prio: false, worklog: [] }, claimedBy: { name: 'Ana <L>', at: '2026-10-07T08:30:00.000Z' } };
export const HTML = '<div data-marca="raiz"><aside data-side></aside><p data-marca="fuera">x</p></div>';
