import path from 'node:path';
import { BASE64, MAX_BASE, MAX_NOMBRE, NO_ES_BASE64, NOMBRE_NO_VALE, SIN_CONTENIDO } from './constantes.js';

export const problemaDelAdjunto = ({ name: nombre = '', data: contenido }) => {
  if (typeof nombre !== 'string' || nombre.length > MAX_NOMBRE) return NOMBRE_NO_VALE;
  if (!contenido) return SIN_CONTENIDO;
  return contenido.length % 4 === 0 && BASE64.test(contenido) ? null : NO_ES_BASE64;
};

export const nombreDeAdjunto = (nombre, turno) => {
  const extension = path.extname(nombre);
  const base = path.basename(nombre, extension).replace(/[^a-zA-Z0-9-]/g, '_').slice(0, MAX_BASE) || 'adjunto';
  return `${turno}-${base}.${extension.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'}`;
};
