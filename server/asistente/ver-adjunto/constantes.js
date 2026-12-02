export const NOMBRE_DE_ADJUNTO = /^\d+-[A-Za-z0-9_-]{1,40}\.[a-z0-9]+$/;
export const NO_ENCONTRADO = 'no encontrado';
export const BINARIO = 'application/octet-stream';
export const TIPOS = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.gif', 'image/gif'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.pdf', 'application/pdf'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.md', 'text/plain; charset=utf-8'],
  ['.csv', 'text/csv; charset=utf-8'],
]);
export const SIN_GUIONES = { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "script-src 'none'" };
