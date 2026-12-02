import { IMAGEN } from './constantes.js';

export const esImagen = (nombre) => IMAGEN.test(nombre);

export const sinTurno = (nombre) => nombre.replace(/^\d+-/, '');

export const urlDe = (apiBase, nombre) => `${apiBase}/uploads/${encodeURIComponent(nombre)}`;

export const resumenDe = (herramientas) => `${herramientas.length} pasos · ${herramientas.at(-1).resumen}`;
