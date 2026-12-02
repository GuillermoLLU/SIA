export const CABECERA = /^Content-Length: (\d+)\r\n\r\n/;
export const ADIOS = 'adiós';
export const ADELANTE = 'copilot-falso-adelante';
export const RECIBIDO = 'copilot-falso.jsonl';
export const ESPERA_MS = 15_000;
export const SONDEO_MS = 50;
export const QUIEN_CHATEA = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lola', views: ['chat'] };
export const QUIEN_CHATEA_Y_MIRA = { ...QUIEN_CHATEA, views: ['chat', 'metrics'] };
