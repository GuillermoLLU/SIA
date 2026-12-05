import { crearEstadoDeLaBase } from '../estado-de-la-base.js';
import { AHORA, ESTADO } from './constantes.js';

export const montar = (t, respuesta = { data: ESTADO, error: null }) => {
  t.mock.timers.enable({ apis: ['Date'], now: AHORA });
  const pedidas = [];
  const guardados = new Map();
  const estado = crearEstadoDeLaBase((base) => ({ rpc: async (nombre) => { pedidas.push([base.id, base.powerKey, nombre]); return respuesta; } }), guardados);
  return { estado, pedidas, guardados };
};
