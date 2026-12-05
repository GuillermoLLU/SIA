export const partes = (ruta) => new URL(ruta, 'http://localhost').pathname.split('/').filter(Boolean);

export const peticion = (metodo, token) => ({ method: metodo, headers: token === undefined ? {} : { 'x-sia-auth': token } });
