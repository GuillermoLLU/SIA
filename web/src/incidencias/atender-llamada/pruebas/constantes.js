export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const HTML = '<div data-marca="mesa"><p data-marca="fuera">Fuera</p></div>';
export const AHORA = new Date('2026-12-03T12:00:00');
export const ID = 'INC000027680016';
export const RESULTADOS = [
  { id: ID, text: 'Uno <a>', center: '101020', status: 'IN_PROGRESS', holder: 'glucia' },
  { id: 'INC000012768000', text: 'Dos', center: '', status: 'PENDING', holder: null },
  { id: 'INC000099999999', text: 'Tres', center: '7', status: 'Raro', holder: null },
];
export const WORKLOG = [
  { at: '2026-12-01 10:00', who: 'LOLA PEREZ', text: '[ANALISIS] La cola se para. Al leer un bulto.' },
  { at: '2026-12-01 11:00', who: 'LOLA PEREZ', text: '[CALLKO]' },
];
export const TIMELINE = [
  { type: 'claimed', at: '2026-12-01T09:00:00Z', by: 'Ana' },
  { type: 'note', id: 7, at: '2026-12-02 10:00', by: 'Ana', byId: 'u-ana', text: '+34 600 111 222 Dicen que ya va', tag: 'CALLOK', visibility: 'internal' },
];
export const ISSUE = { id: ID, text: 'PDA <sin> red', priority: 'CRITICAL', prio: true, sisu: true, center: '101020', status: 'PENDING', claimedBy: null, assignee: 'LOLA PEREZ', reported: '2026-12-03 09:30', notes: 'Se cae la <red>', link: 'https://remedy.test/INC000027680016', worklog: WORKLOG };
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/search': () => ({ status: 200, body: { results: RESULTADOS } }),
  'GET /api/issues/INC%201%2Fx': () => ({ status: 200, body: { issue: ISSUE, timeline: [] } }),
  'POST /api/issues/INC%201%2Fx/notes': () => ({ status: 200, body: { id: 'n1' } }),
  'GET /api/issues/INC2': () => ({ status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }),
};
export const RUTAS = {
  'GET /api/issues/search': () => ({ status: 200, body: { results: RESULTADOS } }),
  [`GET /api/issues/${ID}`]: () => ({ status: 200, body: { issue: ISSUE, sameCenter: [], timeline: TIMELINE } }),
  [`POST /api/issues/${ID}/notes`]: () => ({ status: 200, body: { id: 'n1' } }),
};
export const TELEFONO = ' +34 600 111 222 ';
export const LO_HABLADO = ' Reinician la PDA y vuelve. ';
