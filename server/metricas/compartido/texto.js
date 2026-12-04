import { fold } from './ayudantes-texto.js';

export const norm = (s) => fold(String(s ?? '').toLowerCase()).replace(/\s+/g, ' ').trim();
export const key = (s) => fold(s).toUpperCase().replace(/\s+/g, ' ').trim();

export const toCode = (s) => key(s).replace(/[^A-Z0-9]+/g, '_');
