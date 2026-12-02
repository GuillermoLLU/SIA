export const ARGUMENTOS = ['--headless', '--no-auto-update', '--log-level', 'error', '--stdio', '--disable-builtin-mcps'];
export const ESPERA_MS = 20_000;
export const A_DESTIEMPO = 'La cuenta: Copilot no ha respondido a tiempo.';
export const SIN_MOTIVO = 'error de Copilot';
export const CABECERA = /^content-length: *(\d+)$/im;
export const FIN_DE_CABECERA = '\r\n\r\n';
export const VIAS = new Map([['gh-cli', 'la sesión de gh'], ['env', 'una variable de entorno'], ['token', 'un token'], ['api-key', 'una clave de API']]);
export const SIN_SESION = { ok: true, loggedIn: false, login: null, via: null, usage: null };
