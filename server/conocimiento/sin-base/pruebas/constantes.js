export const RESULTADO = { data: null, error: { message: 'Sin base de conocimiento: la instancia aún no tiene la suya o no has iniciado sesión.', code: 'NO_DB' }, count: null };
export const QUIEN = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Lara', views: ['links'] };
export const SIN = { status: 503, body: { error: RESULTADO.error.message, noDb: true } };
