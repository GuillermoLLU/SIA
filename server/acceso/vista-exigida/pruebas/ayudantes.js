export const partes = (ruta) => new URL(ruta, 'http://localhost').pathname.split('/').filter(Boolean);
