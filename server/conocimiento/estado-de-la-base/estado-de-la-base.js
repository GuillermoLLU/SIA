import { claveDe, estadoDe, vigente } from './ayudantes.js';

export const crearEstadoDeLaBase = (abrirBase, guardados) => async (base) => {
  if (!base) return null;
  const guardado = guardados.get(claveDe(base));
  if (vigente(guardado, Date.now())) return guardado.estado;
  const estado = estadoDe(await abrirBase(base).rpc('sia_status'));
  guardados.set(claveDe(base), { cuando: Date.now(), estado });
  return estado;
};
