export const DIRECCION = /^https:\/\/[a-z0-9.-]{1,253}(?::\d{1,5})?\/?$/;
export const CLAVE = /^[\x21-\x7e]{1,1000}$/;
export const CON_ACCESO = '--with-access';
export const SOLO = '--only=';
export const USO = 'node scripts/conocimiento/copiar-conocimiento/copiar-conocimiento.js [--with-access] [--only=proyecto,proyecto]';
export const FILAS_POR_TANDA = 1000;
export const FILAS_POR_ALTA = 200;
