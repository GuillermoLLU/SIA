import { CRITICIDAD } from '../compartido/constantes.js';

export const CRITICIDADES = [{ options: Object.entries(CRITICIDAD).map(([value, label]) => ({ value, label })) }];
export const FALTA_OTRA_CRITICIDAD = 'Falta: elegir otra criticidad.';
export const FALTA_EL_MOTIVO = 'Falta: el motivo.';
export const FORMULARIO = '[data-act-form="priority"]';
