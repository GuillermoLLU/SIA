import { ISSUE } from './constantes.js';

export const issue = (cambios = {}) => ({ ...ISSUE, ...cambios });
