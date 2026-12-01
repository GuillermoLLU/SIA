export const SIN_SESION = [
  ['/api/uploads/a.png', 'GET'],
  ['/api/version', 'GET'],
  ['/api/version', 'POST'],
];
export const CON_SESION = [
  ['/api/uploads/a.png', 'DELETE'],
  ['/api/upload', 'POST'],
  ['/api/metrics/progress', 'GET'],
  ['/api/config', 'PUT'],
  ['/api', 'GET'],
];
export const INICIA_SESION = { respuesta: { status: 401, body: { error: 'Inicia sesión.', auth: true } } };
export const ELIGE_CONTRASENA = { respuesta: { status: 401, body: { error: 'Elige tu contraseña para seguir.', auth: true } } };
