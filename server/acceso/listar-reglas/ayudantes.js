import { REGLA_BASICA } from './constantes.js';

const enBreve = ({ id, name, builtin }) => ({ id, label: name, builtin: Boolean(builtin) });

export const reglasParaElegir = (filas) => {
  const reglas = filas.map(enBreve);
  return reglas.some((regla) => regla.builtin) ? reglas : [REGLA_BASICA, ...reglas];
};
