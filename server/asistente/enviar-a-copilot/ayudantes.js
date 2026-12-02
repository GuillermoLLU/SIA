import path from 'node:path';
import { TIPOS } from './constantes.js';

export const adjuntoDe = ({ ruta, datos }) => ({ type: 'blob', data: datos.toString('base64'), mimeType: TIPOS.get(path.extname(ruta).toLowerCase()), displayName: path.win32.basename(ruta) });

export const sinRutas = (texto, imagenes) => imagenes.reduce((queda, { ruta }) => queda.replaceAll(ruta, () => `[imagen adjunta: ${path.win32.basename(ruta)}]`), texto);
