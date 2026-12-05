import { deLaBase } from './ayudantes-reglas.js';
import { REGLA_BASICA } from './constantes-criterios.js';

export const cargarReglas = async (platform, jwt) => {
  const reglas = (await platform.rpc(jwt, 'platform_list_rules')).map(deLaBase);
  return reglas.some((regla) => regla.builtin) ? reglas : [REGLA_BASICA, ...reglas];
};

export const reglaPorId = (reglas, id) => reglas.find((regla) => regla.id === id) ?? reglas.find((regla) => regla.builtin);
