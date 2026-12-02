import path from 'node:path';
import { TIPOS } from './constantes.js';

const nombreDe = (ruta) => ruta.split(/[\\/]/).at(-1);

export const adjuntoDe = ({ ruta, datos }) => ({ type: 'blob', data: datos.toString('base64'), mimeType: TIPOS.get(path.extname(ruta).toLowerCase()), displayName: nombreDe(ruta) });

export const sinRutas = (texto, imagenes) => imagenes.reduce((queda, { ruta }) => queda.replaceAll(ruta, () => `[imagen adjunta: ${nombreDe(ruta)}]`), texto);
