export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const AHORA = new Date('2026-12-03T12:00:00');
export const YO = { id: 'u1', name: 'Ana Gil' };
export const WORKLOG = [
  { at: '2026-12-01 10:00', who: 'LOLA PEREZ', text: '[ANALISIS] La cola se para. Al leer un bulto.' },
  { at: '2026-12-01 11:00', who: 'LOLA PEREZ', text: '[CALLKO]' },
];
export const TIMELINE = [
  { type: 'claimed', at: '2026-12-01 09:00', by: 'Ana', to: null, from: null, text: null },
  { type: 'note', id: 7, at: '2026-12-02 10:00', by: 'Ana', byId: 'u1', text: 'Revisado. Sigue igual.', tag: 'INF', visibility: 'internal', edited: null },
];
export const ISSUE = { id: 'INC1', worklog: WORKLOG };
export const HTML = '<div data-marca="mesa"><button data-wtab="notes"></button><div data-wpanel="notes"></div><p data-marca="fuera">Fuera</p></div>';
export const RUTAS = {
  'GET /api/issues/INC1/timeline': () => ({ status: 200, body: { timeline: [...TIMELINE, { type: 'note', id: 8, at: '2026-12-03 11:00', by: 'Eva', byId: 'u2', text: 'Nueva.', tag: null, visibility: 'public', edited: null }] } }),
};
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/INC%201%2Fx/timeline': () => ({ status: 200, body: { timeline: TIMELINE } }),
  'GET /api/issues/INC2/timeline': () => ({ status: 404, body: { error: 'No existe.' } }),
};
