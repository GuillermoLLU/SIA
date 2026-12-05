import { OTRA } from './constantes.js';

export const otra = (cambios = {}) => ({ ...OTRA, ...cambios });

export const filasDe = (html) => (html.match(/ data-id="/g) || []).length;
