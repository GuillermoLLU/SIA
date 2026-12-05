import { FIN_DE_IMAGEN, MAX_IMAGENES, MAX_RUTA, PRINCIPIO_DE_RUTA } from './constantes.js';

const hastaImagen = (linea) => [...linea.matchAll(FIN_DE_IMAGEN)].map(({ 0: extension, index }) => linea.slice(0, index + extension.length));

const candidatasDe = (trozo) => [...trozo.matchAll(PRINCIPIO_DE_RUTA)].map(({ index }) => trozo.slice(index)).filter(({ length }) => length <= MAX_RUTA);

export const rutasDeImagen = (texto) => texto.split('\n').flatMap(hastaImagen).slice(0, MAX_IMAGENES).map(candidatasDe);
