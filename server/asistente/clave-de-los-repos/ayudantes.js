import { ARGUMENTOS, IDENTIDADES } from './constantes.js';

const sinIdentidades = (entorno) => Object.fromEntries(Object.entries(entorno).filter(([variable]) => !IDENTIDADES.includes(variable)));

export const entornoDeCopilot = (entorno, guion) => {
  const env = sinIdentidades(entorno);
  const { GH_TOKEN: clave, BASH_ENV: propio } = entorno;
  if (!clave || !guion) return { env, args: [] };
  return {
    env: { ...env, SIA_GH_TOKEN: clave, BASH_ENV: guion, ...(propio && propio !== guion ? { SIA_USER_BASH_ENV: propio } : {}) },
    args: ARGUMENTOS,
  };
};
