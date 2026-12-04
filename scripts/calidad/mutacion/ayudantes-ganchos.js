import { MARCA } from './constantes.js';

export const esHoja = (url) => new URL(url).pathname.endsWith('.css');

export const marcaDe = (url) => new URL(url).searchParams.get(MARCA);

export const conMarca = (url, marca) => `${url}?${MARCA}=${marca}`;

const esDelProyecto = (url) => url.startsWith('file:') && !url.includes('/node_modules/');

export const marcar = (resuelto, marca) => (esDelProyecto(resuelto.url) ? { ...resuelto, url: conMarca(resuelto.url, marca) } : resuelto);
