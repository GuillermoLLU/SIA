import { trozosDesde } from './ayudantes.js';

export const trocear = (contenido) => trozosDesde(contenido.trim(), 0).filter(Boolean);
