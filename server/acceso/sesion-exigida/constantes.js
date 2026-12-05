export const SIN_SESION = { respuesta: { status: 401, body: { error: 'Inicia sesión.', auth: true } } };
export const CONTRASENA_PENDIENTE = { respuesta: { status: 401, body: { error: 'Elige tu contraseña para seguir.', auth: true } } };
export const CABECERA_SESION = 'x-sia-auth';
