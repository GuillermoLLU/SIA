export const EN_MARCHA = { view: {}, dead: false, ws: { readyState: WebSocket.OPEN } };
export const NO_ADMITEN = [
  ['sin chat', null],
  ['sin sesión todavía', undefined],
  ['mientras arranca', { ...EN_MARCHA, view: null }],
  ['uno terminado', { ...EN_MARCHA, dead: true }],
  ['uno sin socket', { ...EN_MARCHA, ws: null }],
  ['uno que se está conectando', { ...EN_MARCHA, ws: { readyState: WebSocket.CONNECTING } }],
  ['uno desconectado', { ...EN_MARCHA, ws: { readyState: WebSocket.CLOSED } }],
];
