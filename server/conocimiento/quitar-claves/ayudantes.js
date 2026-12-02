import { aplicarPlan } from '../compartido/aplicar-plan.js';
import { clavesPorBase, leerConexiones } from '../compartido/lecturas.js';

export const quitar = async (platform, jwt, id) => {
  const [conexiones, claves] = await Promise.all([leerConexiones(platform, jwt), platform.rpc(jwt, 'platform_person_keys', { p_user: id })]);
  return aplicarPlan(platform, jwt, { id }, conexiones, clavesPorBase(claves));
};
